"""Player props: passing, rushing and receiving yards, receptions, anytime TD.

Opportunity x efficiency, learned rather than hand-multiplied:
- the player's point-in-time history (exponentially weighted, only earlier games): volume
  (targets, carries, attempts, shares) and efficiency (yards per target / carry / attempt);
- the game context from the game model's inputs: the team's expected points, plays and pass
  rate, the opponent's pass and rush defence ratings, the starting QB's rating, and weather.

One LightGBM model per market predicts the mean. The distribution around that mean is
fitted on earlier seasons' out-of-sample predictions:
- yards: the empirical distribution of actual / predicted within bins of the prediction,
- receptions: negative binomial with a fitted dispersion,
- anytime TD: Poisson on the TD count, P(>=1) = 1 - exp(-lambda).
"""
from __future__ import annotations

import lightgbm as lgb
import nflreadpy as nfl
import numpy as np
import pandas as pd
import polars as pl
from scipy.stats import nbinom

from .data import DATA, FIRST_SEASON, FRANCHISE

STAT_COLS = ["player_id", "player_display_name", "position", "season", "week", "season_type", "game_id",
             "team", "opponent_team", "attempts", "completions", "passing_yards", "carries", "rushing_yards",
             "rushing_tds", "receptions", "targets", "receiving_yards", "receiving_tds", "target_share",
             "air_yards_share", "receiving_air_yards"]

HALF_LIFE_GAMES = 6

MARKETS = {
    # name: (target column, positions, objective, distribution, starters_only)
    "pass_yds": ("passing_yards", ["QB"], "regression", "ratio", True),
    "rush_yds": ("rushing_yards", ["RB", "QB"], "regression", "ratio", False),
    "rec_yds": ("receiving_yards", ["WR", "TE", "RB"], "regression", "ratio", False),
    "receptions": ("receptions", ["WR", "TE", "RB"], "poisson", "nbinom", False),
    "anytime_td": ("tds", ["RB", "WR", "TE", "QB"], "poisson", "poisson", False),
}

HIST = ["attempts", "passing_yards", "carries", "rushing_yards", "receptions", "targets", "receiving_yards",
        "tds", "target_share", "air_yards_share", "carry_share", "ypt", "ypc", "ypa", "catch_rate"]

CONTEXT = ["team_exp_pts", "opp_exp_pts", "team_exp_plays", "team_exp_pass_rate", "opp_def_pass_epa",
           "opp_def_rush_epa", "team_qb", "team_qb_delta", "is_home", "indoor", "wind_mph", "temp_f", "precip_mm"]
WEATHER = ["indoor", "wind_mph", "temp_f", "precip_mm"]


def player_weeks(refresh_current: int | None = None) -> pd.DataFrame:
    f = DATA / "player_stats.parquet"
    if not f.exists() or refresh_current:
        p = nfl.load_player_stats(list(range(FIRST_SEASON, 2027)), summary_level="week")
        p.select(STAT_COLS).write_parquet(f)
    p = pd.read_parquet(f)
    for c in ("team", "opponent_team"):
        p[c] = p[c].replace(FRANCHISE)
    p = p[p["season_type"].isin(["REG", "POST"])].copy()
    num = ["attempts", "completions", "passing_yards", "carries", "rushing_yards", "rushing_tds", "receptions",
           "targets", "receiving_yards", "receiving_tds", "target_share", "air_yards_share", "receiving_air_yards"]
    p[num] = p[num].astype(float).fillna(0.0)
    p["tds"] = p["rushing_tds"] + p["receiving_tds"]
    team_carries = p.groupby(["game_id", "team"])["carries"].transform("sum")
    p["carry_share"] = np.where(team_carries > 0, p["carries"] / team_carries, 0.0)
    # efficiency (NaN when there was no opportunity, so the averages skip those games)
    p["ypt"] = np.where(p["targets"] > 0, p["receiving_yards"] / p["targets"].clip(lower=1), np.nan)
    p["ypc"] = np.where(p["carries"] > 0, p["rushing_yards"] / p["carries"].clip(lower=1), np.nan)
    p["ypa"] = np.where(p["attempts"] > 0, p["passing_yards"] / p["attempts"].clip(lower=1), np.nan)
    p["catch_rate"] = np.where(p["targets"] > 0, p["receptions"] / p["targets"].clip(lower=1), np.nan)
    return p


def history_features(p: pd.DataFrame, sched: pd.DataFrame) -> pd.DataFrame:
    """Exponentially weighted averages of each player's EARLIER games (shifted by one)."""
    p = p.merge(sched[["game_id", "kickoff_utc"]], on="game_id", how="inner").sort_values(["player_id", "kickoff_utc"])
    g = p.groupby("player_id", sort=False)
    for c in HIST:
        p[f"h_{c}"] = g[c].transform(lambda s: s.shift(1).ewm(halflife=HALF_LIFE_GAMES, ignore_na=True).mean())
    p["h_games"] = g.cumcount()
    p["h_games_season"] = p.groupby(["player_id", "season"]).cumcount()
    p["h_last_target_share"] = g["target_share"].shift(1)
    p["h_last_carry_share"] = g["carry_share"].shift(1)
    p["h_days_since"] = (p["kickoff_utc"] - g["kickoff_utc"].shift(1)).dt.days
    return p


