"""Game model: features -> expected margin and total -> discrete score distributions -> prices.

The mean model is a ridge regression: with about 2,700 training games a linear model on
opponent-adjusted ratings is the sensible default. The margin distribution is a discretised normal reweighted
by learned per-margin weights, so mass piles up on 3, 7, 6, 10 the way NFL results do.
"""
from __future__ import annotations

import numpy as np
import pandas as pd
from scipy.optimize import minimize
from scipy.stats import norm
from sklearn.linear_model import RidgeCV
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from .ratings import TARGETS

NEUTRAL_TEMP_F = 65.0

FEATURES = {
    "ratings": ["pts_margin", "pts_total", "home_field"],
    "epa_qb": ["epa_margin", "epa_sum", "pass_epa_diff", "rush_epa_diff", "success_diff", "plays_sum",
               "pass_rate_sum", "qb_diff", "qb_sum", "home_qb_delta", "away_qb_delta"],
    "rest_travel": ["rest_diff", "home_short_week", "away_short_week", "home_off_bye", "away_off_bye",
                    "away_travel_1000km", "home_travel_1000km", "away_tz_shift", "home_tz_shift",
                    "away_early_body_clock", "div_game", "playoff"],
    "venue_weather": ["indoor", "grass", "altitude", "temp_f", "cold", "wind_mph", "wind_over_10",
                      "precip_mm", "snow_cm"],
}
LADDER = {
    "ratings": FEATURES["ratings"],
    "ratings+epa+qb": FEATURES["ratings"] + FEATURES["epa_qb"],
    "+rest/travel": FEATURES["ratings"] + FEATURES["epa_qb"] + FEATURES["rest_travel"],
    "+venue/weather": sum(FEATURES.values(), []),
}


def assemble(games: pd.DataFrame, ratings: pd.DataFrame, qb: pd.DataFrame, wx: pd.DataFrame,
             elevation: pd.Series) -> pd.DataFrame:
    g = games.merge(qb, on="game_id", how="left").merge(wx, on="game_id", how="left")
    r = ratings.pivot_table(index=["season", "week", "team"], columns="target", values=["off", "def"])
    r.columns = [f"{a}_{b}" for a, b in r.columns]
    r = r.reset_index()
    league = r[r["team"] == "_"].drop(columns="team")
    league.columns = ["season", "week"] + [c.replace("off_", "mean_").replace("def_", "hfa_") for c in league.columns[2:]]
    teams = r[r["team"] != "_"]
    for side in ("home", "away"):
        t = teams.rename(columns={c: f"{side}_{c}" for c in teams.columns if c not in ("season", "week", "team")})
        g = g.merge(t.rename(columns={"team": f"{side}_team"}), on=["season", "week", f"{side}_team"], how="left")
    g = g.merge(league, on=["season", "week"], how="left")

    hf = 1 - g["neutral"]
    for t in TARGETS:
        g[f"h_{t}"] = g[f"mean_{t}"] + g[f"home_off_{t}"] + g[f"away_def_{t}"] + g[f"hfa_{t}"] * hf
        g[f"a_{t}"] = g[f"mean_{t}"] + g[f"away_off_{t}"] + g[f"home_def_{t}"]
    g["pts_margin"] = g["h_points"] - g["a_points"]
    g["pts_total"] = g["h_points"] + g["a_points"]
    g["home_field"] = hf
    g["epa_margin"] = g["h_epa_play"] - g["a_epa_play"]
    g["epa_sum"] = g["h_epa_play"] + g["a_epa_play"]
    g["pass_epa_diff"] = g["h_pass_epa"] - g["a_pass_epa"]
    g["rush_epa_diff"] = g["h_rush_epa"] - g["a_rush_epa"]
    g["success_diff"] = g["h_success"] - g["a_success"]
    g["plays_sum"] = g["h_plays"] + g["a_plays"]
    g["pass_rate_sum"] = g["h_pass_rate"] + g["a_pass_rate"]
    g["qb_diff"] = g["home_qb"] - g["away_qb"]
    g["qb_sum"] = g["home_qb"] + g["away_qb"]

    for side in ("home", "away"):
        rest = g[f"{side}_rest"]
        g[f"{side}_short_week"] = (rest <= 5).astype(int)
        g[f"{side}_off_bye"] = (rest >= 12).astype(int)
        g[f"{side}_travel_1000km"] = g[f"{side}_travel_km"] / 1000
    g["away_early_body_clock"] = (g["away_body_clock"] < 11).astype(int)
    g["rest_diff"] = g["rest_diff"].fillna(0)

    elev_v = g["venue"].map(elevation)
    elev_b = g["away_base"].map(elevation)
    g["altitude"] = ((elev_v > 1000) & (elev_b < 1000)).astype(int)
    g["indoor"] = g["indoor"].astype(int)
    out = g["indoor"] == 1
    g.loc[out, ["wind_mph", "precip_mm", "snow_cm", "gust_mph"]] = 0.0
    g.loc[out, "temp_f"] = NEUTRAL_TEMP_F
    g["temp_f"] = g["temp_f"].fillna(NEUTRAL_TEMP_F)
    for c in ("wind_mph", "precip_mm", "snow_cm"):
        g[c] = g[c].fillna(0.0)
    g["cold"] = np.clip(40 - g["temp_f"], 0, None)
    g["wind_over_10"] = np.clip(g["wind_mph"] - 10, 0, None)
    g["margin"] = g["home_score"] - g["away_score"]
    g["total_pts"] = g["home_score"] + g["away_score"]
    return g


