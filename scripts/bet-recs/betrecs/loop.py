"""A simulated 'live' period: the engine recommends, players react, the engine learns from what happened.

There is no live data, so this follows the research pattern for studying recommender feedback loops
(RecSim; Jiang et al. 2019; Mansoury et al. 2020): simulated users who are influenced by what they are shown.

Launch is day LAUNCH. Before it, history is the organic simulation (no recommendations). From launch,
every active player sees a top-10 list at the start of the day. A shown selection gets a utility boost
that fades with position (an assumption, swept in run_loop.py). Players are randomised into arms, like an
A/B test:

    holdout   popular picks, the control group
    frozen    the launch ranker, never retrained
    retrain   retrained weekly on its own logs; promoted only if it beats the current model on held-out days
    fair      as retrain, but the challenger gate scores both models on the holdout arm's recent bets, which
              no ranker influenced (the incumbent can't win on bets it caused itself)
    explore   as fair, plus 2 of 10 slots for exploration and the shown position as a training feature
              (set to 'not shown' at serving, so the model can separate 'liked' from 'was shown at the top')

All ranker arms start from the same launch model, trained on a random arm-sized sample of players.

Each bet is also replayed with the same random draws and no boost. That 'organic' choice says whether the
player would have bet on it anyway, which no real sportsbook can observe.
"""
from __future__ import annotations

import numpy as np
import pandas as pd
import lightgbm as lgb

from .catalogue import HIST_DAYS, football_grid, football_leg_mask
from .engine import FEATURES, candidates, popularity_score
from .evaluate import TOPK, grade_matrix, labels_for, metrics_for, ranked_events

LAUNCH = 42
RETRAIN_EVERY = 7
WINDOW_DAYS = 28
ARMS = ("holdout", "frozen", "retrain", "fair", "explore")
ARM_P = (0.1, 0.225, 0.225, 0.225, 0.225)
RETRAIN_ARMS = ("retrain", "fair", "explore")
GATE_DAYS = 7
N_EXPLORE = 2
FEATURES_E = FEATURES + ["shown_pos"]
EVENT_SHARE = 0.5          # other selections in a shown event get this share of the boost


# ---------------------------------------------------------------- engine helpers
def append_legs(eng, new: pd.DataFrame):
    """Add a day's bets to what the engine can see (same derived columns as Engine.__init__)."""
    if new.empty:
        return
    L = new.sort_values("t").copy()
    ii = L.item_id.to_numpy()
    L["sport"], L["comp"], L["mkt"] = eng.i_sport[ii], eng.i_comp[ii], eng.i_mkt[ii]
    L["team"], L["home"], L["away"] = eng.i_team[ii], eng.i_home[ii], eng.i_away[ii]
    L["band"], L["logodds"] = eng.i_band[ii], eng.i_logodds[ii]
    assert L.t.min() >= eng._t[-1]
    eng.legs = pd.concat([eng.legs, L[eng.legs.columns]], ignore_index=True)
    eng._t = eng.legs.t.to_numpy()


def matrix(F: dict, rows, cols, feats) -> np.ndarray:
    return np.column_stack([np.asarray(F[f])[rows, cols] for f in feats]).astype(np.float32)


def snapshot(eng, t: float, players: np.ndarray, w_cf: float, shown: dict | None = None):
    """Training/validation group set for the given players at t (only those who bet in the next 24h)."""
    prof = eng.profile(t)
    pool = eng.pool(t)
    items_by_p, events_by_p = labels_for(eng, t, pool)
    keep = np.array(sorted(set(items_by_p) & set(players.tolist())))
    if len(keep) == 0:
        return None
    F = eng.features(prof, keep, pool)
    F["shown_pos"] = np.zeros((len(keep), len(pool)))
    if shown:
        col = {it: j for j, it in enumerate(pool)}
        for r, p in enumerate(keep):
            for it, pos in shown.get(int(p), {}).items():
                if it in col:
                    F["shown_pos"][r, col[it]] = pos
    G = grade_matrix(eng, keep, pool, items_by_p, events_by_p)
    return dict(t=t, pool=pool, players=keep, F=F, G=G, cand=candidates(F, w_cf), events_by_p=events_by_p)


