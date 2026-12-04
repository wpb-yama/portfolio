"""Game model pipeline: data -> ratings -> walk-forward predictions -> evaluation ladder.

    .venv/Scripts/python.exe run_game.py            # uses cached data/ files
    .venv/Scripts/python.exe run_game.py --refresh  # re-download schedules, current pbp, ratings
"""
from __future__ import annotations

import json
import sys
import time

import numpy as np
import pandas as pd

from nflprice.data import DATA, FIRST_SEASON, pbp, schedules
from nflprice.evaluate import (boot_ci, calibration, encompassing, market_anchored, market_probs, model_probs,
                               per_game_losses)
from nflprice.game_model import LADDER, MarginDist, TotalDist, assemble, walk_forward
from nflprice.games import build_games
from nflprice.ratings import qb_ratings, team_games, weekly_team_ratings
from nflprice.venues import venue_table
from nflprice.weather import venue_elevation

T0 = time.time()
FIRST_TEST = 2018            # walk-forward from here; 2018-24 out-of-sample preds fit the distributions
VAL, TEST = 2025, 2026
CURRENT = 2026


def log(*a):
    print(f"[{time.time() - T0:6.1f}s]", *a, flush=True)


def cached(name, fn, refresh):
    f = DATA / f"{name}.parquet"
    if f.exists() and not refresh:
        return pd.read_parquet(f)
    df = fn()
    df.to_parquet(f)
    return df


def build(refresh: bool) -> pd.DataFrame:
    sched = schedules(refresh)
    log("schedules", len(sched), "games;", int(sched[sched.season == CURRENT].played.sum()), "played in", CURRENT)
    plays = pbp(list(range(FIRST_SEASON, CURRENT + 1)), refresh_current=CURRENT if refresh else None)
    log("pbp", len(plays), "plays")
    tg = cached("team_games", lambda: team_games(plays, sched), refresh)
    rat = cached("ratings", lambda: weekly_team_ratings(tg, sched), refresh)
    qb = cached("qb", lambda: qb_ratings(plays, sched), refresh)
    log("ratings", rat[["season", "week"]].drop_duplicates().shape[0], "weekly slots")
    games = build_games(sched)
    wx = pd.read_parquet(DATA / "weather.parquet")
    df = assemble(games, rat, qb, wx, venue_elevation(venue_table()))
    return df[df["season"] >= 2015].reset_index(drop=True)


def sanity(df):
    d = df[df.played]
    c = np.corrcoef(d["spread_line"], d["margin"])[0, 1]
    log(f"check: corr(spread_line, margin) = {c:.3f} (must be clearly positive)")
    assert c > 0.3


def evaluate_rung(name, pred, rng):
    played = pred[pred.played]
    fitset = played[played.season < VAL]
    md = MarginDist().fit(fitset["mu_margin"], fitset["margin"])
    td = TotalDist().fit(fitset["mu_total"], fitset["total_pts"])
    res = {"sigma_margin": md.sigma, "sigma_total": td.sigma, "weights": md.w.round(3).tolist()}
    for split, seasons in (("val", [VAL]), ("test", [TEST])):
        d = played[played.season.isin(seasons)]
        mp, kp = model_probs(d, md, td), market_probs(d)
        Lm, Lk = per_game_losses(d, mp), per_game_losses(d, kp)
        r = {"n": len(d)}
        r["mae_margin"] = boot_ci((d["mu_margin"] - d["margin"]).abs(), rng)
        r["mae_total"] = boot_ci((d["mu_total"] - d["total_pts"]).abs(), rng)
        for k in ("win", "cover", "over"):
            r[f"ll_{k}"] = boot_ci(Lm[f"ll_{k}"], rng)
            r[f"ll_{k}_vs_market"] = boot_ci(Lm[f"ll_{k}"] - Lk[f"ll_{k}"], rng)
        r["enc_margin"] = encompassing(d["margin"].to_numpy(float), d["spread_line"].to_numpy(float),
                                       d["mu_margin"].to_numpy(float), rng)
        r["enc_total"] = encompassing(d["total_pts"].to_numpy(float), d["total_line"].to_numpy(float),
                                      d["mu_total"].to_numpy(float), rng)
        r["calibration_win"] = calibration(mp["p_win"].to_numpy(), (d["margin"] > 0).astype(float).where(d["margin"] != 0).to_numpy())
        res[split] = r
    return res, md, td


def market_row(df, rng):
    out = {}
    for split, s in (("val", VAL), ("test", TEST)):
        d = df[df.played & (df.season == s)]
        kp = market_probs(d)
        L = per_game_losses(d, kp)
        out[split] = {
            "n": len(d),
            "mae_margin": boot_ci((d["spread_line"] - d["margin"]).abs(), rng),
            "mae_total": boot_ci((d["total_line"] - d["total_pts"]).abs(), rng),
            **{f"ll_{k}": boot_ci(L[f"ll_{k}"], rng) for k in ("win", "cover", "over")},
        }
    return out


