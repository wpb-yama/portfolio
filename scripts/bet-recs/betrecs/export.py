"""Stage 3 (slip assembly) and the JSON the demo reads.

Only a handful of demo players are exported; the browser never sees the full
population. "Now" is the start of day 90 + 9h, mapped to a real calendar date.
"""
from __future__ import annotations

import datetime as dt

import numpy as np
import pandas as pd

from .catalogue import COMP_NAMES, MARKETS, SPORTS, football_grid, football_leg_mask
from .engine import FEATURE_GROUPS, FEATURES, Engine, popularity_score, to_matrix
from .evaluate import ranked_events, sport_quota
from .sim import ARCHETYPES

DAY0 = dt.datetime(2026, 8, 31)  # a Monday, matching the schedule (day % 7 == 0 is Monday)
BB_MARGIN = 0.10

PERSONA = {
    "pl_loyalist": "Premier League regular",
    "goals_acca": "Goals acca builder",
    "bet_builder": "Big-game bet builder",
    "tennis": "Tennis in-play fan",
    "racing": "Racing regular",
    "us_sports": "US sports fan",
    "casual": "Casual big-game punter",
    "longshot": "Longshot hunter",
    "all_rounder": "All-rounder",
}


def iso(hours: float) -> str:
    return (DAY0 + dt.timedelta(hours=float(hours))).strftime("%Y-%m-%dT%H:%M")


def pick_demo_players(world, legs, now):
    df = world.pl.df
    recent = legs[(legs.t < now) & (legs.t >= now - 30 * 24)].groupby("player_id").slip_id.nunique()
    chosen = []
    for arch in ("pl_loyalist", "bet_builder", "goals_acca", "tennis", "racing", "us_sports"):
        c = df[(df.arch == arch) & (df.arch_w > 0.8) & (df.drift_day > 100) & (df.join_day == 0) &
               (df.churn_day > 100) & (world.pl.fav[:, 0] >= 0 if arch != "racing" else True)]
        c = c[c.player_id.map(recent).fillna(0).between(12, 60)]
        if len(c):
            chosen.append((int(c.player_id.iloc[0]), PERSONA[arch]))
    # a brand-new player: joined in the last few days with at most two bets
    n_all = legs[legs.t < now].groupby("player_id").slip_id.nunique()
    new = df[(df.join_day >= 85) & (df.player_id.map(n_all).fillna(0) <= 2) & (df.country == "UK")]
    if len(new):
        chosen.append((int(new.player_id.iloc[0]), "New player"))
    return chosen


def leg_json(eng: Engine, i: int, score=None, reasons=None):
    it = eng.items.iloc[i]
    ev = eng.events.iloc[it.event_id]
    out = dict(item_id=int(i), event_id=int(it.event_id), event=ev["name"], sport=it.sport, competition=it.comp,
               start=iso(it.start), market=MARKETS[it.market][1], selection=it.label, odds=round(float(it.odds), 2))
    if score is not None:
        out["score"] = round(float(score), 4)
    if reasons is not None:
        out["reasons"] = reasons
    return out


def reasons_from_contrib(contrib_row: np.ndarray) -> list:
    groups = []
    for g, fs in FEATURE_GROUPS.items():
        v = float(sum(contrib_row[FEATURES.index(f)] for f in fs))
        groups.append((g, v))
    groups.sort(key=lambda x: -x[1])
    return [dict(label=g, value=round(v, 3)) for g, v in groups[:4]]


def build_accas(eng, order, prof, p, n=2):
    """Fill accas from the ranked list: the player's usual leg count, legs inside their odds range."""
    L = eng.legs
    acc = L[(L.player_id == p) & (L.bet_type == "acca")].groupby("slip_id").size()
    k = int(np.clip(round(acc.mean()) if len(acc) else 3, 2, 6))
    mu, sd = prof["odds_mu"][p], prof["odds_sd"][p]
    lo, hi = np.exp(mu - 1.2 * sd), np.exp(mu + 1.2 * sd)
    used_ev, out = set(), []
    for _ in range(n):
        legs = []
        for i in order:
            e = eng.i_event[i]
            odds = np.exp(eng.i_logodds[i])
            if e in used_ev or not (lo <= odds <= hi):
                continue
            used_ev.add(e)
            legs.append(int(i))
            if len(legs) == k:
                break
        if len(legs) >= 2:
            out.append(dict(legs=[leg_json(eng, i) for i in legs], legs_count=len(legs),
                            combined_odds=round(float(np.prod(np.exp(eng.i_logodds[legs]))), 2)))
    return out


