"""Snapshot datasets, LightGBM training and offline evaluation."""
from __future__ import annotations

import numpy as np
import pandas as pd
import lightgbm as lgb

from .engine import FEATURES, Engine, candidates, popularity_score, rules_cf_score, to_matrix

TOPK = 10


def labels_for(engine: Engine, t: float, pool: np.ndarray, hours: float = 24):
    """Bets placed in [t, t+hours) on pre-match items in the pool, by player."""
    L = engine.legs
    w = L[(L.t >= t) & (L.t < t + hours)]
    in_pool = np.zeros(len(engine.items), dtype=bool)
    in_pool[pool] = True
    w = w[in_pool[w.item_id.to_numpy()]]
    items = w.groupby("player_id").item_id.apply(set).to_dict()
    events = w.groupby("player_id").event_id.apply(set).to_dict()
    return items, events


def grade_matrix(engine, players, pool, items_by_p, events_by_p):
    G = np.zeros((len(players), len(pool)), dtype=np.int8)
    ev = engine.i_event[pool]
    pos = {it: j for j, it in enumerate(pool)}
    for r, p in enumerate(players):
        evs = events_by_p.get(p, set())
        if evs:
            G[r, np.isin(ev, list(evs))] = 1
        for it in items_by_p.get(p, ()):
            G[r, pos[it]] = 2
    return G


def build_snapshot(engine, prof, t, max_players=None, rng=None, w_cf=1.0):
    pool = engine.pool(t)
    items_by_p, events_by_p = labels_for(engine, t, pool)
    players = np.array(sorted(items_by_p))
    if max_players and len(players) > max_players:
        players = np.sort(rng.choice(players, max_players, replace=False))
    F = engine.features(prof, players, pool)
    G = grade_matrix(engine, players, pool, items_by_p, events_by_p)
    cand = candidates(F, w_cf)
    return dict(t=t, pool=pool, players=players, F=F, G=G, cand=cand, events_by_p=events_by_p,
                n_slips_30=prof["n_slips_30"][players])


def ranker_rows(snap):
    """Candidate rows for groups that have at least one positive among their candidates."""
    G, cand = snap["G"], snap["cand"]
    keep = ((G > 0) & cand).any(1)
    rows, cols, grp = [], [], []
    for r in np.where(keep)[0]:
        c = np.where(cand[r])[0]
        rows.append(np.full(len(c), r))
        cols.append(c)
        grp.append(len(c))
    if not rows:
        return None
    rows, cols = np.concatenate(rows), np.concatenate(cols)
    X = to_matrix(snap["F"], rows, cols)
    y = G[rows, cols].astype(int)
    return X, y, np.array(grp)


def train_ranker(train_snaps, valid_snaps):
    def stack(snaps):
        Xs, ys, gs = [], [], []
        for s in snaps:
            out = ranker_rows(s)
            if out:
                Xs.append(out[0]), ys.append(out[1]), gs.append(out[2])
        return np.vstack(Xs), np.concatenate(ys), np.concatenate(gs)

    Xtr, ytr, gtr = stack(train_snaps)
    Xva, yva, gva = stack(valid_snaps)
    dtr = lgb.Dataset(Xtr, ytr, group=gtr, feature_name=FEATURES, categorical_feature=["sport_id"])
    dva = lgb.Dataset(Xva, yva, group=gva, reference=dtr)
    params = dict(objective="lambdarank", metric="ndcg", ndcg_eval_at=[TOPK], learning_rate=0.03,
                  num_leaves=63, min_data_in_leaf=200, feature_fraction=0.8, bagging_fraction=0.8, bagging_freq=1,
                  lambdarank_truncation_level=20, verbose=-1, seed=0)
    model = lgb.train(params, dtr, num_boost_round=1500, valid_sets=[dva],
                      callbacks=[lgb.early_stopping(100, verbose=False), lgb.log_evaluation(100)])
    info = dict(train_rows=int(len(ytr)), train_groups=int(len(gtr)), valid_groups=int(len(gva)),
                best_iter=int(model.best_iteration))
    return model, info


