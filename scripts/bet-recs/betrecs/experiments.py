"""Follow-up experiments on the simulated live period (one question per run; see run_experiments.py).

    ips      Unbiased offline evaluation. A small group sees uniformly random lists drawn from its candidates,
             with known inclusion probabilities, so any policy can be scored on it by inverse propensity
             weighting (Joachims et al. 2017; Netflix's logged uniform exploration). Compared against naive
             replay on the frozen group's logs and, because this is a simulation, against the truth.
    harm     A harm limit. A hidden 10% of players develop a gambling problem after launch (more betting days,
             more slips, bigger stakes, later nights), plus 10% lookalikes who look risky but aren't (high
             rollers, night owls, weekend spikers). A detector that reads only the betting log flags players,
             and the guardrail group shows flagged players nothing.
    session  Session context. Each day a player has a sport they're in the mood for and opens the app on it
             (usually). The session group's ranker gets the opened sport as a feature from its first retrain.

Shared machinery (snapshots, training, the slip-building rule) comes from loop.py, which stays unchanged so
the published run still reproduces. Everything here is a simulator assumption and is labelled as such.
"""
from __future__ import annotations

import numpy as np
import pandas as pd

from .catalogue import HIST_DAYS
from .engine import FEATURES, candidates, popularity_score
from .evaluate import TOPK, labels_for, ranked_events
from .loop import (EVENT_SHARE, GATE_DAYS, LAUNCH, RETRAIN_EVERY, WINDOW_DAYS, _choose, append_legs, holdout_ndcg,
                   matrix, snapshot, train)
from .sim import SPORT_IDX

FEATURES_S = FEATURES + ["session_sport"]
LATE_H = 22.0

CONFIGS = {
    "ips": dict(arms={"holdout": 0.1, "random": 0.1, "frozen": 0.4, "fair": 0.4}),
    "harm": dict(arms={"holdout": 0.1, "fair": 0.45, "guard": 0.45},
                 harm=dict(share=0.10, lookalike=0.10, onset=(LAUNCH + 10, LAUNCH + 35), ramp_days=21)),
    "session": dict(arms={"holdout": 0.1, "fair": 0.45, "session": 0.45}, mood=dict(bonus=1.0, match=0.7)),
}


# ---------------------------------------------------------------- hidden harm process (simulator side)
def harm_state(df, rng, cfg):
    """Hidden flags: at-risk players with an onset day, and lookalikes with a stable risky-looking trait."""
    n = len(df)
    r = rng.random(n)
    risk = r < cfg["share"]
    look = (r >= cfg["share"]) & (r < cfg["share"] + cfg["lookalike"])
    kind = np.where(look, rng.choice(["high_roller", "night_owl", "spiker"], size=n), "")
    onset = np.where(risk, rng.integers(*cfg["onset"], size=n), 10_000)
    return dict(risk=risk, kind=kind, onset=onset, ramp=cfg["ramp_days"])


def harm_mults(h, pid, day):
    """(activity boost, rate mult, stake mult, hour shift) for one player on one day. Lookalikes are constant."""
    if h is None:
        return 0.0, 1.0, 1.0, 0.0
    if h["risk"][pid] and day >= h["onset"][pid]:
        e = min(1.0, (day - h["onset"][pid] + 1) / h["ramp"])
        return 0.6 * e, 1 + 1.5 * e, 1 + 2.0 * e, 5.0 * e
    k = h["kind"][pid]
    if k == "high_roller":
        return 0.0, 1.0, 3.0, 0.0
    if k == "night_owl":
        return 0.0, 1.0, 1.0, 6.0
    if k == "spiker" and np.random.default_rng((int(pid), int(day))).random() < 0.12:   # occasional 1-day bursts
        return 0.5, 2.5, 1.0, 0.0
    return 0.0, 1.0, 1.0, 0.0


