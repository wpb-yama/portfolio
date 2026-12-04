"""Forward pricing: a price list for upcoming games, written once before kickoff and never overwritten.

    .venv/Scripts/python.exe forward.py refresh             # re-download schedules, 2026 pbp and player stats; rebuild ratings
    .venv/Scripts/python.exe forward.py build 13            # snapshot: live weather, players, ML + simulation prices,
                                                            #   Claude request file (no Claude calls)
    .venv/Scripts/python.exe claude_cli.py run --dir data/forward/2026_wk13 --model claude-sonnet-5-5 --modes adjuster
    .venv/Scripts/python.exe forward.py export 13           # -> data/prices/forward/2026_wk13_forward.csv (once)
    .venv/Scripts/python.exe forward.py export 13 --no-claude   # same, without Claude (source says ml+sim)
    .venv/Scripts/python.exe forward.py export 13 --dry-run     # test export into the snapshot folder; nothing frozen
    .venv/Scripts/python.exe forward.py replay 12           # check: a played week through the forward path, results hidden

What changes from the backtest exporter (export_prices.py), and nothing else:
- Players come from the week's roster (status ACT, skill positions) minus players listed Out or Doubtful on the
  injury report. Questionable players stay in: every prop is priced assuming the player plays, and props on players
  who don't play are void. Each player gets a placeholder row for the game, so the history features are computed
  exactly as in training, from earlier games only.
- Players with no NFL history are skipped (no form line to hang).
- The QB for passing yards is nflverse's projected starter, not who actually started.
- Weather is the live Open-Meteo forecast, fetched at build time; the market line is the line at build time
  (nflverse's current line), not a closing line.
- Models are exactly the validated ones: game and prop models trained on 2015-2025, distributions and the
  market-anchoring stack fitted on 2018-24, source rules from data/sources.json.

`build` freezes every input in data/forward/2026_wkNN/; `export` reads only that snapshot plus Claude's results, so
Claude and the ML model see the same players and numbers. The exporter stops instead of falling back silently: a
missing line, weather, simulation or Claude result, or a price whose source differs from sources.json, is an error.
"""
from __future__ import annotations

import argparse
import json

import nflreadpy as nfl
import numpy as np
import pandas as pd

import claude_pricing as cpx
import export_prices as ep
import run_game as rg
from nflprice.data import DATA, FRANCHISE, pbp, schedules
from nflprice.evaluate import market_anchored
from nflprice.game_model import LADDER, MarginDist, TotalDist, fit_mean
from nflprice.games import build_games
from nflprice.props import (MARKETS, attach_context, baseline_mu, features, history_features, make_dist,
                            market_rows, player_weeks, walk_forward)
from nflprice.sim import SKILL, TeamModel, play_yards, simulate_game, team_weeks
from nflprice.venues import venue_table
from nflprice.weather import live_forecast
from run_sim import pos_means

SEASON = 2026
FWD = DATA / "forward"
PRICES = DATA / "prices" / "forward"
CLAUDE_MODEL = "claude-sonnet-5-5"   # the model the source rules were chosen with
MODE = "adjuster"                    # the production mode (sources.json)
REQUIRED = ["spread_line", "total_line", "home_moneyline", "away_moneyline", "home_spread_odds",
            "away_spread_odds", "over_odds", "under_odds", "home_qb_id", "away_qb_id"]
SIM_KEY = {"pass_yds": "pass_yds", "rush_yds": "rush_yds", "rec_yds": "rec_yds", "receptions": "receptions"}

# The one sentence of the validated system prompt that changes: forward packets can't know who is active.
OLD_ACTIVE = ("Every player listed under props is active for this game (inactives are announced before kickoff), so an "
              "injury tag on a listed player means he plays, possibly limited.")
NEW_ACTIVE = ("Price each listed prop assuming the player plays: props on players who don't play are void, so an "
              "injury tag on a listed player matters only for how limited he may be.")
assert cpx.SYSTEM.count(OLD_ACTIVE) == 1
FWD_SYSTEM = cpx.SYSTEM.replace(OLD_ACTIVE, NEW_ACTIVE)


