"""Kickoff weather from Open-Meteo (free, no key), one cached call per venue and season.

Source by season:
- 2022 on: the Historical Forecast API, i.e. forecasts as they were issued, so the
  price only uses what a trader could have known.
- Before 2022 that API has no data, so ERA5 reanalysis (what actually happened) is
  used. Training on actuals and serving on forecasts is a mild skew; it's noted in
  the README.

Indoor games (dome, closed roof) need no weather: the features set them to neutral.
"""
from __future__ import annotations

import json
import time

import pandas as pd
import requests

from .data import DATA

CACHE = DATA / "weather"
CACHE.mkdir(exist_ok=True)
HOURLY = "temperature_2m,wind_speed_10m,wind_gusts_10m,precipitation,snowfall"
FORECAST_FROM = 2022


def _url(season: int) -> str:
    if season >= FORECAST_FROM:
        return "https://historical-forecast-api.open-meteo.com/v1/forecast"
    return "https://archive-api.open-meteo.com/v1/archive"


def _fetch(venue, season, lat, lon, start: pd.Timestamp, end: pd.Timestamp) -> pd.DataFrame:
    """Hourly weather for one venue across one season's game dates (one call, cached)."""
    f = CACHE / f"{venue.replace(' ', '_').replace('/', '')}_{season}.json"
    if f.exists():
        js = json.loads(f.read_text())
    else:
        params = {
            "latitude": lat, "longitude": lon, "hourly": HOURLY, "timezone": "UTC",
            "start_date": start.strftime("%Y-%m-%d"), "end_date": (end + pd.Timedelta(days=1)).strftime("%Y-%m-%d"),
            "temperature_unit": "fahrenheit", "wind_speed_unit": "mph", "precipitation_unit": "mm",
        }
        for attempt in range(8):
            try:
                r = requests.get(_url(season), params=params, timeout=120)
            except requests.exceptions.RequestException:
                time.sleep(15 * (attempt + 1))
                continue
            if r.status_code == 429:
                time.sleep(60 * (attempt + 1))
                continue
            r.raise_for_status()
            js = r.json()
            f.write_text(json.dumps(js))
            time.sleep(1.0)
            break
        else:
            raise RuntimeError(f"could not fetch weather for {venue} {season}")
    h = pd.DataFrame(js["hourly"])
    h["time"] = pd.to_datetime(h["time"])
    return h


def kickoff_weather(games: pd.DataFrame, venues: pd.DataFrame, log=print) -> pd.DataFrame:
    """games needs game_id, season, venue, kickoff_utc, indoor. Returns one row per outdoor game:
    mean over the kickoff hour and the next three (about the length of a game)."""
    rows = []
    todo = games[~games["indoor"]]
    groups = list(todo.groupby(["venue", "season"]))
    for i, ((venue, season), gs) in enumerate(groups):
        v = venues.loc[venue]
        h = _fetch(venue, season, v.lat, v.lon, gs["kickoff_utc"].min().normalize(), gs["kickoff_utc"].max().normalize())
        for g in gs.itertuples(index=False):
            k0 = g.kickoff_utc.floor("h")
            w = h[(h["time"] >= k0) & (h["time"] <= k0 + pd.Timedelta(hours=3))]
            rows.append({
                "game_id": g.game_id,
                "temp_f": w["temperature_2m"].mean(),
                "wind_mph": w["wind_speed_10m"].mean(),
                "gust_mph": w["wind_gusts_10m"].mean(),
                "precip_mm": w["precipitation"].sum(),
                "snow_cm": w["snowfall"].sum(),
                "wx_source": "forecast" if season >= FORECAST_FROM else "era5",
            })
        if (i + 1) % 50 == 0:
            log(f"weather {i + 1}/{len(groups)} venue-seasons")
    return pd.DataFrame(rows)


LIVE_URL = "https://api.open-meteo.com/v1/forecast"  # up to 16 days ahead


def live_forecast(games: pd.DataFrame, venues: pd.DataFrame) -> pd.DataFrame:
    """Forecast as issued now, for upcoming outdoor games (forward pricing). Not cached: each call
    fetches the current forecast, and every row records when it was fetched."""
    rows = []
    fetched = pd.Timestamp.now(tz="UTC").tz_localize(None)
    for g in games[~games["indoor"]].itertuples(index=False):
        v = venues.loc[g.venue]
        k0 = g.kickoff_utc.floor("h")
        r = requests.get(LIVE_URL, timeout=60, params={
            "latitude": v.lat, "longitude": v.lon, "hourly": HOURLY, "timezone": "UTC",
            "start_date": k0.strftime("%Y-%m-%d"), "end_date": (k0 + pd.Timedelta(hours=4)).strftime("%Y-%m-%d"),
            "temperature_unit": "fahrenheit", "wind_speed_unit": "mph", "precipitation_unit": "mm",
        })
        r.raise_for_status()
        h = pd.DataFrame(r.json()["hourly"])
        h["time"] = pd.to_datetime(h["time"])
        w = h[(h["time"] >= k0) & (h["time"] <= k0 + pd.Timedelta(hours=3))].dropna()
        if len(w) < 4:
            raise RuntimeError(f"no full forecast window for {g.game_id} at {g.venue} ({len(w)} hours)")
        rows.append({"game_id": g.game_id, "temp_f": w["temperature_2m"].mean(),
                     "wind_mph": w["wind_speed_10m"].mean(), "gust_mph": w["wind_gusts_10m"].mean(),
                     "precip_mm": w["precipitation"].sum(), "snow_cm": w["snowfall"].sum(),
                     "wx_source": "live_forecast", "wx_fetched_utc": fetched})
        time.sleep(0.5)
    return pd.DataFrame(rows)


def venue_elevation(venues: pd.DataFrame) -> pd.Series:
    """Elevation per venue from Open-Meteo's elevation API (one call)."""
    f = CACHE / "_elevation.json"
    if not f.exists():
        r = requests.get("https://api.open-meteo.com/v1/elevation", timeout=60, params={
            "latitude": ",".join(str(x) for x in venues["lat"]),
            "longitude": ",".join(str(x) for x in venues["lon"]),
        })
        r.raise_for_status()
        f.write_text(json.dumps(dict(zip(venues.index, r.json()["elevation"]))))
    return pd.Series(json.loads(f.read_text()))