def ranked_events(scores, ev, sports, k=TOPK, quota=None):
    """Top-k list with one selection per event. Returns item positions."""
    order = np.argsort(-scores)
    seen, out, used = set(), [], {}
    skipped = []
    for j in order:
        if not np.isfinite(scores[j]):
            break
        e = ev[j]
        if e in seen:
            continue
        if quota is not None and used.get(sports[j], 0) >= quota.get(sports[j], 0):
            skipped.append(j)
            seen.add(e)
            continue
        seen.add(e)
        used[sports[j]] = used.get(sports[j], 0) + 1
        out.append(j)
        if len(out) == k:
            return out
    for j in skipped:  # quotas could not be filled: top up in score order
        out.append(j)
        if len(out) == k:
            break
    return out


def sport_quota(share: np.ndarray, k=TOPK) -> dict:
    """Ideal-slip sport mix: k slots split by the player's sport shares (largest remainder, sums to k)."""
    share = np.where(share > 0.03, share, 0.0)
    if share.sum() == 0:
        return {}
    exact = k * share / share.sum()
    slots = np.floor(exact).astype(int)
    for s in np.argsort(-(exact - slots))[: k - slots.sum()]:
        slots[s] += 1
    return {int(s): int(v) for s, v in enumerate(slots) if v > 0}


def metrics_for(S, G, ev, sports, n_rel, quotas=None):
    gains = np.array([0.0, 1.0, 3.0])
    disc = 1 / np.log2(np.arange(2, TOPK + 2))
    res = []
    for r in range(S.shape[0]):
        top = ranked_events(S[r], ev, sports, quota=None if quotas is None else quotas[r])
        g = G[r, top]
        hits = int((g > 0).sum())
        dcg = float((gains[g] * disc[:len(g)]).sum())
        idcg = float((3.0 * disc[:min(n_rel[r], TOPK)]).sum())
        res.append((hits / TOPK, float(hits > 0), hits / max(n_rel[r], 1), dcg / idcg if idcg else 0.0,
                    len(set(sports[top]))))
    return np.array(res)


def evaluate_snapshot(snap, models: dict, prof):
    ev = snap["pool"]
    pool = snap["pool"]
    from_engine = models["_engine"]
    evs = from_engine.i_event[pool]
    sports = from_engine.i_sport[pool]
    G = snap["G"]
    n_rel = np.array([len(snap["events_by_p"].get(p, ())) for p in snap["players"]])
    out = {}
    for name, fn in models.items():
        if name.startswith("_"):
            continue
        S, quotas = fn(snap)
        out[name] = metrics_for(S, G, evs, sports, n_rel, quotas)
    # candidate recall: share of bet events covered by at least one candidate selection
    cov = []
    for r, p in enumerate(snap["players"]):
        bet = snap["events_by_p"].get(p, set())
        c_ev = set(evs[snap["cand"][r]])
        cov.append(len(bet & c_ev) / max(len(bet), 1))
    out["_cand_recall"] = np.array(cov)
    out["_n_bets_30"] = snap["n_slips_30"]
    out["_cand_size"] = snap["cand"].sum(1)
    return out


def summarise(results: list[dict], names: list[str]) -> pd.DataFrame:
    rows = []
    thin = np.concatenate([r["_n_bets_30"] for r in results]) < 5
    for n in names:
        M = np.vstack([r[n] for r in results])
        rows.append(dict(model=n, hit_rate=M[:, 0].mean(), any_hit=M[:, 1].mean(), recall=M[:, 2].mean(),
                         ndcg=M[:, 3].mean(), sports_in_list=M[:, 4].mean(),
                         hit_rate_thin=M[thin, 0].mean(), hit_rate_regular=M[~thin, 0].mean()))
    return pd.DataFrame(rows)
