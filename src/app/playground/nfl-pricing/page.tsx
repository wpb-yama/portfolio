import type { Metadata } from "next";
import CaseStudyLayout from "@/components/CaseStudyLayout";
import metrics from "@/data/nfl-pricing/metrics.json";
import PriceList from "./PriceList";
import IntervalChart from "@/components/IntervalChart";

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
// The point estimate only: the interval charts carry the 95% ranges.
const est = (v: number[], dp = 3) => `${v[0] >= 0 ? "+" : "−"}${Math.abs(v[0]).toFixed(dp)}`;
const range = (v: number[]) => ({ est: v[0], lo: v[1], hi: v[2] });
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
        { type: "p", text: "These are the prices for week 12 of the 2026 season, as the exporter wrote them. Pick a game to see its moneyline, spread and total ladders, and the main line for each player prop. Press “Show what happened” to see the results." },
        { type: "node", node: <PriceList /> },
        { type: "caption", text: "Fair probabilities, with no bookmaker margin. The highlighted rung is the market's line. Faded props are ones a bookmaker wouldn't list: no line gets near even money. The full list also has alternate prop lines." },
      ],
    },
    {
      id: "how-it-works",
      eyebrow: "How it works",
      heading: "From play-by-play to a price.",
      sub: "Scroll to walk the pipeline, from the data down to the price list. Hover a box for more.",
      blocks: [
        {
          type: "map",
          title: "Pricing pipeline",
          subtitle: "one week, data to prices",
          footer: "NFL Pricing",
          alt: "Pipeline map: data feeds point-in-time features and a briefing for Claude; features feed the ML models and the simulation; all three sources feed a rule that chooses one price per market, which makes the price list.",
          view: [440, 510],
          nodes: [
            { id: "data", x: 20, y: 10, w: 400, h: 52, title: "Data", sub: "play-by-play · market lines · injuries · weather", detail: "NFL play-by-play since 2012, schedules with market lines and starting quarterbacks, player stats, rosters, injury reports and kickoff weather forecasts." },
            { id: "features", x: 20, y: 98, w: 260, h: 100, title: "Features", sub: "from earlier games only", items: ["Team and quarterback ratings", "Player form", "Rest, travel and weather"], detail: "Ratings are refitted every week, adjusted for opponent. Player form is a weighted average of earlier games." },
            { id: "ml", x: 20, y: 234, w: 120, h: 90, title: "ML models", sub: "ridge · LightGBM", items: ["Game model", "Prop models"], detail: "A game model for margin and total, and one LightGBM model per prop market." },
            { id: "sim", x: 160, y: 234, w: 120, h: 90, title: "Simulation", sub: "4,000 runs a game", items: ["Score to plays", "Plays to players"], detail: "Plays each game out so every price in it agrees with every other." },
            { id: "claude", x: 300, y: 234, w: 120, h: 90, title: "Claude", sub: "Sonnet, adjuster", items: ["Reads the briefing", "Adjusts ML prices"], detail: "Sees the ML model's prices and a briefing on the game. Never sees market lines." },
            { id: "choose", x: 20, y: 360, w: 400, h: 52, title: "Choose a price", sub: "rules fixed in advance · anchored to the market line", detail: "Each source or blend is chosen on earlier data and confirmed on later data. Game lines are anchored to the market wherever a line exists." },
            { id: "prices", x: 20, y: 448, w: 400, h: 52, title: "Price list", sub: "one probability per market · frozen, then scored", detail: "Moneyline, spread and total ladders for every game, and main and alternate lines for each player prop. Written before kickoff, then scored against the market's line and what happened." },
          ],
          edges: [
            ["data", "features", "earlier games"],
            ["data", "claude", "briefing"],
            ["features", "ml", "inputs"],
            ["features", "sim", "inputs"],
            ["ml", "choose", "prices"],
            ["sim", "choose", "prices"],
            ["claude", "choose", "adjustments"],
            ["choose", "prices", "fair odds"],
          ],
          steps: [
            { title: "Only what was known before kickoff", text: "Play-by-play, schedules with market lines, player stats, injury reports and the weather forecast. Ratings and form are built from earlier games only.", focus: ["data", "features"] },
            { title: "ML models", text: "A game model predicts the margin and total. One LightGBM model per prop market predicts each player's stat from his recent games and the game around him.", focus: ["features", "ml"] },
            { title: "A simulation of each game", text: "The way bookmakers broadly work: play the game thousands of times, from the score down to each player's share, so every price in a game agrees with every other.", focus: ["features", "sim"] },
            { title: "Claude reads the news", text: "Claude reads a briefing on each game, including the injury report the models can't read, and adjusts the ML model's prices where it has a reason.", focus: ["data", "claude"] },
            { title: "One price per market", text: "Rules written before looking at the test games decide which source, or blend, sets each price. Game lines are anchored to the market's line.", focus: ["ml", "sim", "claude", "choose"] },
            { title: "Frozen, then scored", text: "The output is a list of markets, each with a probability. It's written before kickoff, then scored against the market and what actually happened.", focus: ["choose", "prices"] },
          ],
        },
        { type: "h3", text: "Game lines" },
        { type: "p", text: "Team ratings are refitted every week from earlier games only, adjusted for opponent. A ridge regression turns them into an expected margin and total. Margins aren't smooth in the NFL: games land on 3 and 7 far more often than on 5. So the margin distribution has learned weights for each number, which matters for spreads like −2.5 against −3.5." },
        { type: "p", text: `Where a market line exists, the price is **anchored** to it: a logistic model, fitted on 2018–24, keeps only the part of the model's disagreement that held up. It gives the model a weight of ${g.model_weight.win} on the moneyline, ${g.model_weight.cover} on the spread and ${g.model_weight.over} on the total.` },
        { type: "h3", text: "Player props" },
        { type: "p", text: "Each prop model sees the player's recent volume and efficiency (targets, carries, shares, yards per target), his team's expected points and pass rate, the opposing defence, his quarterback and the weather. Its mean prediction becomes a distribution, fitted on earlier seasons, so it can price any line." },
        { type: "h3", text: "The simulation" },
        { type: "p", text: "The simulation plays each game 4,000 times. It draws a margin and total, turns the score into each team's targets and carries (trailing teams throw more), shares them between players, and hands out touchdowns. The quarterback's passing yards are his receivers' yards added up, so every price in a game is consistent." },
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
          ["Score distributions and anchoring", "Out-of-sample predictions, 2018–24", thousands(t.game_dist_fit), "How results spread around a prediction, and how far to trust the model against the market"],
          ["Prop models, one per market", "Player-games 2015–25", `${thousands(Math.min(...PROPS.map((k) => t.prop_train[k])))}⁠–⁠${thousands(Math.max(...PROPS.map((k) => t.prop_train[k])))}`, "Each player's stat (or touchdowns), from his history and the game"],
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
        { type: "table", numeric: true, strong: 3, columns: ["Prices", "Moneyline", "Spread", "Total", "Margin error (pts)"], rows: [
          ["Home field and average total only", ll(g.naive.ll_win[0]), ll(g.naive.ll_cover[0]), ll(g.naive.ll_over[0]), g.naive.mae_margin[0].toFixed(2)],
          ["Game model alone", ll(g.model.ll_win[0]), ll(g.model.ll_cover[0]), ll(g.model.ll_over[0]), g.model.mae_margin[0].toFixed(2)],
          ["Market line", ll(g.market.ll_win[0]), ll(g.market.ll_cover[0]), ll(g.market.ll_over[0]), g.market.mae_margin[0].toFixed(2)],
          ["Market-anchored (shipped)", ll(g.anchored.ll_win[0]), ll(g.anchored.ll_cover[0]), ll(g.anchored.ll_over[0]), "—"],
        ] },
        { type: "node", node: <IntervalChart title="Shipped price minus market line, log loss" left="better than the market" right="worse" rows={[
          { label: "Moneyline", ...range(g.anchored_vs_market.ll_win) },
          { label: "Spread", ...range(g.anchored_vs_market.ll_cover) },
          { label: "Total", ...range(g.anchored_vs_market.ll_over) },
        ]} /> },
        { type: "p", text: "On its own, the game model is a little behind the market, and its spread and total probabilities are over-confident. Anchored to the market, it scores level: every difference is within about 0.005, and every 95% range includes zero." },
        { type: "p", text: `Weather earns its place on totals: it cut the total error by ${Math.abs(g.weather_lift_total.test[0]).toFixed(1)} points in 2026 and ${Math.abs(g.weather_lift_total.val[0]).toFixed(1)} in 2025.` },
      ],
    },
    {
      id: "props",
      eyebrow: "Results: props",
      heading: "The model beats form on every market.",
      blocks: [
        { type: "p", text: "Log loss at the form line, 2026 weeks 1–12. The chart shows each difference with its paired 95% range." },
        { type: "table", numeric: true, columns: ["Market", "Props", "Form", "ML model", "Difference"], rows:
          PROPS.map((k) => [PROP_LABEL[k], thousands(p[k].n), ll(p[k].ll_base), ll(p[k].ll_model), est(p[k].diff)]) },
        { type: "node", node: <IntervalChart title="ML model minus form line, log loss" left="better than form" right="worse" rows={PROPS.map((k) => ({ label: PROP_LABEL[k], n: `${thousands(p[k].n)} props`, ...range(p[k].diff) }))} /> },
        { type: "p", text: "Receptions, receiving yards and anytime TD improve clearly. Passing and rushing yards improve too, but their ranges include zero. Volume is most of the signal: who gets the targets and carries matters more than what they do with them." },
        { type: "h3", text: "Are the shipped prices calibrated?" },
        { type: "p", text: "A main line should sit near 50%, and the right share of those bets should win. Scored against what happened:" },
        { type: "table", numeric: true, columns: ["Market", "Lines", "Average price", "Actual rate"], rows: [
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
        { type: "table", numeric: true, columns: ["Game market", "Market line", "ML model", "Claude, independent"], rows:
          (["win", "cover", "over"] as const).map((k) => [{ win: "Moneyline", cover: "Spread", over: "Total" }[k],
            ll(c.independent.games[k].market), ll(c.independent.games[k].ml), ll(c.independent.games[k].claude)]) },
        { type: "p", text: "On its own, Claude prices games worse than the market, clearly so on spreads and totals. That's not surprising: the market aggregates far more information than a one-page briefing." },
        { type: "table", numeric: true, columns: ["Prop market", "ML model", "Claude, adjuster", "Difference"], rows:
          PROPS.map((k) => [PROP_LABEL[k], ll(c.adjuster.props[k].ml), ll(c.adjuster.props[k].claude), dif(c.adjuster.props[k].claude_minus_ml)]) },
        { type: "caption", text: "Scored on the props Claude priced: the top players per team and market." },
        { type: "p", text: "As an adjuster, Claude nudges yards props in the right direction. Its briefing carries injury news the model can't read. Blended 50/50 with the model, it went into passing, rushing and receiving yards and receptions on weeks 1–6, and kept a small improvement on weeks 7–12, though none is significant. It stays out of anytime TD, and out of game lines, where it failed confirmation." },
      ],
    },
    {
      // Figures here are from scripts/nfl-pricing/README.md (source decisions, main-line fix, known issue), not metrics.json.
      id: "what-didnt-work",
      eyebrow: "What didn't work",
      heading: "What I tried and dropped.",
      blocks: [
        { type: "points", numbered: false, items: [
          { title: "More randomness in the simulation", text: "On its own the simulation is less accurate than the per-market models: its probabilities are too extreme. Adding noise to player usage barely changed that, even at the noisiest setting. The problem is that recent usage is a noisy guess at next week's, not too little variance. A recalibration fitted on 2024 fixes it, and blended with the ML model it helps most on receiving yards." },
          { title: "Blending the whole simulated curve", text: "My first price list blended the simulation's full distribution into each prop. It set receivers' main lines about 4 yards too low: 57% went over a line priced at 50%. The simulation is only validated at the form line, so it now enters as a shift at that line, held constant across the ladder." },
          { title: "Same-game prices", text: "Same-game pricing is what the simulation is really for: the chance a quarterback and his receiver both go over. It says they go over together 23% more often than if they were unrelated. The real figure is about 6%. Shrinking the simulation's estimate, fitted on 2025, chose no correlation at all, so same-game prices aren't shipped." },
          { title: "Heavy rain (still open)", text: "The total model learned its rain effect from games with almost no rain. In week 13's forecast it priced one total at 29.2 points against a 42.5 line. Anchoring to the market limits the damage, but the rain effect needs a cap and a fresh backtest." },
        ] },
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
