"""Synthetic sportsbook catalogue: teams, fixtures, markets, prices and results.

Odds here are plumbing, not a model: the recommender only reads them. Football
markets all come from one scoreline grid per match so they stay consistent, and
that grid also prices same-game bet builders.
"""
from __future__ import annotations

import math
from dataclasses import dataclass

import numpy as np
import pandas as pd
from scipy.stats import norm, poisson

HIST_DAYS = 90          # days 0..89 are history; "now" is the start of day 90
TOTAL_DAYS = 104        # fixtures run a fortnight past now
COUNTRIES = ["UK", "IE", "ES", "DE"]
COUNTRY_P = [0.55, 0.15, 0.15, 0.15]

SPORTS = ["Football", "Tennis", "Basketball", "Ice Hockey", "Horse Racing"]

# (name, sport, prestige, country weights)
COMPS = [
    ("Premier League", "Football", 1.0, {"UK": 1.0, "IE": 0.9, "ES": 0.35, "DE": 0.35}),
    ("Championship", "Football", 0.35, {"UK": 0.6, "IE": 0.35, "ES": 0.05, "DE": 0.05}),
    ("La Liga", "Football", 0.8, {"UK": 0.3, "IE": 0.3, "ES": 1.0, "DE": 0.3}),
    ("Serie A", "Football", 0.6, {"UK": 0.25, "IE": 0.25, "ES": 0.3, "DE": 0.3}),
    ("Bundesliga", "Football", 0.65, {"UK": 0.25, "IE": 0.25, "ES": 0.25, "DE": 1.0}),
    ("Champions League", "Football", 1.1, {"UK": 0.8, "IE": 0.8, "ES": 0.8, "DE": 0.8}),
    ("ATP Tour", "Tennis", 0.6, {"UK": 0.5, "IE": 0.4, "ES": 0.8, "DE": 0.6}),
    ("WTA Tour", "Tennis", 0.45, {"UK": 0.45, "IE": 0.4, "ES": 0.6, "DE": 0.5}),
    ("NBA", "Basketball", 0.7, {"UK": 0.5, "IE": 0.5, "ES": 0.6, "DE": 0.5}),
    ("EuroLeague", "Basketball", 0.35, {"UK": 0.1, "IE": 0.1, "ES": 0.9, "DE": 0.6}),
    ("NHL", "Ice Hockey", 0.45, {"UK": 0.3, "IE": 0.2, "ES": 0.1, "DE": 0.6}),
    ("UK Racing", "Horse Racing", 0.6, {"UK": 1.0, "IE": 0.7, "ES": 0.05, "DE": 0.05}),
    ("Irish Racing", "Horse Racing", 0.45, {"UK": 0.5, "IE": 1.0, "ES": 0.05, "DE": 0.05}),
]
COMP_NAMES = [c[0] for c in COMPS]
COMP_SPORT = {c[0]: c[1] for c in COMPS}

