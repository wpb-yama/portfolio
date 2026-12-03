"""The recommendation engine.

Everything here sees only what a sportsbook would see at time t: the betting
history before t, the catalogue (prices, kick-off times, past results) and the
player's country. It never touches the simulator's hidden tastes.

Stage 1  candidates: preference scores + collaborative filtering + popularity
Stage 2  ranker:     LightGBM LambdaRank over ~30 features
Stage 3  slips:      rules that fill singles / accas / bet builders (see export.py)
"""
from __future__ import annotations

import numpy as np
import pandas as pd
from sklearn.decomposition import TruncatedSVD

from .catalogue import COMP_NAMES, COUNTRIES, MARKET_KEYS, SPORTS
from .sim import COMP_IDX, MKT_IDX, SPORT_IDX

ODDS_BANDS = np.array([1.5, 2.0, 3.0, 5.0, 10.0])          # upper edges; 6 bands
HALF_LIVES = (7, 30)                                     # days
WINDOW_H = 72                                            # candidate events start within 72h
N_RULES, N_CF, N_POP, N_SOON = 150, 50, 50, 60

FEATURES = [
    "sport_7", "sport_30", "comp_7", "comp_30", "mkt_7", "mkt_30", "team_7", "team_30", "evteam_7", "evteam_30",
    "band_7", "band_30", "sport_cnt", "comp_cnt", "cf", "cf_comp", "cf_team", "cf_mkt",
    "pop_country", "pop_all", "pop_item", "pop_team30",
    "log_odds", "odds_z", "hours", "form", "has_team", "n_bets_30", "days_since", "rules", "sport_id",
]
FEATURE_GROUPS = {
    "Your sports": ["sport_7", "sport_30", "sport_cnt", "sport_id"],
    "Your competitions": ["comp_7", "comp_30", "comp_cnt"],
    "Your markets": ["mkt_7", "mkt_30"],
    "Your teams": ["team_7", "team_30", "evteam_7", "evteam_30"],
    "Your odds range": ["band_7", "band_30", "log_odds", "odds_z"],
    "Players like you": ["cf", "cf_comp", "cf_team", "cf_mkt"],
    "Popular right now": ["pop_country", "pop_all", "pop_item", "pop_team30"],
    "Starts soon": ["hours"],
    "Team form": ["form", "has_team"],
    "How often you bet": ["n_bets_30", "days_since"],
    "Rule-based score": ["rules"],
}