def rows_of(s, feats):
    G, cand = s["G"], s["cand"]
    keep = np.where(((G > 0) & cand).any(1))[0]
    if len(keep) == 0:
        return None
    rows = np.concatenate([np.full(cand[r].sum(), r) for r in keep])
    cols = np.concatenate([np.where(cand[r])[0] for r in keep])
    return matrix(s["F"], rows, cols, feats), G[rows, cols].astype(int), np.array([cand[r].sum() for r in keep])


def train(train_snaps, valid_snaps, feats):
    def stack(snaps):
        out = [o for o in (rows_of(s, feats) for s in snaps) if o]
        return np.vstack([o[0] for o in out]), np.concatenate([o[1] for o in out]), np.concatenate([o[2] for o in out])

    Xtr, ytr, gtr = stack(train_snaps)
    Xva, yva, gva = stack(valid_snaps)
    dtr = lgb.Dataset(Xtr, ytr, group=gtr, feature_name=feats, categorical_feature=["sport_id"])
    dva = lgb.Dataset(Xva, yva, group=gva, reference=dtr)
    params = dict(objective="lambdarank", metric="ndcg", ndcg_eval_at=[TOPK], learning_rate=0.05,
                  num_leaves=63, min_data_in_leaf=200, feature_fraction=0.8, bagging_fraction=0.8, bagging_freq=1,
                  lambdarank_truncation_level=20, verbose=-1, seed=0)
    m = lgb.train(params, dtr, num_boost_round=800, valid_sets=[dva],
                  callbacks=[lgb.early_stopping(50, verbose=False)])
    return m


def scores(model, feats, F, cand):
    """Ranker scores on candidates; shown_pos is 'not shown' at serving time."""
    S = np.full(cand.shape, -np.inf)
    r, c = np.where(cand)
    if "shown_pos" in feats:
        F = dict(F, shown_pos=np.zeros(cand.shape))
    S[r, c] = model.predict(matrix(F, r, c, feats), num_iteration=model.best_iteration)
    return S


def holdout_ndcg(model, feats, snaps, eng):
    vals = []
    for s in snaps:
        n_rel = np.array([len(s["events_by_p"].get(p, ())) for p in s["players"]])
        S = scores(model, feats, s["F"], s["cand"])
        vals.append(metrics_for(S, s["G"], eng.i_event[s["pool"]], eng.i_sport[s["pool"]], n_rel)[:, 3])
    return float(np.concatenate(vals).mean())


# ---------------------------------------------------------------- the simulated day
def _choose(world, pool, g, bt, k, m_target, fb):
    """The simulator's slip-building rule (as in sim.simulate_bets), for a given noisy utility vector."""
    cat, it = world.cat, world.cat.items
    order = np.argsort(-g)
    if bt == "single":
        return bt, [pool[order[0]]]
    if bt == "acca":
        chosen, seen = [], set()
        for o in order:
            if not np.isfinite(g[o]):
                break
            e = world.i_event[pool[o]]
            if e not in seen:
                seen.add(e)
                chosen.append(pool[o])
                if len(chosen) == k:
                    break
        return ("acca", chosen) if len(chosen) >= 2 else ("single", [pool[order[0]]])
    gf = np.where(fb[pool], g, -np.inf)
    if not np.isfinite(gf.max()):
        return "single", [pool[order[0]]]
    e = world.i_event[pool[np.argmax(gf)]]
    ev_idx = np.where(world.i_event[pool] == e)[0]
    ev_idx = ev_idx[np.argsort(-g[ev_idx])]
    ev_row = cat.events.iloc[e]
    grid = football_grid(ev_row.lam_h, ev_row.lam_a)
    mask = np.ones_like(grid, dtype=bool)
    chosen, mk_seen = [], set()
    for o in ev_idx:
        item = it.iloc[pool[o]]
        if item.market in mk_seen:
            continue
        new_mask = mask & football_leg_mask(item.market, item.sel)
        if grid[new_mask].sum() < 0.02:
            continue
        mask = new_mask
        mk_seen.add(item.market)
        chosen.append(pool[o])
        if len(chosen) == m_target:
            break
    if len(chosen) < 2:
        return "single", chosen[:1] or [pool[order[0]]]
    return "betbuilder", chosen


