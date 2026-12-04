"""Learned retrieval vs the four rule-based candidate sources, on the static history (same splits as run.py).

    .venv/Scripts/python.exe run_retrieval.py        # -> data/exp_retrieval.json

1. Ceiling: shortlist recall from the simulator's true probabilities at the same shortlist size.
2. Train a two-tower model (betrecs/retrieval.py) on days 14-58, pick the epoch on days 60-75.
3. Test on days 77-89: event-level candidate recall for rules, two-tower and their union, matched per player
   to the rules' shortlist size.
4. Retrain the LightGBM ranker on each shortlist and compare end-to-end hit rate and NDCG@10.
Leaves metrics.json and the shipped ranker untouched.
"""
from __future__ import annotations

import json
import pickle
import time
from pathlib import Path

import lightgbm as lgb
import numpy as np

from betrecs.engine import FEATURES, Engine, candidates, to_matrix
from betrecs.evaluate import grade_matrix, labels_for, metrics_for
from betrecs.retrieval import TwoTower, item_matrix, user_matrix

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
T0 = time.time()
TRAIN, VALID, TEST = range(14, 59), range(60, 76), range(77, 90)


def log(*a):
    print(f"[{time.time() - T0:7.1f}s]", *a, flush=True)


def day_data(eng, d):
    t = d * 24.0
    prof = eng.profile(t)
    pool = eng.pool(t)
    items_by_p, events_by_p = labels_for(eng, t, pool)
    players = np.array(sorted(items_by_p))
    return prof, pool, players, items_by_p, events_by_p


def recall(mask, ev, players, events_by_p):
    out = []
    for r, p in enumerate(players):
        bet = events_by_p.get(p, set())
        out.append(len(bet & set(ev[mask[r]])) / max(len(bet), 1))
    return np.array(out)


def topk_mask(S, k_per_row):
    M = np.zeros(S.shape, dtype=bool)
    for r, k in enumerate(k_per_row):
        k = int(min(k, S.shape[1]))
        M[r, np.argpartition(-S[r], k - 1)[:k]] = True
    return M


def oracle_probs(world, players, pool, t):
    start = world.i_start[pool]
    prob = np.zeros((len(players), len(pool)))
    for h in (9, 12, 15, 18, 21):
        tb = t + h
        U = world.utility(players, pool, tb)
        U[:, ~((start > tb) & (start <= tb + 48))] = -np.inf
        U -= U.max(1, keepdims=True)
        e = np.exp(U)
        prob += e / e.sum(1, keepdims=True)
    return prob


