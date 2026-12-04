"""Top-down game simulation: spread + total -> team points -> team volume -> player usage -> props.

For each game, N simulated games:
1. margin ~ the key-number margin distribution and total ~ the total distribution, centred on the
   anchors (the market's spread and total when there is one, else the game model's);
   home points = (total + margin) / 2, away points = (total - margin) / 2.
2. Team volume given the simulated score: targets and carries from a regression on the team's
   own recent volume, its points and the opponent's points (game script: trailing teams throw),
   wind and roof. Team yards per target likewise.
3. Touchdowns: drawn from the historical distribution of TD counts for that many points,
   split rush/pass by the team's recent rush-TD share, then given to players in proportion to
   their simulated carries and targets.
4. Players: targets and carries split by each player's recent share (multinomial, with
   Dirichlet noise for usage uncertainty); receptions ~ Binomial(targets, catch rate); yards are
   summed from historical per-play yards for the position, scaled to the player's efficiency.
   The QB's passing yards are the team's receiving yards, so the props add up.

Everything a game's simulation uses is known before kickoff; the fitted pieces (volume
regressions, TD table, per-play yards) come from seasons before the one being priced.
"""
from __future__ import annotations

import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression

SKILL = ["QB", "RB", "WR", "TE", "FB"]
N_SIMS = 4000
SHRINK_GAMES = 4          # efficiency shrinkage toward the position mean, in games
DIRICHLET_CONC = 24.0     # usage uncertainty (higher = shares closer to the estimate); chosen on 2024-25, see README
NEW_PLAYER_SHARE = {"WR": 0.04, "TE": 0.03, "RB": 0.03, "FB": 0.01, "QB": 0.0}
NEW_PLAYER_CARRY = {"RB": 0.08, "QB": 0.03, "WR": 0.005, "TE": 0.0, "FB": 0.01}


# ---------------- team level ----------------
def team_weeks(pw: pd.DataFrame, sched: pd.DataFrame, games: pd.DataFrame) -> pd.DataFrame:
    """One row per team-game: volume, efficiency, TDs, points, plus point-in-time team baselines."""
    sk = pw[pw["position"].isin(SKILL)]
    t = sk.groupby(["game_id", "team"]).agg(
        targets=("targets", "sum"), carries=("carries", "sum"), rec_yds=("receiving_yards", "sum"),
        rush_yds=("rushing_yards", "sum"), rush_tds=("rushing_tds", "sum"), rec_tds=("receiving_tds", "sum"),
    ).reset_index()
    s = sched[["game_id", "season", "week", "kickoff_utc", "home_team", "away_team", "home_score", "away_score"]]
    t = t.merge(s, on="game_id")
    home = t["team"] == t["home_team"]
    t["pts"] = np.where(home, t["home_score"], t["away_score"])
    t["opp_pts"] = np.where(home, t["away_score"], t["home_score"])
    t["tds"] = t["rush_tds"] + t["rec_tds"]
    t["ypt"] = t["rec_yds"] / t["targets"].clip(lower=1)
    t = t.merge(games[["game_id", "indoor", "wind_mph", "home_def_pass_epa", "away_def_pass_epa"]], on="game_id", how="left")
    t["opp_def_pass_epa"] = np.where(home, t["away_def_pass_epa"], t["home_def_pass_epa"])
    t["wind_over_10"] = np.clip(t["wind_mph"].fillna(0) - 10, 0, None)
    t = t.sort_values(["team", "kickoff_utc"])
    g = t.groupby("team")
    for c in ("targets", "carries", "ypt", "rush_tds", "tds"):
        t[f"h_{c}"] = g[c].transform(lambda x: x.shift(1).ewm(halflife=8).mean())
    t["h_rush_td_share"] = (t["h_rush_tds"] / t["h_tds"].clip(lower=0.3)).clip(0.15, 0.75)
    return t.dropna(subset=["h_targets"]).reset_index(drop=True)


VOL_X = ["h_targets", "h_carries", "pts", "opp_pts", "wind_over_10", "indoor"]
YPT_X = ["h_ypt", "opp_def_pass_epa", "wind_over_10", "indoor"]


