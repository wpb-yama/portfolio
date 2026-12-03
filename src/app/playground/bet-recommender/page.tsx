import type { Metadata } from "next";
import CaseStudyLayout from "@/components/CaseStudyLayout";
import metrics from "@/data/bet-recs/metrics.json";
import demo from "@/data/bet-recs/demo.json";
import BetRecommenderDemo from "./Demo";

export const metadata: Metadata = {
  title: "Bet Recommender | Will Booth",
  description:
    "Building a bet-recommendation engine: personalised singles, accas and bet builders for every player, ranked by a LightGBM model trained on their betting history.",
};

type ModelRow = (typeof metrics.models)[number];
const m = Object.fromEntries(metrics.models.map((r) => [r.model, r])) as Record<string, ModelRow>;
const pct = (v: number, dp = 1) => `${(v * 100).toFixed(dp)}%`;
const ofCeiling = (k: string) => `${Math.round((m[k].hit_rate / m.oracle.hit_rate) * 100)}%`;
const thousands = (n: number) => n.toLocaleString("en-GB");
// Bet builder examples come straight from the exported demo, so the copy always matches the data.
type BB = { event: string; combined_odds: number; naive_odds: number; legs: { market: string; selection: string }[] };
const builders: BB[] = demo.players.flatMap((pl) => pl.recommendations.model.bet_builders as BB[]);
const byRatio = [...builders].sort((a, b) => a.combined_odds / a.naive_odds - b.combined_odds / b.naive_odds);
const bbExample = (b: BB, together: boolean) => ({
  title: b.legs.map((l) => `${l.market}: ${l.selection}`).join(" + "),
  text: `${b.event}. Multiplied: ${b.naive_odds.toFixed(2)}. Priced together: ${b.combined_odds.toFixed(2)}. ${together ? "These legs tend to win together, so the price is shorter." : "These legs rarely win together, so the price is longer."}`,
});
const featureRows = Object.entries(metrics.feature_groups)
  .filter(([, v]) => v >= 0.02)
  .map(([k, v]) => [k, pct(v, 0)]);

