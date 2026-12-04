"""Simulated live period: recommend -> players react -> log -> retrain weekly. Writes src/data/bet-recs/loop.json.

    .venv/Scripts/python.exe run_loop.py                 # boosts 1.0 and 2.0 (needs data/ from run.py)
    .venv/Scripts/python.exe run_loop.py --beta 1.0      # one boost size
    .venv/Scripts/python.exe run_loop.py --quick         # 10 days, for testing
    .venv/Scripts/python.exe run_loop.py --summarise     # recompute the before/after comparison from saved records

Leaves metrics.json, demo.json and the shipped ranker untouched.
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
from betrecs.loop import ARMS, LAUNCH, run

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
OUT = ROOT.parents[1] / "src" / "data" / "bet-recs"
T0 = time.time()


def log(*a):
    print(f"[{time.time() - T0:7.1f}s]", *a, flush=True)


def ci(x: np.ndarray, rng, n=1000):
    """Mean and 95% bootstrap interval over players (x is one value per player)."""
    if len(x) == 0:
        return dict(mean=None, lo=None, hi=None, n=0)
    bs = rng.choice(x, size=(n, len(x)), replace=True).mean(1)
    return dict(mean=float(x.mean()), lo=float(np.percentile(bs, 2.5)), hi=float(np.percentile(bs, 97.5)),
                n=int(len(x)))


def summarise(rec: pd.DataFrame, rng) -> dict:
    p = rec[rec.pid >= 0]
    cov = rec[rec.pid < 0]
    out = {}
    windows = {"all": (LAUNCH, HIST_DAYS), "first_2w": (LAUNCH, LAUNCH + 14), "last_2w": (HIST_DAYS - 14, HIST_DAYS)}
    for arm in ARMS:
        a = p[p.arm == arm]
        res = {}
        for w, (d0, d1) in windows.items():
            aw = a[(a.day >= d0) & (a.day < d1)]
            per = aw.groupby("pid")[["hit", "organic"]].mean()
            res[w] = dict(hit=ci(per.hit.to_numpy(), rng), organic=ci(per.organic.to_numpy(), rng))
        for seg in ("drifted", "new"):
            per = a[a[seg]].groupby("pid")[["hit", "organic"]].mean()
            res[seg] = dict(hit=ci(per.hit.to_numpy(), rng), organic=ci(per.organic.to_numpy(), rng))
        res["legs_per_active_day"] = float(a.legs.mean())
        res["share_of_legs_on_shown"] = float(a.legs_on_shown.sum() / max(a.legs.sum(), 1))
        res["sports_in_list"] = float(a.sports.mean())
        res["coverage"] = float(cov[cov.arm == arm].coverage.mean())
        out[arm] = res
    return out


def vs_frozen(rec: pd.DataFrame, rng, n=2000) -> dict:
    """Each arm's change from week 1 (every arm on the launch model) to the rest, minus frozen's change.
    Measuring against an arm's own first week removes the gap that comes from which players landed in it."""
    p = rec[rec.pid >= 0].assign(period=lambda d: np.where(d.day < LAUNCH + 7, "w1", "after"))
    change = {}
    for arm, a in p.groupby("arm"):
        m = a.pivot_table(index="pid", columns="period", values=["hit", "organic"], aggfunc="mean").dropna()
        change[arm] = {k: (m[k]["after"] - m[k]["w1"]).to_numpy() for k in ("hit", "organic")}
    out = {}
    for arm, c in change.items():
        out[arm] = {}
        for k, d in c.items():
            f = change["frozen"][k]
            bs = [rng.choice(d, len(d)).mean() - rng.choice(f, len(f)).mean() for _ in range(n)]
            out[arm][k] = dict(diff=float(d.mean() - f.mean()), lo=float(np.percentile(bs, 2.5)),
                               hi=float(np.percentile(bs, 97.5)), n=int(len(d)))
    return out


def main():
    if "--summarise" in sys.argv:          # add the before/after comparison from saved records, no re-simulation
        dest = OUT / "loop.json"
        result = json.loads(dest.read_text())
        rng = np.random.default_rng(0)
        for r in result["runs"]:
            r["vs_frozen"] = vs_frozen(pd.read_pickle(DATA / f"loop_records_{r['beta']}.pkl"), rng)
        dest.write_text(json.dumps(result, indent=1))
        log("updated", dest)
        return
    world, legs = pickle.loads((DATA / "world.pkl").read_bytes())
    w_cf = pickle.load(open(DATA / "tuning.pkl", "rb"))["best_w"]
    quick = "--quick" in sys.argv
    if "--beta" in sys.argv:
        betas = [float(sys.argv[sys.argv.index("--beta") + 1])]
    else:
        betas = [1.0] if quick else [1.0, 2.0]
    last = LAUNCH + 10 if quick else HIST_DAYS
    rng = np.random.default_rng(0)
    result = dict(launch_day=LAUNCH, last_day=last - 1, retrain_every=7, window_days=28, arms=list(ARMS),
                  arm_share=[0.1, 0.225, 0.225, 0.225, 0.225], runs=[])
    for beta in betas:
        log(f"=== boost {beta} ===")
        rec, rt = run(world, legs, Engine, w_cf, beta, log=log, last_day=last)
        p = rec[rec.pid >= 0]
        daily = p.groupby(["day", "arm"])[["hit", "organic"]].mean().reset_index()
        cov = rec[rec.pid < 0][["day", "arm", "coverage"]]
        daily = daily.merge(cov, on=["day", "arm"], how="left")
        summary = summarise(rec, rng)
        changes = vs_frozen(rec, rng)
        for arm in ARMS:
            s = summary[arm]["all"]
            log(f"{arm:8s} hit {s['hit']['mean']:.4f} [{s['hit']['lo']:.4f}, {s['hit']['hi']:.4f}]  "
                f"organic {s['organic']['mean']:.4f} [{s['organic']['lo']:.4f}, {s['organic']['hi']:.4f}]  "
                f"coverage {summary[arm]['coverage']:.3f}")
        result["runs"].append(dict(beta=beta, summary=summary, daily=daily.round(5).to_dict(orient="records"),
                                   retrains=rt.to_dict(orient="records"), vs_frozen=changes))
        rec.to_pickle(DATA / f"loop_records_{beta}.pkl")
    dest = DATA / "loop_quick.json" if quick else OUT / "loop.json"
    dest.write_text(json.dumps(result, indent=1))
    log("wrote", dest)


if __name__ == "__main__":
    main()
