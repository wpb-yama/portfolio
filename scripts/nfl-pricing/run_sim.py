"""Top-down simulation pricing for props, scored against the per-market ML prop models.

    .venv/Scripts/python.exe run_sim.py

Two anchors for the simulation's spread and total:
- market: the market's spread and total (what a bookmaker anchors to);
- model:  the game model's own expected margin and total (for when there is no market).
Each is scored at the same form lines as run_props.py, for 2025 (validation) and 2026 weeks 1-12 (test).
"""
from __future__ import annotations

import json
import time

import numpy as np
import pandas as pd

import run_game as rg
from nflprice.data import DATA, pbp, schedules
from nflprice.evaluate import boot_ci
from nflprice.game_model import MarginDist, TotalDist
from nflprice.props import history_features, player_weeks
from nflprice.sim import SKILL, TeamModel, play_yards, prop_prob, simulate_game, team_weeks

T0 = time.time()
SEASONS = (2024, 2025, 2026)
CALIB_SEASON, SELECT_SEASON, TEST_SEASON = 2024, 2025, 2026


def log(*a):
    print(f"[{time.time() - T0:6.1f}s]", *a, flush=True)


def ll(p, y):
    p = np.clip(np.asarray(p, float), 1e-4, 1 - 1e-4)
    return -(y * np.log(p) + (1 - y) * np.log(1 - p))


def pos_means(pw):
    sk = pw[pw["position"].isin(SKILL)].groupby("position")[["targets", "receptions", "receiving_yards",
                                                              "carries", "rushing_yards"]].sum()
    return {"catch": (sk.receptions / sk.targets).to_dict(), "ypr": (sk.receiving_yards / sk.receptions).to_dict(),
            "ypt": (sk.receiving_yards / sk.targets).to_dict(), "ypc": (sk.rushing_yards / sk.carries).to_dict()}


def main(conc: float | None = None, anchors=("market", "model"), seasons=SEASONS, tag=""):
    sched = schedules()
    games = rg.build(False)
    pw = player_weeks()
    f = DATA / "player_hist.parquet"
    if f.exists():
        ph = pd.read_parquet(f)
    else:
        ph = history_features(pw, sched)
        ph.to_parquet(f)
    log("player history", len(ph))
    positions = pw.groupby("player_id")["position"].agg(lambda s: s.mode().iloc[0])
    tw = team_weeks(pw, sched, games)
    gp = pd.read_parquet(DATA / "game_preds.parquet").set_index("game_id")
    pp = pd.read_parquet(DATA / "props_preds.parquet")
    gr = json.loads((DATA / "game_results.json").read_text())["+venue/weather"]
    md_model, td_model = MarginDist(gr["sigma_margin"], np.array(gr["weights"])), TotalDist(gr["sigma_total"])
    hist = games[games.played & (games.season.between(2018, 2024))]
    md_mkt = MarginDist().fit(hist["spread_line"], hist["margin"])
    td_mkt = TotalDist().fit(hist["total_line"], hist["total_pts"])
    log(f"market-anchored sigmas: margin {md_mkt.sigma:.2f}, total {td_mkt.sigma:.2f}; "
        f"model: {md_model.sigma:.2f}, {td_model.sigma:.2f}")

    rows, pairs = [], []
    from nflprice.sim import DIRICHLET_CONC
    conc = conc or DIRICHLET_CONC
    for season in seasons:
        tm = TeamModel().fit(tw[(tw.season >= 2015) & (tw.season < season)])
        yards = play_yards(pbp(list(range(season - 3, season))), positions)
        means = pos_means(pw[(pw.season >= season - 3) & (pw.season < season)])
        rng = np.random.default_rng(season)
        gs = games[(games.season == season) & games.played]
        for g in gs.itertuples():
            gd = g._asdict()
            for side in ("home", "away"):
                b = tw[(tw.game_id == g.game_id) & (tw.team == gd[f"{side}_team"])]
                if b.empty:
                    break
                gd[f"{side}_base"] = b.iloc[0].to_dict()
            else:
                players = ph[(ph.game_id == g.game_id) & ph.position.isin(SKILL)]
                props = pp[pp.game_id == g.game_id]
                anchor_set = {
                    "market": (g.spread_line, g.total_line, md_mkt, td_mkt),
                    "model": (gp.loc[g.game_id, "mu_margin"], gp.loc[g.game_id, "mu_total"], md_model, td_model),
                }
                for anchor in anchors:
                    mm, mt, md, td = anchor_set[anchor]
                    sims = simulate_game(gd, players, tm, md, td, yards, means, float(mm), float(mt), rng, conc=conc)
                    for r in props.itertuples():
                        rows.append({"season": season, "game_id": g.game_id, "market": r.market, "player_id": r.player_id,
                                     "anchor": anchor, "p_sim": prop_prob(sims, r.player_id, r.market, r.line),
                                     "y": r.y, "line": r.line, "p_model": r.p_model, "p_base": r.p_base})
                    # same-team pairs: QB passing over + a receiver's receiving-yards over
                    qb = props[props.market == "pass_yds"]
                    rec = props[props.market == "rec_yds"]
                    for q in qb.itertuples():
                        sq = sims.get(q.player_id, {}).get("pass_yds")
                        if sq is None:
                            continue
                        a = sq > q.line
                        for w in rec[rec.team == q.team].itertuples():
                            sw = sims.get(w.player_id, {}).get("rec_yds")
                            if sw is None:
                                continue
                            b = sw > w.line
                            pairs.append({"season": season, "game_id": g.game_id, "anchor": anchor, "qb": q.player_id,
                                          "rec": w.player_id, "pa_sim": a.mean(), "pb_sim": b.mean(),
                                          "pab_sim": (a & b).mean(), "pa_ml": q.p_model, "pb_ml": w.p_model,
                                          "ya": float(q.y > q.line), "yb": float(w.y > w.line)})
        log(season, "simulated", len(gs), "games")
    res = pd.DataFrame(rows)
    res.to_parquet(DATA / f"sim_props{tag}.parquet")
    pd.DataFrame(pairs).to_parquet(DATA / f"sim_pairs{tag}.parquet")
    return res


