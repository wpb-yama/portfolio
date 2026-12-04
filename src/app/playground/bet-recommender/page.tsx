import type { Metadata } from "next";
import CaseStudyLayout from "@/components/CaseStudyLayout";
import metrics from "@/data/bet-recs/metrics.json";
import demo from "@/data/bet-recs/demo.json";
import loop from "@/data/bet-recs/loop.json";
import exp from "@/data/bet-recs/experiments.json";
import BetRecommenderDemo from "./Demo";
import LoopChart from "./LoopChart";
import GainBars from "./GainBars";
import IntervalChart from "@/components/IntervalChart";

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
const featureRows = Object.entries(metrics.feature_groups).filter(([, v]) => v >= 0.02) as [string, number][];

// Simulated live period (scripts/bet-recs/run_loop.py): boost 1 is the main run, boost 2 the stronger nudge.
type CI = { mean: number; lo: number; hi: number };
type Diff = { diff: number; lo: number; hi: number };
type LoopRun = {
  beta: number;
  summary: Record<string, { all: { hit: CI; organic: CI }; drifted: { organic: CI }; coverage: number }>;
  retrains: { arm: string; promoted: boolean }[];
  vs_frozen: Record<string, { organic: Diff }>;
};
const runs = (loop as unknown as { runs: LoopRun[] }).runs;
const run1 = runs.find((r) => r.beta === 1)!;
const run2 = runs.find((r) => r.beta === 2)!;
const promoted = (r: LoopRun, arm: string) => {
  const rs = r.retrains.filter((x) => x.arm === arm);
  return `${rs.filter((x) => x.promoted).length} of ${rs.length}`;
};
const vsFrozen = (label: string, d: Diff & { n?: number }) => ({ label, est: d.diff, lo: d.lo, hi: d.hi, n: d.n ? `${thousands(d.n)} player-weeks` : undefined });

