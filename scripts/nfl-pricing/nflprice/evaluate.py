"""Scoring against outcomes and the market line, with bootstrap confidence intervals."""
from __future__ import annotations

import numpy as np
import pandas as pd

from .game_model import MarginDist, TotalDist
from .games import devig_two_way

B = 2000


def _ll(p, y):
    p = np.clip(p, 1e-6, 1 - 1e-6)
    return -(y * np.log(p) + (1 - y) * np.log(1 - p))


def model_probs(d: pd.DataFrame, md: MarginDist, td: TotalDist, mu_m="mu_margin", mu_t="mu_total") -> pd.DataFrame:
    out = pd.DataFrame(index=d.index)
    gt, eq = md.prob_gt(d[mu_m], np.zeros(len(d)))
    out["p_win"] = gt / (1 - eq)
    gt, eq = md.prob_gt(d[mu_m], d["spread_line"])
    out["p_cover"] = gt / (1 - eq)
    po, pp = td.prob_over(d[mu_t], d["total_line"])
    out["p_over"] = po / (1 - pp)
    return out


def market_probs(d: pd.DataFrame) -> pd.DataFrame:
    return pd.DataFrame({
        "p_win": devig_two_way(d["home_moneyline"], d["away_moneyline"]),
        "p_cover": devig_two_way(d["home_spread_odds"], d["away_spread_odds"]),
        "p_over": devig_two_way(d["over_odds"], d["under_odds"]),
    }, index=d.index)


def outcomes(d: pd.DataFrame) -> pd.DataFrame:
    m, t = d["margin"], d["total_pts"]
    return pd.DataFrame({
        "y_win": np.where(m == 0, np.nan, (m > 0).astype(float)),
        "y_cover": np.where(m == d["spread_line"], np.nan, (m > d["spread_line"]).astype(float)),
        "y_over": np.where(t == d["total_line"], np.nan, (t > d["total_line"]).astype(float)),
    }, index=d.index)


def per_game_losses(d, probs) -> pd.DataFrame:
    y = outcomes(d)
    L = pd.DataFrame(index=d.index)
    for k in ("win", "cover", "over"):
        L[f"ll_{k}"] = _ll(probs[f"p_{k}"].to_numpy(), y[f"y_{k}"].to_numpy())
        L.loc[y[f"y_{k}"].isna(), f"ll_{k}"] = np.nan
    return L


def boot_ci(x: np.ndarray, rng, stat=np.nanmean):
    x = np.asarray(x, float)
    x = x[~np.isnan(x)]
    idx = rng.integers(0, len(x), (B, len(x)))
    bs = np.array([stat(x[i]) for i in idx])
    return float(stat(x)), float(np.percentile(bs, 2.5)), float(np.percentile(bs, 97.5))


def encompassing(y, market, model, rng):
    """OLS y ~ a + b*market + c*model. c's CI excluding 0 means the model adds information beyond the market."""
    X = np.c_[np.ones(len(y)), market, model]
    coef = np.linalg.lstsq(X, y, rcond=None)[0]
    bs = []
    for _ in range(B):
        i = rng.integers(0, len(y), len(y))
        bs.append(np.linalg.lstsq(X[i], y[i], rcond=None)[0])
    bs = np.array(bs)
    return {k: (float(coef[j]), float(np.percentile(bs[:, j], 2.5)), float(np.percentile(bs[:, j], 97.5)))
            for j, k in enumerate(["intercept", "market", "model"])}


def calibration(p, y, bins=10):
    ok = ~np.isnan(y)
    p, y = np.asarray(p)[ok], np.asarray(y)[ok]
    edges = np.quantile(p, np.linspace(0, 1, bins + 1))
    b = np.clip(np.searchsorted(edges, p, side="right") - 1, 0, bins - 1)
    return [{"p": float(p[b == i].mean()), "freq": float(y[b == i].mean()), "n": int((b == i).sum())}
            for i in range(bins) if (b == i).any()]


def _logit(p):
    p = np.clip(np.asarray(p, float), 1e-4, 1 - 1e-4)
    return np.log(p / (1 - p))


def market_anchored(fit: pd.DataFrame, apply: pd.DataFrame, md, td) -> tuple[pd.DataFrame, dict]:
    """Stack market and model: p = sigmoid(a + b*logit(p_market) + c*logit(p_model)), fitted on earlier
    seasons. c is how much of the model's disagreement with the market to keep (0 = copy the market)."""
    from sklearn.linear_model import LogisticRegression

    coefs, out = {}, pd.DataFrame(index=apply.index)
    mf, kf, yf = model_probs(fit, md, td), market_probs(fit), outcomes(fit)
    ma, ka = model_probs(apply, md, td), market_probs(apply)
    for k in ("win", "cover", "over"):
        X = np.c_[_logit(kf[f"p_{k}"]), _logit(mf[f"p_{k}"])]
        y = yf[f"y_{k}"].to_numpy()
        ok = ~np.isnan(y) & ~np.isnan(X).any(1)
        lr = LogisticRegression(C=1e6).fit(X[ok], y[ok])
        coefs[k] = {"intercept": float(lr.intercept_[0]), "market": float(lr.coef_[0, 0]), "model": float(lr.coef_[0, 1])}
        Xa = np.c_[_logit(ka[f"p_{k}"]), _logit(ma[f"p_{k}"])]
        p = np.full(len(apply), np.nan)
        oka = ~np.isnan(Xa).any(1)
        p[oka] = lr.predict_proba(Xa[oka])[:, 1]
        out[f"p_{k}"] = p
    return out, coefs