def main():
    refresh = "--refresh" in sys.argv
    df = build(refresh)
    sanity(df)
    rng = np.random.default_rng(0)
    results = {}

    # naive control: home field and league-average total from earlier seasons
    naive = []
    for s in range(FIRST_TEST, TEST + 1):
        tr = df[df.played & (df.season < s)]
        te = df[df.season == s].copy()
        hf = tr.loc[tr.home_field == 1, "margin"].mean()
        te["mu_margin"] = hf * te["home_field"]
        te["mu_total"] = tr.loc[tr.season >= s - 3, "total_pts"].mean()
        naive.append(te)
    results["naive"], _, _ = evaluate_rung("naive", pd.concat(naive), rng)
    log("naive done")

    preds = {}
    for name, feats in LADDER.items():
        pred = walk_forward(df, feats, FIRST_TEST)
        preds[name] = pred
        results[name], md, td = evaluate_rung(name, pred, rng)
        log(name, "val MAE margin %.2f" % results[name]["val"]["mae_margin"][0],
            "test MAE margin %.2f" % results[name]["test"]["mae_margin"][0])
    results["market"] = market_row(df, rng)

    # lift of the context blocks, paired on the same games (negative = context helps)
    lift = {}
    base, full = preds["ratings+epa+qb"], preds["+venue/weather"]
    for split, s in (("val", VAL), ("test", TEST)):
        b, f = base[base.played & (base.season == s)], full[full.played & (full.season == s)]
        lift[split] = {
            "mae_margin": boot_ci((f["mu_margin"] - f["margin"]).abs().to_numpy() - (b["mu_margin"] - b["margin"]).abs().to_numpy(), rng),
            "mae_total": boot_ci((f["mu_total"] - f["total_pts"]).abs().to_numpy() - (b["mu_total"] - b["total_pts"]).abs().to_numpy(), rng),
        }
    results["context_lift"] = lift

    # market-anchored prices: keep only the part of the model's disagreement that held up in 2018-24
    fit = full[full.played & (full.season < VAL)]
    anchored = {}
    for split, s in (("val", VAL), ("test", TEST)):
        d = full[full.played & (full.season == s)]
        pa, coefs = market_anchored(fit, d, md, td)
        La, Lk = per_game_losses(d, pa), per_game_losses(d, market_probs(d))
        anchored[split] = {f"ll_{k}_vs_market": boot_ci(La[f"ll_{k}"] - Lk[f"ll_{k}"], rng) for k in ("win", "cover", "over")}
        anchored[split].update({f"ll_{k}": boot_ci(La[f"ll_{k}"], rng) for k in ("win", "cover", "over")})
    anchored["coefs"] = coefs
    results["anchored"] = anchored

    (DATA / "game_results.json").write_text(json.dumps(results, indent=1))
    full.to_parquet(DATA / "game_preds.parquet")
    report(results)


def report(R):
    def f(x):
        return f"{x[0]:.3f} [{x[1]:.3f}, {x[2]:.3f}]"
    for split in ("val", "test"):
        print(f"\n=== {split} ({VAL if split == 'val' else TEST}) n={R['market'][split]['n']} ===")
        print(f"{'model':<16}{'MAE margin':>26}{'MAE total':>26}{'logloss win':>26}{'logloss cover':>26}{'logloss over':>26}")
        for k in ["naive", *LADDER, "market"]:
            r = R[k][split]
            print(f"{k:<16}{f(r['mae_margin']):>26}{f(r['mae_total']):>26}{f(r['ll_win']):>26}{f(r['ll_cover']):>26}{f(r['ll_over']):>26}")
        full = R["+venue/weather"][split]
        print("full model - market logloss (win/cover/over):", f(full["ll_win_vs_market"]), f(full["ll_cover_vs_market"]), f(full["ll_over_vs_market"]))
        print("encompassing margin: market", f(full["enc_margin"]["market"]), " model", f(full["enc_margin"]["model"]))
        print("encompassing total:  market", f(full["enc_total"]["market"]), " model", f(full["enc_total"]["model"]))
        print("context lift (full - no context, MAE; negative = helps): margin", f(R["context_lift"][split]["mae_margin"]),
              " total", f(R["context_lift"][split]["mae_total"]))
    print("\nmarket-anchored stack coefs (fit 2018-24):",
          {k: {a: round(b, 3) for a, b in v.items()} for k, v in R["anchored"]["coefs"].items()})
    for split in ("val", "test"):
        a = R["anchored"][split]
        print(f"anchored {split}: logloss win/cover/over", f(a["ll_win"]), f(a["ll_cover"]), f(a["ll_over"]))
        print("   vs market:", f(a["ll_win_vs_market"]), f(a["ll_cover_vs_market"]), f(a["ll_over_vs_market"]))
    print("\nmargin sigma %.2f, key weights |m|=0..20:" % R["+venue/weather"]["sigma_margin"], R["+venue/weather"]["weights"])


if __name__ == "__main__":
    main()