def simulate_day(world, rng, day, shown: dict, beta: float, slip0: int):
    """One day of bets. shown[pid] = {item_id: position}. Returns (actual legs, organic item sets by player)."""
    df, start = world.pl.df, world.i_start
    fb = world.cat.items.sport.to_numpy() == "Football"
    active = df[(df.join_day <= day) & (df.churn_day > day)]
    active = active[rng.random(len(active)) < active.p_active.to_numpy()]
    pool = np.where((start > day * 24 - 2) & (start <= day * 24 + 72))[0]
    if active.empty:
        return pd.DataFrame(), {}
    pids = active.player_id.to_numpy()
    U = world.utility(pids, pool, day * 24 + 12)
    col = np.full(len(world.cat.items), -1)
    col[pool] = np.arange(len(pool))
    ev_pool = world.i_event[pool]
    legs, organic, slip_id = [], {}, slip0
    for row_i, pid in enumerate(pids):
        r = active.iloc[row_i]
        boost = np.zeros(len(pool))
        for item, pos in shown.get(int(pid), {}).items():
            if col[item] < 0:
                continue
            b = beta / np.log2(pos + 1)
            boost[ev_pool == world.i_event[item]] += EVENT_SHARE * b
            boost[col[item]] += (1 - EVENT_SHARE) * b
        t = day * 24 + float(np.clip(r.hour + rng.normal(0, 1.5), 0, 23.9))
        n_slips = max(1, rng.poisson(r.rate))
        org = organic.setdefault(int(pid), set())
        for _ in range(n_slips):
            gum = rng.gumbel(size=len(pool))
            inplay = rng.random() < r.inplay
            bt = rng.choice(["single", "acca", "betbuilder"], p=[r.p_single, r.p_acca, r.p_bb])
            k = int(np.clip(rng.poisson(r.legs - 2) + 2, 2, 8))
            m_target = int(rng.integers(2, 5))
            stake = float(np.round(rng.lognormal(np.log(8), 0.8), 2))
            if inplay:
                ok = (start[pool] > t - 1.75) & (start[pool] <= t)
                if not ok.any():
                    inplay = False
            if not inplay:
                ok = (start[pool] > t) & (start[pool] <= t + 48)
            if not ok.any():
                continue
            if inplay:
                bt = "single"
            base = np.where(ok, U[row_i] + gum, -np.inf)
            bt_a, chosen = _choose(world, pool, base + boost, bt, k, m_target, fb)
            _, chosen_o = _choose(world, pool, base, bt, k, m_target, fb)
            org.update(int(c) for c in chosen_o)
            for c in chosen:
                legs.append((slip_id, int(pid), t, int(c), int(world.i_event[c]), bt_a, inplay, stake))
            slip_id += 1
    out = pd.DataFrame(legs, columns=["slip_id", "player_id", "t", "item_id", "event_id", "bet_type", "inplay",
                                      "stake"])
    return out, organic