class Engine:
    def __init__(self, items: pd.DataFrame, events: pd.DataFrame, n_teams: int, players: pd.DataFrame,
                 legs: pd.DataFrame):
        self.items, self.events, self.n_teams = items, events, n_teams
        self.country = players.country.map({c: i for i, c in enumerate(COUNTRIES)}).to_numpy()
        self.n_players = len(players)
        it = items
        self.i_sport = it.sport.map(SPORT_IDX).to_numpy()
        self.i_comp = it.comp.map(COMP_IDX).to_numpy()
        self.i_mkt = it.market.map(MKT_IDX).to_numpy()
        self.i_team = it.sel_team.to_numpy()
        self.i_home = it.home.to_numpy()
        self.i_away = it.away.to_numpy()
        self.i_event = it.event_id.to_numpy()
        self.i_start = it.start.to_numpy()
        self.i_logodds = np.log(it.odds.to_numpy())
        self.i_band = np.searchsorted(ODDS_BANDS, it.odds.to_numpy())
        # results feed: team form from finished events only
        self.results = self._results()
        L = legs.copy()
        L["sport"] = self.i_sport[L.item_id]
        L["comp"] = self.i_comp[L.item_id]
        L["mkt"] = self.i_mkt[L.item_id]
        L["team"] = self.i_team[L.item_id]
        L["home"] = self.i_home[L.item_id]
        L["away"] = self.i_away[L.item_id]
        L["band"] = self.i_band[L.item_id]
        L["logodds"] = self.i_logodds[L.item_id]
        self.legs = L.sort_values("t").reset_index(drop=True)
        self._t = self.legs.t.to_numpy()

    # ---------- public data feeds ----------
    def _results(self):
        it = self.items
        head = it[it.market.isin(["fb_result", "tn_winner", "bb_money", "ih_money"]) & (it.sel_team >= 0)]
        draws = set(it[(it.market == "fb_result") & (it.sel == "draw") & it.won].event_id)
        r = pd.DataFrame(dict(end=head.start + 2.5, team=head.sel_team,
                              pts=np.where(head.event_id.isin(draws), 0.5, head.won.astype(float))))
        return r.sort_values("end")

    def form_at(self, t: float) -> np.ndarray:
        r = self.results[self.results.end < t]
        f = r.groupby("team").pts.apply(lambda s: s.iloc[-5:].mean())
        out = np.full(self.n_teams, 0.5)
        out[f.index.to_numpy()] = f.to_numpy()
        return out

    def history(self, t: float) -> pd.DataFrame:
        n = np.searchsorted(self._t, t, side="left")
        H = self.legs.iloc[:n]
        assert len(H) == 0 or H.t.max() < t, "leak: history contains bets at or after the snapshot"
        return H

    # ---------- player profiles (preference scores) ----------
    def profile(self, t: float) -> dict:
        H = self.history(t)
        P = self.n_players
        age_d = (t - H.t.to_numpy()) / 24
        pid = H.player_id.to_numpy()
        prof = {}

        def mat(col, width, w):
            m = np.zeros((P, width))
            np.add.at(m, (pid, H[col].to_numpy()), w)
            return m

        for hl in HALF_LIVES:
            w = 0.5 ** (age_d / hl)
            tot = np.bincount(pid, weights=w, minlength=P)[:, None] + 1e-9
            prof[f"sport_{hl}"] = mat("sport", len(SPORTS), w) / tot
            prof[f"comp_{hl}"] = mat("comp", len(COMP_NAMES), w) / tot
            prof[f"mkt_{hl}"] = mat("mkt", len(MARKET_KEYS), w) / tot
            prof[f"band_{hl}"] = mat("band", len(ODDS_BANDS) + 1, w) / tot
            hasT = H.team.to_numpy() >= 0
            tm = np.zeros((P, self.n_teams))
            np.add.at(tm, (pid[hasT], H.team.to_numpy()[hasT]), w[hasT])
            prof[f"team_{hl}"] = tm / tot
            ev = np.zeros((P, self.n_teams))
            for c in ("home", "away"):
                ok = H[c].to_numpy() >= 0
                np.add.at(ev, (pid[ok], H[c].to_numpy()[ok]), w[ok])
            prof[f"evteam_{hl}"] = ev / tot
        recent = age_d < 90
        prof["sport_cnt"] = np.log1p(mat("sport", len(SPORTS), recent.astype(float)))
        prof["comp_cnt"] = np.log1p(mat("comp", len(COMP_NAMES), recent.astype(float)))
        n30 = np.bincount(pid, weights=(age_d < 30).astype(float), minlength=P)
        prof["n_bets_30"] = np.log1p(n30)
        r30 = H[age_d < 30]
        prof["n_slips_30"] = np.bincount(r30.drop_duplicates("slip_id").player_id.to_numpy(), minlength=P)
        last = np.full(P, 999.0)
        if len(H):
            g = pd.Series(age_d).groupby(pid).min()
            last[g.index.to_numpy()] = g.to_numpy()
        prof["days_since"] = np.minimum(last, 120)
        # odds comfort zone
        lo = H.logodds.to_numpy()
        s1 = np.bincount(pid, weights=lo, minlength=P)
        s2 = np.bincount(pid, weights=lo ** 2, minlength=P)
        n = np.bincount(pid, minlength=P)
        gm = lo.mean() if len(lo) else 0.8
        mu = np.where(n > 0, s1 / np.maximum(n, 1), gm)
        sd = np.sqrt(np.maximum(np.where(n > 1, s2 / np.maximum(n, 1) - mu ** 2, 0.36), 0.04))
        prof["odds_mu"], prof["odds_sd"] = mu, sd
        # popularity: bets placed so far on each event / item, by country, and on teams over 30 days
        E, I = len(self.events), len(self.items)
        ev_id = H.event_id.to_numpy()
        prof["pop_country"] = np.zeros((len(COUNTRIES), E))
        np.add.at(prof["pop_country"], (self.country[pid], ev_id), 1.0)
        prof["pop_all"] = prof["pop_country"].sum(0)
        prof["pop_item"] = np.bincount(H.item_id.to_numpy(), minlength=I).astype(float)
        tp = np.zeros(self.n_teams)
        r30 = age_d < 30
        for c in ("home", "away"):
            ok = (H[c].to_numpy() >= 0) & r30
            np.add.at(tp, H[c].to_numpy()[ok], 1.0)
        prof["pop_team30"] = np.log1p(tp)
        # collaborative filtering: players x (competitions, markets, teams) -> truncated SVD
        w60 = 0.5 ** (age_d / 60)
        X = np.hstack([mat("comp", len(COMP_NAMES), w60), mat("mkt", len(MARKET_KEYS), w60), prof["evteam_30"] *
                       (np.bincount(pid, weights=0.5 ** (age_d / 30), minlength=P)[:, None])])
        X = np.log1p(X)
        norms = np.linalg.norm(X, axis=1, keepdims=True)
        X = X / np.maximum(norms, 1e-9)
        svd = TruncatedSVD(n_components=16, random_state=0)
        Z = svd.fit_transform(X)
        R = Z @ svd.components_
        C, M = len(COMP_NAMES), len(MARKET_KEYS)
        prof["cf_comp"], prof["cf_mkt"], prof["cf_teamm"] = R[:, :C], R[:, C:C + M], R[:, C + M:]
        prof["form"] = self.form_at(t)
        prof["t"] = t
        return prof

    def pool(self, t: float) -> np.ndarray:
        return np.where((self.i_start > t) & (self.i_start <= t + WINDOW_H))[0]

    # ---------- features for players x pool ----------
    def features(self, prof: dict, players: np.ndarray, pool: np.ndarray) -> dict:
        s, c, m = self.i_sport[pool], self.i_comp[pool], self.i_mkt[pool]
        team, home, away = self.i_team[pool], self.i_home[pool], self.i_away[pool]
        has_t, has_ev = team >= 0, home >= 0
        ev = self.i_event[pool]
        F = {}
        for hl in HALF_LIVES:
            F[f"sport_{hl}"] = prof[f"sport_{hl}"][players][:, s]
            F[f"comp_{hl}"] = prof[f"comp_{hl}"][players][:, c]
            F[f"mkt_{hl}"] = prof[f"mkt_{hl}"][players][:, m]
            F[f"band_{hl}"] = prof[f"band_{hl}"][players][:, self.i_band[pool]]
            tm = prof[f"team_{hl}"][players]
            F[f"team_{hl}"] = np.where(has_t, tm[:, np.maximum(team, 0)], 0.0)
            et = prof[f"evteam_{hl}"][players]
            F[f"evteam_{hl}"] = np.where(has_ev, np.maximum(et[:, np.maximum(home, 0)], et[:, np.maximum(away, 0)]),
                                         0.0)
        F["sport_cnt"] = prof["sport_cnt"][players][:, s]
        F["comp_cnt"] = prof["comp_cnt"][players][:, c]
        cft = prof["cf_teamm"][players]
        F["cf_comp"] = prof["cf_comp"][players][:, c]
        F["cf_mkt"] = prof["cf_mkt"][players][:, m]
        F["cf_team"] = np.where(has_t, cft[:, np.maximum(team, 0)],
                                np.where(has_ev, 0.5 * (cft[:, np.maximum(home, 0)] + cft[:, np.maximum(away, 0)]), 0))
        F["cf"] = F["cf_comp"] + F["cf_mkt"] + F["cf_team"]
        F["pop_country"] = np.log1p(prof["pop_country"][self.country[players]][:, ev])
        shape = F["cf"].shape
        F["pop_all"] = np.broadcast_to(np.log1p(prof["pop_all"][ev]), shape)
        F["pop_item"] = np.broadcast_to(np.log1p(prof["pop_item"][pool]), shape)
        F["pop_team30"] = np.broadcast_to(np.where(has_ev, np.maximum(prof["pop_team30"][np.maximum(home, 0)],
                                                                      prof["pop_team30"][np.maximum(away, 0)]), 0),
                                          shape)
        F["log_odds"] = np.broadcast_to(self.i_logodds[pool], shape)
        F["odds_z"] = (self.i_logodds[pool][None, :] - prof["odds_mu"][players][:, None]) / \
            prof["odds_sd"][players][:, None]
        F["hours"] = np.broadcast_to(self.i_start[pool] - prof["t"], shape)
        F["form"] = np.broadcast_to(np.where(has_t, prof["form"][np.maximum(team, 0)], -1.0), shape)
        F["has_team"] = np.broadcast_to(has_t.astype(float), shape)
        F["n_bets_30"] = np.broadcast_to(prof["n_bets_30"][players][:, None], shape)
        F["days_since"] = np.broadcast_to(prof["days_since"][players][:, None], shape)
        F["sport_id"] = np.broadcast_to(s.astype(float), shape)
        F["rules"] = rules_score(F)
        return F