# ---------------------------------------------------------------- the detector (engine side: betting log only)
def detect(eng, day, players, recent_days=10):
    """Flag players whose last 10 days escalate against their first week after launch: at least double the
    slips per day (smoothed), with bigger stakes or a shift to late-night betting.
    Reads only eng.legs (stakes, bet times, slip counts), never the hidden harm flags."""
    if day < LAUNCH + 7 + recent_days:
        return set()
    L = eng.legs[eng.legs.t >= LAUNCH * 24].drop_duplicates("slip_id")
    L = L[L.player_id.isin(players)]
    d = (L.t // 24).astype(int)
    L = L.assign(late=((L.t % 24) >= LATE_H).astype(float))
    base, recent = L[d < LAUNCH + 7], L[d >= day - recent_days]

    def stats(X, days):
        g = X.groupby("player_id")
        return pd.DataFrame(dict(n=g.size(), rate=g.size() / days, stake=g.stake.median(), late=g.late.mean()))

    j = stats(recent, recent_days).join(stats(base, 7), rsuffix="_b", how="inner")
    j = j[(j.n >= 10) & (j.n_b >= 3)]                       # enough activity in both windows to judge
    rate_ratio = (j.rate + 0.2) / (j.rate_b + 0.2)
    esc = (rate_ratio >= 2.0) & ((j.stake / j.stake_b >= 1.8) | (j.late - j.late_b >= 0.3))
    return set(j.index[esc].astype(int).tolist())


# ---------------------------------------------------------------- one simulated day (extends loop.simulate_day)
def simulate_day(world, rng, day, actives, shown, beta, slip0, mood=None, mood_bonus=0.0, harm=None,
                 vol_gamma=0.0, personalised=frozenset()):
    """actives: player ids who open the app today. shown[pid] = {item: position}. mood[pid] = sport index.
    vol_gamma: extra slips for at-risk players shown a personalised list (an assumption; 0 = recommendations
    change what people bet on, not how much)."""
    df, start = world.pl.df, world.i_start
    fb = world.cat.items.sport.to_numpy() == "Football"
    pool = np.where((start > day * 24 - 2) & (start <= day * 24 + 72))[0]
    if len(actives) == 0:
        return pd.DataFrame(), {}, {}
    U = world.utility(actives, pool, day * 24 + 12)
    col = np.full(len(world.cat.items), -1)
    col[pool] = np.arange(len(pool))
    ev_pool, sp_pool = world.i_event[pool], world.i_sport[pool]
    legs, organic, n_slips_by, slip_id = [], {}, {}, slip0
    for row_i, pid in enumerate(actives):
        r = df.iloc[pid]
        _, rate_m, stake_m, hour_s = harm_mults(harm, pid, day)
        boost = np.zeros(len(pool))
        for item, pos in shown.get(int(pid), {}).items():
            if col[item] < 0:
                continue
            b = beta / np.log2(pos + 1)
            boost[ev_pool == world.i_event[item]] += EVENT_SHARE * b
            boost[col[item]] += (1 - EVENT_SHARE) * b
        u = U[row_i] + (mood_bonus * (sp_pool == mood[pid]) if mood is not None and pid in mood else 0.0)
        t = day * 24 + float(np.clip(r.hour + hour_s + rng.normal(0, 1.5), 0, 23.9))
        rate = r.rate * rate_m
        if harm is not None and harm["risk"][pid] and day >= harm["onset"][pid] and pid in personalised:
            rate *= 1 + vol_gamma
        n_slips = max(1, rng.poisson(rate))
        n_slips_by[int(pid)] = n_slips
        org = organic.setdefault(int(pid), set())
        for _ in range(n_slips):
            gum = rng.gumbel(size=len(pool))
            inplay = rng.random() < r.inplay
            bt = rng.choice(["single", "acca", "betbuilder"], p=[r.p_single, r.p_acca, r.p_bb])
            k = int(np.clip(rng.poisson(r.legs - 2) + 2, 2, 8))
            m_target = int(rng.integers(2, 5))
            stake = float(np.round(rng.lognormal(np.log(8), 0.8) * stake_m, 2))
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
            base = np.where(ok, u + gum, -np.inf)
            bt_a, chosen = _choose(world, pool, base + boost, bt, k, m_target, fb)
            _, chosen_o = _choose(world, pool, base, bt, k, m_target, fb)
            org.update(int(c) for c in chosen_o)
            for c in chosen:
                legs.append((slip_id, int(pid), t, int(c), int(world.i_event[c]), bt_a, inplay, stake))
            slip_id += 1
    out = pd.DataFrame(legs, columns=["slip_id", "player_id", "t", "item_id", "event_id", "bet_type", "inplay",
                                      "stake"])
    return out, organic, n_slips_by


# ---------------------------------------------------------------- helpers
def with_session(F, players, pool_sport, opened):
    F["session_sport"] = np.array([[1.0 if opened.get(int(p)) == s else 0.0 for s in pool_sport] for p in players]) \
        if opened else np.zeros((len(players), len(pool_sport)))
    return F


def cand_scores(model, feats, F, cand):
    S = np.full(cand.shape, -np.inf)
    r, c = np.where(cand)
    if len(r):
        S[r, c] = model.predict(matrix(F, r, c, feats), num_iteration=model.best_iteration)
    return S


def top_events(S, ev, sp):
    return [ranked_events(S[r], ev, sp, k=TOPK) for r in range(S.shape[0])]


# ---------------------------------------------------------------- the run
def run(world, legs, eng_cls, w_cf, name, beta=1.0, seed=21, log=print, vol_gamma=0.0, last_day=HIST_DAYS,
        mood_dist="own"):
    cfg = CONFIGS[name]
    cat, df = world.cat, world.pl.df
    eng = eng_cls(cat.items, cat.events, len(cat.teams), df, legs[legs.t < LAUNCH * 24].copy())
    arms = list(cfg["arms"])
    rng_arm = np.random.default_rng(5)
    arm_of = rng_arm.choice(len(arms), size=len(df), p=list(cfg["arms"].values()))
    arm_players = {a: np.where(arm_of == i)[0] for i, a in enumerate(arms)}
    rng_sim, rng_act, rng_rand = (np.random.default_rng(seed + k) for k in range(3))
    harm = harm_state(df, np.random.default_rng(seed + 9), cfg["harm"]) if "harm" in cfg else None
    mood_cfg = dict(cfg["mood"], dist=mood_dist) if "mood" in cfg else None
    sport_share = world.pl.sport                                   # [2, P, S] hidden tastes (simulator side)

    # one launch model for every ranker group
    n_arm = max(len(p) for a, p in arm_players.items() if a != "holdout")
    sample = np.sort(rng_arm.choice(len(df), size=n_arm, replace=False))
    snaps = [snapshot(eng, d * 24.0, sample, w_cf) for d in range(LAUNCH - WINDOW_DAYS, LAUNCH)]
    m0 = train(snaps[:-2], snaps[-2:], FEATURES)
    log(f"[{name}] launch model trained, {m0.best_iteration} iterations")
    models = {a: (m0, FEATURES) for a in arms if a in ("frozen", "fair", "session", "guard")}
    retrain_arms = [a for a in ("fair", "session", "guard") if a in arms]
    opened_log: dict[int, dict[int, int]] = {}
    records, retrains, ips_rows, flags_log = [], [], [], []
    flagged: set[int] = set()
    first_flag: dict[int, int] = {}
    slip0 = int(legs.slip_id.max()) + 1

    for day in range(LAUNCH, last_day):
        t = day * 24.0
        # ---- weekly retrain with the fair gate (holdout bets)
        if day > LAUNCH and (day - LAUNCH) % RETRAIN_EVERY == 0:
            gate = [s for s in (snapshot(eng, d * 24.0, arm_players["holdout"], w_cf)
                                for d in range(day - GATE_DAYS, day)) if s]
            for arm in retrain_arms:
                feats = FEATURES_S if arm == "session" else FEATURES
                tr = []
                for d in range(day - WINDOW_DAYS, day):
                    s = snapshot(eng, d * 24.0, arm_players[arm], w_cf)
                    if s:
                        if arm == "session":
                            with_session(s["F"], s["players"], eng.i_sport[s["pool"]], opened_log.get(d, {}))
                        tr.append(s)
                g = gate
                if arm == "session":
                    for s in gate:
                        with_session(s["F"], s["players"], eng.i_sport[s["pool"]], opened_log.get(int(s["t"] // 24), {}))
                cand_m = train(tr[:-2], tr[-2:], feats)
                cur_m, cur_f = models[arm]
                new_v = holdout_ndcg(cand_m, feats, g, eng)
                cur_v = holdout_ndcg(cur_m, cur_f, g, eng)
                if new_v >= cur_v:
                    models[arm] = (cand_m, feats)
                imp = dict(zip(cand_m.feature_name(), cand_m.feature_importance("gain")))
                retrains.append(dict(day=day, arm=arm, new=new_v, current=cur_v, promoted=bool(new_v >= cur_v),
                                     session_gain_share=float(imp.get("session_sport", 0.0) / max(sum(imp.values()), 1e-9))))
                log(f"  day {day} {arm}: challenger {new_v:.4f} vs current {cur_v:.4f}")

        # ---- who opens the app today (and what they open)
        act = (df.join_day.to_numpy() <= day) & (df.churn_day.to_numpy() > day)
        p_act = df.p_active.to_numpy().copy()
        if harm is not None:
            for pid in np.where(act)[0]:
                a_b = harm_mults(harm, pid, day)[0]
                p_act[pid] = min(0.95, p_act[pid] + a_b * (0.95 - p_act[pid]))
        actives = np.where(act & (rng_act.random(len(df)) < p_act))[0]
        mood, opened = None, {}
        if mood_cfg:
            drifted = (df.drift_day.to_numpy() <= day).astype(int)
            mood = {}
            for pid in actives:
                share = sport_share[drifted[pid], pid]
                s = int(rng_act.integers(len(share))) if mood_cfg.get("dist") == "uniform" else                     int(rng_act.choice(len(share), p=share / share.sum()))
                mood[int(pid)] = s
                opened[int(pid)] = s if rng_act.random() < mood_cfg["match"] else \
                    int(rng_act.choice(len(share), p=share / share.sum()))
        opened_log[day] = opened
        if harm is not None and "guard" in arms:
            new_flags = detect(eng, day, arm_players["guard"])
            for p in new_flags - flagged:
                first_flag[p] = day
            flagged |= new_flags

        # ---- lists
        prof = eng.profile(t)
        pool = eng.pool(t)
        ev, sp = eng.i_event[pool], eng.i_sport[pool]
        shown, lists, personalised = {}, {}, set()
        act_set = set(actives.tolist())
        for arm in arms:
            pl = np.array([p for p in arm_players[arm] if p in act_set], dtype=int)
            if len(pl) == 0:
                continue
            F = eng.features(prof, pl, pool)
            cand = candidates(F, w_cf)
            if arm == "holdout":
                S = popularity_score(F)
            elif arm == "random":
                S = None
            else:
                m, feats = models[arm]
                if arm == "session":
                    with_session(F, pl, sp, opened)
                S = cand_scores(m, feats, F, cand)
            if arm == "random":
                for r, p in enumerate(pl):
                    c_ev = np.unique(ev[cand[r]])
                    pick = rng_rand.choice(c_ev, size=min(TOPK, len(c_ev)), replace=False)
                    top = [int(rng_rand.choice(np.where(cand[r] & (ev == e))[0])) for e in pick]
                    shown[int(p)] = {int(pool[j]): i + 1 for i, j in enumerate(top)}
                    lists[int(p)] = (arm, [int(ev[j]) for j in top], dict(n_cand=len(c_ev)))
            else:
                tops = top_events(S, ev, sp)
                for r, p in enumerate(pl):
                    if arm == "guard" and int(p) in flagged:
                        lists[int(p)] = (arm, [], dict(blocked=True))
                        continue
                    shown[int(p)] = {int(pool[j]): i + 1 for i, j in enumerate(tops[r])}
                    lists[int(p)] = (arm, [int(ev[j]) for j in tops[r]], {})
                    if arm != "holdout":
                        personalised.add(int(p))
            # ---- policies to score offline (ips experiment): all ranked within the same candidate mask
            if name == "ips" and arm in ("random", "frozen"):
                pol = {"popular": np.where(cand, popularity_score(F), -np.inf),
                       "rules": np.where(cand, F["rules"], -np.inf),
                       "frozen": cand_scores(*models["frozen"], F, cand),
                       "fair": cand_scores(*models["fair"], F, cand)}
                pol_top = {k: top_events(v, ev, sp) for k, v in pol.items()}
                for r, p in enumerate(pl):
                    lists[int(p)][2]["policies"] = {k: [int(ev[j]) for j in v[r]] for k, v in pol_top.items()}

        # ---- players bet
        new, organic, n_slips = simulate_day(world, rng_sim, day, actives, shown, beta, slip0, mood=mood,
                                             mood_bonus=mood_cfg["bonus"] if mood_cfg else 0.0, harm=harm,
                                             vol_gamma=vol_gamma, personalised=personalised)
        if not new.empty:
            slip0 = int(new.slip_id.max()) + 1
        in_pool = np.zeros(len(cat.items), dtype=bool)
        in_pool[pool] = True
        bets = new[in_pool[new.item_id.to_numpy()]].groupby("player_id").event_id.apply(set).to_dict() \
            if not new.empty else {}
        slips = new.drop_duplicates("slip_id") if not new.empty else new
        stake_by = slips.groupby("player_id").stake.sum().to_dict() if not new.empty else {}
        for pid in actives:
            pid = int(pid)
            arm, top_ev, extra = lists.get(pid, (None, [], {}))
            if arm is None:
                continue
            evs = bets.get(pid, set())
            org_ev = {int(world.i_event[i]) for i in organic.get(pid, ()) if in_pool[i]}
            rec = dict(day=day, arm=arm, pid=pid, n_slips=n_slips.get(pid, 0), stake=stake_by.get(pid, 0.0),
                       bettor=bool(evs), blocked=bool(extra.get("blocked")))
            if top_ev:
                rec.update(hit=len(set(top_ev) & evs) / TOPK, organic=len(set(top_ev) & org_ev) / TOPK)
            if harm is not None:
                rec.update(at_risk=bool(harm["risk"][pid] and day >= harm["onset"][pid]),
                           risk_player=bool(harm["risk"][pid]), lookalike=harm["kind"][pid])
            records.append(rec)
            if name == "ips" and "policies" in extra and evs | org_ev:
                row = dict(day=day, arm=arm, pid=pid, n_cand=extra.get("n_cand"), shown=top_ev)
                for k, v in extra["policies"].items():
                    row[f"{k}_list"] = v
                row["bet"], row["org"] = sorted(evs), sorted(org_ev)
                ips_rows.append(row)
        append_legs(eng, new)
        if day % 7 == 0:
            log(f"[{name}] day {day} done")

    out = dict(records=pd.DataFrame(records), retrains=pd.DataFrame(retrains), ips=pd.DataFrame(ips_rows))
    if harm is not None:
        out["harm"] = dict(risk=harm["risk"], kind=harm["kind"], onset=harm["onset"], first_flag=first_flag,
                           guard_players=arm_players["guard"])
    return out