def now_utc() -> pd.Timestamp:
    return pd.Timestamp.now(tz="UTC").tz_localize(None).floor("s")


def wdir(week, replay):
    return FWD / (f"replay_{SEASON}_wk{week:02d}" if replay else f"{SEASON}_wk{week:02d}")


def stop(msg):
    raise SystemExit("STOP: " + msg)


# ---------------- refresh ----------------
def refresh():
    rg.build(True)                         # schedules + current-season pbp -> team games, ratings, QB ratings
    player_weeks(refresh_current=SEASON)   # weekly player stats
    sched, pw = schedules(), player_weeks()
    played = sched[(sched.season == SEASON) & sched.played]
    print(f"schedule: {SEASON} played through week {played.week.max()} ({len(played)} games); "
          f"player stats through week {pw[pw.season == SEASON].week.max()}")
    FWD.mkdir(exist_ok=True)
    (FWD / "refreshed.json").write_text(json.dumps({"refreshed_utc": str(now_utc())}))


# ---------------- build ----------------
def build(week, replay=False):
    out = wdir(week, replay)
    if any((out / "cli").rglob("*.json")):
        stop(f"Claude has already priced the snapshot in {out.name}; rebuilding would desync them. "
             f"Move that folder aside to rebuild.")
    built = now_utc()
    sched = schedules()
    tgt = sched[(sched.season == SEASON) & (sched.week == week)]
    started = []
    if replay:
        cutoff = tgt.kickoff_utc.min()
    else:
        cutoff = built
        started = tgt.loc[tgt.kickoff_utc <= cutoff, "game_id"].tolist()
        tgt = tgt[tgt.kickoff_utc > cutoff]
    if tgt.empty:
        stop(f"no unplayed week-{week} games")
    missing = {c: tgt.game_id[tgt[c].isna()].tolist() for c in REQUIRED if tgt[c].isna().any()}
    if missing:
        stop(f"week {week} has no market line or projected QB yet for some games: {missing}")

    # freshness: every earlier game must be final in the schedule and in the player stats
    pw = player_weeks()
    before = sched[(sched.season == SEASON) & (sched.kickoff_utc < cutoff) & (sched.week < week)]
    if not replay and (~before.played).any():
        stop(f"schedule is stale (unplayed: {before.loc[~before.played, 'game_id'].tolist()[:5]}): run `forward.py refresh`")
    lag = sorted(set(before.game_id) - set(pw.game_id))
    if lag:
        stop(f"player stats lack {len(lag)} played games (e.g. {lag[:3]}): run `forward.py refresh`, or wait for nflverse")
    if replay:
        pw = pw[~pw.game_id.isin(tgt.game_id)]          # hide the week's own results
    elif pw.game_id.isin(tgt.game_id).any():
        stop("player stats already hold rows for games being priced")

    # weather: the live forecast for upcoming outdoor games (replay keeps the stored forecast)
    ctx = build_games(sched)
    ctx = ctx[ctx.game_id.isin(tgt.game_id)]
    wf = DATA / "weather.parquet"
    if not replay:
        wx = live_forecast(ctx, venue_table())
        old = pd.read_parquet(wf)
        pd.concat([old[~old.game_id.isin(wx.game_id)], wx], ignore_index=True).to_parquet(wf)
    have_wx = set(pd.read_parquet(wf).game_id)
    no_wx = [g for g in ctx.loc[~ctx.indoor, "game_id"] if g not in have_wx]
    if no_wx:
        stop(f"no weather for outdoor games {no_wx}")

    # game model: the validated mean model (trained 2015-25), then the market-anchored stack (fitted 2018-24)
    games = rg.build(False)
    gw = games[games.game_id.isin(tgt.game_id)].reset_index(drop=True)
    feats = LADDER["+venue/weather"]
    if gw[feats].isna().any().any():
        stop(f"missing game features: {gw[feats].columns[gw[feats].isna().any()].tolist()}")
    tr = games[(games.season < SEASON) & games.played]
    gw["mu_margin"] = fit_mean(tr, feats, "margin").predict(gw[feats].to_numpy(float))
    gw["mu_total"] = fit_mean(tr, feats, "total_pts").predict(gw[feats].to_numpy(float))
    gp = pd.read_parquet(DATA / "game_preds.parquet")
    hist = gp[gp.played & gp.season.between(2018, 2024)]
    gr = json.loads((DATA / "game_results.json").read_text())["+venue/weather"]
    md_model, td_model = MarginDist(gr["sigma_margin"], np.array(gr["weights"])), TotalDist(gr["sigma_total"])
    pa, _ = market_anchored(hist, gw, md_model, td_model)
    gw[["p_win", "p_cover", "p_over"]] = pa[["p_win", "p_cover", "p_over"]].to_numpy()

    # players: the week's active roster minus Out / Doubtful
    ros = nfl.load_rosters_weekly([SEASON]).to_pandas()
    ros = ros[ros.week == week]
    if ros.empty:
        stop(f"nflverse has no week-{week} roster yet")
    ros["team"] = ros.team.replace(FRANCHISE)
    teams = set(tgt.home_team) | set(tgt.away_team)
    ros = ros[ros.team.isin(teams) & (ros.status == "ACT") & ros.position.isin(SKILL) & ros.gsis_id.notna()]
    inj = nfl.load_injuries([SEASON]).to_pandas()
    inj["team"] = inj.team.replace(FRANCHISE)
    inj = inj[(inj.week == week) & inj.team.isin(teams)]
    ruled_out = set(inj.loc[inj.report_status.isin(["Out", "Doubtful"]), "gsis_id"])
    avail = ros[~ros.gsis_id.isin(ruled_out)].drop_duplicates("gsis_id")
    for g in tgt.itertuples():
        for side in ("home", "away"):
            qb = getattr(g, f"{side}_qb_id")
            if qb in ruled_out:
                (print if replay else stop)(f"{g.game_id}: projected starting QB {getattr(g, f'{side}_qb_name')} is listed Out/Doubtful")
            if qb not in set(avail.gsis_id):
                print(f"note: {g.game_id} projected QB {getattr(g, f'{side}_qb_name')} not on the ACT roster list")

    # placeholder rows: stats blank, so history_features gives each player's history through his last game
    side = {}
    for g in tgt.itertuples():
        side[g.home_team], side[g.away_team] = (g.game_id, g.away_team), (g.game_id, g.home_team)
    last = pw.merge(sched[["game_id", "kickoff_utc"]], on="game_id").sort_values("kickoff_utc") \
        .groupby("player_id")[["player_display_name", "position"]].last()
    ph = pd.DataFrame({
        "player_id": avail.gsis_id.to_numpy(),
        "player_display_name": avail.gsis_id.map(last.player_display_name).fillna(avail.full_name).to_numpy(),
        "position": avail.gsis_id.map(last.position).fillna(avail.position).to_numpy(),
        "season": SEASON, "week": week, "season_type": "REG",
        "game_id": avail.team.map(lambda t: side[t][0]).to_numpy(), "team": avail.team.to_numpy(),
        "opponent_team": avail.team.map(lambda t: side[t][1]).to_numpy()})
    for c in pw.columns:
        if c not in ph:
            ph[c] = np.nan
    pw_aug = pd.concat([pw, ph[pw.columns]], ignore_index=True)
    H = history_features(pw_aug, sched)
    P = attach_context(H, games)
    P = P[(P.season >= 2015) & ((P.season < SEASON) | P.game_id.isin(tgt.game_id))]
    fut = P[P.game_id.isin(tgt.game_id)]
    print(f"{len(avail)} available skill players, {int((fut.h_games > 0).sum())} with NFL history; "
          f"{len(ruled_out & set(ros.gsis_id))} ruled out (Out/Doubtful)")

    # prop models: the validated configuration (trained on 2015-25, distributions fitted on 2018-24 predictions)
    pp = pd.read_parquet(DATA / "props_preds.parquet")
    cand = []
    for market in MARKETS:
        d = market_rows(P, market).reset_index(drop=True)
        d["mu_base"] = baseline_mu(d, market)
        pred, _ = walk_forward(d, market, features(market, True), SEASON)
        pred = pred[pred.game_id.isin(tgt.game_id) & (pred.h_games > 0)].copy()
        fit = pp[(pp.market == market) & (pp.season < 2025)]
        dist = make_dist(market).fit(fit.mu, fit.y)
        pred["market"] = market
        pred["line"] = 0.5 if market == "anytime_td" else np.floor(pred.mu_base) + 0.5
        pred["p_model"] = dist.p_over(pred.mu) if market == "anytime_td" else dist.p_over(pred.mu, pred.line)
        cand.append(pred)
    cand = pd.concat(cand, ignore_index=True)
    # QBs get props only as the projected starter (the backtest list held only QBs who played; a backup with a
    # rushing history would otherwise be listed)
    cand = cand[(cand.position != "QB") | (cand.player_id == cand.team_qb_id)]
    props = pd.concat([cand[(cand.market == m) & (cand.team == t)].nlargest(k, "mu_base")
                       for m, k in cpx.PER_TEAM.items() for t in sorted(teams)], ignore_index=True)

    # simulation, as in the backtest (market anchors, the 2024 recalibration is applied at export)
    sims = simulate_week(week, tgt, games, gw, pw, pw_aug, fut, hist, sched)
    props["p_sim"] = [np.nan if m == "anytime_td" else
                      float((sims[g][pid][SIM_KEY[m]] > L).mean()) if SIM_KEY[m] in sims[g].get(pid, {}) else np.nan
                      for g, pid, m, L in zip(props.game_id, props.player_id, props.market, props.line)]

    # Claude requests (adjuster mode only), built from this same snapshot
    packets = claude_packets(week, gw, games, props, pw, sched, inj, md_model)
    out.mkdir(parents=True, exist_ok=True)
    with open(out / f"requests_{MODE}.jsonl", "w", encoding="utf-8") as f:
        for packet, model in packets:
            r = cpx.request(packet, model, MODE)
            r["params"]["system"] = FWD_SYSTEM + cpx.ADJUSTER_NOTE
            r["params"]["model"] = CLAUDE_MODEL
            f.write(json.dumps(r) + "\n")
    (out / "model_prices.json").write_text(json.dumps({p["game_id"]: m for p, m in packets}))
    keep = ["game_id", "week", "kickoff_utc", "home_team", "away_team", "spread_line", "total_line", "mu_margin",
            "mu_total", "p_win", "p_cover", "p_over", "home_qb_name", "away_qb_name", "roof", "temp_f", "wind_mph",
            "precip_mm"]
    gw[keep].to_parquet(out / "games.parquet")
    props[["game_id", "market", "player_id", "player_display_name", "position", "team", "mu", "mu_base", "line",
           "p_model", "p_sim"]].to_parquet(out / "props.parquet")
    wxs = pd.read_parquet(wf)
    wxs = wxs[wxs.game_id.isin(tgt.game_id)]
    meta = {"season": SEASON, "week": week, "replay": replay, "built_utc": str(built), "cutoff_utc": str(cutoff),
            "games": gw.game_id.tolist(), "excluded_already_started": started,
            "refreshed_utc": (json.loads((FWD / "refreshed.json").read_text())["refreshed_utc"]
                              if (FWD / "refreshed.json").exists() else None),
            "weather": {r.game_id: {"source": r.wx_source,
                                    "fetched_utc": None if "wx_fetched_utc" not in wxs or pd.isna(r.wx_fetched_utc)
                                    else str(r.wx_fetched_utc)} for r in wxs.itertuples()},
            "roof": dict(zip(gw.game_id, gw.roof)),
            "roof_assumed": gw.loc[gw.roof_assumed.astype(bool), "game_id"].tolist(),
            "projected_qbs": {g.game_id: [g.home_qb_name, g.away_qb_name] for g in gw.itertuples()},
            "ruled_out": sorted(ruled_out & set(ros.gsis_id)),
            "injury_report_rows": int(len(inj)), "props": int(len(props)), "prop_players": int(props.player_id.nunique()),
            "claude": {"model": CLAUDE_MODEL, "mode": MODE, "requests": len(packets)}}
    (out / "meta.json").write_text(json.dumps(meta, indent=1, default=str))
    print(f"built {out.relative_to(DATA.parent)}: {len(gw)} games, {len(props)} props, {props.player_id.nunique()} players"
          + (f"; excluded (already kicked off): {started}" if started else ""))


