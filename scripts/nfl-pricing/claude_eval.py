"""Score Claude's 2026 prices against the outcomes, the market line, and the ML model.

    .venv/Scripts/python.exe claude_eval.py

Game markets:
- moneyline: Claude's win probability as given;
- spread and total: Claude's expected margin and total run through the same score distributions
  as the ML model, then priced at the market line.
Props: Claude's P(over) at the form line, against the ML model and the form baseline at the same line.
Blend: average of Claude (independent) and the ML model in log-odds.
"""
from __future__ import annotations

import json

import numpy as np
import pandas as pd

from nflprice.data import DATA
from nflprice.evaluate import boot_ci, market_probs, outcomes
from nflprice.game_model import MarginDist, TotalDist

OUT = DATA / "claude"


def ll(p, y):
    p = np.clip(np.asarray(p, float), 1e-4, 1 - 1e-4)
    return -(y * np.log(p) + (1 - y) * np.log(1 - p))


def logit(p):
    p = np.clip(np.asarray(p, float), 1e-4, 1 - 1e-4)
    return np.log(p / (1 - p))


def load(mode):
    rows = [json.loads(l) for l in open(OUT / f"results_{mode}.jsonl", encoding="utf-8")]
    games, props = [], []
    for r in rows:
        if "output" not in r:
            continue
        gid = r["custom_id"].split("-", 1)[1]
        o = r["output"]
        games.append({"game_id": gid, **{f"c_{k}": v for k, v in o["game"].items() if k != "notes"}})
        for p in o["props"]:
            market, pid = p["key"].split("|")
            props.append({"game_id": gid, "market": market, "player_id": pid,
                          "c_proj": p["projection"], "c_p": p["p_over"]})
    return pd.DataFrame(games), pd.DataFrame(props), len(rows)


def score_games(c, preds, md, td, rng):
    d = preds.merge(c, on="game_id")
    y = outcomes(d)
    out = {"n": len(d)}
    probs = {
        "claude": pd.DataFrame({
            "p_win": d["c_home_win_prob"].clip(0.01, 0.99),
            "p_cover": _cond(md.prob_gt(d["c_expected_home_margin"], d["spread_line"])),
            "p_over": _cond(td.prob_over(d["c_expected_total"], d["total_line"])),
        }),
        "ml_model": pd.DataFrame({
            "p_win": _cond(md.prob_gt(d["mu_margin"], np.zeros(len(d)))),
            "p_cover": _cond(md.prob_gt(d["mu_margin"], d["spread_line"])),
            "p_over": _cond(td.prob_over(d["mu_total"], d["total_line"])),
        }),
        "market": market_probs(d).reset_index(drop=True),
    }
    probs["blend"] = pd.DataFrame({k: 1 / (1 + np.exp(-(logit(probs["claude"][k]) + logit(probs["ml_model"][k])) / 2))
                                   for k in ("p_win", "p_cover", "p_over")})
    for k in ("win", "cover", "over"):
        yy = y[f"y_{k}"].to_numpy()
        L = {name: np.where(np.isnan(yy), np.nan, ll(p[f"p_{k}"].to_numpy(), np.nan_to_num(yy))) for name, p in probs.items()}
        out[k] = {name: boot_ci(v, rng) for name, v in L.items()}
        out[k]["claude_minus_market"] = boot_ci(L["claude"] - L["market"], rng)
        out[k]["claude_minus_ml"] = boot_ci(L["claude"] - L["ml_model"], rng)
        out[k]["blend_minus_market"] = boot_ci(L["blend"] - L["market"], rng)
    out["mae_margin"] = {"claude": boot_ci((d["c_expected_home_margin"] - d["margin"]).abs(), rng),
                         "ml_model": boot_ci((d["mu_margin"] - d["margin"]).abs(), rng),
                         "market": boot_ci((d["spread_line"] - d["margin"]).abs(), rng)}
    out["mae_total"] = {"claude": boot_ci((d["c_expected_total"] - d["total_pts"]).abs(), rng),
                        "ml_model": boot_ci((d["mu_total"] - d["total_pts"]).abs(), rng),
                        "market": boot_ci((d["total_line"] - d["total_pts"]).abs(), rng)}
    return out


