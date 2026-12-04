import type { Metadata } from "next";
import CaseStudyLayout from "@/components/CaseStudyLayout";
import metrics from "@/data/nfl-pricing/metrics.json";
import PriceList from "./PriceList";

export const metadata: Metadata = {
  title: "NFL Pricing | Will Booth",
  description:
    "Pricing every NFL game and player prop as a probability with an ML model, a game simulation and Claude, scored against the market and the results.",
};

// Every number below comes from scripts/nfl-pricing/export_site.py, so the copy always matches the pipeline.
const g = metrics.games;
const p = metrics.props;
const c = metrics.claude;
const ml = metrics.main_lines;
const t = metrics.training;
const ll = (v: number) => v.toFixed(3);
const dif = (v: number[], dp = 3) => `${v[0] >= 0 ? "+" : "−"}${Math.abs(v[0]).toFixed(dp)} (${v[1] >= 0 ? "+" : "−"}${Math.abs(v[1]).toFixed(dp)} to ${v[2] >= 0 ? "+" : "−"}${Math.abs(v[2]).toFixed(dp)})`;
const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
const thousands = (n: number) => n.toLocaleString("en-GB");
const PROP_LABEL: Record<string, string> = {
  pass_yds: "Passing yards", rush_yds: "Rushing yards", rec_yds: "Receiving yards",
  receptions: "Receptions", anytime_td: "Anytime TD",
};
const PROPS = ["pass_yds", "rush_yds", "rec_yds", "receptions", "anytime_td"] as const;