def simulate_week(week, tgt, games, gw, pw, pw_aug, fut, hist, sched):
    tw = team_weeks(pw_aug, sched, games)
    positions = pw.groupby("player_id")["position"].agg(lambda s: s.mode().iloc[0])
    tm = TeamModel().fit(tw[(tw.season >= 2015) & (tw.season < SEASON)])
    yards = play_yards(pbp(list(range(SEASON - 3, SEASON))), positions)
    means = pos_means(pw[(pw.season >= SEASON - 3) & (pw.season < SEASON)])
    md = MarginDist().fit(hist["spread_line"], hist["margin"])
    td = TotalDist().fit(hist["total_line"], hist["total_pts"])
    rng = np.random.default_rng(SEASON * 100 + week)
    gi = games.set_index("game_id")
    sims = {}
    for g in gw.itertuples():
        gd = gi.loc[g.game_id].to_dict()
        gd["game_id"] = g.game_id
        for s in ("home", "away"):
            b = tw[(tw.game_id == g.game_id) & (tw.team == gd[f"{s}_team"])]
            if b.empty:
                stop(f"no team baseline for {gd[f'{s}_team']} in {g.game_id}")
            gd[f"{s}_base"] = b.iloc[0].to_dict()
        players = fut[(fut.game_id == g.game_id) & fut.position.isin(SKILL) & (fut.h_games > 0)]
        sims[g.game_id] = simulate_game(gd, players, tm, md, td, yards, means, float(g.spread_line),
                                        float(g.total_line), rng)
    return sims