def _logit(p):
    p = np.clip(np.asarray(p, float), 1e-4, 1 - 1e-4)
    return np.log(p / (1 - p))


def _y(e, m):
    return (e.y >= 1).astype(float).to_numpy() if m == "anytime_td" else (e.y > e.line).astype(float).to_numpy()


def recalibrate(res):
    """Per market and anchor: p_cal = sigmoid(a + b*logit(p_sim)), fitted on 2025 and applied to 2026."""
    from sklearn.linear_model import LogisticRegression
    res = res.copy()
    res["p_cal"] = np.nan
    coefs = {}
    for (anchor, m), e in res.dropna(subset=["p_sim"]).groupby(["anchor", "market"]):
        fit = e[e.season == CALIB_SEASON]
        lr = LogisticRegression(C=1e6).fit(_logit(fit.p_sim)[:, None], _y(fit, m))
        coefs[f"{anchor}|{m}"] = (float(lr.intercept_[0]), float(lr.coef_[0, 0]))
        res.loc[e.index, "p_cal"] = lr.predict_proba(_logit(e.p_sim)[:, None])[:, 1]
    return res, coefs


def report(res):
    rng = np.random.default_rng(0)
    res, coefs = recalibrate(res)
    print(f"recalibration (a, b) fitted on {CALIB_SEASON}:", {k: tuple(round(x, 2) for x in v) for k, v in coefs.items()})
    out = {"recalibration": coefs}
    for (season, anchor), d in res.groupby(["season", "anchor"]):
        print(f"\n=== {season}, anchor = {anchor} ===")
        for m, e in d.groupby("market"):
            e = e.dropna(subset=["p_sim"])
            y = (e.y >= 1).astype(float).to_numpy() if m == "anytime_td" else (e.y > e.line).astype(float).to_numpy()
            Ls, Lm, Lb = ll(e.p_sim, y), ll(e.p_model, y), ll(e.p_base, y)
            pbl = 1 / (1 + np.exp(-(np.log(np.clip(e.p_sim, 1e-4, 1 - 1e-4) / (1 - np.clip(e.p_sim, 1e-4, 1 - 1e-4)))
                                    + np.log(e.p_model / (1 - e.p_model))) / 2))
            Lbl = ll(pbl, y)
            Lc = ll(e.p_cal, y)
            pbc = 1 / (1 + np.exp(-(_logit(e.p_cal) + _logit(e.p_model)) / 2))
            Lbc = ll(pbc, y)
            r = {"n": len(e), "sim": boot_ci(Ls, rng), "ml": boot_ci(Lm, rng), "form": boot_ci(Lb, rng),
                 "blend": boot_ci(Lbl, rng), "sim_minus_ml": boot_ci(Ls - Lm, rng), "blend_minus_ml": boot_ci(Lbl - Lm, rng),
                 "mean_p_sim": float(e.p_sim.mean()), "mean_y": float(y.mean()),
                 "sim_cal": boot_ci(Lc, rng), "cal_minus_ml": boot_ci(Lc - Lm, rng),
                 "blend_cal": boot_ci(Lbc, rng), "blend_cal_minus_ml": boot_ci(Lbc - Lm, rng)}
            out[f"{season}|{anchor}|{m}"] = r
            f = lambda x: f"{x[0]:+.3f} [{x[1]:+.3f}, {x[2]:+.3f}]"  # noqa: E731
            print(f"{m:<11} n={r['n']:<5} sim {r['sim'][0]:.3f} ml {r['ml'][0]:.3f} form {r['form'][0]:.3f} "
                  f"blend {r['blend'][0]:.3f} | sim-ml {f(r['sim_minus_ml'])} blend-ml {f(r['blend_minus_ml'])} "
                  f"| mean P(over) {r['mean_p_sim']:.3f} vs actual {r['mean_y']:.3f}")
            if season > CALIB_SEASON:
                print(f"{'':<11} calibrated sim {r['sim_cal'][0]:.3f} ({f(r['cal_minus_ml'])} vs ml)  "
                      f"calibrated blend {r['blend_cal'][0]:.3f} ({f(r['blend_cal_minus_ml'])} vs ml)")
    (DATA / "sim_results.json").write_text(json.dumps(out, indent=1))


def grid(concs=(3, 6, 12, 24, 40)):
    """Usage-noise grid on 2024-25 (market anchor): raw log loss and calibration slope per market."""
    from sklearn.linear_model import LogisticRegression
    rows = []
    for c in concs:
        res = main(conc=c, anchors=("market",), seasons=(2024, 2025), tag=f"_conc{c}")
        for m, e in res.dropna(subset=["p_sim"]).groupby("market"):
            y = _y(e, m)
            slope = LogisticRegression(C=1e6).fit(_logit(e.p_sim)[:, None], y).coef_[0, 0]
            rows.append({"conc": c, "market": m, "logloss": float(ll(e.p_sim, y).mean()), "slope": float(slope)})
        log("conc", c, "done")
    g = pd.DataFrame(rows)
    print(g.pivot(index="market", columns="conc", values="logloss").round(4))
    print(g.pivot(index="market", columns="conc", values="slope").round(2))
    g.to_csv(DATA / "sim_conc_grid.csv", index=False)


if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1 and sys.argv[1] == "grid":
        grid()
    else:
        conc = float(sys.argv[1]) if len(sys.argv) > 1 else None
        report(main(conc=conc))