class TeamModel:
    """Volume and efficiency given the (simulated) score; TD counts given points."""

    def fit(self, tw: pd.DataFrame):
        d = tw.dropna(subset=VOL_X + YPT_X + ["targets", "carries", "ypt"])
        self.tgt = LinearRegression().fit(d[VOL_X], d["targets"])
        self.car = LinearRegression().fit(d[VOL_X], d["carries"])
        self.ypt = LinearRegression().fit(d[YPT_X], d["ypt"])
        self.sd_tgt = float(np.std(d["targets"] - self.tgt.predict(d[VOL_X])))
        self.sd_car = float(np.std(d["carries"] - self.car.predict(d[VOL_X])))
        self.sd_ypt = float(np.std(d["ypt"] - self.ypt.predict(d[YPT_X])))
        # TDs (rushing + receiving) for each points total, as an empirical table
        self.td_by_pts = {int(p): g["tds"].to_numpy(int) for p, g in d.groupby(d["pts"].round())}
        self.pts_keys = np.array(sorted(self.td_by_pts))
        return self

    def tds(self, pts: np.ndarray, rng) -> np.ndarray:
        out = np.empty(len(pts), int)
        idx = np.clip(np.searchsorted(self.pts_keys, np.round(pts)), 0, len(self.pts_keys) - 1)
        for k in np.unique(idx):
            m = idx == k
            out[m] = rng.choice(self.td_by_pts[self.pts_keys[k]], m.sum())
        return out


def play_yards(pbp: pd.DataFrame, positions: pd.Series) -> dict:
    """Historical yards per completion (by receiver position) and per carry (by rusher position)."""
    c = pbp[(pbp["complete_pass"] == 1) & pbp["receiver_player_id"].notna()]
    c = c.assign(pos=c["receiver_player_id"].map(positions))
    # carries in the box score include QB scrambles, so the per-carry yards do too
    rid = pbp["rusher_player_id"].fillna(pbp["passer_id"].where(pbp["qb_scramble"] == 1))
    r = pbp[((pbp["rush"] == 1) | (pbp["qb_scramble"] == 1)) & rid.notna()]
    r = r.assign(pos=rid[r.index].map(positions))
    out = {}
    for pos in SKILL:
        cr = c.loc[c["pos"] == pos, "yards_gained"].dropna().to_numpy()
        rr = r.loc[r["pos"] == pos, "yards_gained"].dropna().to_numpy()
        out[("rec", pos)] = cr if len(cr) > 200 else c["yards_gained"].dropna().to_numpy()
        out[("rush", pos)] = rr if len(rr) > 200 else r["yards_gained"].dropna().to_numpy()
    return out


# ---------------- one game ----------------
def _shrink(x, n, prior):
    x = np.where(np.isnan(x), prior, x)
    w = n / (n + SHRINK_GAMES)
    return w * x + (1 - w) * prior


