"""Learned retrieval: a two-tower model for Stage 1 (candidates), trained offline on the static history.

YouTube-style retrieval learns a user embedding and an item embedding and shortlists by dot product. At ~1,600
live selections the pool is small enough to score every item, so the towers here are linear and trained with
a full softmax over the pool *available at the same moment* (no negatives from other times, which would leak
"this event didn't exist yet"). Two towers earn their keep at millions of items, where only approximate
nearest-neighbour search is affordable; here the point is to test learned candidates against the four rules.

User tower:  the player's profile at time t (sport, competition, market, odds-band and team shares on two
             time scales, country, activity, odds comfort zone).
Item tower:  catalogue fields only (sport, competition, market, odds band, the teams, hours to start, how many
             bets the event and selection have so far). Never results.
"""
from __future__ import annotations

import numpy as np

from .catalogue import COUNTRIES
from .engine import ODDS_BANDS

HOUR_EDGES = np.array([6, 12, 24, 48, 72])


def user_matrix(eng, prof, players):
    parts = [prof[k][players] for k in ("sport_30", "sport_7", "comp_30", "comp_7", "mkt_30", "mkt_7", "band_30",
                                        "band_7", "team_30", "evteam_30")]
    country = np.eye(len(COUNTRIES))[eng.country[players]]
    scal = np.column_stack([prof["n_bets_30"][players], np.minimum(prof["days_since"][players], 60) / 60,
                            prof["odds_mu"][players], prof["odds_sd"][players], np.ones(len(players))])
    return np.hstack(parts + [country, scal]).astype(np.float32)


def item_matrix(eng, prof, pool):
    T = eng.n_teams

    def oh(idx, n):
        m = np.zeros((len(idx), n), dtype=np.float32)
        ok = idx >= 0
        m[np.where(ok)[0], idx[ok]] = 1
        return m

    hours = eng.i_start[pool] - prof["t"]
    ev = eng.i_event[pool]
    parts = [oh(eng.i_sport[pool], 5), oh(eng.i_comp[pool], 13), oh(eng.i_mkt[pool], 14),
             oh(eng.i_band[pool], len(ODDS_BANDS) + 1), oh(eng.i_team[pool], T),
             oh(eng.i_home[pool], T) + oh(eng.i_away[pool], T), oh(np.searchsorted(HOUR_EDGES, hours), 6),
             np.column_stack([np.log1p(prof["pop_all"][ev]), np.log1p(prof["pop_item"][pool]),
                              eng.i_logodds[pool], np.ones(len(pool))]).astype(np.float32)]
    return np.hstack(parts).astype(np.float32)


class TwoTower:
    def __init__(self, du, di, d=32, seed=0):
        r = np.random.default_rng(seed)
        self.A = (r.normal(0, 0.05, (d, du))).astype(np.float32)
        self.B = (r.normal(0, 0.05, (d, di))).astype(np.float32)
        self.w = np.zeros(di, dtype=np.float32)                  # item bias tower (popularity, timing)
        self._m = [np.zeros_like(p) for p in self.params()]
        self._v = [np.zeros_like(p) for p in self.params()]
        self._t = 0

    def params(self):
        return [self.A, self.B, self.w]

    def scores(self, Xu, Xi):
        return (Xu @ self.A.T) @ (Xi @ self.B.T).T + Xi @ self.w

    def step(self, Xu, Xi, pos, lr=3e-3, l2=1e-5):
        """One full-softmax step over the pool. Xu: one row per positive (player repeated), pos: item column."""
        U, V = Xu @ self.A.T, Xi @ self.B.T
        logits = U @ V.T + Xi @ self.w
        logits -= logits.max(1, keepdims=True)
        P = np.exp(logits)
        P /= P.sum(1, keepdims=True)
        loss = -np.log(P[np.arange(len(pos)), pos] + 1e-12).mean()
        G = P
        G[np.arange(len(pos)), pos] -= 1
        G /= len(pos)
        dU, dV = G @ V, G.T @ U
        grads = [dU.T @ Xu + l2 * self.A, dV.T @ Xi + l2 * self.B, G.sum(0) @ Xi]
        self._t += 1
        for p, g, m, v in zip(self.params(), grads, self._m, self._v):
            m *= 0.9
            m += 0.1 * g
            v *= 0.999
            v += 0.001 * g * g
            p -= lr * (m / (1 - 0.9 ** self._t)) / (np.sqrt(v / (1 - 0.999 ** self._t)) + 1e-8)
        return float(loss)