// Follow-up experiments (scripts/bet-recs/run_experiments.py, run_retrieval.py -> export_experiments.py).
const ret = exp.retrieval;
const ips = exp.ips.policies;
const harm0 = exp.harm["0.0"];
const harm5 = exp.harm["0.5"];
const ciPct = (c: { mean: number; lo: number; hi: number }) => `${pct(c.mean)} (${pct(c.lo)} to ${pct(c.hi)})`;
const ipsRow = (label: string, k: keyof typeof ips) => [label, pct(ips[k].truth.mean), ciPct(ips[k].ips_observed), ciPct(ips[k].naive_observed)];
const slipsCut = 1 - harm5.guard.slips_per_day.mean / harm5.fair.slips_per_day.mean;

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
        {
          type: "map",
          title: "Recommendation pipeline",
          subtitle: "one player, history to slips",
          footer: "Bet Recommender",
          alt: "Pipeline map: betting history builds a player profile; the profile and the live markets feed Stage 1, which nominates candidates; Stage 2 ranks them with LightGBM; Stage 3 turns the ranked list into singles, accas and bet builders.",
          view: [440, 488],
          nodes: [
            { id: "history", x: 20, y: 10, w: 260, h: 52, title: "Betting history", sub: "every slip, older bets fading", detail: "Each selection breaks down into sport, competition, event, market and selection, counted on a short and a long time scale." },
            { id: "markets", x: 300, y: 10, w: 120, h: 52, title: "Live markets", sub: "next 72 hours", detail: "Every selection starting in the next three days, with its price." },
            { id: "profile", x: 20, y: 94, w: 260, h: 84, title: "Player profile", sub: "refreshed daily", items: ["Preference scores", "Players like you (SVD)"], detail: "Also the player's ideal slip: which sports and bet types, how many acca legs and what odds." },
            { id: "candidates", x: 20, y: 210, w: 400, h: 100, title: "1 · Candidates", sub: `about ${Math.round(metrics.candidate_size)} per player`, items: ["Your preferences, overall and among games starting soon", "Similar players' picks", "Popular in your country"], detail: "Four sources each nominate selections. Together they surface most of the events players go on to bet on." },
            { id: "ranker", x: 20, y: 342, w: 400, h: 52, title: "2 · Ranking", sub: "LightGBM LambdaRank · about 30 features", detail: "Scores every candidate and learns which ones this player is most likely to bet on." },
            { id: "slips", x: 20, y: 426, w: 400, h: 52, title: "3 · Slips", sub: "singles · accas · bet builders", detail: "Accas at the player's usual size and odds, and bet builders priced from the match's scorelines." },
          ],
          edges: [
            ["history", "profile", "every slip"],
            ["profile", "candidates", "scores"],
            ["markets", "candidates", "selections"],
            ["candidates", "ranker", "candidates"],
            ["ranker", "slips", "top picks"],
          ],
          steps: [
            { title: "Read the history", text: "Every bet a player places breaks down into sport, competition, event, market and selection. The profile counts them, with older bets fading, and adds a taste vector learned from players with similar histories.", focus: ["history", "profile"] },
            { title: "Stage 1: find candidates", text: `Four sources each nominate selections from the next 72 hours: the player's preferences, similar players, what's popular in their country and their preferences among games starting soon. About ${Math.round(metrics.candidate_size)} per player.`, focus: ["profile", "markets", "candidates"] },
            { title: "Stage 2: rank them", text: "A LightGBM LambdaRank model scores every candidate on about 30 features and learns which ones the player is most likely to bet on. Each feature's contribution becomes the reason shown for a pick.", focus: ["candidates", "ranker"] },
            { title: "Stage 3: build slips", text: "Rules turn the ranked list into bets: singles, accas at the player's usual size and odds, and bet builders from their top games, keeping the player's usual mix of sports and bet types.", focus: ["ranker", "slips"] },
          ],
        },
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
        { type: "table", numeric: true, strong: 4, columns: ["Engine", "Hit rate", "NDCG@10", "Share of the ceiling"], rows: [
          ["Popular picks (control group)", pct(m.popular.hit_rate), m.popular.ndcg.toFixed(3), ofCeiling("popular")],
          ["Preference rules", pct(m.rules.hit_rate), m.rules.ndcg.toFixed(3), ofCeiling("rules")],
          ["Rules + players like you", pct(m.rules_cf.hit_rate), m.rules_cf.ndcg.toFixed(3), ofCeiling("rules_cf")],
          ["LightGBM ranker", pct(m.ranker.hit_rate), m.ranker.ndcg.toFixed(3), ofCeiling("ranker")],
          ["Ranker + ideal slip", pct(m.ranker_slip.hit_rate), m.ranker_slip.ndcg.toFixed(3), ofCeiling("ranker_slip")],
          ["Ceiling (true probabilities)", pct(m.oracle.hit_rate), m.oracle.ndcg.toFixed(3), "100%"],
        ] },
        { type: "p", text: `The ranker more than doubles the control group's hit rate and gets to ${ofCeiling("ranker")} of the ceiling. Hand-tuned rules get to ${ofCeiling("rules")}.` },
        { type: "h3", text: "What the ranker leans on" },
        { type: "node", node: <GainBars rows={featureRows} /> },
        { type: "p", text: "The biggest signal is when an event starts: players mostly bet on what's coming up soon. Popularity comes next, then the player's own teams, how often they bet and their odds range." },
        { type: "h3", text: "What didn't work as well" },
        { type: "points", items: [
          { title: "Players like you added little on top of the rules", text: `Adding the SVD score to the rules barely moved the hit rate (${pct(m.rules.hit_rate)} to ${pct(m.rules_cf.hit_rate)}). Inside the ranker it accounts for ${pct(metrics.feature_groups["Players like you"], 0)} of the gain.` },
          { title: "New and occasional players are the gap", text: `For players with fewer than five bet slips in 30 days, the ranker hits ${pct(m.ranker.hit_rate_thin)} against a ceiling of ${pct(m.oracle.hit_rate_thin)}. Thin histories are where the engine has the most to learn.` },
          { title: "Variety has a price", text: `Keeping each player's sport mix lifts the sports per list from ${m.ranker.sports_in_list.toFixed(1)} to ${m.ranker_slip.sports_in_list.toFixed(1)}, and costs ${((m.ranker.hit_rate - m.ranker_slip.hit_rate) * 100).toFixed(1)} points of hit rate. I'd still ship it: a list of nothing but one sport gets stale.` },
          { title: "Some bets are unreachable", text: `Stage 1 surfaces ${pct(metrics.candidate_recall, 0)} of the events players go on to bet on. The rest fall outside all four sources, mostly one-off choices away from their usual patterns.` },
        ] },
        { type: "h3", text: "Learning the candidates instead" },
        { type: "p", text: `To reach more of those bets, I tried learning Stage 1: a two-tower model, the retrieval approach YouTube uses, which learns a vector for each player and each selection and shortlists by how well they match. At the same shortlist size of about ${Math.round(ret.rules.size)} selections, it finds ${pct(ret.two_tower.recall, 0)} of the events players go on to bet on, against ${pct(ret.rules.recall, 0)} for the four sources. Shortlisting from the true probabilities finds ${pct(ret.oracle.recall, 0)}.` },
        { type: "table", numeric: true, columns: ["Stage 1", "Events found", "Hit rate after ranking", "NDCG@10"], rows: [
          ["Four sources", pct(ret.rules.recall, 0), pct(ret.rules.hit), ret.rules.ndcg.toFixed(3)],
          ["Two-tower model", pct(ret.two_tower.recall, 0), pct(ret.two_tower.hit), ret.two_tower.ndcg.toFixed(3)],
        ] },
        { type: "p", text: "Finding more candidates barely changed the final list. The extra events were mostly ones the ranker wouldn't have put in a top 10 anyway. With about 1,600 live selections, scoring all of them is cheap; two towers earn their keep at millions of items, where they're the only affordable way to shortlist." },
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
      id: "after-launch",
      eyebrow: "After launch",
      heading: "Learning from its own results.",
      blocks: [
        { type: "p", text: "Everything above is one model, trained once and tested on days it never saw. A live engine also has to keep learning: from bets that came from its own picks, and from picks nobody took. There's no live data, so I simulated a launch." },
        { type: "points", columns: true, cols: 3, items: [
          { label: "Step 1", title: "Players react", text: "A pick a player is shown becomes more likely to be bet on, more so near the top of the list. How much more is an assumption, so I ran it at two strengths." },
          { label: "Step 2", title: "Random groups", text: "From day 42, players are split like an A/B test: popular picks, a frozen model, weekly retraining, and weekly retraining with exploration. Every group starts on the same model." },
          { label: "Step 3", title: "Two hit rates", text: "What the sportsbook sees, and the bets the player would have placed anyway. The second comes from replaying each bet with the same dice and no recommendations, which only a simulation can do." },
        ] },
        { type: "node", node: <LoopChart /> },
        { type: "caption", text: "Weekly hit rate for seven weeks after launch, at the main strength. Switch measures to see how much the recommendations flatter themselves. Hover a week for the numbers." },
        { type: "h3", text: "The model marks its own homework" },
        { type: "p", text: "The obvious way to keep learning is to train a new model each week and swap it in if it scores better on recent bets. But recent bets were partly caused by the current model's own picks, so it gets credit for its own nudges." },
        { type: "table", numeric: true, columns: ["New model checked against", "Promoted (main)", "Promoted (strong nudge)"], rows: [
          ["The group's own recent bets", promoted(run1, "retrain"), promoted(run2, "retrain")],
          ["The popular-picks group's bets", promoted(run1, "fair"), promoted(run2, "fair")],
        ] },
        { type: "p", text: "Checked against its own logs, the challenger almost never wins, and the stronger the nudge, the bigger its loss. Checked against the popular-picks group, whose bets no model influenced, it wins about half the time, which is what an honest comparison looks like. YouTube's recommender papers make the same point: logged feedback only reflects what the system chose to show." },
        { type: "h3", text: "Scoring a model without shipping it" },
        { type: "p", text: `Even the fair check needs a model to be live before it can be judged. The standard fix is to show a small group random lists, where the chance of each pick appearing is known, and reweight their bets so any model can be scored on them: inverse propensity scoring. I ran a second launch with ${pct(exp.ips.random_share, 0)} of players on random lists and scored four models on their bets, and on the frozen group's logs for comparison.` },
        { type: "table", numeric: true, columns: ["Model", "True hit rate", "Random group, reweighted", "Frozen group's logs"], rows: [
          ipsRow("Popular picks", "popular"),
          ipsRow("Preference rules", "rules"),
          ipsRow("Frozen ranker", "frozen"),
          ipsRow("Retrained, fair check", "fair"),
        ] },
        { type: "caption", text: "Hit rate on bets the sportsbook can see, with 95% ranges. True hit rate counts only bets the player would have placed with no list." },
        { type: "p", text: "Both methods put the models in the right order, and both overstate every one of them by one to two points: even a random list nudges players towards what it shows. Random lists fix which bets get logged, not the nudge. Reweighting only the bets players would have placed anyway lands within 0.2 points of the truth, but only a simulation can count those. The frozen group's logs look more precise, but their range misses the true value just the same." },
        { type: "h3", text: "Retraining didn't move the needle" },
        { type: "node", node: <IntervalChart title="Change in hit rate against the frozen model, in points" left="worse than frozen" right="better" scale={100} dp={1} rows={[
          vsFrozen("Retrained, own bets", run1.vs_frozen.retrain.organic),
          vsFrozen("Retrained, fair check", run1.vs_frozen.fair.organic),
          vsFrozen("Fair check + exploration", run1.vs_frozen.explore.organic),
        ]} /> },
        { type: "caption", text: "Bets players would have placed anyway, each group measured against its own first week, when every group ran the launch model. That removes the gap that comes from which players landed in which group." },
        { type: "p", text: "None of these is distinguishable from zero. Player profiles refresh every day, so even a frozen model reads current tastes. What the model learned is how much to trust each signal, and in this world that doesn't change. Retraining earns its keep when the rules do: a new season, a new market, a redesigned app. The simulation has none of those." },
        { type: "h3", text: "What it did show" },
        { type: "points", items: [
          { title: "Recommendations flatter themselves", text: `With the stronger nudge, the frozen model's hit rate looks like ${pct(run2.summary.frozen.all.hit.mean)}, but only ${pct(run2.summary.frozen.all.organic.mean)} are bets the player would have placed anyway. A real sportsbook only sees the first number.` },
          { title: "Exploration is cheap", text: `Giving two of ten slots to random candidates shows ${pct(run1.summary.explore.coverage, 0)} of available events instead of ${pct(run1.summary.frozen.coverage, 0)}, with no measurable loss in hit rate.` },
          { title: "Changing tastes are the weak spot", text: `For players whose tastes shift after launch, the frozen model hits ${pct(run1.summary.frozen.drifted.organic.mean)}, against ${pct(run1.summary.frozen.all.organic.mean)} overall. The retrained groups do slightly better, but the ranges overlap.` },
        ] },
        { type: "h3", text: "A harm limit" },
        { type: "p", text: "Personalised picks are marketing, and UK Gambling Commission guidance already requires operators to stop targeted marketing to customers showing strong signs of harm. So I added harm to the simulation. A hidden 10% of players develop a problem after launch: they bet more often, stake more and bet later at night. Another 10% look risky but aren't: high rollers, night owls and weekend spikers. A detector that reads only the betting log flags players whose betting escalates, and one group shows flagged players no picks at all." },
        { type: "p", text: "Whether picks make at-risk players bet more, not just differently, is something only real data could show, so I ran it both ways." },
        { type: "table", numeric: true, columns: ["", "Picks change what people bet on", "Picks also make at-risk players bet more"], rows: [
          ["Flags that were really at risk", pct(harm0.detector.precision, 0), pct(harm5.detector.precision, 0)],
          ["At-risk players caught", pct(harm0.detector.recall, 0), pct(harm5.detector.recall, 0)],
          ["Median days to flag", String(harm0.detector.median_days_to_flag), String(harm5.detector.median_days_to_flag)],
          ["At-risk slips per day, no limit", harm0.fair.slips_per_day.mean.toFixed(2), harm5.fair.slips_per_day.mean.toFixed(2)],
          ["At-risk slips per day, with the limit", harm0.guard.slips_per_day.mean.toFixed(2), harm5.guard.slips_per_day.mean.toFixed(2)],
          ["Everyone else's hit rate, no limit / limit", `${pct(harm0.fair.organic_not_at_risk.mean)} / ${pct(harm0.guard.organic_not_at_risk.mean)}`, `${pct(harm5.fair.organic_not_at_risk.mean)} / ${pct(harm5.guard.organic_not_at_risk.mean)}`],
        ] },
        { type: "p", text: `If picks only change what people bet on, switching them off for flagged players changes nothing measurable. If they also make at-risk players bet more, the limit cuts those players' slips by about ${pct(slipsCut, 0)}, at no cost to anyone else's hit rate. The detector is the weak link. It catches only about 3 in 10 at-risk players, and about two weeks after their betting turns. Its false flags are mostly ordinary players having a busy fortnight, not the lookalikes.` },
      ],
    },
    {
      id: "verdict",
      eyebrow: "Verdict",
      heading: "The ranker earns its place.",
      blocks: [
        { type: "p", text: "Simple preference scores already beat popular picks comfortably, and they're easy to explain. A learned ranker on top of the same signals closes most of the remaining gap, and its feature contributions still give a readable reason for every pick." },
        { type: "p", text: "With real data, the next steps would be running that holdout for real, with new models checked against holdout bets rather than their own, in-play recommendations that update as the match changes, using what the player is doing right now, such as the sport they've just opened, and better handling for new players, who have the most room to improve." },
      ],
    },
  ],
};

export default function BetRecommenderPage() {
  return <CaseStudyLayout project={lab} embedded />;
}
