"""Bet recommender pipeline: simulate -> train -> evaluate -> export.

    .venv/Scripts/python.exe run.py            # everything (re-uses cached simulation)
    .venv/Scripts/python.exe run.py --fresh    # re-simulate
"""
from __future__ import annotations

import json
import pickle
import sys
import time
from pathlib import Path

import numpy as np

from betrecs.catalogue import HIST_DAYS, build_catalogue
from betrecs.engine import FEATURE_GROUPS, FEATURES, Engine, popularity_score, rules_cf_score
from betrecs.evaluate import build_snapshot, evaluate_snapshot, sport_quota, summarise, train_ranker
from betrecs.sim import World, make_players, simulate_bets, team_form_table

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
OUT = ROOT.parents[1] / "src" / "data" / "bet-recs"
DATA.mkdir(exist_ok=True)
OUT.mkdir(parents=True, exist_ok=True)
T0 = time.time()


def log(*a):
    print(f"[{time.time() - T0:6.1f}s]", *a, flush=True)


def simulate(fresh: bool):
    f = DATA / "world.pkl"
    if f.exists() and not fresh:
        return pickle.loads(f.read_bytes())
    rng = np.random.default_rng(7)
    cat = build_catalogue(rng)
    pl = make_players(cat, rng)
    world = World(cat, pl, team_form_table(cat))
    log("catalogue", len(cat.events), "events,", len(cat.items), "selections;", len(pl.df), "players")
    legs = simulate_bets(world, rng, range(HIST_DAYS))
    log("simulated", legs.slip_id.nunique(), "bet slips,", len(legs), "legs")
    f.write_bytes(pickle.dumps((world, legs)))
    return world, legs


