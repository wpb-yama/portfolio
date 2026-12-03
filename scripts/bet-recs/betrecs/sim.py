"""Synthetic bettors and their betting history.

Bets are drawn from hidden player tastes, not from any rule the engine uses:
sport/competition/market affinities, favourite teams, a latent taste vector
over teams (the signal collaborative filtering can find), a pull towards big
events, form-chasing, an odds comfort zone and noise. A third of players
drift to new interests part-way through, and some join late.
"""
from __future__ import annotations

from dataclasses import dataclass

import numpy as np
import pandas as pd

from .catalogue import COMP_NAMES, COMPS, COUNTRIES, COUNTRY_P, HIST_DAYS, MARKET_KEYS, MARKETS, SPORTS, \
    Catalogue, football_grid, football_leg_mask

K_LATENT = 6
LN = np.log

ARCHETYPES = {
    "pl_loyalist": dict(sports={"Football": 1}, comps={"Premier League": 5, "Championship": 1.5, "Champions League": 2},
                        markets={"fb_result": 5, "fb_btts": 1, "fb_ou25": 1, "fb_cs": 0.4},
                        bt=(0.6, 0.35, 0.05), legs=3, odds=2.2, crowd=0.4, fav=(1, 2), inplay=0.1, form=0.3, act=1.0),
    "goals_acca": dict(sports={"Football": 1},
                       comps={"Premier League": 2, "Championship": 1, "La Liga": 1.5, "Serie A": 1.2,
                              "Bundesliga": 1.5, "Champions League": 1.5},
                       markets={"fb_btts": 4, "fb_ou25": 4, "fb_result": 1},
                       bt=(0.15, 0.8, 0.05), legs=5, odds=1.8, crowd=0.3, fav=(0, 1), inplay=0.05, form=0.2, act=1.2),
    "bet_builder": dict(sports={"Football": 1}, comps={"Premier League": 3, "La Liga": 1.5, "Champions League": 3},
                        markets={"fb_result": 2, "fb_btts": 2, "fb_ou25": 2, "fb_cs": 1},
                        bt=(0.25, 0.1, 0.65), legs=3, odds=2.5, crowd=0.9, fav=(1, 2), inplay=0.1, form=0.3, act=1.0),
    "tennis": dict(sports={"Tennis": 1}, comps={"ATP Tour": 2, "WTA Tour": 1.5},
                   markets={"tn_winner": 4, "tn_sets": 2, "tn_games": 1.5},
                   bt=(0.75, 0.25, 0.0), legs=2, odds=1.7, crowd=0.2, fav=(1, 3), inplay=0.6, form=0.8, act=1.3),
    "racing": dict(sports={"Horse Racing": 1}, comps={"UK Racing": 2, "Irish Racing": 1.3}, markets={"hr_win": 1},
                   bt=(0.9, 0.1, 0.0), legs=2, odds=7.0, crowd=0.2, fav=(0, 0), inplay=0.0, form=0.0, act=1.4),
    "us_sports": dict(sports={"Basketball": 0.55, "Ice Hockey": 0.45}, comps={"NBA": 3, "EuroLeague": 0.5, "NHL": 2},
                      markets={"bb_money": 3, "bb_spread": 2.5, "bb_total": 2, "ih_money": 3, "ih_puck": 1.5,
                               "ih_total": 2},
                      bt=(0.55, 0.45, 0.0), legs=3, odds=1.9, crowd=0.3, fav=(1, 2), inplay=0.2, form=0.5, act=1.0),
    "casual": dict(sports={"Football": 0.8, "Tennis": 0.1, "Basketball": 0.1},
                   comps={"Premier League": 2, "Champions League": 4, "La Liga": 1},
                   markets={"fb_result": 4, "fb_btts": 1, "fb_cs": 0.5, "tn_winner": 2, "bb_money": 2},
                   bt=(0.7, 0.2, 0.1), legs=3, odds=1.9, crowd=2.0, fav=(0, 1), inplay=0.05, form=0.2, act=0.35),
    "all_rounder": dict(sports={"Football": 0.45, "Tennis": 0.15, "Basketball": 0.15, "Ice Hockey": 0.1,
                                "Horse Racing": 0.15}, comps={}, markets={},
                        bt=(0.5, 0.4, 0.1), legs=3, odds=2.5, crowd=0.6, fav=(1, 2), inplay=0.2, form=0.4, act=1.1),
    "longshot": dict(sports={"Football": 0.6, "Horse Racing": 0.25, "Tennis": 0.15}, comps={},
                     markets={"fb_cs": 4, "hr_win": 2, "tn_sets": 2, "fb_result": 1},
                     bt=(0.6, 0.4, 0.0), legs=4, odds=9.0, crowd=0.4, fav=(0, 1), inplay=0.1, form=0.2, act=0.9),
}
ARCH_NAMES = list(ARCHETYPES)
ARCH_P = np.array([0.14, 0.12, 0.1, 0.1, 0.1, 0.1, 0.16, 0.1, 0.08])