TEAMS = {
    "Premier League": ["Arsenal", "Liverpool", "Manchester City", "Chelsea", "Manchester United", "Tottenham",
                       "Newcastle", "Aston Villa", "Brighton", "West Ham", "Crystal Palace", "Fulham",
                       "Bournemouth", "Brentford", "Everton", "Nottingham Forest", "Wolves", "Leeds",
                       "Burnley", "Sunderland"],
    "Championship": ["Southampton", "Leicester", "Ipswich", "Sheffield United", "Middlesbrough", "Norwich",
                     "West Brom", "Coventry", "Hull", "Stoke", "Watford", "Millwall", "Bristol City",
                     "Swansea", "QPR", "Derby", "Preston", "Blackburn"],
    "La Liga": ["Real Madrid", "Barcelona", "Atletico Madrid", "Athletic Club", "Real Sociedad", "Villarreal",
                "Real Betis", "Sevilla", "Valencia", "Girona", "Celta Vigo", "Osasuna", "Mallorca",
                "Getafe", "Rayo Vallecano", "Espanyol", "Alaves", "Las Palmas"],
    "Serie A": ["Inter", "AC Milan", "Juventus", "Napoli", "Roma", "Lazio", "Atalanta", "Fiorentina",
                "Bologna", "Torino", "Udinese", "Genoa", "Como", "Parma", "Cagliari", "Lecce"],
    "Bundesliga": ["Bayern Munich", "Borussia Dortmund", "Bayer Leverkusen", "RB Leipzig", "Eintracht Frankfurt",
                   "Stuttgart", "Wolfsburg", "Freiburg", "Union Berlin", "Werder Bremen", "Mainz",
                   "Borussia Monchengladbach", "Hoffenheim", "Augsburg", "Heidenheim", "St. Pauli"],
    "NBA": ["Boston Celtics", "Denver Nuggets", "Milwaukee Bucks", "Los Angeles Lakers", "Golden State Warriors",
            "Phoenix Suns", "Miami Heat", "New York Knicks", "Philadelphia 76ers", "Dallas Mavericks",
            "Oklahoma City Thunder", "Minnesota Timberwolves", "Cleveland Cavaliers", "Sacramento Kings",
            "LA Clippers", "Indiana Pacers", "Orlando Magic", "New Orleans Pelicans", "Chicago Bulls",
            "Atlanta Hawks", "Houston Rockets", "Brooklyn Nets"],
    "EuroLeague": ["Real Madrid Baloncesto", "FC Barcelona Basket", "Olympiacos", "Panathinaikos", "Fenerbahce",
                   "Anadolu Efes", "Monaco", "Partizan", "Maccabi Tel Aviv", "Bayern Basketball",
                   "Virtus Bologna", "Baskonia", "Zalgiris", "ALBA Berlin"],
    "NHL": ["Boston Bruins", "Toronto Maple Leafs", "Florida Panthers", "New York Rangers", "Edmonton Oilers",
            "Colorado Avalanche", "Dallas Stars", "Vegas Golden Knights", "Carolina Hurricanes",
            "Tampa Bay Lightning", "Vancouver Canucks", "Winnipeg Jets", "New Jersey Devils",
            "Pittsburgh Penguins", "Montreal Canadiens", "Chicago Blackhawks", "Detroit Red Wings",
            "Los Angeles Kings"],
}

FIRST = ["Luca", "Mateo", "Arjun", "Oskar", "Felix", "Tomas", "Nico", "Elias", "Rafa", "Kai", "Theo", "Milan",
         "Hugo", "Ivan", "Leon", "Bruno", "Jonas", "Marco", "Dario", "Emil", "Aleks", "Pavel", "Sami", "Yannick"]
FIRST_W = ["Ana", "Elena", "Mia", "Sofia", "Clara", "Iga", "Nina", "Lea", "Zoe", "Marta", "Daria", "Lina",
           "Jade", "Eva", "Ines", "Katya", "Noor", "Freya", "Alba", "Vera", "Hana", "Petra", "Lucia", "Maya"]
LAST = ["Novak", "Kerr", "Halden", "Moreau", "Varga", "Lindqvist", "Okafor", "Brandt", "Castell", "Dimitrov",
        "Ferreira", "Gallo", "Horvath", "Iversen", "Jansen", "Kovac", "Laine", "Marsh", "Nilsen", "Ortega",
        "Petrov", "Quinn", "Rossi", "Sato", "Tanaka", "Ulrich", "Volkov", "Wells", "Zeller", "Abara",
        "Bianchi", "Costa"]
HORSE_A = ["Midnight", "Copper", "Silver", "Desert", "Galway", "Northern", "Royal", "Velvet", "Crimson", "Highland",
           "Lucky", "Golden", "Storm", "Misty", "Bold", "Quiet", "Wild", "Emerald", "Shadow", "Winter"]
HORSE_B = ["Echo", "Harbour", "Lantern", "Sovereign", "Rambler", "Promise", "Thunder", "Whisper", "Comet",
           "Legend", "Spirit", "Banner", "Arrow", "Melody", "Voyager", "Charm", "Monarch", "Drifter", "Gale", "Rose"]