def simulate_game(g, players: pd.DataFrame, tm: TeamModel, md, td, yards: dict, pos_means: dict,
                  mu_margin: float, mu_total: float, rng, n=N_SIMS, conc=DIRICHLET_CONC,
                  return_team: bool = False) -> dict:
    """g: game row (home/away team, indoor, wind_over_10, team baselines per side).
    players: this game's skill players with history columns. Returns {player_id: {stat: array}}."""
    pm = md.pmf(np.array([mu_margin]))[0]
    margin = rng.choice(md.support, n, p=pm).astype(float)
    total = np.clip(rng.normal(mu_total, td.sigma, n), 6, None)
    pts = {"home": np.clip((total + margin) / 2, 0, None), "away": np.clip((total - margin) / 2, 0, None)}
    out = {}
    for side, opp in (("home", "away"), ("away", "home")):
        team = g[f"{side}_team"]
        base = g[f"{side}_base"]
        X = np.c_[np.full(n, base["h_targets"]), np.full(n, base["h_carries"]), pts[side], pts[opp],
                  np.full(n, g["wind_over_10"]), np.full(n, g["indoor"])]
        Xv = pd.DataFrame(X, columns=VOL_X)
        tgt = np.clip(np.round(tm.tgt.predict(Xv) + rng.normal(0, tm.sd_tgt, n)), 5, None).astype(int)
        car = np.clip(np.round(tm.car.predict(Xv) + rng.normal(0, tm.sd_car, n)), 5, None).astype(int)
        Xy = pd.DataFrame([[base["h_ypt"], g[f"{opp}_def_pass_epa"], g["wind_over_10"], g["indoor"]]], columns=YPT_X)
        team_ypt = tm.ypt.predict(Xy)[0] + rng.normal(0, tm.sd_ypt * 0.5, n)  # half: the rest is per-play noise
        ypt_scale = team_ypt / max(base["h_ypt"], 4.0)

        P = players[players["team"] == team].reset_index(drop=True)
        if P.empty:
            continue
        pos = P["position"].to_numpy()
        ng = P["h_games"].fillna(0).to_numpy()
        ts = np.where(P["h_target_share"].isna(), [NEW_PLAYER_SHARE.get(p, 0.02) for p in pos], P["h_target_share"])
        cs = np.where(P["h_carry_share"].isna(), [NEW_PLAYER_CARRY.get(p, 0.01) for p in pos], P["h_carry_share"])
        ts, cs = np.clip(ts, 0, None), np.clip(cs, 0, None)
        # an "other" bucket takes whatever usage the listed players don't
        ts_all = np.r_[ts, max(1 - ts.sum(), 0.02)]
        cs_all = np.r_[cs, max(1 - cs.sum(), 0.02)]
        ts_all, cs_all = ts_all / ts_all.sum(), cs_all / cs_all.sum()
        tshare = rng.dirichlet(ts_all * conc + 1e-3, n)
        cshare = rng.dirichlet(cs_all * conc + 1e-3, n)
        T = rng.multinomial(tgt, tshare)[:, :-1]
        C = rng.multinomial(car, cshare)[:, :-1]

        catch = _shrink(P["h_catch_rate"].to_numpy(), ng, np.array([pos_means["catch"].get(p, 0.65) for p in pos]))
        ypr_pos = np.array([pos_means["ypr"].get(p, 10.0) for p in pos])
        ypt_player = _shrink(P["h_ypt"].to_numpy(), ng, np.array([pos_means["ypt"].get(p, 7.0) for p in pos]))
        ypr_player = ypt_player / np.clip(catch, 0.3, 1)
        ypc_pos = np.array([pos_means["ypc"].get(p, 4.2) for p in pos])
        ypc_player = _shrink(P["h_ypc"].to_numpy(), ng, ypc_pos)

        R = rng.binomial(T, np.clip(catch, 0.05, 0.98)[None, :])
        rec_yds = np.zeros((n, len(P)))
        rush_yds = np.zeros((n, len(P)))
        for j in range(len(P)):
            k = R[:, j].sum()
            if k:
                draws = rng.choice(yards[("rec", pos[j])], k) * (ypr_player[j] / ypr_pos[j])
                rec_yds[:, j] = np.bincount(np.repeat(np.arange(n), R[:, j]), weights=draws, minlength=n)
            k = C[:, j].sum()
            if k:
                draws = rng.choice(yards[("rush", pos[j])], k) + (ypc_player[j] - ypc_pos[j])
                rush_yds[:, j] = np.bincount(np.repeat(np.arange(n), C[:, j]), weights=draws, minlength=n)
        rec_yds *= ypt_scale[:, None]

        # touchdowns
        D = tm.tds(pts[side], rng)
        n_rush = rng.binomial(D, base["h_rush_td_share"])
        n_rec = D - n_rush
        # TDs go to players in proportion to their simulated carries / targets (the "other" bucket included)
        Cf = np.c_[C, np.maximum(car - C.sum(1), 0)].astype(float) + 1e-9
        Tf = np.c_[T, np.maximum(tgt - T.sum(1), 0)].astype(float) + 1e-9
        tds = (rng.multinomial(n_rush, Cf / Cf.sum(1, keepdims=True))
               + rng.multinomial(n_rec, Tf / Tf.sum(1, keepdims=True)))[:, :-1]

        # the QB's passing yards = every receiver's yards, the unlisted "other" bucket included
        team_pass_yds = rec_yds.sum(1) + (tgt - T.sum(1)) * np.clip(team_ypt, 3, None)
        qb_id = g[f"{side}_qb_id"]
        for j, pid in enumerate(P["player_id"]):
            out[pid] = {"rec_yds": rec_yds[:, j], "receptions": R[:, j], "rush_yds": rush_yds[:, j], "tds": tds[:, j]}
            if pid == qb_id:
                out[pid]["pass_yds"] = team_pass_yds
        if return_team:
            out[f"_team_{side}"] = {"pts": pts[side], "pass_yds": team_pass_yds}
    return out


def prop_prob(sims: dict, pid: str, market: str, line: float):
    s = sims.get(pid)
    if s is None:
        return np.nan
    if market == "anytime_td":
        return float((s["tds"] >= 1).mean())
    key = {"pass_yds": "pass_yds", "rush_yds": "rush_yds", "rec_yds": "rec_yds", "receptions": "receptions"}[market]
    if key not in s:
        return np.nan
    return float((s[key] > line).mean())
