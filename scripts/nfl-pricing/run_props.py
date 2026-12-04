"""Player-prop pipeline: history + game context -> per-market LightGBM mean -> fitted distribution.

    .venv/Scripts/python.exe run_props.py

Needs run_game.py to have run once (it builds the cached ratings and weather).
There is no free archive of prop lines, so each market is scored against what happened:
- MAE of the mean;
- log loss of over/under at a "form line" (the player's recent average rounded to .5,
  the line a book would hang from form alone);
- log loss of anytime TD.
Each against the naive form baseline, with paired 95% bootstrap CIs.
"""
from __future__ import annotations

import json
import time

import numpy as np
import pandas as pd

import run_game as rg
from nflprice.data import DATA, schedules
from nflprice.evaluate import boot_ci, calibration
from nflprice.props import (MARKETS, attach_context, baseline_mu, features, history_features, make_dist,
                            market_rows, player_weeks, walk_forward)

T0 = time.time()
FIRST_TEST, VAL, TEST = 2018, 2025, 2026


def log(*a):
    print(f"[{time.time() - T0:6.1f}s]", *a, flush=True)


def ll(p, y):
    p = np.clip(p, 1e-6, 1 - 1e-6)
    return -(y * np.log(p) + (1 - y) * np.log(1 - p))


def main():
    rng = np.random.default_rng(0)
    games = rg.build(False)
    sched = schedules()
    pw = player_weeks()
    log("player-weeks", len(pw))
    p = attach_context(history_features(pw, sched), games)
    p = p[p["season"] >= 2015]
    log("with context", len(p))

    results, preds = {}, []
    for market in MARKETS:
        d = market_rows(p, market).reset_index(drop=True)
        d["mu_base"] = baseline_mu(d, market)
        full, model = walk_forward(d, market, features(market, True), FIRST_TEST)
        nowx, _ = walk_forward(d, market, features(market, False), FIRST_TEST)
        full["mu_nowx"] = nowx["mu"].to_numpy()
        fitset = full[full["season"] < VAL]
        dist_m = make_dist(market).fit(fitset["mu"], fitset["y"])
        dist_b = make_dist(market).fit(fitset["mu_base"], fitset["y"])
        R = {}
        for split, s in (("val", VAL), ("test", TEST)):
            e = full[full["season"] == s]
            r = {"n": len(e),
                 "mae_base": boot_ci((e["mu_base"] - e["y"]).abs(), rng),
                 "mae_model": boot_ci((e["mu"] - e["y"]).abs(), rng),
                 "mae_model_minus_base": boot_ci((e["mu"] - e["y"]).abs().to_numpy() - (e["mu_base"] - e["y"]).abs().to_numpy(), rng),
                 "mae_weather_lift": boot_ci((e["mu"] - e["y"]).abs().to_numpy() - (e["mu_nowx"] - e["y"]).abs().to_numpy(), rng)}
            if market == "anytime_td":
                y = (e["y"] >= 1).astype(float).to_numpy()
                pm, pb = dist_m.p_over(e["mu"]), dist_b.p_over(e["mu_base"])
            else:
                line = np.floor(e["mu_base"].to_numpy()) + 0.5
                y = (e["y"].to_numpy() > line).astype(float)
                pm, pb = dist_m.p_over(e["mu"], line), dist_b.p_over(e["mu_base"], line)
            r["ll_base"] = boot_ci(ll(pb, y), rng)
            r["ll_model"] = boot_ci(ll(pm, y), rng)
            r["ll_model_minus_base"] = boot_ci(ll(pm, y) - ll(pb, y), rng)
            r["calibration"] = calibration(pm, y)
            R[split] = r
        imp = pd.Series(model.feature_importance("gain"), index=model.feature_name()).sort_values(ascending=False)
        R["top_features"] = (imp / imp.sum()).head(8).round(3).to_dict()
        results[market] = R
        full["market"] = market
        if market == "anytime_td":
            full["line"] = 0.5
            full["p_model"], full["p_base"] = dist_m.p_over(full["mu"]), dist_b.p_over(full["mu_base"])
        else:
            full["line"] = np.floor(full["mu_base"]) + 0.5
            full["p_model"] = dist_m.p_over(full["mu"], full["line"])
            full["p_base"] = dist_b.p_over(full["mu_base"], full["line"])
        preds.append(full[["market", "season", "week", "game_id", "player_id", "player_display_name", "position",
                           "team", "y", "mu", "mu_base", "mu_nowx", "line", "p_model", "p_base"]])
        log(market, "done")

    (DATA / "props_results.json").write_text(json.dumps(results, indent=1))
    pd.concat(preds).to_parquet(DATA / "props_preds.parquet")
    report(results)


def report(R):
    f = lambda x: f"{x[0]:.3f} [{x[1]:.3f}, {x[2]:.3f}]"  # noqa: E731
    for split in ("val", "test"):
        print(f"\n=== {split} ===")
        print(f"{'market':<12}{'n':>6}{'MAE base':>12}{'MAE model':>12}{'model-base MAE':>28}{'weather lift MAE':>28}"
              f"{'logloss base':>14}{'logloss model':>15}{'model-base logloss':>28}")
        for m, r in R.items():
            r = r[split]
            print(f"{m:<12}{r['n']:>6}{r['mae_base'][0]:>12.2f}{r['mae_model'][0]:>12.2f}{f(r['mae_model_minus_base']):>28}"
                  f"{f(r['mae_weather_lift']):>28}{r['ll_base'][0]:>14.3f}{r['ll_model'][0]:>15.3f}{f(r['ll_model_minus_base']):>28}")
    for m, r in R.items():
        print(m, "top features:", r["top_features"])


if __name__ == "__main__":
    main()
