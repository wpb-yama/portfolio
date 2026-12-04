"""Point-in-time team and quarterback ratings.

Team ratings are frozen at the end of the previous week: for each (season, week)
a weighted ridge regression is fitted on earlier games only,

    stat(offense T vs defense O) = mean + off_T + def_O + home * is_home,

so every rating is opponent-adjusted and shrunk toward league average. Older games
are down-weighted by age (the off-season gap regresses last year's ratings).

QB ratings are EPA per dropback with the same age decay, shrunk toward a below-average
prior so a backup with few dropbacks rates as a backup.
"""
from __future__ import annotations

import numpy as np
import pandas as pd
from sklearn.linear_model import Ridge

TARGETS = ["points", "epa_play", "pass_epa", "rush_epa", "success", "plays", "pass_rate"]
HALF_LIFE_DAYS = 240
WINDOW_SEASONS = 3
ALPHA = 6.0

QB_HALF_LIFE_DAYS = 365
QB_PRIOR = -0.10   # EPA/dropback of an unknown QB (league average is about +0.05)
QB_PRIOR_N = 150   # prior strength in dropbacks


def team_games(pbp: pd.DataFrame, sched: pd.DataFrame) -> pd.DataFrame:
    """One row per (game, offense) with per-play stats and points scored."""
    p = pbp[(pbp["season_type"].isin(["REG", "POST"])) & pbp["epa"].notna()
            & ((pbp["pass"] == 1) | (pbp["rush"] == 1)) & pbp["posteam"].notna()].copy()
    p["is_db"] = p["qb_dropback"] == 1
    p["is_rush"] = (p["rush"] == 1) & ~p["is_db"]
    agg = p.groupby(["game_id", "posteam", "defteam"]).apply(
        lambda d: pd.Series({
            "epa_play": d["epa"].mean(),
            "pass_epa": d.loc[d["is_db"], "epa"].mean(),
            "rush_epa": d.loc[d["is_rush"], "epa"].mean(),
            "success": d["success"].mean(),
            "plays": float(len(d)),
            "pass_rate": d["is_db"].mean(),
        }), include_groups=False,
    ).reset_index()
    s = sched[sched["played"]][["game_id", "season", "week", "gameday", "home_team", "away_team",
                                 "home_score", "away_score", "location"]]
    agg = agg.merge(s, on="game_id", how="inner")
    agg["is_home"] = ((agg["posteam"] == agg["home_team"]) & (agg["location"] != "Neutral")).astype(float)
    agg["points"] = np.where(agg["posteam"] == agg["home_team"], agg["home_score"], agg["away_score"]).astype(float)
    return agg.rename(columns={"posteam": "off", "defteam": "def"})


def weekly_team_ratings(tg: pd.DataFrame, sched: pd.DataFrame, first_season: int = 2015) -> pd.DataFrame:
    """Ratings as known before each (season, week) slot. Long format: season, week, team, target, off, def,
    plus per-slot intercept ('mean') and home coefficient ('hfa') rows with team == '_'."""
    teams = sorted(set(tg["off"]) | set(tg["def"]))
    ti = {t: i for i, t in enumerate(teams)}
    n = len(teams)
    tg = tg.assign(slot=tg["season"] * 100 + tg["week"])
    slots = (sched[sched["season"] >= first_season].groupby(["season", "week"])["gameday"].min().reset_index())
    out = []
    for r in slots.itertuples(index=False):
        slot = r.season * 100 + r.week
        d = tg[(tg["slot"] < slot) & (tg["season"] >= r.season - WINDOW_SEASONS)]
        age = (r.gameday - d["gameday"]).dt.days.to_numpy()
        w = 0.5 ** (age / HALF_LIFE_DAYS)
        X = np.zeros((len(d), 2 * n + 1))
        X[np.arange(len(d)), d["off"].map(ti).to_numpy()] = 1
        X[np.arange(len(d)), n + d["def"].map(ti).to_numpy()] = 1
        X[:, -1] = d["is_home"].to_numpy()
        for t in TARGETS:
            y = d[t].to_numpy()
            ok = ~np.isnan(y)
            m = Ridge(alpha=ALPHA).fit(X[ok], y[ok], sample_weight=w[ok])
            c = m.coef_
            out.append(pd.DataFrame({"season": r.season, "week": r.week, "team": teams, "target": t,
                                     "off": c[:n], "def": c[n:2 * n]}))
            out.append(pd.DataFrame({"season": [r.season], "week": [r.week], "team": ["_"], "target": [t],
                                     "off": [m.intercept_], "def": [c[-1]]}))
    return pd.concat(out, ignore_index=True)


def qb_ratings(pbp: pd.DataFrame, sched: pd.DataFrame) -> pd.DataFrame:
    """Rating of each game's starting QBs, using only that QB's earlier games.
    Also the rating of the team's previous-game starter, so a QB change shows up as a delta."""
    p = pbp[(pbp["qb_dropback"] == 1) & pbp["qb_epa"].notna() & pbp["passer_id"].notna()
            & pbp["season_type"].isin(["REG", "POST"])]
    qg = p.groupby(["passer_id", "game_id"]).agg(db=("qb_epa", "size"), epa=("qb_epa", "sum")).reset_index()
    qg = qg.merge(sched[["game_id", "gameday"]], on="game_id").sort_values("gameday")
    hist = {qb: (g["gameday"].to_numpy(), g["db"].to_numpy(float), g["epa"].to_numpy(float))
            for qb, g in qg.groupby("passer_id")}

    def rating(qb, day):
        if qb is None or (isinstance(qb, float) and np.isnan(qb)) or qb not in hist:
            return QB_PRIOR, 0.0
        days, db, epa = hist[qb]
        k = days < np.datetime64(day)
        if not k.any():
            return QB_PRIOR, 0.0
        w = 0.5 ** ((np.datetime64(day) - days[k]).astype("timedelta64[D]").astype(float) / QB_HALF_LIFE_DAYS)
        sdb, sepa = (w * db[k]).sum(), (w * epa[k]).sum()
        return (sepa + QB_PRIOR * QB_PRIOR_N) / (sdb + QB_PRIOR_N), sdb

    s = sched.sort_values("kickoff_utc")
    prev_starter: dict[str, str] = {}
    rows = []
    for g in s.itertuples(index=False):
        row = {"game_id": g.game_id}
        for side in ("home", "away"):
            team, qb = getattr(g, f"{side}_team"), getattr(g, f"{side}_qb_id")
            r, n = rating(qb, g.gameday)
            pr, _ = rating(prev_starter.get(team), g.gameday)
            row[f"{side}_qb"] = r
            row[f"{side}_qb_n"] = n
            row[f"{side}_qb_delta"] = r - pr if team in prev_starter else 0.0
            if isinstance(qb, str):
                prev_starter[team] = qb
        rows.append(row)
    return pd.DataFrame(rows)