// Rendered by the shared case-study layout; LabShell supplies the contents rail and Next up.
const lab = {
  title: "NFL Pricing",
  heroTitle: "Pricing NFL games and player props",
  accent: "#24508c",
  category: ["AI", "Sports pricing", "Machine learning"],
  season: "December 2026",
  heroCover: "/images/labs/nfl-pricing.jpg",
  heroDescription:
    "A pricing engine for NFL games and player props: an ML model, a game simulation and Claude each produce prices, and earlier seasons decide which one sets each price. The output is a list of markets, each with a probability.",
  articleSections: [
    {
      id: "the-question",
      eyebrow: "The question",
      heading: "How close can a model get to the market?",
      blocks: [
        { type: "p", text: "A bookmaker's trading team prices every NFL game and hundreds of player props each week. I wanted to see how much of that could be rebuilt from play-by-play data, schedules, injury reports and weather." },
        { type: "p", text: "The goal is **accurate prices**, not beating the market. The output is a list of markets, each with a probability. The market's own line is the yardstick: a price is good if it scores as well as the market on what actually happened." },
        { type: "p", text: "Three sources produce prices: a **machine-learning model**, a **simulation** of each game, and **Claude** reading a briefing on the game. Rules fixed in advance and tested on earlier seasons decide which source sets each price." },
      ],
    },
    {
      id: "try-it",
      eyebrow: "Try it",
      heading: "One week's price list.",
      blocks: [
        { type: "p", text: "These are the prices for week 12 of the 2026 season, as the exporter wrote them. Pick a game to see its moneyline, spread and total ladders, and the main line for each player prop. Tick the box to see what happened." },
        { type: "node", node: <PriceList /> },
        { type: "caption", text: "Fair probabilities, with no bookmaker margin. The highlighted rung is the market's line. Faded props are ones a bookmaker wouldn't list: no line gets near even money. The full list also has alternate prop lines." },
      ],
    },
    {
      id: "how-it-works",
      eyebrow: "How it works",
      heading: "Three sources, one price per market.",
      blocks: [
        { type: "points", columns: true, cols: 3, items: [
          { label: "Source 1", title: "ML models", text: "A game model predicts the margin and total from team ratings, quarterback quality, rest, travel and weather. One LightGBM model per prop market predicts each player's stat from his recent games and the game around him." },
          { label: "Source 2", title: "Simulation", text: "The way bookmakers broadly work: simulate each game thousands of times, from the score down to each team's plays and each player's share, so every price in a game agrees with every other." },
          { label: "Source 3", title: "Claude", text: "Claude reads a briefing on each game: results so far, the injury report, starters, venue and weather, and recent player logs. It adjusts the ML model's prices where the briefing gives it a reason." },
        ] },
        { type: "h3", text: "Game lines" },
        { type: "p", text: "Team ratings are refitted every week from earlier games only, adjusted for opponent. A ridge regression turns them into an expected margin and total. Margins aren't smooth in the NFL: games land on 3 and 7 far more often than on 5. So the margin distribution has learned weights for each number, which matters for spreads like −2.5 against −3.5." },
        { type: "p", text: `Where a market line exists, the price is **anchored** to it: a logistic model, fitted on 2018–24, keeps only the part of the model's disagreement that held up. It gives the model a weight of ${g.model_weight.win} on the moneyline, ${g.model_weight.cover} on the spread and ${g.model_weight.over} on the total.` },
        { type: "h3", text: "Player props" },
        { type: "p", text: "Each prop model sees the player's recent volume and efficiency (targets, carries, shares, yards per target), his team's expected points and pass rate, the opposing defence, his quarterback and the weather. Its mean prediction becomes a distribution, fitted on earlier seasons, so it can price any line." },
        { type: "h3", text: "Choosing a source" },
        { type: "p", text: "The rules were written down before looking at the test games, and every choice was made on earlier data and then confirmed on later data:" },
        { type: "points", items: [
          { title: "Simulation", text: "Recalibrated on 2024. It's blended with the ML model for a market only if the blend beat the model alone in 2025." },
          { title: "Claude", text: "Claude's training ends in June 2026, so only 2026 games are fair tests. Weeks 1–6 decide where it's included, and weeks 7–12 confirm it." },
          { title: "Game lines", text: "The market-anchored price wherever a line exists." },
        ] },
      ],
    },
    {
      id: "training-data",
      eyebrow: "Training data",
      heading: "What the models learn from.",
      blocks: [
        { type: "p", text: `Everything starts from NFL play-by-play: ${thousands(t.plays)} plays since 2012, each with the teams, players, yards, expected points added (EPA) and whether it succeeded. Alongside it sit the schedules with market lines and starting quarterbacks, weekly player stats, rosters, injury reports, stadiums and kickoff weather. 2012–14 only warm up the team ratings; training starts in 2015.` },
        { type: "table", columns: ["Model", "Trained on", "Examples", "Learns"], rows: [
          ["Team ratings", "Games in the previous three seasons, refitted every week", "—", "Each team's attack and defence: points, EPA per play, pass and rush EPA, success rate, pace and pass rate, adjusted for opponent"],
          ["Game model", "Games 2015–25", thousands(t.game_train), "Expected margin and total from ratings, quarterbacks, rest, travel, venue and weather"],
          ["Score distributions and anchoring", "Out-of-sample predictions, 2018–24", `${thousands(t.game_dist_fit)} games`, "How results spread around a prediction, and how far to trust the model against the market"],
          ...PROPS.map((k) => [`${PROP_LABEL[k]} model`, "Player-games 2015–25", thousands(t.prop_train[k]), k === "anytime_td" ? "Touchdowns, from the player's usage and the game" : "The player's stat, from his history and the game"]),
          ["Simulation", "Team-games 2015–25", thousands(t.team_games), "Targets, carries and yards per target given the score, wind and roof"],
          ["Claude", "Not trained", "—", "Reads a briefing on each game and adjusts the ML model's prices"],
        ] },
        { type: "p", text: "A prop example is one player in one game. Its features are the player's exponentially weighted averages over earlier games (half-life six games): targets, carries, shares, yards per target, catch rate. They sit beside the game context: his team's expected points and pass rate, the opposing defence, his quarterback's rating and the weather." },
        { type: "p", text: "Training is **walk-forward**. Each season from 2018 is predicted by models trained only on earlier seasons, and those out-of-sample predictions are what the distributions are fitted on. The models that price 2026 are trained on 2015–25 and never see a 2026 game. 2025 is the validation season; the test set is the first 12 weeks of 2026: 179 games and about 13,000 player props." },
        { type: "p", text: "Every input is **point in time**: ratings come from earlier weeks only, player form from earlier games only, and weather from forecasts as they were issued, not what actually happened." },
        { type: "p", text: "I don't have historical player-prop lines, so props are scored against what happened, at a **form line**: the player's recent average, the line a bookmaker would hang from form alone." },
      ],
    },
    {
      id: "game-lines",
      eyebrow: "Results: game lines",
      heading: "Level with the market, not ahead of it.",
      blocks: [
        { type: "p", text: `Log loss at the market's line over the ${g.model.n} test games. Lower is better; a coin flip scores 0.693.` },
        { type: "table", columns: ["Prices", "Moneyline", "Spread", "Total", "Margin error (pts)"], rows: [
          ["Home field and average total only", ll(g.naive.ll_win[0]), ll(g.naive.ll_cover[0]), ll(g.naive.ll_over[0]), g.naive.mae_margin[0].toFixed(2)],
          ["Game model alone", ll(g.model.ll_win[0]), ll(g.model.ll_cover[0]), ll(g.model.ll_over[0]), g.model.mae_margin[0].toFixed(2)],
          ["Market line", ll(g.market.ll_win[0]), ll(g.market.ll_cover[0]), ll(g.market.ll_over[0]), g.market.mae_margin[0].toFixed(2)],
          ["Market-anchored (shipped)", ll(g.anchored.ll_win[0]), ll(g.anchored.ll_cover[0]), ll(g.anchored.ll_over[0]), "—"],
        ] },
        { type: "p", text: "On its own, the game model is a little behind the market, and its spread and total probabilities are over-confident. Anchored to the market, it scores level: every difference is within about 0.005, and every 95% range includes zero." },
        { type: "p", text: `Weather earns its place on totals: it cut the total error by ${Math.abs(g.weather_lift_total.test[0]).toFixed(1)} points in 2026 and ${Math.abs(g.weather_lift_total.val[0]).toFixed(1)} in 2025.` },
      ],
    },
    {
      id: "props",
      eyebrow: "Results: props",
      heading: "The model beats form on every market.",
      blocks: [
        { type: "p", text: "Log loss at the form line, 2026 weeks 1–12, with the paired 95% range of the difference." },
        { type: "table", columns: ["Market", "Props", "Form", "ML model", "Difference"], rows:
          PROPS.map((k) => [PROP_LABEL[k], thousands(p[k].n), ll(p[k].ll_base), ll(p[k].ll_model), dif(p[k].diff)]) },
        { type: "p", text: "Receptions, receiving yards and anytime TD improve clearly. Passing and rushing yards improve too, but their ranges include zero. Volume is most of the signal: who gets the targets and carries matters more than what they do with them." },
        { type: "h3", text: "Are the shipped prices calibrated?" },
        { type: "p", text: "A main line should sit near 50%, and the right share of those bets should win. Scored against what happened:" },
        { type: "table", columns: ["Market", "Lines", "Average price", "Actual rate"], rows: [
          ...PROPS.map((k) => [PROP_LABEL[k], thousands(ml[k].n), pct(ml[k].mean_p), pct(ml[k].actual_rate)]),
          ["Moneyline (home wins)", thousands(ml.moneyline.n), pct(ml.moneyline.mean_p), pct(ml.moneyline.actual_rate)],
          ["Spread (home covers)", thousands(ml.spread.n), pct(ml.spread.mean_p), pct(ml.spread.actual_rate)],
          ["Total (over)", thousands(ml.total.n), pct(ml.total.mean_p), pct(ml.total.actual_rate)],
        ] },
        { type: "p", text: "Props land within about 1.5 points. Game lines miss by 3 to 5 points, which is within noise for about 175 games: the standard error is close to 4 points." },
      ],
    },
    {
      id: "claude",
      eyebrow: "Results: Claude",
      heading: "Claude helps a little, as an adjuster.",
      blocks: [
        { type: "p", text: "Claude Sonnet priced all 179 games twice. In **independent** mode it saw only the briefing. In **adjuster** mode it also saw the ML model's prices. It never saw market lines, and had no web access." },
        { type: "table", columns: ["Game market", "Market line", "ML model", "Claude, independent"], rows:
          (["win", "cover", "over"] as const).map((k) => [{ win: "Moneyline", cover: "Spread", over: "Total" }[k],
            ll(c.independent.games[k].market), ll(c.independent.games[k].ml), ll(c.independent.games[k].claude)]) },
        { type: "p", text: "On its own, Claude prices games worse than the market, clearly so on spreads and totals. That's not surprising: the market aggregates far more information than a one-page briefing." },
        { type: "table", columns: ["Prop market", "ML model", "Claude, adjuster", "Difference"], rows:
          PROPS.map((k) => [PROP_LABEL[k], ll(c.adjuster.props[k].ml), ll(c.adjuster.props[k].claude), dif(c.adjuster.props[k].claude_minus_ml)]) },
        { type: "caption", text: "Scored on the props Claude priced: the top players per team and market." },
        { type: "p", text: "As an adjuster, Claude nudges yards props in the right direction. Its briefing carries injury news the model can't read. Blended 50/50 with the model, it went into passing, rushing and receiving yards and receptions on weeks 1–6, and kept a small improvement on weeks 7–12, though none is significant. It stays out of anytime TD, and out of game lines, where it failed confirmation." },
      ],
    },
    {
      id: "simulation",
      eyebrow: "The simulation",
      heading: "Consistent, but over-confident.",
      blocks: [
        { type: "p", text: "The simulation plays each game 4,000 times. It draws a margin and total, turns the score into each team's targets and carries (trailing teams throw more), shares them between players, and hands out touchdowns. The quarterback's passing yards are his receivers' yards added up, so every price in a game is consistent." },
        { type: "p", text: "On its own it's less accurate than the per-market models: its probabilities are too extreme, because recent usage shares are noisy guesses at next week's. Recalibrated, it still adds something blended with the model, most clearly on receiving yards." },
        { type: "p", text: "Its real purpose is **same-game pricing**: the chance a quarterback and his receiver both go over. But it overstates how closely they move together, so same-game prices aren't shipped yet." },
      ],
    },
    {
      id: "going-forward",
      eyebrow: "Going forward",
      heading: "Pricing games that haven't happened.",
      blocks: [
        { type: "p", text: "Backtests can leak in ways that are hard to see. The real test is pricing games before they're played. From week 13, forward runs price each week from the active roster, the injury report, the live weather forecast and the current line. Each week's file is written once, before the first kickoff, and never overwritten." },
        { type: "p", text: "Before the first forward run, a played week was replayed through the forward path with its results hidden. Every game line and every shared prop price matched the backtest exactly." },
        { type: "p", text: "Those frozen files are what this page will be scored on as the season runs out." },
      ],
    },
    {
      id: "verdict",
      eyebrow: "Verdict",
      heading: "Level with the market, better than form.",
      blocks: [
        { type: "p", text: "On game lines, the anchored model scores level with the market. That's the most you'd expect with no inside information, and it means every alternate line and moneyline comes from one consistent distribution. On props, the ML model clearly beats pricing from form, and the shipped main lines are well calibrated." },
        { type: "p", text: "Claude works best as a second opinion on the model, reading news the model can't, rather than as a pricer on its own. The next steps are scoring the forward weeks, archiving real prop lines to score against, and pricing same-game combinations." },
      ],
    },
  ],
};

export default function NflPricingPage() {
  return <CaseStudyLayout project={lab} embedded />;
}
