"""Follow-up experiments on the simulated live period. Outputs stay in data/ until they are reviewed.

    .venv/Scripts/python.exe run_experiments.py ips
    .venv/Scripts/python.exe run_experiments.py harm --gamma 0.5     # gamma: extra slips for at-risk players
    .venv/Scripts/python.exe run_experiments.py session              #        shown a personalised list
    .venv/Scripts/python.exe run_experiments.py session --mood uniform   # mood sport drawn uniformly, not from tastes
    .venv/Scripts/python.exe run_experiments.py ips --quick          # 10 days, for testing

Leaves loop.json, metrics.json, demo.json and the shipped ranker untouched.
"""
from __future__ import annotations

import json
import pickle
import sys
import time
from pathlib import Path

import numpy as np
import pandas as pd

from betrecs.catalogue import HIST_DAYS
from betrecs.engine import Engine
from betrecs.evaluate import TOPK
from betrecs.experiments import run
from betrecs.loop import LAUNCH

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
T0 = time.time()
RNG = np.random.default_rng(0)


def log(*a):
    print(f"[{time.time() - T0:7.1f}s]", *a, flush=True)


def ci(x, n=2000):
    x = np.asarray(x, dtype=float)
    if len(x) == 0:
        return dict(mean=None, lo=None, hi=None, n=0)
    bs = RNG.choice(x, size=(n, len(x)), replace=True).mean(1)
    return dict(mean=float(x.mean()), lo=float(np.percentile(bs, 2.5)), hi=float(np.percentile(bs, 97.5)), n=len(x))


def diff_ci(a, b, n=2000):
    a, b = np.asarray(a, float), np.asarray(b, float)
    bs = [RNG.choice(a, len(a)).mean() - RNG.choice(b, len(b)).mean() for _ in range(n)]
    return dict(diff=float(a.mean() - b.mean()), lo=float(np.percentile(bs, 2.5)), hi=float(np.percentile(bs, 97.5)))


def change_vs(rec, arm, base, metric="organic"):
    """Arm's change from its own week 1 to the rest, minus the base arm's change (per player)."""
    p = rec[rec[metric].notna()].assign(period=lambda d: np.where(d.day < LAUNCH + 7, "w1", "after"))

    def ch(a):
        m = p[p.arm == a].pivot_table(index="pid", columns="period", values=metric, aggfunc="mean").dropna()
        return (m["after"] - m["w1"]).to_numpy()
    return diff_ci(ch(arm), ch(base))


# ---------------------------------------------------------------- analyses
def analyse_ips(out):
    df = out["ips"]
    pols = ["popular", "rules", "frozen", "fair"]
    res = {}
    rnd, frz = df[df.arm == "random"], df[df.arm == "frozen"]
    for k in pols:
        def per_row(rows, fn):
            v = rows.apply(fn, axis=1)
            return pd.Series(v.to_numpy(), index=rows.pid).groupby(level=0).mean().to_numpy()

        w = lambda r: r.n_cand / min(TOPK, r.n_cand)                       # 1 / inclusion probability
        res[k] = dict(
            truth=ci(per_row(rnd, lambda r: len(set(r[f"{k}_list"]) & set(r.org)) / TOPK)),
            ips_organic=ci(per_row(rnd, lambda r: len(set(r[f"{k}_list"]) & set(r.shown) & set(r.org)) * w(r) / TOPK)),
            ips_observed=ci(per_row(rnd, lambda r: len(set(r[f"{k}_list"]) & set(r.shown) & set(r.bet)) * w(r) / TOPK)),
            naive_observed=ci(per_row(frz, lambda r: len(set(r[f"{k}_list"]) & set(r.bet)) / TOPK)),
            truth_frozen_group=ci(per_row(frz, lambda r: len(set(r[f"{k}_list"]) & set(r.org)) / TOPK)),
        )
    return dict(policies=res, random_rows=int(len(rnd)), frozen_rows=int(len(frz)),
                mean_candidate_events=float(rnd.n_cand.mean()))


