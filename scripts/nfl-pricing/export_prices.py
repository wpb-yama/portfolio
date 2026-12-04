"""The final output: a price list per week, every market with its fair probability.

    .venv/Scripts/python.exe export_prices.py            # 2026 weeks 1-12 (backtest)
    .venv/Scripts/python.exe export_prices.py 7 8        # chosen weeks

Writes data/prices/2026_wkNN.csv, one row per selection, using the source rules in README and
data/sources.json:

Game lines (moneyline, spread ladder, total ladder)
- p:            market-anchored. The stack (fitted 2018-24) gives the main-line cover and over probabilities;
                one margin distribution per game is re-centred to match the cover probability, and the
                moneyline and every alternate spread come from it. The total ladder works the same way.
- p_model_only: the game model alone (no market input), at the same lines.

Player props (passing/rushing/receiving yards, receptions: over/under at a main line and alternates;
anytime TD: yes/no), for the players Claude priced (top players per team and market).
- the ML model's distribution at any line;
- blended 50/50 in log-odds with the calibrated simulation where sources.json says ml+sim;
- then Claude's adjustment where sources.json includes it: Claude priced the form line only, so its
  adjustment there is carried to the other lines as a constant shift in log-odds.
- main line = the half-point line nearest 50%; alternates either side.

Probabilities are fair: no overround. Every row says where its price came from. The file is not
written if any coherence check fails (selections sum to 1, ladders monotone, probabilities in [0, 1]).
Known leak in the backtest: the prop list holds players who recorded a stat (the forward run uses the
announced actives instead).
"""
from __future__ import annotations

import json
import sys

import numpy as np
import pandas as pd
from scipy.optimize import brentq

import claude_eval as ce
import run_game as rg
from nflprice.data import DATA, pbp, schedules
from nflprice.evaluate import market_anchored
from nflprice.game_model import MarginDist, TotalDist
from nflprice.props import make_dist, player_weeks
from nflprice.sim import SKILL, TeamModel, play_yards, simulate_game, team_weeks
from run_sim import pos_means

SEASON = 2026
OUT = DATA / "prices"
SPREAD_ALTS = np.arange(-7, 7.5, 0.5)
TOTAL_ALTS = np.arange(-10, 10.5, 0.5)
PROP_ALTS = {"pass_yds": (-50, -25, 25, 50), "rush_yds": (-20, -10, 10, 20), "rec_yds": (-20, -10, 10, 20),
             "receptions": (-2, -1, 1, 2)}
SIM_KEY = {"pass_yds": "pass_yds", "rush_yds": "rush_yds", "rec_yds": "rec_yds", "receptions": "receptions"}


def logit(p):
    p = np.clip(np.asarray(p, float), 1e-4, 1 - 1e-4)
    return np.log(p / (1 - p))


def sigmoid(x):
    return 1 / (1 + np.exp(-np.asarray(x, float)))


# ---------------- game lines ----------------
def recentre(target, f, lo=-40.0, hi=90.0):
    """The centre mu at which f(mu) (increasing in mu) equals target."""
    return brentq(lambda m: f(m) - target, lo, hi)


