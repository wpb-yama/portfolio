"""Venue coordinates, time zones and roof corrections.

Keyed on the stadium *name*, not nflverse's stadium_id: the id follows the home
team, so a Jaguars game at Tottenham carries JAX00. Name variants of one ground
(naming-rights changes) map to the same entry.
"""
from __future__ import annotations

import math

import pandas as pd

# name -> (lat, lon, IANA tz)
_V = {
    "georgia dome": (33.758, -84.401, "America/New_York"),
    "mercedes-benz stadium": (33.755, -84.401, "America/New_York"),
    "m&t bank stadium": (39.278, -76.623, "America/New_York"),
    "gillette stadium": (42.091, -71.264, "America/New_York"),
    "highmark stadium": (42.774, -78.787, "America/New_York"),
    "bank of america stadium": (35.226, -80.853, "America/New_York"),
    "soldier field": (41.862, -87.617, "America/Chicago"),
    "paycor stadium": (39.095, -84.516, "America/New_York"),
    "huntington bank field": (41.506, -81.700, "America/New_York"),
    "at&t stadium": (32.748, -97.093, "America/Chicago"),
    "empower field at mile high": (39.744, -105.020, "America/Denver"),
    "ford field": (42.340, -83.046, "America/Detroit"),
    "deutsche bank park": (50.069, 8.645, "Europe/Berlin"),
    "allianz arena": (48.219, 11.625, "Europe/Berlin"),
    "lambeau field": (44.501, -88.062, "America/Chicago"),
    "nrg stadium": (29.685, -95.411, "America/Chicago"),
    "lucas oil stadium": (39.760, -86.164, "America/Indiana/Indianapolis"),
    "everbank stadium": (30.324, -81.637, "America/New_York"),
    "tottenham hotspur stadium": (51.604, -0.066, "Europe/London"),
    "arrowhead stadium": (39.049, -94.484, "America/Chicago"),
    "sofi stadium": (33.953, -118.339, "America/Los_Angeles"),
    "stubhub center": (33.864, -118.261, "America/Los_Angeles"),
    "los angeles memorial coliseum": (34.014, -118.288, "America/Los_Angeles"),
    "wembley stadium": (51.556, -0.280, "Europe/London"),
    "twickenham stadium": (51.456, -0.341, "Europe/London"),
    "bernabeu": (40.453, -3.688, "Europe/Madrid"),
    "melbourne cricket ground": (-37.820, 144.983, "Australia/Melbourne"),
    "estadio azteca": (19.303, -99.150, "America/Mexico_City"),
    "hard rock stadium": (25.958, -80.239, "America/New_York"),
    "u.s. bank stadium": (44.974, -93.258, "America/Chicago"),
    "tcf bank stadium": (44.976, -93.225, "America/Chicago"),
    "nissan stadium": (36.166, -86.771, "America/Chicago"),
    "superdome": (29.951, -90.081, "America/Chicago"),
    "metlife stadium": (40.814, -74.074, "America/New_York"),
    "oakland coliseum": (37.752, -122.201, "America/Los_Angeles"),
    "stade de france": (48.924, 2.360, "Europe/Paris"),
    "lincoln financial field": (39.901, -75.168, "America/New_York"),
    "state farm stadium": (33.528, -112.263, "America/Phoenix"),
    "acrisure stadium": (40.447, -80.016, "America/New_York"),
    "maracana stadium": (-22.912, -43.230, "America/Sao_Paulo"),
    "arena corinthians": (-23.545, -46.474, "America/Sao_Paulo"),
    "qualcomm stadium": (32.783, -117.120, "America/Los_Angeles"),
    "lumen field": (47.595, -122.332, "America/Los_Angeles"),
    "levi's stadium": (37.403, -121.970, "America/Los_Angeles"),
    "edward jones dome": (38.633, -90.188, "America/Chicago"),
    "raymond james stadium": (27.976, -82.503, "America/New_York"),
    "allegiant stadium": (36.091, -115.184, "America/Los_Angeles"),
    "northwest stadium": (38.908, -76.864, "America/New_York"),
}

_ALIASES = {
    "new era field": "highmark stadium", "ralph wilson stadium": "highmark stadium",
    "paul brown stadium": "paycor stadium", "firstenergy stadium": "huntington bank field",
    "sports authority field at mile high": "empower field at mile high",
    "fc bayern munich stadium": "allianz arena", "reliant stadium": "nrg stadium",
    "everbank field": "everbank stadium", "tiaa bank stadium": "everbank stadium",
    "tottenham stadium": "tottenham hotspur stadium",
    "geha field at arrowhead stadium": "arrowhead stadium", "estadio banorte": "estadio azteca", "azteca stadium": "estadio azteca",
    "sun life stadium": "hard rock stadium", "lp field": "nissan stadium",
    "mercedes-benz superdome": "superdome", "caesars superdome": "superdome",
    "o.co coliseum": "oakland coliseum", "oakland-alameda county coliseum": "oakland coliseum",
    "ring central coliseum": "oakland coliseum", "university of phoenix stadium": "state farm stadium",
    "heinz field": "acrisure stadium", "centurylink field": "lumen field",
    "fedexfield": "northwest stadium",
}

# nflverse roof labels that are wrong for these grounds (open-air stadiums tagged dome).
# The Bernabeu really has a retractable roof, so its "closed" is kept.
_ROOF_FIX = {"melbourne cricket ground": "outdoors", "stade de france": "outdoors", "allianz arena": "outdoors"}


def venue_key(name: str) -> str:
    k = (name or "").strip().lower()
    k = _ALIASES.get(k, k)
    if k not in _V:
        raise KeyError(f"unknown stadium: {name!r} - add it to venues._V")
    return k


def venue_table() -> pd.DataFrame:
    return pd.DataFrame(
        [(k, lat, lon, tz) for k, (lat, lon, tz) in _V.items()], columns=["venue", "lat", "lon", "tz"]
    ).set_index("venue")


def fix_roof(venue: str, roof: str) -> str:
    return _ROOF_FIX.get(venue, roof)


def haversine_km(lat1, lon1, lat2, lon2):
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))