def build_bet_builders(eng, order, scores_by_item, n=2):
    """Same-game legs from the player's top football events, priced from the match's scoreline grid."""
    out, used_ev = [], set()
    it = eng.items
    for i in order:
        if eng.items.sport.iat[i] != "Football":
            continue
        e = eng.i_event[i]
        if e in used_ev:
            continue
        used_ev.add(e)
        ev = eng.events.iloc[e]
        grid = football_grid(ev.lam_h, ev.lam_a)
        cands = [j for j in np.where(eng.i_event == e)[0] if j in scores_by_item]
        cands.sort(key=lambda j: -scores_by_item[j])
        leg_mask = lambda j: football_leg_mask(it.market.iat[j], it.sel.iat[j])

        def joint(ls):
            m = np.ones_like(grid, dtype=bool)
            for j in ls:
                m &= leg_mask(j)
            return m

        legs = []
        for j in cands:
            if it.market.iat[j] in {it.market.iat[k] for k in legs}:
                continue
            trial = legs + [int(j)]
            p_new = grid[joint(trial)].sum()
            if p_new < 0.08 or p_new > 0.95 * grid[joint(legs)].sum():  # too unlikely, or adds nothing
                continue
            # drop any earlier leg the new one already implies (e.g. "Draw" once "1-1" is in)
            trial = [k for k in trial if k == j or not np.array_equal(joint([x for x in trial if x != k]),
                                                                       joint(trial))]
            legs = trial
            if len(legs) == 3:
                break
        mask = joint(legs)
        if len(legs) >= 2:
            p = float(grid[mask].sum())
            naive = float(np.prod(np.exp(eng.i_logodds[legs])))
            out.append(dict(event=ev["name"], competition=ev.comp, start=iso(ev.start),
                            legs=[leg_json(eng, j) for j in legs], legs_count=len(legs),
                            combined_odds=round(1 / (p * (1 + BB_MARGIN)), 2), naive_odds=round(naive, 2),
                            true_probability=round(p, 4)))
        if len(out) == n:
            break
    return out