SPORT_IDX = {s: i for i, s in enumerate(SPORTS)}
COMP_IDX = {c: i for i, c in enumerate(COMP_NAMES)}
MKT_IDX = {m: i for i, m in enumerate(MARKET_KEYS)}
COMP_SPORT_IDX = np.array([SPORT_IDX[c[1]] for c in COMPS])
MKT_SPORT_IDX = np.array([SPORT_IDX[MARKETS[m][0]] for m in MARKET_KEYS])


def _taste(arch: dict, country: str, rng) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    sport = np.array([arch["sports"].get(s, 0.0) for s in SPORTS]) + 0.015
    comp = np.array([c[3][country] * arch["comps"].get(c[0], 1.0 if not arch["comps"] else 0.15) for c in COMPS])
    mkt = np.array([arch["markets"].get(m, 1.0 if not arch["markets"] else 0.08) for m in MARKET_KEYS])
    sport = rng.dirichlet(25 * sport / sport.sum())
    comp = comp * rng.lognormal(0, 0.35, len(comp))
    mkt = mkt * rng.lognormal(0, 0.35, len(mkt))
    # normalise competitions and markets within each sport
    for s in range(len(SPORTS)):
        comp[COMP_SPORT_IDX == s] /= comp[COMP_SPORT_IDX == s].sum()
        mkt[MKT_SPORT_IDX == s] /= mkt[MKT_SPORT_IDX == s].sum()
    return sport, comp, mkt


@dataclass
class Players:
    df: pd.DataFrame                 # player_id, country, site, arch, arch2, join_day, churn_day, drift_day, ...
    sport: np.ndarray                # [2, P, S]  (before / after drift)
    comp: np.ndarray                 # [2, P, C]
    mkt: np.ndarray                  # [2, P, M]
    fav: np.ndarray                  # [P, 3] team ids, -1 pad
    u: np.ndarray                    # [P, K]
    team_v: np.ndarray               # [T, K]


def _blend(a: dict, b: dict, w: float) -> dict:
    out = dict(a)
    for k in ("bt",):
        out[k] = tuple(w * x + (1 - w) * y for x, y in zip(a[k], b[k]))
    for k in ("legs", "odds", "crowd", "inplay", "form", "act"):
        out[k] = w * a[k] + (1 - w) * b[k]
    return out


def make_players(cat: Catalogue, rng: np.random.Generator, n: int = 3000) -> Players:
    teams = cat.teams
    rows, sport, comp, mkt, fav = [], np.zeros((2, n, len(SPORTS))), np.zeros((2, n, len(COMPS))), \
        np.zeros((2, n, len(MARKET_KEYS))), -np.ones((n, 3), dtype=int)
    for p in range(n):
        country = rng.choice(COUNTRIES, p=COUNTRY_P)
        a1 = rng.choice(ARCH_NAMES, p=ARCH_P)
        a2 = rng.choice(ARCH_NAMES, p=ARCH_P)
        w = rng.uniform(0.65, 0.95)
        A1, A2 = ARCHETYPES[a1], ARCHETYPES[a2]
        s1, c1, m1 = _taste(A1, country, rng)
        s2, c2, m2 = _taste(A2, country, rng)
        sport[0, p], comp[0, p], mkt[0, p] = w * s1 + (1 - w) * s2, w * c1 + (1 - w) * c2, w * m1 + (1 - w) * m2
        drift_day = int(rng.integers(25, 88)) if rng.random() < 0.33 else 10_000
        if drift_day < 10_000:
            a3 = rng.choice(ARCH_NAMES, p=ARCH_P)
            s3, c3, m3 = _taste(ARCHETYPES[a3], country, rng)
            sport[1, p], comp[1, p], mkt[1, p] = 0.4 * sport[0, p] + 0.6 * s3, 0.4 * comp[0, p] + 0.6 * c3, \
                0.4 * mkt[0, p] + 0.6 * m3
        else:
            a3 = ""
            sport[1, p], comp[1, p], mkt[1, p] = sport[0, p], comp[0, p], mkt[0, p]
        beh = _blend(A1, A2, w)
        # favourite teams: from liked competitions, weighted by fame (big clubs have more fans)
        nf = int(rng.integers(A1["fav"][0], A1["fav"][1] + 1))
        if nf:
            cw = comp[0, p] * sport[0, p][COMP_SPORT_IDX]
            tw = np.array([cw[COMP_IDX[c]] for c in teams.comp]) * (0.15 + teams.fame.to_numpy())
            tw[teams.comp.to_numpy() == "Champions League"] = 0
            fav[p, :nf] = rng.choice(len(teams), size=nf, replace=False, p=tw / tw.sum())
        late = rng.random() < 0.15
        rows.append(dict(
            player_id=p, country=country, site=rng.choice(["main", "partner"], p=[0.8, 0.2]),
            arch=a1, arch2=a2, arch_w=w, drift_arch=a3, drift_day=drift_day,
            join_day=int(rng.integers(30, HIST_DAYS)) if late else 0,
            churn_day=int(rng.integers(40, 140)) if rng.random() < 0.15 else 10_000,
            p_active=float(np.clip(rng.beta(2, 3) * beh["act"], 0.03, 0.95)),
            rate=float(rng.lognormal(0.2, 0.5)),
            p_single=beh["bt"][0], p_acca=beh["bt"][1], p_bb=beh["bt"][2],
            legs=beh["legs"], odds_mu=float(np.log(beh["odds"]) + rng.normal(0, 0.15)),
            odds_sd=float(rng.uniform(0.35, 0.7)), crowd=beh["crowd"] * rng.lognormal(0, 0.3),
            form=beh["form"] * rng.lognormal(0, 0.3), fav_w=float(rng.uniform(1.5, 3.0)),
            inplay=beh["inplay"], hour=float(rng.uniform(8, 22)),
        ))
    return Players(df=pd.DataFrame(rows), sport=sport, comp=comp, mkt=mkt, fav=fav,
                   u=rng.normal(0, 0.6, (n, K_LATENT)), team_v=rng.normal(0, 0.6, (len(teams), K_LATENT)))