def main():
    world, legs = pickle.loads((DATA / "world.pkl").read_bytes())
    w_cf = pickle.load(open(DATA / "tuning.pkl", "rb"))["best_w"]
    cat = world.cat
    eng = Engine(cat.items, cat.events, len(cat.teams), world.pl.df, legs)

    # ---- data for the towers
    days = {}
    for d in list(TRAIN) + list(VALID):
        prof, pool, players, items_by_p, events_by_p = day_data(eng, d)
        col = {it: j for j, it in enumerate(pool)}
        rows, pos = [], []
        for r, p in enumerate(players):
            for it in items_by_p[p]:
                rows.append(r)
                pos.append(col[it])
        days[d] = dict(Xu=user_matrix(eng, prof, players), Xi=item_matrix(eng, prof, pool), rows=np.array(rows),
                       pos=np.array(pos), pool=pool, players=players, events_by_p=events_by_p)
    log("tower data built")

    # ---- train, choose the epoch on validation recall at 195 selections
    d0 = days[TRAIN[0]]
    tt = TwoTower(d0["Xu"].shape[1], d0["Xi"].shape[1])
    rng = np.random.default_rng(0)
    best, best_ep, best_params = -1, 0, None
    for ep in range(12):
        losses = []
        for d in rng.permutation(list(TRAIN)):
            D = days[int(d)]
            perm = rng.permutation(len(D["rows"]))
            for b in np.array_split(perm, max(1, len(perm) // 1024)):
                losses.append(tt.step(D["Xu"][D["rows"][b]], D["Xi"], D["pos"][b]))
        vr = []
        for d in VALID:
            D = days[d]
            S = tt.scores(D["Xu"], D["Xi"])
            vr.append(recall(topk_mask(S, [195] * len(D["players"])), eng.i_event[D["pool"]], D["players"],
                             D["events_by_p"]))
        v = float(np.concatenate(vr).mean())
        log(f"epoch {ep}: loss {np.mean(losses):.3f}, valid recall@195 {v:.4f}")
        if v > best:
            best, best_ep, best_params = v, ep, [p.copy() for p in tt.params()]
        elif ep - best_ep >= 2:
            break
    tt.A, tt.B, tt.w = best_params
    log("best epoch", best_ep, "valid recall", round(best, 4))

    # ---- shortlists: rules, two-tower (same size per player), union (rules + two-tower top 100)
    def shortlists(prof, pool, players):
        F = eng.features(prof, players, pool)
        rules = candidates(F, w_cf)
        S = tt.scores(user_matrix(eng, prof, players), item_matrix(eng, prof, pool))
        learned = topk_mask(S, rules.sum(1))
        union = rules | topk_mask(S, [100] * len(players))
        return F, dict(rules=rules, two_tower=learned, union=union), S

    # ---- ranker training rows per shortlist (snapshots as run.py: every 2nd day, up to 500 players)
    rows = {k: dict(train=[], valid=[]) for k in ("rules", "two_tower", "union")}
    rng2 = np.random.default_rng(1)
    for d in list(range(14, 59, 2)) + list(range(60, 76, 2)):
        prof, pool, players, items_by_p, events_by_p = day_data(eng, d)
        if len(players) > 500:
            players = np.sort(rng2.choice(players, 500, replace=False))
        F, masks, _ = shortlists(prof, pool, players)
        G = grade_matrix(eng, players, pool, items_by_p, events_by_p)
        for k, M in masks.items():
            keep = np.where(((G > 0) & M).any(1))[0]
            r = np.concatenate([np.full(M[i].sum(), i) for i in keep])
            c = np.concatenate([np.where(M[i])[0] for i in keep])
            rows[k]["train" if d <= 58 else "valid"].append(
                (to_matrix(F, r, c), G[r, c].astype(int), np.array([M[i].sum() for i in keep])))
    log("ranker rows built")
    params = dict(objective="lambdarank", metric="ndcg", ndcg_eval_at=[10], learning_rate=0.03, num_leaves=63,
                  min_data_in_leaf=200, feature_fraction=0.8, bagging_fraction=0.8, bagging_freq=1,
                  lambdarank_truncation_level=20, verbose=-1, seed=0)
    rankers = {}
    for k, R in rows.items():
        X, y, g = (np.vstack([a[0] for a in R["train"]]), np.concatenate([a[1] for a in R["train"]]),
                   np.concatenate([a[2] for a in R["train"]]))
        Xv, yv, gv = (np.vstack([a[0] for a in R["valid"]]), np.concatenate([a[1] for a in R["valid"]]),
                      np.concatenate([a[2] for a in R["valid"]]))
        dtr = lgb.Dataset(X, y, group=g, feature_name=FEATURES, categorical_feature=["sport_id"])
        m = lgb.train(params, dtr, 1500, valid_sets=[lgb.Dataset(Xv, yv, group=gv, reference=dtr)],
                      callbacks=[lgb.early_stopping(100, verbose=False)])
        rankers[k] = m
        log(f"ranker on {k} shortlist: {m.best_iteration} iterations, {len(y)} rows")
    del rows

    # ---- test
    res = {k: dict(recall=[], size=[], hit=[], ndcg=[]) for k in ("rules", "two_tower", "union")}
    res["oracle"] = dict(recall=[], size=[])
    curve = {k: [] for k in (50, 100, 195, 300)}
    for d in TEST:
        prof, pool, players, items_by_p, events_by_p = day_data(eng, d)
        ev, sp = eng.i_event[pool], eng.i_sport[pool]
        F, masks, S_tt = shortlists(prof, pool, players)
        G = grade_matrix(eng, players, pool, items_by_p, events_by_p)
        n_rel = np.array([len(events_by_p.get(p, ())) for p in players])
        for k, M in masks.items():
            res[k]["recall"].append(recall(M, ev, players, events_by_p))
            res[k]["size"].append(M.sum(1))
            S = np.full(M.shape, -np.inf)
            r, c = np.where(M)
            S[r, c] = rankers[k].predict(to_matrix(F, r, c), num_iteration=rankers[k].best_iteration)
            mt = metrics_for(S, G, ev, sp, n_rel)
            res[k]["hit"].append(mt[:, 0])
            res[k]["ndcg"].append(mt[:, 3])
        P = oracle_probs(world, players, pool, d * 24.0)
        om = topk_mask(P, masks["rules"].sum(1))
        res["oracle"]["recall"].append(recall(om, ev, players, events_by_p))
        res["oracle"]["size"].append(om.sum(1))
        for K in curve:
            curve[K].append(recall(topk_mask(S_tt, [K] * len(players)), ev, players, events_by_p))
        log(f"test day {d}")
    out = {k: {m: float(np.concatenate(v).mean()) for m, v in d.items()} for k, d in res.items()}
    out["two_tower_curve"] = {str(K): float(np.concatenate(v).mean()) for K, v in curve.items()}
    out["best_epoch"], out["valid_recall_195"] = best_ep, best
    (DATA / "exp_retrieval.json").write_text(json.dumps(out, indent=1))
    log("wrote", DATA / "exp_retrieval.json")
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