def claude_packets(week, gw, games, props, pw, sched, inj, md):
    """The backtest packet (claude_pricing.build_packets), from the forward snapshot."""
    tg = pd.read_parquet(DATA / "team_games.parquet")
    pwk = pw.merge(sched[["game_id", "kickoff_utc"]], on="game_id").sort_values("kickoff_utc")
    rep = inj[inj.report_status.isin(["Out", "Doubtful", "Questionable"])]
    stadium = sched.set_index("game_id")["stadium"]
    full = games.set_index("game_id")
    packets = []
    for g in gw.itertuples():
        x = full.loc[g.game_id]
        before = g.kickoff_utc
        local = before + pd.Timedelta(hours=cpx.rg_venue_offset(x.venue, before))
        teams = {}
        for s in ("home", "away"):
            team = x[f"{s}_team"]
            res, stats = cpx._team_season_lines(sched, tg, team, before)
            ir = rep[rep.team == team]
            teams[s] = {"team": team, "starting_qb": x[f"{s}_qb_name"], "results_this_season": res,
                        "season_stats": stats, "rest_days": x[f"{s}_rest"], "travel_km": round(x[f"{s}_travel_km"]),
                        "time_zones_crossed": x[f"{s}_tz_shift"],
                        "injury_report": [f"{r.full_name} ({r.position}) {r.report_status} - {r.report_primary_injury}"
                                          for r in ir.itertuples()]}
        packet = {"game_id": g.game_id, "week": int(week), "kickoff_local": local.strftime("%a %Y-%m-%d %H:%M"),
                  "venue": f"{stadium[g.game_id]}{' (neutral site)' if x.neutral else ''}",
                  "roof": x.roof, "surface": "grass" if x.grass else "artificial turf",
                  "weather_forecast": None if x.indoor else {"temp_f": round(x.temp_f), "wind_mph": round(x.wind_mph),
                                                             "precip_mm": round(x.precip_mm, 1)},
                  "home": teams["home"], "away": teams["away"]}
        plist, mprops, players = [], [], {}
        for r in props[props.game_id == g.game_id].itertuples():
            key = f"{r.market}|{r.player_id}"
            if r.player_id not in players:
                players[r.player_id] = {"player": r.player_display_name, "position": r.position, "team": r.team,
                                        "last_5_games": cpx._player_log(pwk, r.player_id, before)}
            plist.append({"key": key, "player": r.player_display_name, "market": cpx.MARKET_LABEL[r.market],
                          "line": None if r.market == "anytime_td" else float(r.line)})
            mprops.append({"key": key, "projection": round(float(r.mu), 2), "p_over": round(float(r.p_model), 3)})
        packet["player_game_logs"] = players
        packet["props"] = plist
        gt, eq = md.prob_gt(np.array([g.mu_margin]), np.array([0.0]))
        model = {"home_win_prob": round(float(gt[0] / (1 - eq[0])), 3), "expected_home_margin": round(g.mu_margin, 1),
                 "expected_total": round(g.mu_total, 1), "props": mprops}
        packets.append((packet, model))
    return packets