def main():
    world, legs = simulate("--fresh" in sys.argv)
    cat = world.cat
    eng = Engine(cat.items, cat.events, len(cat.teams), world.pl.df, legs)
    rng = np.random.default_rng(1)
    if "--export" in sys.argv:  # re-export the demo from the saved ranker without retraining
        import lightgbm as lgb
        from betrecs.export import export_demo
        model = lgb.Booster(model_file=str(DATA / "ranker.txt"))
        model.best_iteration = model.current_iteration()
        demo = export_demo(world, legs, eng, model, pickle.load(open(DATA / "tuning.pkl", "rb"))["best_w"])
        (OUT / "demo.json").write_text(json.dumps(demo, separators=(",", ":")))
        log("wrote demo for", [p["persona"] for p in demo["players"]])
        return

    # ----- training / validation snapshots (labels end before day 76) -----
    snaps = {}
    for day in list(range(14, 67, 2)) + list(range(68, 75, 2)):
        t = day * 24.0
        prof = eng.profile(t)
        snaps[day] = build_snapshot(eng, prof, t, max_players=500, rng=rng)
    train = [snaps[d] for d in snaps if d <= 58]
    valid = [snaps[d] for d in snaps if d >= 60]
    log("snapshots built", len(train), "train,", len(valid), "valid")

    # tune the collaborative-filtering weight for the rules+CF baseline on validation snapshots
    from betrecs.evaluate import metrics_for
    best_w, best = 0.0, -1
    for w in (0.0, 0.25, 0.5, 1.0, 2.0, 4.0):
        vals = []
        for s in valid:
            pool = s["pool"]
            n_rel = np.array([len(s["events_by_p"].get(p, ())) for p in s["players"]])
            m = metrics_for(rules_cf_score(s["F"], w), s["G"], eng.i_event[pool], eng.i_sport[pool], n_rel)
            vals.append(m[:, 3])
        v = np.concatenate(vals).mean()
        if v > best:
            best_w, best = w, v
    log("CF weight", best_w, "valid NDCG", round(best, 4))

    model, info = train_ranker(train, valid)
    model.save_model(str(DATA / "ranker.txt"))
    log("ranker trained", info)

    def lgbm_scores(s):
        S = np.full(s["G"].shape, -np.inf)
        r, c = np.where(s["cand"])
        from betrecs.engine import to_matrix
        S[r, c] = model.predict(to_matrix(s["F"], r, c), num_iteration=model.best_iteration)
        return S

    def quotas(s):
        share = 0.7 * s["F"]["sport_30"] + 0.3 * s["F"]["sport_7"]
        # per player share by sport index (take max over pool columns of that sport)
        sp = eng.i_sport[s["pool"]]
        out = []
        for r in range(share.shape[0]):
            v = np.zeros(5)
            for k in range(5):
                if (sp == k).any():
                    v[k] = share[r, sp == k][0]
            out.append(sport_quota(v))
        return out

    def oracle_scores(s):
        """True chance each selection is picked, from the simulator's hidden utility, averaged over bet times."""
        start = eng.i_start[s["pool"]]
        prob = np.zeros(s["G"].shape)
        for h in (9, 12, 15, 18, 21):
            tb = s["t"] + h
            U = world.utility(s["players"], s["pool"], tb)
            U[:, ~((start > tb) & (start <= tb + 48))] = -np.inf
            U -= U.max(1, keepdims=True)
            e = np.exp(U)
            prob += e / e.sum(1, keepdims=True)
        return prob

    models = {
        "_engine": eng,
        "popular": lambda s: (popularity_score(s["F"]), None),
        "rules": lambda s: (s["F"]["rules"], None),
        "rules_cf": lambda s: (rules_cf_score(s["F"], best_w), None),
        "ranker": lambda s: (lgbm_scores(s), None),
        "ranker_slip": lambda s: (lgbm_scores(s), quotas(s)),
        "oracle": lambda s: (oracle_scores(s), None),
    }

    results = []
    for day in range(77, HIST_DAYS):
        t = day * 24.0
        prof = eng.profile(t)
        snap = build_snapshot(eng, prof, t, w_cf=best_w)
        results.append(evaluate_snapshot(snap, models, prof))
    names = [n for n in models if not n.startswith("_")]
    table = summarise(results, names)
    cand_recall = float(np.concatenate([r["_cand_recall"] for r in results]).mean())
    cand_size = float(np.concatenate([r["_cand_size"] for r in results]).mean())
    n_groups = int(sum(len(r["_n_bets_30"]) for r in results))
    print(table.round(4).to_string(index=False))
    log("candidate recall", round(cand_recall, 4), "mean candidates", round(cand_size, 1), "test groups", n_groups)

    gain = dict(zip(FEATURES, model.feature_importance("gain")))
    groups = {g: float(sum(gain[f] for f in fs)) for g, fs in FEATURE_GROUPS.items()}
    tot = sum(groups.values())
    groups = {g: v / tot for g, v in sorted(groups.items(), key=lambda kv: -kv[1])}
    print({k: round(v, 3) for k, v in groups.items()})

    metrics = dict(
        models=table.to_dict(orient="records"), cf_weight=best_w, candidate_recall=cand_recall,
        candidate_size=cand_size, test_groups=n_groups, ranker=info, feature_groups=groups,
        sim=dict(players=int(len(world.pl.df)), slips=int(legs.slip_id.nunique()), legs=int(len(legs)),
                 events=int(len(cat.events)), selections=int(len(cat.items)), history_days=HIST_DAYS),
    )
    (OUT / "metrics.json").write_text(json.dumps(metrics, indent=2))
    pickle.dump(dict(best_w=best_w), open(DATA / "tuning.pkl", "wb"))
    log("wrote", OUT / "metrics.json")

    from betrecs.export import export_demo
    demo = export_demo(world, legs, eng, model, best_w)
    (OUT / "demo.json").write_text(json.dumps(demo, separators=(",", ":")))
    log("wrote demo for", [p["persona"] for p in demo["players"]])


if __name__ == "__main__":
    main()