COURSES = {"UK Racing": ["Ascot", "Cheltenham", "Kempton", "Sandown", "Newbury", "Haydock", "Doncaster", "Lingfield"],
           "Irish Racing": ["Leopardstown", "Punchestown", "Fairyhouse", "Navan", "Naas", "Dundalk"]}

# market type key -> (sport, display name)
MARKETS = {
    "fb_result": ("Football", "Match Result"),
    "fb_btts": ("Football", "Both Teams to Score"),
    "fb_ou25": ("Football", "Total Goals 2.5"),
    "fb_cs": ("Football", "Correct Score"),
    "tn_winner": ("Tennis", "Match Winner"),
    "tn_sets": ("Tennis", "Set Betting"),
    "tn_games": ("Tennis", "Total Games 22.5"),
    "bb_money": ("Basketball", "Moneyline"),
    "bb_spread": ("Basketball", "Point Spread"),
    "bb_total": ("Basketball", "Total Points"),
    "ih_money": ("Ice Hockey", "Moneyline"),
    "ih_puck": ("Ice Hockey", "Puck Line"),
    "ih_total": ("Ice Hockey", "Total Goals 5.5"),
    "hr_win": ("Horse Racing", "Win"),
}
MARKET_KEYS = list(MARKETS)
CS_SCORES = [(1, 0), (2, 0), (2, 1), (0, 0), (1, 1), (2, 2), (0, 1), (0, 2), (1, 2)]
MARGIN = {"Football": 0.06, "Tennis": 0.05, "Basketball": 0.05, "Ice Hockey": 0.06, "Horse Racing": 0.15}


def price(p: float, sport: str) -> float:
    return float(np.clip(1.0 / (max(p, 1e-4) * (1 + MARGIN[sport])), 1.01, 501.0))


def football_grid(lh: float, la: float, n: int = 11) -> np.ndarray:
    g = np.outer(poisson.pmf(np.arange(n), lh), poisson.pmf(np.arange(n), la))
    return g / g.sum()


def football_leg_mask(market: str, sel: str, n: int = 11) -> np.ndarray:
    """Boolean scoreline mask for a football selection (used for results and bet builders)."""
    h, a = np.meshgrid(np.arange(n), np.arange(n), indexing="ij")
    if market == "fb_result":
        return {"home": h > a, "draw": h == a, "away": h < a}[sel]
    if market == "fb_btts":
        both = (h > 0) & (a > 0)
        return both if sel == "yes" else ~both
    if market == "fb_ou25":
        return (h + a > 2.5) if sel == "over" else (h + a < 2.5)
    if market == "fb_cs":
        x, y = map(int, sel.split("-"))
        return (h == x) & (a == y)
    raise KeyError(market)


@dataclass
class Catalogue:
    teams: pd.DataFrame      # team_id, name, comp, sport, fame
    events: pd.DataFrame     # event_id, sport, comp, start, home, away, name, appeal, lam_h, lam_a
    items: pd.DataFrame      # item_id, event_id, market, sel, label, sel_team, prob, odds, won
    strength_hist: dict      # not used downstream; kept for debugging