# ---------------- export ----------------
def load_claude(out, games, props):
    """Claude's form-line probabilities; every game and every requested key must be there."""
    d = out / "cli" / CLAUDE_MODEL / MODE
    claude, problems = {}, []
    for gid in games.game_id:
        f = d / f"{MODE}-{gid}.json"
        if not f.exists():
            problems.append(f"{gid}: no result")
            continue
        o = json.loads(f.read_text())["output"]
        got = {p["key"]: p["p_over"] for p in o["props"]}
        want = {f"{m}|{p}" for m, p in zip(*props.loc[props.game_id == gid, ["market", "player_id"]].T.values)}
        if want - set(got):
            problems.append(f"{gid}: {len(want - set(got))} props missing")
        for k, v in got.items():
            m, pid = k.split("|")
            claude[(gid, m, pid)] = float(v)
    if problems:
        stop("Claude results incomplete (run claude_cli.py, or export with --no-claude):\n  " + "\n  ".join(problems))
    return claude


def export(week, replay=False, no_claude=False, dry_run=False):
    out = wdir(week, replay)
    if not (out / "meta.json").exists():
        stop(f"no snapshot: run `forward.py build {week}` first")
    meta = json.loads((out / "meta.json").read_text())
    games = pd.read_parquet(out / "games.parquet")
    props = pd.read_parquet(out / "props.parquet")
    priced = now_utc()
    dest = (out if replay or dry_run else PRICES) / f"{SEASON}_wk{week:02d}_forward{'_dryrun' if dry_run else ''}.csv"
    dropped = []
    if not replay:
        if dest.exists() and not dry_run:
            stop(f"{dest.name} is already written; forward files are frozen once priced")
        dropped = games.loc[games.kickoff_utc <= priced, "game_id"].tolist()
        games = games[games.kickoff_utc > priced]
        if games.empty:
            stop("every game in the snapshot has kicked off")
    sources = json.loads((DATA / "sources.json").read_text())
    claude = {} if no_claude else load_claude(out, games, props)

    gp = pd.read_parquet(DATA / "game_preds.parquet")
    hist = gp[gp.played & gp.season.between(2018, 2024)]
    gr = json.loads((DATA / "game_results.json").read_text())["+venue/weather"]
    md_model, td_model = MarginDist(gr["sigma_margin"], np.array(gr["weights"])), TotalDist(gr["sigma_total"])
    md = MarginDist().fit(hist["spread_line"], hist["margin"])
    td = TotalDist().fit(hist["total_line"], hist["total_pts"])
    pricer = ep.PropPricer(sources, pd.read_parquet(DATA / "props_preds.parquet"))
    rows = []
    for g in games.itertuples(index=False):
        g = pd.Series(g._asdict())
        gr_rows, _ = ep.game_rows(g, g[["p_win", "p_cover", "p_over"]], md, td, md_model, td_model)
        rows += gr_rows
        gpp = props[props.game_id == g.game_id]
        keys = [f"{m}|{p}" for m, p in zip(gpp.market, gpp.player_id)]
        rows += ep.prop_rows(g, gpp, keys, pricer, None, claude)
    df = pd.DataFrame(rows)
    df.insert(0, "season", SEASON)
    df["listable"] = df["listable"].fillna(True).astype(bool)
    df["fair_decimal_odds"] = np.where(df.p > 0, 1 / df.p.clip(lower=1e-9), np.nan)

    errs = ep.check(df)
    for m in MARKETS:
        want = sources["props"][m]["source"]
        if not no_claude and sources["claude"]["markets"][m]["include"]:
            want += "+claude"
        got = set(df.loc[df.market == m, "source"])
        if got - {want}:
            errs.append(f"{m}: source {sorted(got)} differs from sources.json ({want})")
    if errs:
        stop(f"week {week}: checks failed, file not written:\n  " + "\n  ".join(errs[:20]))
    dest.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(dest, index=False)
    meta.update({"priced_utc": str(priced), "excluded_kicked_off_before_export": dropped,
                 "claude_included": not no_claude, "rows": int(len(df)), "file": dest.name})
    dest.with_suffix(".json").write_text(json.dumps(meta, indent=1, default=str))
    print(f"wrote {dest.relative_to(DATA.parent)}: {games.shape[0]} games, {len(df)} rows, "
          f"{df.player_id.nunique()} prop players, Claude {'off' if no_claude else 'on'}"
          + (f"; dropped (kicked off since build): {dropped}" if dropped else ""))
    return df