def fit_mean(train: pd.DataFrame, feats: list[str], target: str):
    m = make_pipeline(StandardScaler(), RidgeCV(alphas=np.logspace(-1, 3, 20)))
    return m.fit(train[feats].to_numpy(float), train[target].to_numpy(float))


def walk_forward(df: pd.DataFrame, feats: list[str], first_test: int, train_from: int = 2015) -> pd.DataFrame:
    """Each season predicted by a model trained on all earlier seasons only."""
    preds = []
    for s in sorted(df.loc[df["season"] >= first_test, "season"].unique()):
        tr = df[(df["season"] >= train_from) & (df["season"] < s) & df["played"]]
        te = df[df["season"] == s].copy()
        te["mu_margin"] = fit_mean(tr, feats, "margin").predict(te[feats].to_numpy(float))
        te["mu_total"] = fit_mean(tr, feats, "total_pts").predict(te[feats].to_numpy(float))
        preds.append(te)
    return pd.concat(preds, ignore_index=True)


# ---------------- score distributions ----------------
MAX_M = 70
KEY_RANGE = 20  # learned weights for |margin| 0..20; beyond that the normal shape is used


class MarginDist:
    """P(margin = m | mu) proportional to N(m; mu, sigma) * exp(w_|m|)."""

    def __init__(self, sigma=13.5, w=None):
        self.sigma = sigma
        self.w = np.zeros(KEY_RANGE + 1) if w is None else w
        self.support = np.arange(-MAX_M, MAX_M + 1)

    def _logw(self):
        a = np.abs(self.support)
        lw = np.zeros(len(self.support))
        inr = a <= KEY_RANGE
        lw[inr] = self.w[a[inr]]
        return lw

    def pmf(self, mu: np.ndarray) -> np.ndarray:
        z = norm.logpdf(self.support[None, :], loc=np.asarray(mu)[:, None], scale=self.sigma) + self._logw()[None, :]
        z -= z.max(axis=1, keepdims=True)
        p = np.exp(z)
        return p / p.sum(axis=1, keepdims=True)

    def fit(self, mu, y, prior_sd=0.5):
        """Maximum likelihood with a N(0, prior_sd) prior on each log-weight."""
        y = np.clip(np.asarray(y, int), -MAX_M, MAX_M) + MAX_M
        n = len(y)

        def nll(theta):
            self.sigma, self.w = np.exp(theta[0]), theta[1:]
            p = self.pmf(mu)
            return -np.log(p[np.arange(n), y] + 1e-12).mean() + (self.w ** 2).sum() / (2 * prior_sd ** 2) / n

        th = minimize(nll, np.r_[np.log(self.sigma), self.w], method="L-BFGS-B").x
        self.sigma, self.w = np.exp(th[0]), th[1:]
        return self

    def prob_gt(self, mu, line) -> tuple[np.ndarray, np.ndarray]:
        """P(margin > line), P(margin == line). For the home spread, line = -spread (home covers if margin > spread)."""
        p = self.pmf(mu)
        s = self.support[None, :]
        line = np.asarray(line, float)[:, None]
        return (p * (s > line)).sum(1), (p * (s == line)).sum(1)


class TotalDist:
    """Discretised normal for the total, sigma fitted by maximum likelihood."""

    def __init__(self, sigma=13.0):
        self.sigma = sigma

    def fit(self, mu, y):
        mu, y = np.asarray(mu), np.asarray(y)
        res = minimize(lambda s: -np.log(norm.cdf(y + .5, mu, np.exp(s[0])) - norm.cdf(y - .5, mu, np.exp(s[0])) + 1e-12).mean(),
                       [np.log(self.sigma)], method="L-BFGS-B")
        self.sigma = float(np.exp(res.x[0]))
        return self

    def prob_over(self, mu, line):
        mu, line = np.asarray(mu, float), np.asarray(line, float)
        whole = np.isclose(line, np.round(line))
        p_over = 1 - norm.cdf(np.where(whole, line + .5, np.floor(line) + .5), mu, self.sigma)
        p_push = np.where(whole, norm.cdf(line + .5, mu, self.sigma) - norm.cdf(line - .5, mu, self.sigma), 0.0)
        return p_over, p_push


def fair_odds(p: np.ndarray, overround: float = 0.0) -> np.ndarray:
    """Decimal odds; overround spread proportionally (0.045 is a typical two-way NFL margin)."""
    return 1.0 / (np.asarray(p) * (1 + overround))