def attach_context(p: pd.DataFrame, games: pd.DataFrame) -> pd.DataFrame:
    """Team-side game context. `games` is the assembled game frame (run_game.build)."""
    cols = ["game_id", "home_team", "away_team", "h_points", "a_points", "h_plays", "a_plays", "h_pass_rate",
            "a_pass_rate", "home_def_pass_epa", "away_def_pass_epa", "home_def_rush_epa", "away_def_rush_epa",
            "home_qb", "away_qb", "home_qb_delta", "away_qb_delta", "home_qb_id", "away_qb_id", "home_field",
            "indoor", "wind_mph", "temp_f", "precip_mm"]
    p = p.merge(games[cols], on="game_id", how="inner")
    home = p["team"] == p["home_team"]
    pick = lambda h, a: np.where(home, p[h], p[a])  # noqa: E731
    p["team_exp_pts"] = pick("h_points", "a_points")
    p["opp_exp_pts"] = pick("a_points", "h_points")
    p["team_exp_plays"] = pick("h_plays", "a_plays")
    p["team_exp_pass_rate"] = pick("h_pass_rate", "a_pass_rate")
    p["opp_def_pass_epa"] = pick("away_def_pass_epa", "home_def_pass_epa")
    p["opp_def_rush_epa"] = pick("away_def_rush_epa", "home_def_rush_epa")
    p["team_qb"] = pick("home_qb", "away_qb")
    p["team_qb_delta"] = pick("home_qb_delta", "away_qb_delta")
    p["team_qb_id"] = pick("home_qb_id", "away_qb_id")
    p["is_home"] = np.where(home, p["home_field"], 0)
    p["pos_code"] = p["position"].map({"QB": 0, "RB": 1, "WR": 2, "TE": 3}).fillna(4)
    return p


def market_rows(p: pd.DataFrame, market: str) -> pd.DataFrame:
    target, positions, *_ , starters_only = MARKETS[market]
    d = p[p["position"].isin(positions)].copy()
    if starters_only:
        d = d[d["player_id"] == d["team_qb_id"]]
    if market == "rush_yds":  # QBs only when they run: designed-run QBs have a carry history
        d = d[(d["position"] == "RB") | (d["h_carries"].fillna(0) >= 3)]
    d["y"] = d[target]
    return d


def features(market: str, weather: bool = True) -> list[str]:
    ctx = CONTEXT if weather else [c for c in CONTEXT if c not in WEATHER]
    return [f"h_{c}" for c in HIST] + ["h_games", "h_games_season", "h_last_target_share",
                                         "h_last_carry_share", "h_days_since", "pos_code"] + ctx


def baseline_mu(d: pd.DataFrame, market: str) -> np.ndarray:
    """Naive: the player's weighted recent average of the stat (a book setting lines from form)."""
    col = {"pass_yds": "h_passing_yards", "rush_yds": "h_rushing_yards", "rec_yds": "h_receiving_yards",
           "receptions": "h_receptions", "anytime_td": "h_tds"}[market]
    pos_mean = d.groupby("position")["y"].transform("mean")
    return d[col].fillna(pos_mean).clip(lower=0.05).to_numpy()


PARAMS = dict(learning_rate=0.03, num_leaves=31, min_data_in_leaf=100, feature_fraction=0.8,
              bagging_fraction=0.8, bagging_freq=1, lambda_l2=1.0, verbose=-1, seed=7)
ROUNDS = 500


def walk_forward(d: pd.DataFrame, market: str, feats: list[str], first_test: int, train_from: int = 2015):
    obj = MARKETS[market][2]
    params = {**PARAMS, "objective": obj}
    if obj == "tweedie":
        params["tweedie_variance_power"] = 1.3
    out = []
    for s in sorted(d.loc[d["season"] >= first_test, "season"].unique()):
        tr = d[(d["season"] >= train_from) & (d["season"] < s)]
        te = d[d["season"] == s].copy()
        m = lgb.train(params, lgb.Dataset(tr[feats], tr["y"]), ROUNDS)
        te["mu"] = np.clip(m.predict(te[feats]), 0.05, None)
        out.append(te)
    return pd.concat(out, ignore_index=True), m


class RatioDist:
    """P(Y > L | mu) from the empirical distribution of Y/mu within bins of mu."""

    def __init__(self, bins=10):
        self.bins = bins

    def fit(self, mu, y):
        mu, y = np.asarray(mu, float), np.asarray(y, float)
        self.edges = np.quantile(mu, np.linspace(0, 1, self.bins + 1))[1:-1]
        b = np.searchsorted(self.edges, mu)
        self.ratios = [np.sort(y[b == i] / mu[b == i]) for i in range(self.bins)]
        return self

    def p_over(self, mu, line):
        mu, line = np.asarray(mu, float), np.asarray(line, float)
        b = np.searchsorted(self.edges, mu)
        out = np.empty(len(mu))
        for i in range(len(mu)):
            r = self.ratios[b[i]]
            out[i] = 1 - np.searchsorted(r, line[i] / mu[i], side="right") / len(r)
        return np.clip(out, 1e-3, 1 - 1e-3)


class NBDist:
    """Negative binomial with mean mu and one dispersion r, fitted by maximum likelihood."""

    def fit(self, mu, y):
        from scipy.optimize import minimize_scalar
        mu, y = np.asarray(mu, float), np.asarray(y, float)
        nll = lambda lr: -nbinom.logpmf(y, np.exp(lr), np.exp(lr) / (np.exp(lr) + mu)).mean()  # noqa: E731
        self.r = float(np.exp(minimize_scalar(nll, bounds=(-2, 6), method="bounded").x))
        return self

    def p_over(self, mu, line):
        mu = np.asarray(mu, float)
        return np.clip(nbinom.sf(np.floor(line), self.r, self.r / (self.r + mu)), 1e-3, 1 - 1e-3)


class PoissonTD:
    def fit(self, mu, y):
        return self

    def p_over(self, mu, line=None):  # P(at least one TD)
        return np.clip(1 - np.exp(-np.asarray(mu, float)), 1e-3, 1 - 1e-3)


def make_dist(market):
    return {"ratio": RatioDist, "nbinom": NBDist, "poisson": PoissonTD}[MARKETS[market][3]]()