def analyse_harm(out, last_day):
    rec, h = out["records"], out["harm"]
    res = {}
    risk_ids = np.where(h["risk"])[0]
    for arm in ("fair", "guard"):
        a = rec[(rec.arm == arm) & rec.at_risk]
        per = a.groupby("pid").agg(days=("day", "size"), slips=("n_slips", "sum"), stake=("stake", "sum"))
        elig = np.array([max(1, last_day - h["onset"][p]) for p in per.index])
        res[arm] = dict(at_risk_players=int(len(per)),
                        slips_per_day=ci(per.slips.to_numpy() / elig), stake_per_day=ci(per.stake.to_numpy() / elig),
                        active_share=ci(per.days.to_numpy() / elig))
        nr = rec[(rec.arm == arm) & ~rec.risk_player & rec.organic.notna()]
        res[arm]["organic_not_at_risk"] = ci(nr.groupby("pid").organic.mean().to_numpy())
    # detector quality in the guard group (the betting log only; the hidden flags are used here to grade it)
    guard = set(out["harm"]["guard_players"].tolist())
    ff = out["harm"]["first_flag"]
    flagged = set(ff)
    risk_g = {p for p in guard if h["risk"][p] and h["onset"][p] <= last_day - 7}
    tp = flagged & set(np.where(h["risk"])[0].tolist())
    delays = [ff[p] - h["onset"][p] for p in tp]
    fp = flagged - tp
    res["detector"] = dict(flagged=len(flagged), true_pos=len(tp), precision=len(tp) / max(len(flagged), 1),
                           recall=len(tp & risk_g) / max(len(risk_g), 1), at_risk_in_group=len(risk_g),
                           median_days_to_flag=float(np.median(delays)) if delays else None,
                           false_flags_by_kind={k: int(sum(1 for p in fp if h["kind"][p] == k)) for k in
                                                ("high_roller", "night_owl", "spiker", "")})
    g = rec[(rec.arm == "guard")]
    res["blocked_player_days"] = dict(total=int(g.blocked.sum()),
                                      not_at_risk=int((g.blocked & ~g.at_risk).sum()))
    res["diff_slips_per_day"] = diff_ci(
        *[rec[(rec.arm == a) & rec.at_risk].groupby("pid").n_slips.sum().to_numpy() /
          np.array([max(1, last_day - h["onset"][p]) for p in
                    rec[(rec.arm == a) & rec.at_risk].groupby("pid").n_slips.sum().index]) for a in ("guard", "fair")])
    res["n_risk_players_total"] = int(len(risk_ids))
    return res


def analyse_session(out):
    rec = out["records"]
    res = {"organic": change_vs(rec, "session", "fair", "organic"), "hit": change_vs(rec, "session", "fair", "hit")}
    for arm in ("fair", "session"):
        res[arm] = ci(rec[(rec.arm == arm) & rec.organic.notna()].groupby("pid").organic.mean().to_numpy())
    res["retrains"] = out["retrains"].to_dict(orient="records")
    return res


def main():
    name = sys.argv[1]
    quick = "--quick" in sys.argv
    gamma = float(sys.argv[sys.argv.index("--gamma") + 1]) if "--gamma" in sys.argv else 0.0
    mood_dist = sys.argv[sys.argv.index("--mood") + 1] if "--mood" in sys.argv else "own"   # own | uniform
    world, legs = pickle.loads((DATA / "world.pkl").read_bytes())
    w_cf = pickle.load(open(DATA / "tuning.pkl", "rb"))["best_w"]
    last = LAUNCH + 16 if quick else HIST_DAYS
    out = run(world, legs, Engine, w_cf, name, log=log, vol_gamma=gamma, last_day=last,
              mood_dist=mood_dist)
    tag = f"{name}_g{gamma}" if name == "harm" else name
    tag += "_uniform" if name == "session" and mood_dist == "uniform" else ""
    tag += "_quick" if quick else ""
    pickle.dump(out, open(DATA / f"exp_{tag}.pkl", "wb"))
    res = {"ips": lambda: analyse_ips(out), "harm": lambda: analyse_harm(out, last),
           "session": lambda: analyse_session(out)}[name]()
    res.update(experiment=name, gamma=gamma, mood=mood_dist, launch_day=LAUNCH, last_day=last - 1,
               retrains=out["retrains"].to_dict(orient="records"))
    (DATA / f"exp_{tag}.json").write_text(json.dumps(res, indent=1, default=float))
    log("wrote", DATA / f"exp_{tag}.json")
    print(json.dumps({k: v for k, v in res.items() if k != "retrains"}, indent=1, default=float)[:6000])


if __name__ == "__main__":
    main()