# ---------------------------------------------------------------- the loop
def run(world, legs, eng_cls, w_cf, beta, seed=11, log=print, last_day=HIST_DAYS):
    cat = world.cat
    df = world.pl.df
    pre = legs[legs.t < LAUNCH * 24].copy()
    eng = eng_cls(cat.items, cat.events, len(cat.teams), df, pre)
    rng_arm = np.random.default_rng(3)
    arm_of = rng_arm.choice(len(ARMS), size=len(df), p=ARM_P)
    arm_players = {a: np.where(arm_of == i)[0] for i, a in enumerate(ARMS)}
    rng_sim, rng_exp = np.random.default_rng(seed), np.random.default_rng(seed + 1)

    # one launch model for every ranker arm: pre-launch history (28 days) of a random arm-sized sample of players,
    # the same data volume as a later retrain, so arms differ only in what they do after launch
    sample = np.sort(rng_arm.choice(len(df), size=len(arm_players["frozen"]), replace=False))
    snaps = [snapshot(eng, d * 24.0, sample, w_cf) for d in range(LAUNCH - WINDOW_DAYS, LAUNCH)]
    m0 = train(snaps[:-2], snaps[-2:], FEATURES)
    models = {arm: (m0, FEATURES) for arm in ("frozen",) + RETRAIN_ARMS}
    log(f"launch model trained, {m0.best_iteration} iterations")
    impressions: dict[int, dict[int, dict]] = {}       # day -> pid -> {item: position}
    records, retrains = [], []
    slip0 = int(legs.slip_id.max()) + 1

    for day in range(LAUNCH, last_day):
        t = day * 24.0
        # ---- weekly retrain + challenger gate
        if day > LAUNCH and (day - LAUNCH) % RETRAIN_EVERY == 0:
            gate_holdout = [s for s in (snapshot(eng, d * 24.0, arm_players["holdout"], w_cf)
                                        for d in range(day - GATE_DAYS, day)) if s]
            for arm in RETRAIN_ARMS:
                feats = FEATURES_E if arm == "explore" else FEATURES
                days = list(range(day - WINDOW_DAYS, day))
                snaps = [snapshot(eng, d * 24.0, arm_players[arm], w_cf,
                                  impressions.get(d) if arm == "explore" else None) for d in days]
                snaps = [s for s in snaps if s]
                trs, vas = snaps[:-2], snaps[-2:]
                cand_m = train(trs, vas, feats)
                if arm != "retrain":          # fair gate: bets no ranker influenced
                    vas = gate_holdout
                cur_m, cur_f = models[arm]
                new_v, cur_v = holdout_ndcg(cand_m, feats, vas, eng), holdout_ndcg(cur_m, cur_f, vas, eng)
                promoted = new_v >= cur_v
                if promoted:
                    models[arm] = (cand_m, feats)
                retrains.append(dict(beta=beta, day=day, arm=arm, new=new_v, current=cur_v, promoted=promoted))
                log(f"  day {day} {arm}: challenger {new_v:.4f} vs current {cur_v:.4f} ->",
                    "promoted" if promoted else "kept")

        # ---- recommend for everyone (who opens the app is decided by the simulator)
        prof = eng.profile(t)
        pool = eng.pool(t)
        ev, sp = eng.i_event[pool], eng.i_sport[pool]
        shown_today = {}
        lists = {}
        for arm in ARMS:
            pl = arm_players[arm]
            F = eng.features(prof, pl, pool)
            cand = candidates(F, w_cf)
            if arm == "holdout":
                S = popularity_score(F)
            else:
                S = scores(*models[arm], F, cand)
            for r, p in enumerate(pl):
                if arm == "explore":
                    top = ranked_events(S[r], ev, sp, k=TOPK - N_EXPLORE)
                    used = set(ev[top])
                    rest = np.array(sorted(set(ev[cand[r]]) - used))
                    for e in rng_exp.choice(rest, size=min(N_EXPLORE, len(rest)), replace=False):
                        js = np.where(cand[r] & (ev == e))[0]
                        top.append(js[np.argmax(S[r, js])])
                else:
                    top = ranked_events(S[r], ev, sp, k=TOPK)
                shown_today[int(p)] = {int(pool[j]): pos + 1 for pos, j in enumerate(top)}
                lists[int(p)] = (arm, [int(ev[j]) for j in top], [int(sp[j]) for j in top])
        impressions[day] = shown_today

        # ---- players bet; the engine sees the bets from tomorrow
        new, organic = simulate_day(world, rng_sim, day, shown_today, beta, slip0)
        if not new.empty:
            slip0 = int(new.slip_id.max()) + 1
        in_pool = np.zeros(len(cat.items), dtype=bool)
        in_pool[pool] = True
        bet_ev = new[in_pool[new.item_id.to_numpy()]].groupby("player_id").event_id.apply(set).to_dict()
        for pid, evs in bet_ev.items():
            arm, top_ev, top_sp = lists[pid]
            org_ev = {int(world.i_event[i]) for i in organic.get(pid, ()) if in_pool[i]}
            pl_legs = new[new.player_id == pid]
            n_shown_bet = int(pl_legs.event_id.isin(top_ev).sum())
            records.append(dict(
                beta=beta, day=day, arm=arm, pid=pid,
                hit=len(set(top_ev) & evs) / TOPK, organic=len(set(top_ev) & org_ev) / TOPK,
                legs=len(pl_legs), legs_on_shown=n_shown_bet, sports=len(set(top_sp)),
                drifted=bool(LAUNCH <= df.drift_day.iat[pid] <= day), new=bool(df.join_day.iat[pid] >= LAUNCH)))
        coverage = {a: len({e for p in arm_players[a] for e in lists[int(p)][1]}) / max(len(set(ev)), 1)
                    for a in ARMS}
        for a, v in coverage.items():
            records.append(dict(beta=beta, day=day, arm=a, pid=-1, coverage=v))
        append_legs(eng, new)
        if day % 7 == 0:
            r = pd.DataFrame([x for x in records if x["day"] == day and x["pid"] >= 0])
            log(f"day {day}:", r.groupby("arm")[["hit", "organic"]].mean().round(3).to_dict("index"))
    return pd.DataFrame(records), pd.DataFrame(retrains)
