"""Numbers and demo data for the Playground write-up (src/data/nfl-pricing/*.json).

    .venv/Scripts/python.exe export_site.py

Reads only finished outputs (game_results, props_results, the Sonnet Claude results, sources.json, the price
lists), so the page's copy always matches the pipeline.
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import pandas as pd

from nflprice.data import DATA, schedules

SITE = Path(__file__).resolve().parents[2] / "src" / "data" / "nfl-pricing"
DEMO_WEEK = 12
MARKETS = ["pass_yds", "rush_yds", "rec_yds", "receptions", "anytime_td"]


def r(x, d=4):
    return None if x is None or (isinstance(x, float) and np.isnan(x)) else round(float(x), d)


def ci(v, d=4):
    return [r(x, d) for x in v]


def metrics():
    g = json.loads((DATA / "game_results.json").read_text())
    p = json.loads((DATA / "props_results.json").read_text())
    c = json.loads((DATA / "claude" / "claude_results_sonnet_full.json").read_text())
    s = json.loads((DATA / "sources.json").read_text())
    main = json.loads((DATA / "prices" / "2026_main_line_check.json").read_text())
    games = {}
    for k, label in (("naive", "naive"), ("+venue/weather", "model"), ("market", "market"), ("anchored", "anchored")):
        t = g[k]["test"] if k != "anchored" else g[k]["test"]
        games[label] = {m: ci(t[m]) for m in ("ll_win", "ll_cover", "ll_over", "mae_margin", "mae_total") if m in t}
    games["model"]["n"] = g["+venue/weather"]["test"]["n"]
    games["anchored_vs_market"] = {k: ci(g["anchored"]["test"][f"{k}_vs_market"]) for k in ("ll_win", "ll_cover", "ll_over")}
    games["model_weight"] = {k: r(v["model"], 3) for k, v in g["anchored"]["coefs"].items()}
    games["weather_lift_total"] = {sp: ci(g["context_lift"][sp]["mae_total"], 3) for sp in ("val", "test")}
    props = {m: {"n": p[m]["test"]["n"], "ll_base": r(p[m]["test"]["ll_base"][0]), "ll_model": r(p[m]["test"]["ll_model"][0]),
                 "diff": ci(p[m]["test"]["ll_model_minus_base"]), "mae_base": r(p[m]["test"]["mae_base"][0], 2),
                 "mae_model": r(p[m]["test"]["mae_model"][0], 2)} for m in MARKETS}
    claude = {}
    for mode in ("independent", "adjuster"):
        cg, cp = c[mode]["games"], c[mode]["props"]
        claude[mode] = {
            "games": {k: {"claude": r(cg[k]["claude"][0]), "ml": r(cg[k]["ml_model"][0]), "market": r(cg[k]["market"][0]),
                          "claude_minus_market": ci(cg[k]["claude_minus_market"])} for k in ("win", "cover", "over")},
            "props": {m: {"claude": r(cp[m]["ll_claude"][0]), "ml": r(cp[m]["ll_ml"][0]),
                          "claude_minus_ml": ci(cp[m]["claude_minus_ml"])} for m in MARKETS},
        }
    sources = {"props": {m: s["props"][m]["source"] for m in MARKETS},
               "claude_mode": s["claude"]["mode"],
               "claude_markets": {m: s["claude"]["markets"][m]["include"] for m in MARKETS},
               "claude_confirm": {m: ci(s["claude"]["markets"][m]["confirm_with_minus_without"]) for m in MARKETS},
               "sim_confirm": {m: ci(s["props"][m]["confirm_blend_minus_ml"]) for m in MARKETS}}
    return {"games": games, "props": props, "claude": claude, "sources": sources,
            "main_lines": {k: {kk: r(vv) if kk != "n" else vv for kk, vv in v.items()} for k, v in main.items()}}


def training():
    """How much data each model is fitted on, for the training section of the page."""
    import run_game as rg
    from nflprice.data import pbp
    from nflprice.props import attach_context, history_features, market_rows, player_weeks
    games = rg.build(False)
    sched = schedules()
    P = attach_context(history_features(player_weeks(), sched), games)
    P = P[P.season.between(2015, 2025)]
    tg = pd.read_parquet(DATA / "team_games.parquet")
    plays = sum(len(pbp([y])) for y in range(2012, 2027))
    return {
        "plays": int(plays),
        "game_train": int(((games.season < 2026) & games.played).sum()),
        "game_dist_fit": int((games.played & games.season.between(2018, 2024)).sum()),
        "team_games": int(len(tg[tg.season.between(2015, 2025)])),
        "prop_train": {m: int(len(market_rows(P, m))) for m in MARKETS},
        "test_games": int(((games.season == 2026) & games.played & (games.week <= 12)).sum()),
    }


def demo():
    """Week 12's price list, trimmed: moneyline, spread and total near the main line, main prop lines, and what
    actually happened."""
    df = pd.read_csv(DATA / "prices" / f"2026_wk{DEMO_WEEK:02d}.csv")
    sched = schedules().set_index("game_id")
    pp = pd.read_parquet(DATA / "props_preds.parquet")
    act = pp[pp.season == 2026].set_index(["game_id", "market", "player_id"])["y"]
    out = []
    for gid, e in df.groupby("game_id", sort=False):
        sg = sched.loc[gid]
        main_s = e[(e.market == "spread") & e.is_main].line.iloc[0]
        main_t = e[(e.market == "total") & e.is_main].line.iloc[0]
        ml = {x.selection: r(x.p) for x in e[e.market == "moneyline"].itertuples()}
        spread = [{"line": r(L, 1), "home": r(x[x.selection == "home"].p.iloc[0]), "is_main": bool(L == main_s)}
                  for L, x in e[(e.market == "spread") & (e.line - main_s).abs().le(3)].groupby("line")]
        total = [{"line": r(L, 1), "over": r(x[x.selection == "over"].p.iloc[0]), "is_main": bool(L == main_t)}
                 for L, x in e[(e.market == "total") & (e.line - main_t).abs().le(3)].groupby("line")]
        props = []
        pm = e[e.player_id.notna() & e.is_main & e.selection.isin(["over", "yes"])]
        for x in pm.itertuples():
            y = act.get((gid, x.market, x.player_id), np.nan)
            props.append({"player": x.player, "team": x.team, "market": x.market, "line": r(x.line, 1),
                          "p": r(x.p, 3), "p_model": r(x.p_model_only, 3), "source": x.source,
                          "actual": None if pd.isna(y) else r(y, 1), "listable": bool(x.listable)})
        out.append({"game_id": gid, "home": sg.home_team, "away": sg.away_team, "kickoff_utc": str(sg.kickoff_utc),
                    "home_score": int(sg.home_score), "away_score": int(sg.away_score),
                    "market_spread": r(sg.spread_line, 1), "market_total": r(sg.total_line, 1),
                    "moneyline": ml, "spread": spread, "total": total, "props": props})
    return {"week": DEMO_WEEK, "games": out}


if __name__ == "__main__":
    SITE.mkdir(parents=True, exist_ok=True)
    (SITE / "metrics.json").write_text(json.dumps({**metrics(), "training": training()}, indent=1))
    (SITE / "demo.json").write_text(json.dumps(demo()))
    for f in SITE.glob("*.json"):
        print(f.name, f"{f.stat().st_size / 1024:.0f} KB")