def team_form_table(cat: Catalogue) -> np.ndarray:
    """form[day, team] = win share over the team's last 5 results that finished before that day (0.5 if none)."""
    it = cat.items
    head = it[it.market.isin(["fb_result", "tn_winner", "bb_money", "ih_money"])]
    res = []
    for eid, g in head.groupby("event_id", sort=False):
        start = g.start.iat[0]
        for _, r in g.iterrows():
            if r.sel_team >= 0:
                draw = (g.market.iat[0] == "fb_result") and g[g.sel == "draw"].won.any()
                res.append((start + 2.5, r.sel_team, 0.5 if draw else float(r.won)))
    res.sort()
    T = len(cat.teams)
    days = int(cat.events.day.max()) + 2
    form = np.full((days, T), 0.5)
    hist: list[list[float]] = [[] for _ in range(T)]
    j = 0
    for d in range(days):
        while j < len(res) and res[j][0] < d * 24:
            hist[res[j][1]].append(res[j][2])
            j += 1
        for t in range(T):
            if hist[t]:
                form[d, t] = float(np.mean(hist[t][-5:]))
    return form


class World:
    """Catalogue + players + the hidden utility function bettors choose with."""

    def __init__(self, cat: Catalogue, pl: Players, form: np.ndarray):
        self.cat, self.pl, self.form = cat, pl, form
        it = cat.items
        self.i_sport = it.sport.map(SPORT_IDX).to_numpy()
        self.i_comp = it.comp.map(COMP_IDX).to_numpy()
        self.i_mkt = it.market.map(MKT_IDX).to_numpy()
        self.i_team = it.sel_team.to_numpy()
        self.i_home = it.home.to_numpy()
        self.i_away = it.away.to_numpy()
        self.i_start = it.start.to_numpy()
        self.i_event = it.event_id.to_numpy()
        self.i_logodds = np.log(it.odds.to_numpy())
        app = it.appeal.to_numpy()
        self.i_appeal = (app - app.mean()) / app.std()
        nsel = it.groupby(["event_id", "market"]).item_id.transform("count").to_numpy()
        self.i_lognsel = np.log(nsel)

    def utility(self, players: np.ndarray, items: np.ndarray, t: float) -> np.ndarray:
        """Deterministic utility [len(players), len(items)] at time t (hours)."""
        P = self.pl
        df = P.df.iloc[players]
        day = int(t // 24)
        drifted = (df.drift_day.to_numpy() <= day).astype(int)
        sp = P.sport[drifted, players]          # [p, S]
        cp = P.comp[drifted, players]
        mk = P.mkt[drifted, players]
        s, c, m = self.i_sport[items], self.i_comp[items], self.i_mkt[items]
        U = LN(sp[:, s] + 1e-9) + LN(cp[:, c] + 1e-9) + LN(mk[:, m] + 1e-9) - self.i_lognsel[items]
        # latent taste over teams
        UV = P.u[players] @ P.team_v.T                          # [p, T]
        team, home, away = self.i_team[items], self.i_home[items], self.i_away[items]
        has_t = team >= 0
        has_ev = home >= 0
        lat = np.zeros((len(players), len(items)))
        lat[:, has_t] = UV[:, team[has_t]]
        both = has_ev & ~has_t
        lat[:, both] = 0.5 * (UV[:, home[both]] + UV[:, away[both]])
        U += lat
        # favourite teams
        fav = P.fav[players]                                     # [p, 3]
        is_fav_sel = (team[None, :, None] == fav[:, None, :]).any(-1) & has_t[None, :]
        fav_in_ev = ((home[None, :, None] == fav[:, None, :]) | (away[None, :, None] == fav[:, None, :])).any(-1) \
            & has_ev[None, :]
        against = fav_in_ev & has_t[None, :] & ~is_fav_sel
        neutral = fav_in_ev & ~has_t[None, :]
        fw = df.fav_w.to_numpy()[:, None]
        U += fw * is_fav_sel - fw * against + 0.6 * fw * neutral
        # crowd, form, odds comfort zone, how soon it starts
        U += df.crowd.to_numpy()[:, None] * self.i_appeal[items][None, :]
        f = np.where(has_t, self.form[min(day, self.form.shape[0] - 1), np.maximum(team, 0)] - 0.5, 0.0)
        U += df.form.to_numpy()[:, None] * 2.5 * f[None, :]
        z = (self.i_logodds[items][None, :] - df.odds_mu.to_numpy()[:, None]) / df.odds_sd.to_numpy()[:, None]
        U += -0.5 * z ** 2
        U += -0.015 * np.clip(self.i_start[items] - t, 0, None)[None, :]
        return U


def simulate_bets(world: World, rng: np.random.Generator, days: range) -> pd.DataFrame:
    cat, P = world.cat, world.pl
    df = P.df
    it = cat.items
    legs = []
    slip_id = 0
    start = world.i_start
    fb = it.sport.to_numpy() == "Football"
    for day in days:
        active = df[(df.join_day <= day) & (df.churn_day > day)]
        active = active[rng.random(len(active)) < active.p_active.to_numpy()]
        if active.empty:
            continue
        pids = active.player_id.to_numpy()
        pool = np.where((start > day * 24 - 2) & (start <= day * 24 + 72))[0]
        U = world.utility(pids, pool, day * 24 + 12)
        for row_i, pid in enumerate(pids):
            r = active.iloc[row_i]
            t = day * 24 + float(np.clip(r.hour + rng.normal(0, 1.5), 0, 23.9))
            n_slips = max(1, rng.poisson(r.rate))
            u_p = U[row_i]
            for _ in range(n_slips):
                g = u_p + rng.gumbel(size=len(pool))
                inplay = rng.random() < r.inplay
                if inplay:
                    ok = (start[pool] > t - 1.75) & (start[pool] <= t)
                    if not ok.any():
                        inplay = False
                if not inplay:
                    ok = (start[pool] > t) & (start[pool] <= t + 48)
                if not ok.any():
                    continue
                g = np.where(ok, g, -np.inf)
                bt = rng.choice(["single", "acca", "betbuilder"], p=[r.p_single, r.p_acca, r.p_bb])
                if inplay:
                    bt = "single"
                order = np.argsort(-g)
                chosen = []
                if bt == "single":
                    chosen = [pool[order[0]]]
                elif bt == "acca":
                    k = int(np.clip(rng.poisson(r.legs - 2) + 2, 2, 8))
                    seen = set()
                    for o in order:
                        if not np.isfinite(g[o]):
                            break
                        e = world.i_event[pool[o]]
                        if e not in seen:
                            seen.add(e)
                            chosen.append(pool[o])
                            if len(chosen) == k:
                                break
                    if len(chosen) < 2:
                        bt, chosen = "single", [pool[order[0]]]
                else:
                    gf = np.where(fb[pool], g, -np.inf)
                    if not np.isfinite(gf.max()):
                        bt, chosen = "single", [pool[order[0]]]
                    else:
                        e = world.i_event[pool[np.argmax(gf)]]
                        ev_idx = np.where(world.i_event[pool] == e)[0]
                        ev_idx = ev_idx[np.argsort(-g[ev_idx])]
                        m_target = int(rng.integers(2, 5))
                        mk_seen = set()
                        ev_row = cat.events.iloc[e]
                        grid = football_grid(ev_row.lam_h, ev_row.lam_a)
                        mask = np.ones_like(grid, dtype=bool)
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
                            bt = "single"
                            chosen = chosen[:1] or [pool[order[0]]]
                stake = float(np.round(rng.lognormal(np.log(8), 0.8), 2))
                for c in chosen:
                    legs.append((slip_id, pid, t, int(c), int(world.i_event[c]), bt, inplay, stake))
                slip_id += 1
    out = pd.DataFrame(legs, columns=["slip_id", "player_id", "t", "item_id", "event_id", "bet_type", "inplay",
                                      "stake"])
    return out