def build_catalogue(rng: np.random.Generator) -> Catalogue:
    team_rows = []
    for comp, names in TEAMS.items():
        n = len(names)
        for rank, name in enumerate(names):
            # list order is roughly "biggest club first": strength and fame decay with rank
            base = 1 - rank / max(n - 1, 1)
            team_rows.append(dict(name=name, comp=comp, sport=COMP_SPORT[comp],
                                  strength=0.9 * base + rng.normal(0, 0.15),
                                  fame=base ** 1.5 + rng.normal(0, 0.05)))
    for comp, firsts in (("ATP Tour", FIRST), ("WTA Tour", FIRST_W)):
        used = set()
        for i in range(40):
            while True:
                nm = f"{rng.choice(firsts)} {rng.choice(LAST)}"
                if nm not in used:
                    used.add(nm)
                    break
            base = 1 - i / 39
            team_rows.append(dict(name=nm, comp=comp, sport="Tennis", strength=1.6 * base + rng.normal(0, 0.2),
                                  fame=base ** 2 + rng.normal(0, 0.05)))
    teams = pd.DataFrame(team_rows)
    teams["team_id"] = np.arange(len(teams))
    teams["fame"] = teams["fame"].clip(0.02, 1.2)

    # weekly strength random walk (the bookmaker always prices on current strength)
    n_weeks = TOTAL_DAYS // 7 + 2
    walk = np.cumsum(rng.normal(0, 0.06, size=(len(teams), n_weeks)), axis=1)
    strength_t = teams["strength"].to_numpy()[:, None] + walk  # team x week

    def s(team_id: int, day: int) -> float:
        return float(strength_t[team_id, day // 7])

    by_comp = {c: teams.loc[teams.comp == c, "team_id"].to_numpy() for c in teams.comp.unique()}
    comp_prestige = {c[0]: c[2] for c in COMPS}
    fame = teams["fame"].to_numpy()

    events, items = [], []

    def add_event(day, comp, start, home, away, name, extra=None):
        eid = len(events)
        sport = COMP_SPORT[comp]
        fh = fame[home] if home >= 0 else 0.3
        fa = fame[away] if away >= 0 else 0.3
        appeal = comp_prestige[comp] + 0.9 * (fh + fa) + rng.normal(0, 0.25)
        row = dict(event_id=eid, sport=sport, comp=comp, start=start, day=day, home=home, away=away,
                   name=name, appeal=appeal, lam_h=np.nan, lam_a=np.nan)
        if extra:
            row.update(extra)
        events.append(row)
        return eid

    def add_item(eid, market, sel, label, sel_team, p, won):
        sport = MARKETS[market][0]
        items.append(dict(item_id=len(items), event_id=eid, market=market, sel=sel, label=label,
                          sel_team=sel_team, prob=p, odds=price(p, sport), won=bool(won)))

    def football_match(day, comp, home, away, start):
        d = s(home, day) - s(away, day)
        lh = math.exp(math.log(1.35) + 0.55 * d + 0.12)
        la = math.exp(math.log(1.35) - 0.55 * d - 0.12)
        gh, ga = rng.poisson(lh), rng.poisson(la)
        hn, an = teams.at[home, "name"], teams.at[away, "name"]
        eid = add_event(day, comp, start, home, away, f"{hn} v {an}", dict(lam_h=lh, lam_a=la, score=f"{gh}-{ga}"))
        g = football_grid(lh, la)
        for sel, label, team in (("home", hn, home), ("draw", "Draw", -1), ("away", an, away)):
            add_item(eid, "fb_result", sel, label, team, g[football_leg_mask("fb_result", sel)].sum(),
                     football_leg_mask("fb_result", sel)[min(gh, 10), min(ga, 10)])
        for sel, label in (("yes", "Yes"), ("no", "No")):
            m = football_leg_mask("fb_btts", sel)
            add_item(eid, "fb_btts", sel, label, -1, g[m].sum(), m[min(gh, 10), min(ga, 10)])
        for sel, label in (("over", "Over 2.5"), ("under", "Under 2.5")):
            m = football_leg_mask("fb_ou25", sel)
            add_item(eid, "fb_ou25", sel, label, -1, g[m].sum(), m[min(gh, 10), min(ga, 10)])
        for x, y in CS_SCORES:
            sel = f"{x}-{y}"
            add_item(eid, "fb_cs", sel, f"{hn} {x}-{y}" if x >= y else f"{an} {y}-{x}", -1,
                     g[x, y], (gh, ga) == (x, y))

    def tennis_match(day, comp, p1, p2, start):
        pm = 1 / (1 + math.exp(-(s(p1, day) - s(p2, day)) * 1.6))
        # per-set probability q with q^2 (3 - 2q) = pm
        lo, hi = 0.0, 1.0
        for _ in range(40):
            q = (lo + hi) / 2
            lo, hi = (q, hi) if q * q * (3 - 2 * q) < pm else (lo, q)
        sets = {"2-0": q * q, "2-1": 2 * q * q * (1 - q), "1-2": 2 * (1 - q) ** 2 * q, "0-2": (1 - q) ** 2}
        res = rng.choice(list(sets), p=np.array(list(sets.values())) / sum(sets.values()))
        p_over = 0.25 + 0.5 * (1 - abs(2 * pm - 1))
        over = rng.random() < (0.8 if res in ("2-1", "1-2") else 0.25 + 0.3 * (1 - abs(2 * pm - 1)))
        n1, n2 = teams.at[p1, "name"], teams.at[p2, "name"]
        eid = add_event(day, comp, start, p1, p2, f"{n1} v {n2}", dict(score=res))
        p1won = res in ("2-0", "2-1")
        add_item(eid, "tn_winner", "home", n1, p1, pm, p1won)
        add_item(eid, "tn_winner", "away", n2, p2, 1 - pm, not p1won)
        for k, v in sets.items():
            lbl = f"{n1} {k}" if k in ("2-0", "2-1") else f"{n2} {k[::-1]}"
            add_item(eid, "tn_sets", k, lbl, -1, v, res == k)
        add_item(eid, "tn_games", "over", "Over 22.5", -1, p_over, over)
        add_item(eid, "tn_games", "under", "Under 22.5", -1, 1 - p_over, not over)

    def basketball_game(day, comp, home, away, start):
        mu = (s(home, day) - s(away, day)) * 14 + 2.5
        sd = 12.0
        margin = rng.normal(mu, sd)
        line = round(mu * 2) / 2 or 0.5
        tot_line = round(rng.normal(224 if comp == "NBA" else 162, 6)) + 0.5
        total = rng.normal(tot_line, 18)
        hn, an = teams.at[home, "name"], teams.at[away, "name"]
        eid = add_event(day, comp, start, home, away, f"{an} @ {hn}", dict(score=f"{margin:+.0f}"))
        ph = float(norm.cdf(mu / sd))
        add_item(eid, "bb_money", "home", hn, home, ph, margin > 0)
        add_item(eid, "bb_money", "away", an, away, 1 - ph, margin <= 0)
        pc = float(norm.cdf((mu - line) / sd))
        add_item(eid, "bb_spread", "home", f"{hn} {-line:+.1f}", home, pc, margin > line)
        add_item(eid, "bb_spread", "away", f"{an} {line:+.1f}", away, 1 - pc, margin <= line)
        add_item(eid, "bb_total", "over", f"Over {tot_line}", -1, 0.5, total > tot_line)
        add_item(eid, "bb_total", "under", f"Under {tot_line}", -1, 0.5, total <= tot_line)

    def hockey_game(day, comp, home, away, start):
        d = s(home, day) - s(away, day)
        lh, la = math.exp(math.log(3.0) + 0.45 * d + 0.05), math.exp(math.log(3.0) - 0.45 * d - 0.05)
        g = football_grid(lh, la, 13)
        h, a = np.meshgrid(np.arange(13), np.arange(13), indexing="ij")
        ph = g[h > a].sum() + 0.5 * g[h == a].sum()
        p_puck = g[h - a >= 2].sum()
        p_over = g[h + a > 5.5].sum()
        gh, ga = rng.poisson(lh), rng.poisson(la)
        home_win = gh > ga or (gh == ga and rng.random() < 0.5)
        hn, an = teams.at[home, "name"], teams.at[away, "name"]
        eid = add_event(day, comp, start, home, away, f"{an} @ {hn}", dict(score=f"{gh}-{ga}"))
        add_item(eid, "ih_money", "home", hn, home, ph, home_win)
        add_item(eid, "ih_money", "away", an, away, 1 - ph, not home_win)
        add_item(eid, "ih_puck", "home", f"{hn} -1.5", home, p_puck, gh - ga >= 2)
        add_item(eid, "ih_puck", "away", f"{an} +1.5", away, 1 - p_puck, gh - ga < 2)
        add_item(eid, "ih_total", "over", "Over 5.5", -1, p_over, gh + ga > 5.5)
        add_item(eid, "ih_total", "under", "Under 5.5", -1, 1 - p_over, gh + ga < 5.5)

    def race(day, comp, start):
        n = int(rng.integers(7, 13))
        ability = rng.gumbel(0, 1, n)
        p = np.exp(1.3 * ability)
        p /= p.sum()
        winner = rng.choice(n, p=p)
        course = rng.choice(COURSES[comp])
        hh = int(start % 24)
        mm = int(rng.choice([0, 15, 30, 45]))
        eid = add_event(day, comp, start, -1, -1, f"{hh:02d}:{mm:02d} {course}", dict(score=""))
        names = set()
        for k in range(n):
            while True:
                nm = f"{rng.choice(HORSE_A)} {rng.choice(HORSE_B)}"
                if nm not in names:
                    names.add(nm)
                    break
            add_item(eid, "hr_win", f"r{k}", nm, -1, float(p[k]), k == winner)

    def pairs(ids, k):
        ids = rng.permutation(ids)
        return [(ids[2 * i], ids[2 * i + 1]) for i in range(min(k, len(ids) // 2))]

    ucl = np.concatenate([by_comp[c][:5] for c in ("Premier League", "La Liga", "Bundesliga")] +
                         [by_comp["Serie A"][:3]])
    for day in range(TOTAL_DAYS):
        dow = day % 7  # 0 = Monday
        base = day * 24
        for comp in ("Premier League", "Championship", "La Liga", "Serie A", "Bundesliga"):
            ids = by_comp[comp]
            if dow in (5, 6):
                for h, a in pairs(ids, len(ids) // 4 + (1 if dow == 5 else 0)):
                    football_match(day, comp, h, a, base + rng.choice([12.5, 15, 15, 17.5, 20]))
            elif dow == 1 and (day // 7) % 3 == 0:
                for h, a in pairs(ids, len(ids) // 2):
                    football_match(day, comp, h, a, base + rng.choice([19.5, 20]))
        if dow in (1, 2) and (day // 7) % 2 == 1:
            for h, a in pairs(ucl, 4):
                football_match(day, "Champions League", h, a, base + rng.choice([17.75, 20]))
        for comp in ("ATP Tour", "WTA Tour"):
            for h, a in pairs(by_comp[comp], int(rng.integers(5, 10))):
                tennis_match(day, comp, h, a, base + rng.uniform(10, 21))
        for h, a in pairs(by_comp["NBA"], int(rng.integers(5, 10))):
            basketball_game(day, "NBA", h, a, base + rng.choice([24, 24.5, 25, 26.5]))
        if dow in (3, 4):
            for h, a in pairs(by_comp["EuroLeague"], 5):
                basketball_game(day, "EuroLeague", h, a, base + rng.choice([18, 19.5, 20]))
        for h, a in pairs(by_comp["NHL"], int(rng.integers(4, 8))):
            hockey_game(day, "NHL", h, a, base + rng.choice([24, 24.5, 25.5]))
        for comp, n in (("UK Racing", 7), ("Irish Racing", 4)):
            for k in range(n):
                race(day, comp, base + 13 + k * 0.55 + rng.uniform(0, 0.2))

    ev = pd.DataFrame(events)
    it = pd.DataFrame(items)
    it["sport"] = it["market"].map(lambda m: MARKETS[m][0])
    it = it.merge(ev[["event_id", "comp", "start", "home", "away", "appeal"]], on="event_id")
    it = it.sort_values("item_id").reset_index(drop=True)
    return Catalogue(teams=teams, events=ev, items=it, strength_hist={})