def export_demo(world, legs, eng: Engine, model, best_w):
    now = 90 * 24 + 9.0
    prof = eng.profile(now)
    pool = eng.pool(now)
    week = np.where((eng.i_start > now) & (eng.i_start <= now + 7 * 24))[0]
    demo = pick_demo_players(world, legs, now)
    players_json = []
    for pid, persona in demo:
        P = np.array([pid])
        F = eng.features(prof, P, pool)
        from .engine import candidates
        cand = candidates(F, best_w)[0]
        ci = np.where(cand)[0]
        X = to_matrix(F, np.zeros(len(ci), dtype=int), ci)
        s_rank = model.predict(X, num_iteration=model.best_iteration)
        contrib = model.predict(X, num_iteration=model.best_iteration, pred_contrib=True)
        S_rank = np.full(len(pool), -np.inf)
        S_rank[ci] = s_rank
        sports_pool = eng.i_sport[pool]
        ev_pool = eng.i_event[pool]
        share = 0.7 * prof["sport_30"][pid] + 0.3 * prof["sport_7"][pid]
        n_hist = int(legs[(legs.player_id == pid) & (legs.t < now)].slip_id.nunique())
        quota = sport_quota(share) if n_hist >= 3 else None
        if quota:
            quota = dict(sorted(quota.items(), key=lambda kv: -kv[1]))

        variants = {}
        contrib_by_pos = {ci[k]: contrib[k] for k in range(len(ci))}
        for name, S in (("popular", popularity_score(F)[0]), ("rules", F["rules"][0]), ("model", S_rank)):
            top = ranked_events(S, ev_pool, sports_pool, k=10, quota=quota if name == "model" else None)
            singles = []
            for j in top:
                if name == "model":
                    rs = reasons_from_contrib(contrib_by_pos[j])
                elif name == "rules":
                    rs = [dict(label=lbl, value=round(float(v), 3)) for lbl, v in sorted([
                        ("Your sports", F["sport_30"][0, j]), ("Your competitions", 1.5 * F["comp_30"][0, j]),
                        ("Your markets", F["mkt_30"][0, j]), ("Your teams", 2 * F["team_30"][0, j] +
                                                             F["evteam_30"][0, j]),
                        ("Your odds range", 0.5 * F["band_30"][0, j])], key=lambda x: -x[1])[:3]]
                else:
                    rs = [dict(label="Popular right now", value=round(float(S[j]), 3))]
                singles.append(leg_json(eng, int(pool[j]), S[j], rs))
            order = [int(pool[j]) for j in np.argsort(-S) if np.isfinite(S[j])]
            scores_by_item = {int(pool[j]): float(S[j]) for j in range(len(pool)) if np.isfinite(S[j])}
            plays_football = n_hist < 3 or share[SPORTS.index("Football")] >= 0.1
            variants[name] = dict(singles=singles, accas=build_accas(eng, order, prof, pid),
                                  bet_builders=build_bet_builders(eng, order, scores_by_item) if plays_football
                                  else [])

        # favourites: teams in at least 5% of the player's recent bets
        tm = prof["team_30"][pid] + 0.5 * prof["evteam_30"][pid]
        fav_ids = [int(t) for t in np.argsort(-tm)[:3] if tm[t] >= 0.05]
        favourites, fav_live = [], []
        L = legs[(legs.player_id == pid) & (legs.t < now)]
        for t in fav_ids:
            team_name = world.cat.teams.name.iat[t]
            inv = (eng.i_home[L.item_id] == t) | (eng.i_away[L.item_id] == t)
            favourites.append(dict(name=team_name, sport=world.cat.teams.sport.iat[t],
                                   pct=round(100 * float(inv.mean()) if len(L) else 0, 1)))
            evs = sorted(set(eng.i_event[week[(eng.i_home[week] == t) | (eng.i_away[week] == t)]]))[:2]
            for e in evs:
                its = np.where(eng.i_event == e)[0]
                Fe = eng.features(prof, P, its)
                Xe = to_matrix(Fe, np.zeros(len(its), dtype=int), np.arange(len(its)))
                se = model.predict(Xe, num_iteration=model.best_iteration)
                # back the favourite or a neutral market, never the opponent
                ok = [k for k in range(len(its)) if eng.i_team[its[k]] in (-1, t)]
                k = max(ok, key=lambda k: se[k])
                fav_live.append(dict(team=team_name, **leg_json(eng, int(its[k]), se[k])))

        # profile and history
        slips = []
        for sid, g in L.sort_values("t").groupby("slip_id", sort=False):
            won = bool(eng.items.won.to_numpy()[g.item_id].all())
            slips.append(dict(placed=iso(g.t.iat[0]), bet_type=g.bet_type.iat[0], inplay=bool(g.inplay.iat[0]),
                              stake=float(g.stake.iat[0]), won=won,
                              odds=round(float(np.prod(np.exp(eng.i_logodds[g.item_id.to_numpy()]))), 2),
                              legs=[leg_json(eng, int(i)) for i in g.item_id]))
        slips = slips[-12:][::-1]
        favourites.sort(key=lambda f: -f["pct"])
        top = lambda arr, names, n: [dict(name=names[i], share=round(float(arr[i]), 3))
                                     for i in np.argsort(-arr)[:n] if arr[i] > 0.01]
        bt = L.groupby("slip_id").bet_type.first().value_counts(normalize=True)
        acc = L[L.bet_type == "acca"].groupby("slip_id").size()
        ip = L[L.inplay]
        row = world.pl.df.iloc[pid]
        players_json.append(dict(
            player_id=f"p{pid:04d}", persona=persona, country=row.country, site=row.site,
            hidden_profile=dict(archetype=PERSONA.get(row.arch, row.arch), secondary=PERSONA.get(row.arch2, row.arch2),
                                favourite_teams=[world.cat.teams.name.iat[t] for t in world.pl.fav[pid] if t >= 0]),
            bets_30d=int(L[L.t >= now - 30 * 24].slip_id.nunique()), bets_total=n_hist,
            preferences=dict(
                sports=top(prof["sport_30"][pid], SPORTS, 5),
                competitions=top(prof["comp_30"][pid], COMP_NAMES, 5),
                markets=top(prof["mkt_30"][pid], [MARKETS[m][1] + f" ({MARKETS[m][0]})" for m in MARKETS], 5),
                inplay_sports=[dict(name=s, share=round(float(v), 3)) for s, v in
                               (ip.item_id.map(lambda i: eng.items.sport.iat[i]).value_counts(normalize=True)
                                .items() if len(ip) else [])],
            ),
            ideal_slip=dict(
                sport_mix=[dict(name=SPORTS[k], slots=v) for k, v in (quota or {}).items()],
                bet_types={k: round(float(v), 3) for k, v in bt.items()},
                acca_legs=round(float(acc.mean()), 1) if len(acc) else None,
                odds_range=[round(float(np.exp(prof["odds_mu"][pid] - prof["odds_sd"][pid])), 2),
                            round(float(np.exp(prof["odds_mu"][pid] + prof["odds_sd"][pid])), 2)],
                inplay_share=round(float(L.groupby("slip_id").inplay.first().mean()), 3) if len(L) else 0.0,
            ),
            favourites=favourites, favourites_live=fav_live, recommendations=variants,
        ))
    return dict(now=iso(now), players=players_json)