def _cond(pair):
    gt, eq = pair
    return np.asarray(gt) / (1 - np.asarray(eq))


def score_props(c, pp, rng):
    d = pp.merge(c, on=["game_id", "market", "player_id"])
    out = {}
    for market, e in d.groupby("market"):
        y = (e["y"] >= 1).astype(float).to_numpy() if market == "anytime_td" else (e["y"] > e["line"]).astype(float).to_numpy()
        Lc, Lm, Lb = ll(e["c_p"], y), ll(e["p_model"], y), ll(e["p_base"], y)
        out[market] = {
            "n": len(e),
            "ll_claude": boot_ci(Lc, rng), "ll_ml": boot_ci(Lm, rng), "ll_base": boot_ci(Lb, rng),
            "claude_minus_ml": boot_ci(Lc - Lm, rng), "claude_minus_base": boot_ci(Lc - Lb, rng),
            "mae_claude": boot_ci((e["c_proj"] - e["y"]).abs(), rng), "mae_ml": boot_ci((e["mu"] - e["y"]).abs(), rng),
        }
    return out


def main():
    rng = np.random.default_rng(0)
    gr = json.loads((DATA / "game_results.json").read_text())["+venue/weather"]
    md = MarginDist(gr["sigma_margin"], np.array(gr["weights"]))
    td = TotalDist(gr["sigma_total"])
    preds = pd.read_parquet(DATA / "game_preds.parquet")
    preds = preds[(preds.season == 2026) & preds.played].reset_index(drop=True)
    pp = pd.read_parquet(DATA / "props_preds.parquet")
    pp = pp[pp.season == 2026]
    res = {}
    for mode in ("independent", "adjuster"):
        f = OUT / f"results_{mode}.jsonl"
        if not f.exists():
            print(mode, "no results yet")
            continue
        cg, cp, n = load(mode)
        priced = set(cg["game_id"])  # count requested props only for games Claude has priced so far
        requested = sum(len(m["props"]) for g, m in json.loads((OUT / "model_prices.json").read_text()).items() if g in priced)
        props = score_props(cp, pp, rng)
        # the schema can't force every key back, so say how many came back and matched
        props["coverage"] = {"requested": requested, "returned": len(cp),
                             "matched": int(sum(v["n"] for v in props.values()))}
        res[mode] = {"requests": n, "games": score_games(cg, preds, md, td, rng), "props": props}
    (OUT / "claude_results.json").write_text(json.dumps(res, indent=1))
    fmt = lambda x: f"{x[0]:+.3f} [{x[1]:+.3f}, {x[2]:+.3f}]"  # noqa: E731
    for mode, r in res.items():
        g = r["games"]
        print(f"\n=== Claude {mode}: {g['n']} games ===")
        for k in ("win", "cover", "over"):
            print(f"{k:<6} logloss claude {g[k]['claude'][0]:.3f}  ml {g[k]['ml_model'][0]:.3f}  market {g[k]['market'][0]:.3f}"
                  f"  blend {g[k]['blend'][0]:.3f} | claude-market {fmt(g[k]['claude_minus_market'])}"
                  f"  claude-ml {fmt(g[k]['claude_minus_ml'])}  blend-market {fmt(g[k]['blend_minus_market'])}")
        print("MAE margin", {k: round(v[0], 2) for k, v in g["mae_margin"].items()},
              " total", {k: round(v[0], 2) for k, v in g["mae_total"].items()})
        print("props coverage:", r["props"]["coverage"])
        for m, p in r["props"].items():
            if m == "coverage":
                continue
            print(f"  {m:<11} n={p['n']:<4} logloss claude {p['ll_claude'][0]:.3f} ml {p['ll_ml'][0]:.3f} base {p['ll_base'][0]:.3f}"
                  f" | claude-ml {fmt(p['claude_minus_ml'])}  MAE claude {p['mae_claude'][0]:.1f} ml {p['mae_ml'][0]:.1f}")


if __name__ == "__main__":
    main()
