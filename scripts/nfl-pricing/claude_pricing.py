"""Claude prices the 2026 games (weeks 1-12) and their props from a pre-kickoff information packet.

Two modes, the same games:
- independent: Claude sees only the packet (no model numbers, no market lines);
- adjuster:    Claude also sees the ML model's numbers and adjusts them.

Every 2026 game post-dates Claude Opus 5.5's training cutoff (June 2026), and the packet holds
only what was known before kickoff: season-to-date results and stats, the injury report,
announced starters, venue, rest, travel and the weather forecast. No web tools.

    .venv/Scripts/python.exe claude_pricing.py build     # write request files and print a size estimate
    .venv/Scripts/python.exe claude_pricing.py smoke [effort]  # one game per mode, synchronously: tokens and cost
    .venv/Scripts/python.exe claude_pricing.py submit    # send both modes as Message Batches (50% price)
    .venv/Scripts/python.exe claude_pricing.py collect   # download results when the batches have ended

Credentials: `ant auth login` (or set ANTHROPIC_API_KEY).
"""
from __future__ import annotations

import json
import sys

import nflreadpy as nfl
import numpy as np
import pandas as pd

import run_game as rg
from nflprice.data import DATA, FRANCHISE, schedules
from nflprice.game_model import MarginDist
from nflprice.props import player_weeks

OUT = DATA / "claude"
OUT.mkdir(exist_ok=True)
MODEL = "claude-opus-5-5"
SEASON, LAST_WEEK = 2026, 12
MODES = ("independent", "adjuster")

SYSTEM = """You are an NFL trader setting prices for one game before kickoff.

You get an information packet that is complete as of kickoff: each team's results and stats so far this season, \
the injury report, the starting quarterbacks, the venue, rest, travel and the weather forecast. Price from the \
packet and your general football knowledge. The game has not been played; do not guess at or rely on any \
knowledge of its result.

Return probabilities that would be well calibrated over many games: a 60% price should win 60% of the time. \
Avoid extreme probabilities unless the packet clearly supports them.

For the game, give the home team's win probability, the expected home margin (home points minus away points) \
and the expected total points. For each listed prop, give your projection (the expected value of the stat) and \
the probability the player goes over the stated line (for anytime TD, the probability of scoring at least one \
rushing or receiving touchdown). Every player listed under props is active for this game (inactives are \
announced before kickoff), so an injury tag on a listed player means he plays, possibly limited. Return every \
prop key exactly as given. Keep notes to two sentences on what moved \
your prices most."""

ADJUSTER_NOTE = """

The packet also includes a statistical model's prices. The model knows team strength, quarterback quality, rest, \
travel and weather, but it does not read injury reports beyond the starting quarterback, and it cannot judge news. \
Start from the model's numbers and adjust them where the packet gives you a reason to."""

SCHEMA = {
    "type": "object",
    "properties": {
        "game": {
            "type": "object",
            "properties": {
                "home_win_prob": {"type": "number"},
                "expected_home_margin": {"type": "number"},
                "expected_total": {"type": "number"},
                "notes": {"type": "string"},
            },
            "required": ["home_win_prob", "expected_home_margin", "expected_total", "notes"],
            "additionalProperties": False,
        },
        "props": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {"key": {"type": "string"}, "projection": {"type": "number"},
                               "p_over": {"type": "number"}},
                "required": ["key", "projection", "p_over"],
                "additionalProperties": False,
            },
        },
    },
    "required": ["game", "props"],
    "additionalProperties": False,
}

MARKET_LABEL = {"pass_yds": "passing yards", "rush_yds": "rushing yards", "rec_yds": "receiving yards",
                "receptions": "receptions", "anytime_td": "anytime TD"}
# props priced per team, by the player's form line (largest first)
PER_TEAM = {"pass_yds": 1, "rush_yds": 2, "rec_yds": 3, "receptions": 3, "anytime_td": 4}


def _team_season_lines(sched, tg, team, before):
    """Season-to-date results and per-game stats for one team, games before `before` only."""
    s = sched[(sched.season == SEASON) & sched.played & (sched.kickoff_utc < before)
              & ((sched.home_team == team) | (sched.away_team == team))]
    res = []
    for g in s.itertuples():
        home = g.home_team == team
        us, them = (g.home_score, g.away_score) if home else (g.away_score, g.home_score)
        opp = g.away_team if home else g.home_team
        res.append(f"wk{g.week} {'vs' if home else '@'} {opp} {'W' if us > them else 'L' if us < them else 'T'} {int(us)}-{int(them)}")
    t = tg[(tg.season == SEASON) & tg.game_id.isin(s.game_id)]
    off = t[t.off == team]
    dfn = t[t["def"] == team]
    stats = {}
    if len(off):
        stats = {
            "points_per_game": round(off.points.mean(), 1),
            "points_allowed_per_game": round(dfn.points.mean(), 1) if len(dfn) else None,
            "off_epa_per_play": round(off.epa_play.mean(), 3),
            "def_epa_per_play_allowed": round(dfn.epa_play.mean(), 3) if len(dfn) else None,
            "off_pass_epa": round(off.pass_epa.mean(), 3),
            "off_rush_epa": round(off.rush_epa.mean(), 3),
            "plays_per_game": round(off.plays.mean(), 1),
            "pass_rate": round(off.pass_rate.mean(), 3),
        }
    return res, stats