# ---------- the scorers ----------
def rules_score(F: dict) -> np.ndarray:
    """Hand-weighted frequency x recency preference score (the rule-based engine)."""
    return (1.0 * F["sport_30"] + 1.5 * F["comp_30"] + 1.0 * F["mkt_30"] + 2.0 * F["team_30"] +
            1.0 * F["evteam_30"] + 0.5 * F["band_30"] + 0.5 * F["comp_7"] + 0.5 * F["team_7"] +
            0.05 * F["pop_country"])


def popularity_score(F: dict) -> np.ndarray:
    return F["pop_country"] + 0.3 * F["pop_all"] + 0.2 * F["pop_item"]


def rules_cf_score(F: dict, w: float) -> np.ndarray:
    return F["rules"] + w * F["cf"]


def candidates(F: dict, w_cf: float) -> np.ndarray:
    """Boolean [players, pool] candidate mask from three sources."""
    mask = np.zeros(F["rules"].shape, dtype=bool)
    # fourth source: preferred selections in events starting soonest (most bets land on near-term events)
    soon = F["rules"] - 0.02 * F["hours"]
    for score, k in ((F["rules"], N_RULES), (F["cf"], N_CF), (popularity_score(F), N_POP), (soon, N_SOON)):
        k = min(k, score.shape[1])
        idx = np.argpartition(-score, k - 1, axis=1)[:, :k]
        np.put_along_axis(mask, idx, True, axis=1)
    return mask


def to_matrix(F: dict, rows: np.ndarray, cols: np.ndarray) -> np.ndarray:
    return np.column_stack([np.asarray(F[f])[rows, cols] for f in FEATURES]).astype(np.float32)