# ---------------- replay check ----------------
def compare(week):
    """A played week through the forward path vs the backtest exporter. Game lines should match; prop features and
    means for players in both lists should match; the player lists differ (roster vs who recorded a stat)."""
    out = wdir(week, True)
    fwd = pd.read_csv(out / f"{SEASON}_wk{week:02d}_forward.csv")
    bt = pd.read_csv(DATA / "prices" / f"{SEASON}_wk{week:02d}.csv")
    k = ["game_id", "market", "line", "selection"]
    gl = fwd[fwd.player_id.isna()].merge(bt[bt.player_id.isna()], on=k, suffixes=("_f", "_b"))
    print(f"game lines: {len(gl)} rows matched of {int(fwd.player_id.isna().sum())}; "
          f"max |p diff| {(gl.p_f - gl.p_b).abs().max():.2e}, max |model-only diff| "
          f"{(gl.p_model_only_f - gl.p_model_only_b).abs().max():.2e}")
    props = pd.read_parquet(out / "props.parquet")
    pp = pd.read_parquet(DATA / "props_preds.parquet")
    m = props.merge(pp[pp.season == SEASON], on=["game_id", "market", "player_id"], suffixes=("_f", "_b"))
    print(f"props: {len(props)} forward, {len(m)} also in the backtest predictions")
    for mk, e in m.groupby("market"):
        print(f"  {mk:<11} n={len(e):<4} max |mu diff| {(e.mu_f - e.mu_b).abs().max():.2e}  "
              f"max |form line diff| {(e.line_f - e.line_b).abs().max():.1f}  "
              f"max |p_model diff| {(e.p_model_f - e.p_model_b).abs().max():.2e}")
    bk = json.loads((DATA / "claude" / "model_prices.json").read_text())
    bkeys = {(g, p["key"]) for g, v in bk.items() if g.startswith(f"{SEASON}_{week:02d}_") for p in v["props"]}
    fkeys = {(g, f"{mk}|{p}") for g, mk, p in zip(props.game_id, props.market, props.player_id)}
    print(f"priced props: {len(fkeys)} forward, {len(bkeys)} backtest, {len(fkeys & bkeys)} in both")
    only_f = props[[(g, f"{mk}|{p}") not in bkeys for g, mk, p in zip(props.game_id, props.market, props.player_id)]]
    print("  forward-only examples:", only_f[["market", "player_display_name", "team", "mu_base"]].head(8).to_dict("records"))
    fm = fwd[fwd.is_main & fwd.selection.isin(["over"])]
    print("forward main-line mean P(over) by market:", fm.groupby("market").p.mean().round(3).to_dict())


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["refresh", "build", "export", "replay"])
    ap.add_argument("week", type=int, nargs="?")
    ap.add_argument("--no-claude", action="store_true")
    ap.add_argument("--dry-run", action="store_true", help="write into the snapshot folder; nothing is frozen")
    a = ap.parse_args()
    if a.cmd == "refresh":
        refresh()
    elif a.cmd == "build":
        build(a.week)
    elif a.cmd == "export":
        export(a.week, no_claude=a.no_claude, dry_run=a.dry_run)
    else:
        build(a.week, replay=True)
        export(a.week, replay=True, no_claude=True)
        compare(a.week)