def _player_log(pw, pid, before, n=5):
    d = pw[(pw.player_id == pid) & (pw.kickoff_utc < before)].tail(n)
    cols = ["season", "week", "attempts", "passing_yards", "carries", "rushing_yards", "targets", "receptions",
            "receiving_yards", "tds"]
    return [{c: (int(v) if c in ("season", "week") else round(float(v), 1)) for c, v in zip(cols, r)}
            for r in d[cols].itertuples(index=False)]


def build_packets():
    sched = schedules()
    games = rg.build(False)
    g26 = games[(games.season == SEASON) & (games.week <= LAST_WEEK) & games.played].copy()
    tg = pd.read_parquet(DATA / "team_games.parquet")
    gp = pd.read_parquet(DATA / "game_preds.parquet").set_index("game_id")
    gr = json.loads((DATA / "game_results.json").read_text())["+venue/weather"]
    md = MarginDist(gr["sigma_margin"], np.array(gr["weights"]))
    pp = pd.read_parquet(DATA / "props_preds.parquet")
    pp = pp[pp.season == SEASON]
    pw = player_weeks().merge(sched[["game_id", "kickoff_utc"]], on="game_id").sort_values("kickoff_utc")
    inj = nfl.load_injuries([SEASON]).to_pandas()
    inj["team"] = inj["team"].replace(FRANCHISE)
    inj = inj[inj.report_status.isin(["Out", "Doubtful", "Questionable"])]

    packets = []
    for g in g26.itertuples():
        before = g.kickoff_utc
        local = before + pd.Timedelta(hours=rg_venue_offset(g.venue, before))
        teams = {}
        for side in ("home", "away"):
            team = getattr(g, f"{side}_team")
            res, stats = _team_season_lines(sched, tg, team, before)
            ir = inj[(inj.team == team) & (inj.week == g.week)]
            teams[side] = {
                "team": team,
                "starting_qb": getattr(g, f"{side}_qb_name"),
                "results_this_season": res,
                "season_stats": stats,
                "rest_days": getattr(g, f"{side}_rest"),
                "travel_km": round(getattr(g, f"{side}_travel_km")),
                "time_zones_crossed": getattr(g, f"{side}_tz_shift"),
                "injury_report": [f"{r.full_name} ({r.position}) {r.report_status} - {r.report_primary_injury}"
                                  for r in ir.itertuples()],
            }
        packet = {
            "game_id": g.game_id,
            "week": int(g.week),
            "kickoff_local": local.strftime("%a %Y-%m-%d %H:%M"),
            "venue": f"{sched.loc[sched.game_id == g.game_id, 'stadium'].iloc[0]}"
                     f"{' (neutral site)' if g.neutral else ''}",
            "roof": g.roof, "surface": "grass" if g.grass else "artificial turf",
            "weather_forecast": None if g.indoor else {"temp_f": round(g.temp_f), "wind_mph": round(g.wind_mph),
                                                       "precip_mm": round(g.precip_mm, 1)},
            "home": teams["home"], "away": teams["away"],
        }
        # props: top players per team and market by form line
        props, model_props, players = [], [], {}
        gpp = pp[pp.game_id == g.game_id]
        for market, k in PER_TEAM.items():
            for team in (g.home_team, g.away_team):
                sel = gpp[(gpp.market == market) & (gpp.team == team)].nlargest(k, "mu_base")
                for r in sel.itertuples():
                    key = f"{market}|{r.player_id}"
                    if r.player_id not in players:
                        players[r.player_id] = {"player": r.player_display_name, "position": r.position, "team": team,
                                                "last_5_games": _player_log(pw, r.player_id, before)}
                    props.append({"key": key, "player": r.player_display_name, "market": MARKET_LABEL[market],
                                  "line": None if market == "anytime_td" else float(r.line)})
                    model_props.append({"key": key, "projection": round(float(r.mu), 2), "p_over": round(float(r.p_model), 3)})
        packet["player_game_logs"] = players
        packet["props"] = props
        mu_m, mu_t = float(gp.loc[g.game_id, "mu_margin"]), float(gp.loc[g.game_id, "mu_total"])
        gt, eq = md.prob_gt(np.array([mu_m]), np.array([0.0]))
        model = {"home_win_prob": round(float(gt[0] / (1 - eq[0])), 3), "expected_home_margin": round(mu_m, 1),
                 "expected_total": round(mu_t, 1), "props": model_props}
        packets.append((packet, model))
    return packets


