"""Apply the source rules in README ("Source rules for the final price list") and write data/sources.json.

    .venv/Scripts/python.exe select_sources.py

Every choice is made on data that precedes the data used to confirm it:
- props, ML vs ML + calibrated simulation: calibration fitted on 2024, choice on 2025, confirmed on 2026;
- Claude: mode and per-market inclusion chosen on 2026 weeks 1-6, confirmed on weeks 7-12;
- same-game pairs: correlation adjustment vs independence chosen on 2025, confirmed on 2026.
"""
from __future__ import annotations

import json

import numpy as np
import pandas as pd

import claude_eval as ce
from nflprice.data import DATA
from nflprice.evaluate import boot_ci
from run_sim import CALIB_SEASON, SELECT_SEASON, TEST_SEASON, _logit, _y, ll, recalibrate

CHOOSE_WEEKS, CONFIRM_WEEKS = range(1, 7), range(7, 13)


def blend(*ps):
    return 1 / (1 + np.exp(-np.mean([_logit(p) for p in ps], axis=0)))


def main():
    rng = np.random.default_rng(0)
    f = lambda x: f"{x[0]:+.4f} [{x[1]:+.4f}, {x[2]:+.4f}]"  # noqa: E731
    sim = pd.read_parquet(DATA / "sim_props.parquet")
    sim = sim[sim.anchor == "market"].dropna(subset=["p_sim"])
    sim, calib = recalibrate(sim)
    sim["p_blend"] = blend(sim.p_model, sim.p_cal)
    sources = {"recalibration": calib, "props": {}, "claude": {}, "pairs": {}}

    print(f"--- props: ML vs ML + calibrated sim (choose on {SELECT_SEASON}, confirm on {TEST_SEASON}) ---")
    for m, e in sim.groupby("market"):
        out = {}
        for season in (SELECT_SEASON, TEST_SEASON):
            d = e[e.season == season]
            y = _y(d, m)
            out[season] = (ll(d.p_model, y).mean(), ll(d.p_blend, y).mean(), boot_ci(ll(d.p_blend, y) - ll(d.p_model, y), rng))
        use_sim = out[SELECT_SEASON][1] < out[SELECT_SEASON][0]
        sources["props"][m] = {"source": "ml+sim" if use_sim else "ml",
                               "select": {"ml": out[SELECT_SEASON][0], "ml+sim": out[SELECT_SEASON][1]},
                               "confirm_blend_minus_ml": out[TEST_SEASON][2]}
        print(f"{m:<11} {SELECT_SEASON}: ml {out[SELECT_SEASON][0]:.4f} blend {out[SELECT_SEASON][1]:.4f} -> "
              f"{'ml+sim' if use_sim else 'ml':<7} | {TEST_SEASON} blend-ml {f(out[TEST_SEASON][2])}")

    # step-3 price for 2026 props
    s26 = sim[sim.season == TEST_SEASON].copy()
    s26["p_step3"] = np.where(s26.market.map(lambda m: sources["props"][m]["source"] == "ml+sim"), s26.p_blend, s26.p_model)
    s26["week"] = s26.game_id.str.slice(5, 7).astype(int)

    print("\n--- Claude: mode chosen on weeks 1-6, confirmed on weeks 7-12 ---")
    claude = {}
    for mode in ("independent", "adjuster"):
        _, cp, _ = ce.load(mode)
        d = s26.merge(cp, on=["game_id", "market", "player_id"])
        d["p_with"] = blend(d.p_step3, d.c_p)
        claude[mode] = d
    totals = {}
    for mode, d in claude.items():
        c = d[d.week.isin(CHOOSE_WEEKS)]
        totals[mode] = float(np.mean(np.concatenate([ll(e.p_with, _y(e, m)) for m, e in c.groupby("market")])))
    mode = min(totals, key=totals.get)
    print("weeks 1-6 mean prop log loss with Claude blended in:", {k: round(v, 4) for k, v in totals.items()}, "->", mode)
    sources["claude"]["mode"] = mode
    sources["claude"]["mode_select"] = totals
    sources["claude"]["markets"] = {}
    d = claude[mode]
    for m, e in d.groupby("market"):
        res = {}
        for name, wk in (("choose", CHOOSE_WEEKS), ("confirm", CONFIRM_WEEKS)):
            x = e[e.week.isin(wk)]
            y = _y(x, m)
            res[name] = (ll(x.p_step3, y).mean(), ll(x.p_with, y).mean(), boot_ci(ll(x.p_with, y) - ll(x.p_step3, y), rng))
        include = res["choose"][1] < res["choose"][0]
        sources["claude"]["markets"][m] = {"include": bool(include), "choose": res["choose"][:2],
                                           "confirm_with_minus_without": res["confirm"][2]}
        print(f"{m:<11} wk1-6: without {res['choose'][0]:.4f} with {res['choose'][1]:.4f} -> "
              f"{'include' if include else 'exclude':<7} | wk7-12 with-without {f(res['confirm'][2])}")

    # Claude on game lines vs the ML model (weeks 1-6)
    gp = pd.read_parquet(DATA / "game_preds.parquet")
    gp = gp[(gp.season == TEST_SEASON) & gp.played]
    gr = json.loads((DATA / "game_results.json").read_text())["+venue/weather"]
    from nflprice.game_model import MarginDist, TotalDist
    from nflprice.evaluate import outcomes
    md, td = MarginDist(gr["sigma_margin"], np.array(gr["weights"])), TotalDist(gr["sigma_total"])
    cg, _, _ = ce.load(mode)
    g = gp.merge(cg, on="game_id")
    y = outcomes(g)
    pm = {"win": ce._cond(md.prob_gt(g.mu_margin, np.zeros(len(g)))), "cover": ce._cond(md.prob_gt(g.mu_margin, g.spread_line)),
          "over": ce._cond(td.prob_over(g.mu_total, g.total_line))}
    pc = {"win": g.c_home_win_prob.clip(0.01, 0.99).to_numpy(),
          "cover": ce._cond(md.prob_gt(g.c_expected_home_margin, g.spread_line)),
          "over": ce._cond(td.prob_over(g.c_expected_total, g.total_line))}
    sources["claude"]["games"] = {}
    for k in ("win", "cover", "over"):
        yy = y[f"y_{k}"].to_numpy()
        res = {}
        for name, wk in (("choose", CHOOSE_WEEKS), ("confirm", CONFIRM_WEEKS)):
            sel = g.week.isin(wk).to_numpy() & ~np.isnan(yy)
            a, b = ll(pm[k][sel], yy[sel]), ll(blend(pm[k][sel], pc[k][sel]), yy[sel])
            res[name] = (a.mean(), b.mean(), boot_ci(b - a, rng))
        include = res["choose"][1] < res["choose"][0]
        sources["claude"]["games"][k] = {"include": bool(include), "choose": res["choose"][:2],
                                         "confirm_with_minus_without": res["confirm"][2]}
        print(f"game {k:<6} wk1-6: ML {res['choose'][0]:.4f} ML+Claude {res['choose'][1]:.4f} -> "
              f"{'include' if include else 'exclude':<7} | wk7-12 {f(res['confirm'][2])}")

    print(f"\n--- same-team pairs (QB pass over + receiver rec-yds over): choose on {SELECT_SEASON}, confirm on {TEST_SEASON} ---")
    pr = pd.read_parquet(DATA / "sim_pairs.parquet")
    pr = pr[pr.anchor == "market"]
    lift = pr.pab_sim / (pr.pa_sim * pr.pb_sim).clip(lower=1e-4)
    indep = pr.pa_ml * pr.pb_ml
    adj = np.clip(indep * lift, np.maximum(0, pr.pa_ml + pr.pb_ml - 1), np.minimum(pr.pa_ml, pr.pb_ml))
    yj = pr.ya * pr.yb
    res = {}
    for season in (SELECT_SEASON, TEST_SEASON):
        sel = (pr.season == season).to_numpy()
        a, b = ll(indep[sel], yj[sel]), ll(adj[sel], yj[sel])
        res[season] = (a.mean(), b.mean(), boot_ci(b - a, rng), float(yj[sel].mean()), float(indep[sel].mean()), float(adj[sel].mean()))
        print(f"{season}: n={sel.sum()} independence {a.mean():.4f} correlated {b.mean():.4f} diff {f(res[season][2])} | "
              f"actual joint rate {res[season][3]:.3f}, independence {res[season][4]:.3f}, correlated {res[season][5]:.3f}")
    ship = res[SELECT_SEASON][1] < res[SELECT_SEASON][0]
    sources["pairs"] = {"ship": bool(ship), "mean_lift": float(lift.mean()), "results": {str(k): v for k, v in res.items()}}
    print("ship same-game pair pricing:", ship, f"(mean simulated lift {lift.mean():.2f})")

    (DATA / "sources.json").write_text(json.dumps(sources, indent=1, default=float))


if __name__ == "__main__":
    main()