def game_rows(g, pa, md, td, md_model, td_model) -> list[dict]:
    rows = []
    base = {"game_id": g.game_id, "week": g.week, "kickoff_utc": g.kickoff_utc, "home_team": g.home_team,
            "away_team": g.away_team, "player_id": None, "player": None, "team": None}

    def cover(dist, mu, h):  # P(home covers), P(push) at home handicap h (home + h beats away)
        gt, eq = dist.prob_gt(np.array([mu]), np.array([-h]))
        return float(gt[0]), float(eq[0])

    # one margin distribution, centred so its main-line cover probability matches the stack
    s = float(g.spread_line)
    mu_c = recentre(pa["p_cover"], lambda m: (lambda gt, eq: gt / (1 - eq))(*cover(md, m, -s)))
    pmf, pmf_model = md.pmf(np.array([mu_c]))[0], md_model.pmf(np.array([g.mu_margin]))[0]
    sup = md.support
    for name, p, pm, src in (("home", (pmf * (sup > 0)).sum(), (pmf_model * (sup > 0)).sum(), "anchored"),
                             ("away", (pmf * (sup < 0)).sum(), (pmf_model * (sup < 0)).sum(), "anchored"),
                             ("tie", pmf[sup == 0].sum(), pmf_model[sup == 0].sum(), "anchored")):
        rows.append({**base, "market": "moneyline", "line": None, "selection": name, "p": p, "p_model_only": pm,
                     "is_main": True, "source": src})
    for d in SPREAD_ALTS:
        h = -s + d
        ph, pq = cover(md, mu_c, h)
        mh, mq = cover(md_model, g.mu_margin, h)
        whole = float(h).is_integer()
        sels = [("home", ph, mh), ("away", 1 - ph - pq, 1 - mh - mq)] + ([("push", pq, mq)] if whole else [])
        for name, p, pm in sels:
            rows.append({**base, "market": "spread", "line": h, "selection": name, "p": p, "p_model_only": pm,
                         "is_main": d == 0, "source": "anchored"})

    t = float(g.total_line)
    mu_t = recentre(pa["p_over"], lambda m: (lambda po, pp: po / (1 - pp))(*td.prob_over(np.array([m]), np.array([t])))
                    .item(), lo=0, hi=120)
    for d in TOTAL_ALTS:
        L = t + d
        po, pq = (x.item() for x in td.prob_over(np.array([mu_t]), np.array([L])))
        mo, mq = (x.item() for x in td_model.prob_over(np.array([g.mu_total]), np.array([L])))
        sels = [("over", po, mo), ("under", 1 - po - pq, 1 - mo - mq)] + ([("push", pq, mq)] if float(L).is_integer() else [])
        for name, p, pm in sels:
            rows.append({**base, "market": "total", "line": L, "selection": name, "p": p, "p_model_only": pm,
                         "is_main": d == 0, "source": "anchored"})
    win = (pmf * (sup > 0)).sum() / (1 - pmf[sup == 0].sum())
    return rows, {"game_id": g.game_id, "centre_margin": mu_c, "centre_total": mu_t,
                  "moneyline_vs_stack_gap": float(win - pa["p_win"])}


# ---------------- props ----------------
class PropPricer:
    def __init__(self, sources, pp):
        self.src = sources
        fit = pp[pp.season < 2025]
        self.dist = {m: make_dist(m).fit(e.mu, e.y) for m, e in fit.groupby("market")}

    def p(self, market, mu, sims, pid, lines, claude_p=None, form_line=None, p_sim=None):
        """Probability of over at each line, and a label for the source. `p_sim` (the simulation's
        P(over) at the form line) can be passed instead of the raw `sims` draws."""
        # The shape across lines is the ML model's (its 50% line held ~50% overs in 2023-26). The simulation
        # and Claude were validated at the form line only, so each enters as its form-line adjustment, held
        # constant in log-odds across lines. (Blending whole simulated curves moved receivers' 50% lines
        # ~4 yards low: the simulation's calibration, fitted at form lines, doesn't carry to the median.)
        lines = np.asarray(lines, float)
        p_ml = self.dist[market].p_over(np.full(len(lines), mu), lines)
        ml_form = self.dist[market].p_over(np.array([mu]), np.array([form_line]))[0]
        step3_form, shift, src = ml_form, 0.0, "ml"
        s = sims.get(pid, {}).get(SIM_KEY[market]) if sims else None
        if self.src["props"][market]["source"] == "ml+sim" and (s is not None or p_sim is not None):
            a, b = self.src["recalibration"][f"market|{market}"]
            ps = p_sim if p_sim is not None else (s > form_line).mean()
            step3_form = sigmoid((logit(ml_form) + a + b * logit(ps)) / 2)
            shift, src = float(logit(step3_form) - logit(ml_form)), "ml+sim"
        if claude_p is not None and self.src["claude"]["markets"][market]["include"]:
            shift += float(logit(claude_p) - logit(step3_form)) / 2
            src += "+claude"
        return sigmoid(logit(p_ml) + shift), p_ml, src


def prop_rows(g, gpp, keys, pricer, sims, claude) -> list[dict]:
    rows = []
    base = {"game_id": g.game_id, "week": g.week, "kickoff_utc": g.kickoff_utc, "home_team": g.home_team,
            "away_team": g.away_team}
    for key in keys:
        market, pid = key.split("|")
        r = gpp[(gpp.market == market) & (gpp.player_id == pid)]
        if r.empty:
            continue
        r = r.iloc[0]
        b = {**base, "player_id": pid, "player": r.player_display_name, "team": r.team}
        if market == "anytime_td":
            p = float(r.p_model)
            for name, q in (("yes", p), ("no", 1 - p)):
                rows.append({**b, "market": market, "line": None, "selection": name, "p": q, "p_model_only": q,
                             "is_main": True, "source": "ml", "listable": True})
            continue
        cp = claude.get((g.game_id, market, pid))
        ps = r.get("p_sim")  # forward runs carry the simulation's form-line probability instead of draws
        ps = None if ps is None or pd.isna(ps) else float(ps)
        grid = np.arange(0.5, 600.5 if market != "receptions" else 20.5, 1.0)
        pg, _, _ = pricer.p(market, r.mu, sims, pid, grid, cp, r.line, ps)
        i = int(np.argmin(np.abs(pg - 0.5)))
        main = grid[i]
        # a bookmaker wouldn't list a prop that can't get near even money (e.g. a fringe receiver at 0.5 yards)
        listable = abs(pg[i] - 0.5) <= 0.1
        lines = sorted({main + d for d in (0, *PROP_ALTS[market]) if main + d > 0})
        p, p_ml, src = pricer.p(market, r.mu, sims, pid, lines, cp, r.line, ps)
        for L, q, qm in zip(lines, p, p_ml):
            for name, x, xm in (("over", q, qm), ("under", 1 - q, 1 - qm)):
                rows.append({**b, "market": market, "line": L, "selection": name, "p": float(x),
                             "p_model_only": float(xm), "is_main": L == main, "source": src, "listable": listable})
    return rows