def rg_venue_offset(venue, when):
    from nflprice.games import _utc_offset_h
    from nflprice.venues import venue_table
    return _utc_offset_h(venue_table().loc[venue].tz, when)


def request(packet, model, mode):
    body = "Information packet (as of kickoff):\n" + json.dumps(packet, default=str)
    if mode == "adjuster":
        body += "\n\nStatistical model's prices:\n" + json.dumps(model)
    return {
        "custom_id": f"{mode}-{packet['game_id']}",
        "params": {
            "model": MODEL,
            "max_tokens": 16000,
            "system": SYSTEM + (ADJUSTER_NOTE if mode == "adjuster" else ""),
            "output_config": {"effort": "medium", "format": {"type": "json_schema", "schema": SCHEMA}},
            "messages": [{"role": "user", "content": body}],
        },
    }


def build():
    packets = build_packets()
    for mode in MODES:
        reqs = [request(p, m, mode) for p, m in packets]
        with open(OUT / f"requests_{mode}.jsonl", "w", encoding="utf-8") as f:
            for r in reqs:
                f.write(json.dumps(r) + "\n")
        chars = sum(len(r["params"]["messages"][0]["content"]) + len(r["params"]["system"]) for r in reqs)
        n_props = sum(len(p["props"]) for p, _ in packets)
        print(f"{mode}: {len(reqs)} requests, ~{chars / 4 / 1000:.0f}k input tokens, {n_props} props")
    (OUT / "model_prices.json").write_text(json.dumps({p["game_id"]: m for p, m in packets}))


def smoke(effort: str = "medium"):
    """One game, synchronously: checks the schema and JSON, and measures real tokens to estimate the batch cost."""
    import anthropic
    client = anthropic.Anthropic()
    for mode in MODES:
        req = json.loads(open(OUT / f"requests_{mode}.jsonl", encoding="utf-8").readline())
        p = req["params"]
        p["output_config"]["effort"] = effort
        msg = client.messages.create(**p)
        if msg.stop_reason == "refusal":
            print(mode, "refused:", msg.stop_details)
            continue
        out = json.loads(next(b.text for b in msg.content if b.type == "text"))
        n_req = p["messages"][0]["content"].split("Statistical model")[0].count('"key": ')
        u = msg.usage
        per = (u.input_tokens * 4 + u.output_tokens * 20) / 1e6
        print(f"{mode} [{effort}]: stop={msg.stop_reason} props {len(out['props'])}/{n_req} "
              f"tokens in {u.input_tokens:,} out {u.output_tokens:,} -> ${per:.3f}/game standard, "
              f"~${per * 179 / 2:.0f} for 179 games as a batch")
        print("   game:", out["game"])


def submit():
    import anthropic
    client = anthropic.Anthropic()
    ids = {}
    for mode in MODES:
        reqs = [json.loads(l) for l in open(OUT / f"requests_{mode}.jsonl", encoding="utf-8")]
        b = client.messages.batches.create(requests=reqs)
        ids[mode] = b.id
        print(mode, b.id, b.processing_status)
    (OUT / "batches.json").write_text(json.dumps(ids))


def collect():
    import anthropic
    client = anthropic.Anthropic()
    ids = json.loads((OUT / "batches.json").read_text())
    for mode, bid in ids.items():
        b = client.messages.batches.retrieve(bid)
        if b.processing_status != "ended":
            print(mode, "still", b.processing_status, b.request_counts)
            continue
        rows, usage = [], {"input": 0, "output": 0}
        for r in client.messages.batches.results(bid):
            row = {"custom_id": r.custom_id, "type": r.result.type}
            if r.result.type == "succeeded":
                msg = r.result.message
                row["stop_reason"] = msg.stop_reason
                usage["input"] += msg.usage.input_tokens
                usage["output"] += msg.usage.output_tokens
                if msg.stop_reason == "refusal":
                    row["refusal"] = msg.stop_details.category if msg.stop_details else None
                else:
                    text = next((bl.text for bl in msg.content if bl.type == "text"), "")
                    row["output"] = json.loads(text)
            rows.append(row)
        with open(OUT / f"results_{mode}.jsonl", "w", encoding="utf-8") as f:
            for row in rows:
                f.write(json.dumps(row) + "\n")
        ok = sum(1 for r in rows if "output" in r)
        print(f"{mode}: {ok}/{len(rows)} priced; tokens in {usage['input']:,} out {usage['output']:,}")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "build"
    if cmd == "smoke":
        smoke(sys.argv[2] if len(sys.argv) > 2 else "medium")
    else:
        {"build": build, "submit": submit, "collect": collect}[cmd]()