// Rendered by the shared case-study layout; LabShell supplies the contents rail and Next up.
const lab = {
  title: "Bet Recommender",
  heroTitle: "Building a bet-recommendation engine",
  accent: "#0f7b5f",
  category: ["AI", "Sportsbook", "Machine learning"],
  season: "December 2026",
  heroDescription:
    "A recommendation engine that learns how each player bets and builds them a personal sportsbook: singles, accas, bet builders and their teams' next games, ranked by a LightGBM model.",
  articleSections: [
    {
      id: "the-question",
      eyebrow: "The question",
      heading: "What should this player bet on next?",
      blocks: [
        { type: "p", text: "A sportsbook lists thousands of selections every day, and most players only care about a few of them. A Premier League regular wants their team and the big games. A racing fan wants the afternoon cards. Someone who builds five-fold goals accas wants five good legs, not a list of match results." },
        { type: "p", text: "I wanted to build the engine that works this out: read each player's betting history, learn what they like, and turn it into ready-to-place bets. That means **singles**, **accas** and **bet builders**, plus their favourite teams' next games." },
      ],
    },
    {
      id: "try-it",
      eyebrow: "Try it",
      heading: "Seven players, one engine.",
      blocks: [
        { type: "p", text: "Pick a player to see what the engine learned about them and what it recommends. Switch between the full engine, the rules on their own, and the control group, who all see the same popular picks. Tap a pick to see which signals pushed it up the list." },
        { type: "node", node: <BetRecommenderDemo /> },
        { type: "caption", text: "Every player, fixture and price is synthetic. The engine only sees betting history; the hidden truth panel shows what the simulator used to generate it." },
      ],
    },
    {
      id: "how-it-works",
      eyebrow: "How it works",
      heading: "Find candidates, rank them, build slips.",
      blocks: [
        { type: "p", text: "The engine follows the standard two-stage recommender pattern, with a third stage that turns a ranked list into bets." },
        { type: "points", columns: true, cols: 3, items: [
          { label: "Stage 1", title: "Candidates", text: `Four sources each nominate selections from the next 72 hours: the player's preference scores, similar players, what's popular in their country and their preferences among games starting soon. About ${Math.round(metrics.candidate_size)} per player.` },
          { label: "Stage 2", title: "Ranking", text: "A LightGBM LambdaRank model scores every candidate on about 30 features and learns which ones the player is most likely to bet on." },
          { label: "Stage 3", title: "Slips", text: "Rules turn the ranked list into bets: singles, accas at the player's usual size and odds, and bet builders from their top games." },
        ] },
        { type: "h3", text: "Preference scores" },
        { type: "p", text: "Every selection breaks down into sport, competition, event, market and selection. For each level the engine counts the player's bets, with older bets fading: a bet from a week ago counts half as much on the short scale, and a month ago on the long one. Both scales go into the model, so it can tell a lasting interest from a new one." },
        { type: "h3", text: "Players like you" },
        { type: "p", text: "A matrix of players against competitions, markets and teams goes through a truncated SVD. That gives each player a taste vector, so the engine can suggest a team they've never bet on because players with similar histories do." },
        { type: "h3", text: "The ideal slip" },
        { type: "p", text: "Ranking by score alone fills the list with a player's top sport. The engine also learns how each player spreads their bets: which sports, which bet types, how many acca legs and what odds they're comfortable with. The final list keeps that mix." },
      ],
    },
    {
      id: "the-data",
      eyebrow: "The data",
      heading: "A synthetic sportsbook with hidden tastes.",
      blocks: [
        { type: "p", text: `There's no public betting data at player level, so I built a world to train on: ${thousands(metrics.sim.players)} players, ${thousands(metrics.sim.events)} events across five sports and 13 competitions, and ${thousands(metrics.sim.slips)} bet slips over ${metrics.sim.history_days} days.` },
        { type: "p", text: "The risk with synthetic data is that the engine just learns the rule that made it. So the bets come from hidden tastes the engine never sees, and nothing like its own scoring:" },
        { type: "points", items: [
          { title: "Affinities", text: "For sports, competitions and markets, built from nine betting styles and blended per player." },
          { title: "Favourite teams", text: "Big clubs have more fans. Players rarely bet against their own team." },
          { title: "A latent taste over teams", text: "Players with similar vectors like the same teams across leagues. This is what collaborative filtering should find." },
          { title: "Behaviour", text: "Some players follow the crowd to big games, some chase form, and everyone has an odds comfort zone." },
          { title: "Change over time", text: "A third of players drift to new interests partway through, some join late and some stop betting." },
        ] },
        { type: "p", text: "Football prices come from a simple model of each match: expected goals for each team, with every market priced from the same scorelines. The other sports use simpler equivalents. The engine only reads the prices; it doesn't set them." },
      ],
    },
    {
      id: "results",
      eyebrow: "Results",
      heading: "Most of the way to the ceiling.",
      blocks: [
        { type: "p", text: `The ranker is trained on days 14 to 58, validated on days 60 to 75 and tested on days 77 to 89: ${thousands(metrics.test_groups)} player-days where the player placed a bet. **Hit rate** is the share of the top 10 recommended events the player went on to bet on within 24 hours.` },
        { type: "p", text: "The simulator knows each player's true probability of picking each selection, so I can rank by that too. That's the **ceiling**: roughly the best any engine could do with perfect knowledge of the player. It's approximate, because it models single picks and leaves out accas and in-play bets." },
        { type: "table", columns: ["Engine", "Hit rate", "NDCG@10", "Share of the ceiling"], rows: [
          ["Popular picks (control group)", pct(m.popular.hit_rate), m.popular.ndcg.toFixed(3), ofCeiling("popular")],
          ["Preference rules", pct(m.rules.hit_rate), m.rules.ndcg.toFixed(3), ofCeiling("rules")],
          ["Rules + players like you", pct(m.rules_cf.hit_rate), m.rules_cf.ndcg.toFixed(3), ofCeiling("rules_cf")],
          ["LightGBM ranker", pct(m.ranker.hit_rate), m.ranker.ndcg.toFixed(3), ofCeiling("ranker")],
          ["Ranker + ideal slip", pct(m.ranker_slip.hit_rate), m.ranker_slip.ndcg.toFixed(3), ofCeiling("ranker_slip")],
          ["Ceiling (true probabilities)", pct(m.oracle.hit_rate), m.oracle.ndcg.toFixed(3), "100%"],
        ] },
        { type: "p", text: `The ranker more than doubles the control group's hit rate and gets to ${ofCeiling("ranker")} of the ceiling. Hand-tuned rules get to ${ofCeiling("rules")}.` },
        { type: "h3", text: "What the ranker leans on" },
        { type: "table", columns: ["Signal", "Share of the model's gain"], rows: featureRows },
        { type: "p", text: "The biggest signal is when an event starts: players mostly bet on what's coming up soon. Popularity comes next, then the player's own teams, how often they bet and their odds range." },
        { type: "h3", text: "What didn't work as well" },
        { type: "points", items: [
          { title: "Players like you added little on top of the rules", text: `Adding the SVD score to the rules barely moved the hit rate (${pct(m.rules.hit_rate)} to ${pct(m.rules_cf.hit_rate)}). Inside the ranker it accounts for ${pct(metrics.feature_groups["Players like you"], 0)} of the gain.` },
          { title: "New and occasional players are the gap", text: `For players with fewer than five bet slips in 30 days, the ranker hits ${pct(m.ranker.hit_rate_thin)} against a ceiling of ${pct(m.oracle.hit_rate_thin)}. Thin histories are where the engine has the most to learn.` },
          { title: "Variety has a price", text: `Keeping each player's sport mix lifts the sports per list from ${m.ranker.sports_in_list.toFixed(1)} to ${m.ranker_slip.sports_in_list.toFixed(1)}, and costs ${((m.ranker.hit_rate - m.ranker_slip.hit_rate) * 100).toFixed(1)} points of hit rate. I'd still ship it: a list of nothing but one sport gets stale.` },
          { title: "Some bets are unreachable", text: `Stage 1 surfaces ${pct(metrics.candidate_recall, 0)} of the events players go on to bet on. The rest fall outside all four sources, mostly one-off choices away from their usual patterns.` },
        ] },
      ],
    },
    {
      id: "bet-builders",
      eyebrow: "Bet builders",
      heading: "Same-game legs aren't independent.",
      blocks: [
        { type: "p", text: "Most accas can be priced by multiplying the legs, because the games are unrelated. Bet builder legs all come from one match, so they move together. The engine prices them from the match's scoreline probabilities instead." },
        { type: "points", columns: true, cols: 2, items: [bbExample(byRatio[0], true), bbExample(byRatio[byRatio.length - 1], false)] },
        { type: "p", text: "Over 2.5 goals without both teams scoring means one team scores all three or more, which is rare. The builder also drops any leg another leg already implies: once a 1-1 correct score is in, the draw is covered." },
      ],
    },
    {
      id: "verdict",
      eyebrow: "Verdict",
      heading: "The ranker earns its place.",
      blocks: [
        { type: "p", text: "Simple preference scores already beat popular picks comfortably, and they're easy to explain. A learned ranker on top of the same signals closes most of the remaining gap, and its feature contributions still give a readable reason for every pick." },
        { type: "p", text: "With real data, the next steps would be an A/B test against a holdout group, in-play recommendations that update as the match changes, and better handling for new players, who have the most room to improve." },
      ],
    },
  ],
};

export default function BetRecommenderPage() {
  return <CaseStudyLayout project={lab} embedded />;
}