# ---------------- checks ----------------
def check(df: pd.DataFrame) -> list[str]:
    errs = []
    if not df.p.between(0, 1).all() or not df.p_model_only.between(0, 1).all():
        errs.append("probability outside [0, 1]")
    k = ["game_id", "market", "player_id", "line"]
    for col in ("p", "p_model_only"):
        sums = df.fillna({"player_id": "", "line": -999}).groupby(k)[col].sum()
        bad = sums[(sums - 1).abs() > 1e-6]
        if len(bad):
            errs.append(f"{col}: {len(bad)} markets don't sum to 1, e.g. {bad.index[0]} = {bad.iloc[0]:.6f}")
    # ladders: P(home covers) rises with the handicap; P(over) falls with the line
    for (gid, m, pid), e in df[df.selection.isin(["home", "over"]) & df.line.notna()].fillna({"player_id": ""}) \
            .groupby(["game_id", "market", "player_id"]):
        e = e.sort_values("line")
        for col in ("p", "p_model_only"):
            d = np.diff(e[col].to_numpy())
            if (m == "spread" and (d < -1e-9).any()) or (m != "spread" and (d > 1e-9).any()):
                errs.append(f"{col} ladder not monotone: {gid} {m} {pid}")
    return errs


# ---------------- main ----------------
def setup():
    sched = schedules()
    games = rg.build(False)
    gp = pd.read_parquet(DATA / "game_preds.parquet")
    pp = pd.read_parquet(DATA / "props_preds.parquet")
    sources = json.loads((DATA / "sources.json").read_text())
    gr = json.loads((DATA / "game_results.json").read_text())["+venue/weather"]
    md_model, td_model = MarginDist(gr["sigma_margin"], np.array(gr["weights"])), TotalDist(gr["sigma_total"])
    hist = gp[gp.played & gp.season.between(2018, 2024)]
    md = MarginDist().fit(hist["spread_line"], hist["margin"])
    td = TotalDist().fit(hist["total_line"], hist["total_pts"])
    pw = player_weeks()
    ph = pd.read_parquet(DATA / "player_hist.parquet")
    positions = pw.groupby("player_id")["position"].agg(lambda s: s.mode().iloc[0])
    tw = team_weeks(pw, sched, games)
    sim_ctx = {"tm": TeamModel().fit(tw[(tw.season >= 2015) & (tw.season < SEASON)]),
               "yards": play_yards(pbp(list(range(SEASON - 3, SEASON))), positions),
               "means": pos_means(pw[(pw.season >= SEASON - 3) & (pw.season < SEASON)]), "tw": tw, "ph": ph}
    keys = {g: [p["key"] for p in m["props"]] for g, m in
            json.loads((DATA / "claude" / "model_prices.json").read_text()).items()}
    _, cp, _ = ce.load(sources["claude"]["mode"])
    claude = {(r.game_id, r.market, r.player_id): r.c_p for r in cp.itertuples()}
    return dict(games=games, gp=gp, pp=pp, sources=sources, md=md, td=td, md_model=md_model, td_model=td_model,
                hist=hist, sim=sim_ctx, keys=keys, claude=claude)


def simulate(g, games, S, md, td, rng):
    gd = games.set_index("game_id").loc[g.game_id].to_dict()
    gd.update({"game_id": g.game_id})
    for side in ("home", "away"):
        b = S["tw"][(S["tw"].game_id == g.game_id) & (S["tw"].team == gd[f"{side}_team"])]
        if b.empty:
            return {}
        gd[f"{side}_base"] = b.iloc[0].to_dict()
    players = S["ph"][(S["ph"].game_id == g.game_id) & S["ph"].position.isin(SKILL)]
    return simulate_game(gd, players, S["tm"], md, td, S["yards"], S["means"], float(g.spread_line),
                         float(g.total_line), rng)


