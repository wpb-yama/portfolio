import type { Metadata } from "next";
import Link from "next/link";
import CaseStudyLayout from "@/components/CaseStudyLayout";
import session from "@/data/touchline/session.json";
import answers from "@/data/touchline/answers.json";
import { TapeDemo, SquadDemo } from "./Tape";
import { AskDemo } from "./Ask";
import { ThreatMapDemo, TimelineDemo } from "./History";

export const metadata: Metadata = {
  title: "Touchline | Will Booth",
  description:
    "An analyst for the morning after a match: it finds the passes worth showing a player, and answers questions from facts that carry the dates they were true.",
};

const thousands = (n: number) => n.toLocaleString("en-GB");
const f = session.funnel;
const pm = session.pass_model.test;
const ev = answers.evals as Record<string, { pass: number; of: number }>;
const score = (k: string) => `${ev[k].pass}/${ev[k].of}`;
const dated = session.facts.length;
const supersessions = session.facts.filter((x) => x.superseded_by).length;
const sterling = session.moments.at(-1)!;
const eng = (dim: string) => session.timelines.find((t) => t.team === "England")!.dims.find((d) => d.dimension === dim)!;
const engCompletion = eng("pass_completion");

const lab = {
  title: "Touchline",
  heroTitle: "An analyst with a memory for dates",
  accent: "#c2410c",
  category: ["AI", "Football", "Data"],
  season: "December 2026",
  heroDescription:
    "The morning after a match, it has already found the passes worth showing each player, and it answers a coach's questions from facts that carry the dates they were true.",
  articleSections: [
    {
      id: "the-question",
      eyebrow: "The question",
      heading: "What should the coach show his players this morning?",
      blocks: [
        { type: "p", text: `England lost 2-1 to France in the ${session.match.tournament_name} quarter-final. The morning after, a coach has ${thousands(f.passes)} open-play passes to get through, and no time to watch them all. Most were fine. A handful were the game.` },
        { type: "p", text: "I wanted to build the analyst who has done that work before the coach sits down. It finds **the moments where a better ball was on**, compares each player's night with **what he normally does**, and answers questions in plain language. Every number it gives can be traced to a record, and every record knows when it was true." },
        { type: "p", text: "The dates matter most. Players change: a full-back who bombed forward at one tournament may sit deeper at the next. Keep a single number per player and the two tournaments merge into a player who never existed. Touchline keeps every claim with **the day it started holding, the day it stopped, and a pointer to the claim that took over**." },
        { type: "node", node: (
          <p style={{ fontSize: 16, lineHeight: 1.6, color: "var(--ink-soft)", margin: "8px 0 0" }}>
            Try it as a product: <Link href="/playground/touchline/app" style={{ color: "var(--accent)" }}>open the review app</Link>, or see <Link href="/playground/touchline/intro" style={{ color: "var(--accent)" }}>the product page</Link>.
          </p>
        ), wide: false },
      ],
    },
    {
      id: "the-tape",
      eyebrow: "The tape",
      heading: `${f.with_frame} passes in, ${session.moments.length} moments out.`,
      blocks: [
        { type: "p", text: "Pick a moment. The dashed line is the ball that was played. The orange line is the best ball that was on, judged on where every visible player was standing at the moment of the pass. The shading is how dangerous each part of the pitch is." },
        { type: "node", node: <TapeDemo /> },
        { type: "caption", text: "Player positions are StatsBomb 360 freeze frames: everyone in the broadcast camera's view when the ball was struck. The dashed outline is that view." },
        { type: "p", text: `The last one is the clearest. At ${sterling.clock}, with England chasing the game, ${sterling.passer} had a teammate in the ${sterling.best.zone} with a ${Math.round(sterling.best.p * 100)}% chance of reaching him. The ball he chose had ${Math.round(sterling.played.p * 100)}%.` },
      ],
    },
    {
      id: "finding-moments",
      eyebrow: "How it finds them",
      heading: "Two models and a filter.",
      blocks: [
        { type: "p", text: "Every pass gets the same question: of all the balls that were on, which was worth the most? That needs two numbers for each option: how much it would add if it arrived, and how likely it was to arrive." },
        { type: "points", columns: true, cols: 3, items: [
          { label: "Model 1", title: "Threat", text: `How likely possession in each zone is to end in a goal, learned from ${thousands(session.data.actions)} passes, carries and shots across ${session.data.matches} matches. A ball's value is the threat where it lands minus the threat where it started.` },
          { label: "Model 2", title: "Will it arrive?", text: `A logistic regression on geometry only: length, direction, opponents in the passing lane and around the target. On ${thousands(pm.n)} passes from matches it never saw, it ranks completed above failed ${Math.round(pm.auc * 100)}% of the time (AUC ${pm.auc.toFixed(2)}).` },
          { label: "Filter", title: "Is it worth a clip?", text: `Expected value is threat added × chance of arriving. The better ball has to reach a dangerous zone, add real threat, be more likely to arrive than not, and beat the played ball by a clear margin.` },
        ] },
        { type: "p", text: `Most of the work is in that last step. The models rated some other option higher for ${f.better_option} of the ${f.with_frame} passes, but the typical margin was ${f.median_gap.toFixed(4)} of a goal: the difference between a square pass and a slightly braver one. A coach has no use for those, and keeping the ball is often the right call anyway. Only ${f.material} passes get through.` },
        { type: "h3", text: "Where the threat is" },
        { type: "p", text: "The threat grid on its own. It rises steeply in front of goal and stays low almost everywhere else, which is why so few passes actually matter." },
        { type: "node", node: <ThreatMapDemo /> },
      ],
    },
    {
      id: "memory",
      eyebrow: "Memory",
      heading: "Facts that know when they were true.",
      blocks: [
        { type: "p", text: `Behind the tape is a store of ${dated} facts about both squads. Each one is a claim, a date it became true, a date it stopped and the matches that back it up. ${supersessions} of them point to the fact that replaced them.` },
        { type: "points", items: [
          { title: "Team eras", text: "Each side's possession, pressing height, pass completion and xG, match by match. Values are smoothed, put into bands set by every side in the data, and only open a new era when the new band holds for three matches in a row. One odd game can't rewrite a team." },
          { title: "Tournament snapshots", text: "A side's average at each tournament, ranked against every other side there. Each one ends where the next tournament begins." },
          { title: "Player facts", text: "Threat created, threat left on the table, pass completion, final-third entries and pressures, all per 90 and ranked as percentiles against every player with 180+ minutes at that tournament." },
          { title: "A cut-off", text: "The facts used for this session are dated before kick-off of the quarter-final, so a player's baseline doesn't include the game it's being compared with. (The threat grid and pass model are trained on all 166 matches.)" },
        ] },
        { type: "p", text: "Here is the full record from 2021 to 2024, including what happened after this match. Tap any match to ask what was true on that date, and compare it with what a store without dates would say." },
        { type: "node", node: <TimelineDemo /> },
        { type: "p", text: `England's pass completion is a good example: ${engCompletion.eras.length} eras in three tournaments. A store that keeps one value would give "${engCompletion.flat?.band}" for every date, and it would be right only some of the time.` },
      ],
    },
    {
      id: "ask",
      eyebrow: "Ask",
      heading: "Numbers from the records, judgement from the model.",
      blocks: [
        { type: "p", text: "Finding the records is plain code, not the model: match the question to a player, collect his dated facts and his figures from the match, and give each one an id. Claude sees only that list, under two rules:" },
        { type: "points", columns: true, cols: 2, items: [
          { title: "Figures come from the list", text: "Any figure in the answer is copied from a record, character for character, with the record's id beside it. It can't round, do sums or add anything it knows about these players." },
          { title: "Opinions are labelled", text: "Reading the figures, suggesting causes and picking what to drill in training is the model's job, but it has to sound like an opinion, not a statistic." },
        ] },
        { type: "p", text: "With memory off, retrieval stops at the match itself: the quarter-final figures get through, but nothing from earlier tournaments does. A good answer then admits it has no baseline to compare with." },
        { type: "node", node: <AskDemo /> },
        { type: "caption", text: `Answers written by ${answers.model} ahead of time from exactly the records shown, and frozen. Nothing on this page calls a model.` },
        { type: "h3", text: "Checking the answers" },
        { type: "p", text: "Answers that read well can still be wrong, so each one goes through four automatic checks:" },
        { type: "table", columns: ["Check", "Passes when", "Passed"], rows: [
          ["Sourced", "Each figure in the answer can be found, as written, in the records it was given", score("sourced")],
          ["Labelled", "Each sentence with a figure carries a record id", score("labelled")],
          ["Real ids", "Each id it cites is one it was actually given", score("real_ids")],
          ["No invented past", "With memory off, it doesn't refer to earlier tournaments or norms", score("no_history")],
        ] },
        { type: "p", text: "Every figure in every answer is in a record, and every id is real. The labelled misses come from the same habit: the model introduces a clip with its clock time (\"I'd start with the 2:51 clip\") and puts the id only on the next sentence. The one memory-off miss is the checker's mistake, not the model's: the answer says \"I can't say whether this is below his norm\", and a word-matching check can't tell admitting a gap from making a claim." },
        { type: "p", text: "The sourced check is deliberately literal. If the model subtracts two figures correctly and quotes the result, it still fails: the coach can look up any figure in the answer, but not a figure the model made from two others." },
      ],
    },
    {
      id: "the-squad",
      eyebrow: "The squad",
      heading: "How each player compared with his record.",
      blocks: [
        { type: "p", text: "A quiet night doesn't produce a clip. Here the quarter-final sits beside each player's figures from all his earlier matches in the data: threat created and threat passed up, per 90 minutes." },
        { type: "node", node: <SquadDemo /> },
      ],
    },
    {
      id: "the-data",
      eyebrow: "The data",
      heading: "Three tournaments of open data.",
      blocks: [
        { type: "p", text: `**Data source: StatsBomb.** Everything comes from StatsBomb's free open data: every event from ${session.data.tournaments.join(", ")}. That's ${session.data.matches} matches. Each pass and carry has its coordinates, and ${thousands(session.data.passes_with_frames)} open-play passes have a 360 freeze frame showing where every visible player stood.` },
        { type: "p", text: "These are the three men's tournaments with freeze frames. They train the threat grid and the pass model, and they give England and France three tournaments of history each, from June 2021 to July 2024." },
        { type: "p", text: "The pipeline is plain Node with no dependencies. It reads the raw files once, builds both models, scores every pass in every match, builds the facts and writes two JSON files for this page." },
      ],
    },
    {
      id: "limits",
      eyebrow: "Limits",
      heading: "What it can't do yet.",
      blocks: [
        { type: "points", items: [
          { title: "The better ball has no name", text: "Freeze frames show where teammates stood but not who they were, so the analyst can say \"a teammate in the box\" but not which one. Tracking data, which follows each player by name, would fix it." },
          { title: "Three tournaments is short", text: "International sides play a few games a year, so eras need three matches to form and some never do. Before the quarter-final, England's possession at the World Cup was the second highest of 32 sides, but two matches weren't enough to call it a new era. That's the rule working, but a club season would give it far more to work with." },
          { title: "Geometry only", text: "The pass model doesn't know about ball height, body shape or the passer's weaker foot. It judges the decision from positions, which is fair to the passer but not the whole story." },
          { title: "Retrieval by name", text: "Questions are matched to players by name. Anything subtler, like \"our left side\" or \"the substitutes\", needs a smarter resolver." },
        ] },
      ],
    },
    {
      id: "verdict",
      eyebrow: "Verdict",
      heading: "The dates are what make it trustworthy.",
      blocks: [
        { type: "p", text: "The moment finder is useful on its own: eight clips a coach can show, each with a reason. The memory is what makes the answers safe to act on. A fact that knows when it was true can be checked, compared and replaced, and an answer built only from those facts can't quietly blend two seasons into one." },
        { type: "p", text: "With a club's data, the next steps would be a full season of eras, naming the better option from tracking data, and a live version that keeps the conversation itself in memory, so next week's session starts from what was said in this one." },
      ],
    },
  ],
};

export default function TouchlinePage() {
  return <CaseStudyLayout project={lab} embedded />;
}
