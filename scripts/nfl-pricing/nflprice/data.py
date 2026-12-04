"""nflverse loaders, cached to data/ as parquet.

Team codes: nflverse play-by-play uses today's franchise codes for every season,
but schedules keep the old ones (STL, SD, OAK). Everything here is mapped to
today's codes so ratings carry across relocations.
"""
from __future__ import annotations

from pathlib import Path

import nflreadpy as nfl
import pandas as pd
import polars as pl

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
DATA.mkdir(exist_ok=True)

FRANCHISE = {"STL": "LA", "SD": "LAC", "OAK": "LV"}

PBP_COLS = [
    "game_id", "season", "week", "season_type", "game_date", "posteam", "defteam",
    "home_team", "away_team", "play_type", "pass", "rush", "qb_dropback", "qb_scramble",
    "epa", "qb_epa", "success", "passer_id", "rusher_player_id", "receiver_player_id",
    "yards_gained", "air_yards", "touchdown", "pass_touchdown", "rush_touchdown",
    "complete_pass", "down", "wp",
]

FIRST_SEASON = 2012  # 2012-14 only warm up the ratings; features start in 2015


def schedules(refresh: bool = False) -> pd.DataFrame:
    f = DATA / "schedules.parquet"
    if refresh or not f.exists():
        nfl.load_schedules().filter(pl.col("season") >= FIRST_SEASON).write_parquet(f)
    s = pd.read_parquet(f)
    for c in ("home_team", "away_team"):
        s[c] = s[c].replace(FRANCHISE)
    s["gameday"] = pd.to_datetime(s["gameday"])
    s["kickoff_et"] = pd.to_datetime(s["gameday"].dt.strftime("%Y-%m-%d") + " " + s["gametime"].fillna("13:00"))
    s["kickoff_utc"] = (
        s["kickoff_et"].dt.tz_localize("America/New_York", nonexistent="shift_forward", ambiguous=False)
        .dt.tz_convert("UTC").dt.tz_localize(None)
    )
    s["played"] = s["home_score"].notna()
    return s.sort_values(["kickoff_utc", "game_id"]).reset_index(drop=True)


def pbp(seasons: list[int], refresh_current: int | None = None) -> pd.DataFrame:
    """Play-by-play, cached one season per file. `refresh_current` re-downloads that season."""
    frames = []
    for yr in seasons:
        f = DATA / f"pbp_{yr}.parquet"
        if not f.exists() or yr == refresh_current:
            p = nfl.load_pbp([yr])
            p.select([c for c in PBP_COLS if c in p.columns]).write_parquet(f)
        frames.append(pd.read_parquet(f))
    out = pd.concat(frames, ignore_index=True)
    for c in ("posteam", "defteam", "home_team", "away_team"):
        out[c] = out[c].replace(FRANCHISE)
    return out