def export_week(week, C) -> pd.DataFrame:
    gw = C["gp"][(C["gp"].season == SEASON) & (C["gp"].week == week)].reset_index(drop=True)
    pa, _ = market_anchored(C["hist"], gw, C["md_model"], C["td_model"])
    pricer = PropPricer(C["sources"], C["pp"])
    rng = np.random.default_rng(SEASON * 100 + week)
    rows, diag = [], []
    for i, g in gw.iterrows():
        g = pd.Series(g)
        gr, dg = game_rows(g, pa.iloc[i], C["md"], C["td"], C["md_model"], C["td_model"])
        rows += gr
        diag.append(dg)
        sims = simulate(g, C["games"], C["sim"], C["md"], C["td"], rng)
        gpp = C["pp"][C["pp"].game_id == g.game_id]
        rows += prop_rows(g, gpp, C["keys"].get(g.game_id, []), pricer, sims, C["claude"])
    df = pd.DataFrame(rows)
    df.insert(0, "season", SEASON)
    df["listable"] = df["listable"].fillna(True).astype(bool)
    df["fair_decimal_odds"] = np.where(df.p > 0, 1 / df.p.clip(lower=1e-9), np.nan)
    errs = check(df)
    if errs:
        raise SystemExit(f"week {week}: coherence checks failed, file not written:\n  " + "\n  ".join(errs[:20]))
    OUT.mkdir(exist_ok=True)
    df.to_csv(OUT / f"{SEASON}_wk{week:02d}.csv", index=False)
    d = pd.DataFrame(diag)
    print(f"week {week:>2}: {gw.shape[0]} games, {len(df)} rows, {df[df.market.isin(['rush_yds','rec_yds','pass_yds','receptions'])].player_id.nunique()} "
          f"prop players | max |moneyline - stack win prob| {d.moneyline_vs_stack_gap.abs().max():.3f}")
    return df


def score(dfs, C):
    """How well the exported main lines did (a check, not a selection step)."""
    pp = C["pp"][C["pp"].season == SEASON]
    gp = C["gp"].set_index("game_id")
    df = pd.concat(dfs)
    # conditional on no push / no tie, so prices compare like with like against settled outcomes
    push = df[df.selection == "push"].set_index(["game_id", "market", "line"])["p"]
    tie = df[df.selection == "tie"].set_index("game_id")["p"]
    m = df[df.is_main & df.selection.isin(["over", "yes", "home"])].copy()
    m["p"] = [r.p / (1 - push.get((r.game_id, r.market, r.line), 0.0)) if r.market in ("spread", "total") else
              r.p / (1 - tie[r.game_id]) if r.market == "moneyline" else r.p
              for r in m.itertuples()]
    act = pp.set_index(["game_id", "market", "player_id"])["y"]
    out = {}
    for market, e in m.groupby("market"):
        if market in ("spread", "total", "moneyline"):
            y = np.array([gp.loc[r.game_id, "margin"] + (0 if market == "moneyline" else r.line) if market != "total"
                          else gp.loc[r.game_id, "total_pts"] - r.line for r in e.itertuples()])
            keep = y != 0
            y, p = (y[keep] > 0).astype(float), e.p.to_numpy()[keep]
        else:
            yy = np.array([act.get((r.game_id, market, r.player_id), np.nan) for r in e.itertuples()])
            ok = ~np.isnan(yy)
            y = (yy[ok] >= 1).astype(float) if market == "anytime_td" else (yy[ok] > e.line.to_numpy()[ok]).astype(float)
            p = e.p.to_numpy()[ok]
        ll = -(y * np.log(np.clip(p, 1e-4, 1)) + (1 - y) * np.log(np.clip(1 - p, 1e-4, 1)))
        out[market] = {"n": int(len(y)), "mean_p": float(p.mean()), "actual_rate": float(y.mean()), "logloss": float(ll.mean())}
        print(f"{market:<11} n={len(y):<5} mean price {p.mean():.3f}  actual rate {y.mean():.3f}  log loss {ll.mean():.3f}")
    (OUT / f"{SEASON}_main_line_check.json").write_text(json.dumps(out, indent=1))


def main(weeks):
    C = setup()
    dfs = [export_week(w, C) for w in weeks]
    print("\nmain lines, 2026 (scored against outcomes):")
    score(dfs, C)


if __name__ == "__main__":
    main([int(w) for w in sys.argv[1:]] or list(range(1, 13)))
