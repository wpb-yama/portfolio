"""One row per game with venue, roof, travel, time-zone and rest context."""
from __future__ import annotations

from zoneinfo import ZoneInfo

import numpy as np
import pandas as pd

from .venues import fix_roof, haversine_km, venue_key, venue_table

CONTEXT_FROM = 2014  # venue table covers 2014 on


def _utc_offset_h(tz: str, when: pd.Timestamp) -> float:
    return when.to_pydatetime().replace(tzinfo=ZoneInfo("UTC")).astimezone(ZoneInfo(tz)).utcoffset().total_seconds() / 3600


def build_games(sched: pd.DataFrame) -> pd.DataFrame:
    g = sched[sched["season"] >= CONTEXT_FROM].copy()
    vt = venue_table()
    g["venue"] = g["stadium"].map(venue_key)
    g["roof"] = [fix_roof(v, r) for v, r in zip(g["venue"], g["roof"])]
    # nflverse leaves retractable roofs blank until the game is played: assume the venue's usual status for
    # that month in earlier games (only unplayed games are ever blank)
    month = g["gameday"].dt.month
    usual = g[g["roof"].notna()].groupby([g["venue"], month])["roof"].agg(lambda s: s.mode().iloc[0])
    blank = g["roof"].isna()
    g["roof_assumed"] = blank
    g.loc[blank, "roof"] = [usual.get((v, m), "closed") for v, m in zip(g.loc[blank, "venue"], month[blank])]
    g["indoor"] = g["roof"].isin(["dome", "closed"])
    g["neutral"] = (g["location"] == "Neutral").astype(int)
    g["grass"] = g["surface"].fillna("").str.strip().str.lower().eq("grass").astype(int)

    # each team's usual home ground per season (mode of its non-neutral home games)
    home = g[g["neutral"] == 0].groupby(["season", "home_team"])["venue"].agg(lambda s: s.mode().iloc[0])
    def base(season, team):
        if (season, team) in home.index:
            return home.loc[(season, team)]
        return home.xs(team, level=1).iloc[-1]  # fallback: latest known

    for side in ("home", "away"):
        bases = [base(s, t) for s, t in zip(g["season"], g[f"{side}_team"])]
        km, tzd = [], []
        for b, v, k in zip(bases, g["venue"], g["kickoff_utc"]):
            B, V = vt.loc[b], vt.loc[v]
            km.append(haversine_km(B.lat, B.lon, V.lat, V.lon))
            tzd.append(_utc_offset_h(V.tz, k) - _utc_offset_h(B.tz, k))
        g[f"{side}_travel_km"] = km
        g[f"{side}_tz_shift"] = tzd  # + means the team travelled east
        g[f"{side}_base"] = bases
        # local kickoff on the team's body clock, in hours
        g[f"{side}_body_clock"] = [
            (k + pd.Timedelta(hours=_utc_offset_h(vt.loc[b].tz, k))).hour
            + (k + pd.Timedelta(hours=_utc_offset_h(vt.loc[b].tz, k))).minute / 60
            for b, k in zip(bases, g["kickoff_utc"])
        ]
    g["playoff"] = (g["game_type"] != "REG").astype(int)
    g["rest_diff"] = g["home_rest"] - g["away_rest"]
    return g.reset_index(drop=True)


def devig_two_way(odds_a: pd.Series, odds_b: pd.Series) -> pd.Series:
    """American odds -> probability of side a with the margin removed proportionally."""
    def imp(o):
        o = o.astype(float)
        return np.where(o < 0, -o / (-o + 100), 100 / (o + 100))
    pa, pb = imp(odds_a), imp(odds_b)
    return pd.Series(pa / (pa + pb), index=odds_a.index)
