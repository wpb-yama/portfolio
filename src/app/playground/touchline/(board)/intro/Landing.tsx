"use client";

// The Touchline product page. Everything here reads from the session data; see
// ../DESIGN.md for the board material, tokens and rules.
import { useState } from "react";
import Link from "next/link";
import answersJson from "@/data/touchline/answers.json";
import { day } from "../../shared";
import { MomentBoard, Note, S, splitCitations } from "../kit";

type Side = { answer: string; retrieved: number[]; dated: number };
type Question = { id: string; question: string; on: Side; off: Side };
const A = answersJson as unknown as { questions: Question[]; records: Record<string, { text: string; kind: string } | undefined> };

const F = S.funnel;
const MOMENTS = S.moments.length;
const STERLING = S.moments.at(-1)!;
const pct1 = (v: number) => `${v.toFixed(1)}%`;

const CSS = `
  .tbi { min-height: 100%; display: flex; flex-direction: column; }
  .tbi-wrap { width: 100%; max-width: 1160px; margin: 0 auto; padding: 0 16px; box-sizing: border-box; }
  @media (min-width: 720px) { .tbi-wrap { padding: 0 40px; } }

  .tbi-top { position: sticky; top: 0; z-index: 2; background: var(--tb-board); border-bottom: 2px solid var(--tb-frame); }
  .tbi-top .tbi-wrap { display: flex; align-items: center; gap: 24px; height: 60px; }
  .tbi-mark { font-family: var(--tb-display); font-weight: 700; font-size: 27px; letter-spacing: -0.01em; color: var(--tb-ink); text-decoration: none; margin-right: auto; }
  .tbi-toplink { font-size: 15px; color: var(--tb-ink-soft); text-decoration: none; }
  .tbi-toplink:hover { color: var(--tb-ink); text-decoration: underline; text-underline-offset: 3px; }
  @media (max-width: 599px) { .tbi-toplink { display: none; } }

  .tbi-btn { display: inline-flex; align-items: center; height: 44px; padding: 0 20px; border-radius: 6px; font: 500 17px/1 var(--tb-body); text-decoration: none; white-space: nowrap; }
  .tbi-btn-red { background: var(--tb-red); color: var(--tb-board); }
  .tbi-btn-red:hover { background: var(--tb-ink); }
  .tbi-btn-line { height: 38px; padding: 0 14px; font-size: 15px; color: var(--tb-ink); border: 1.5px solid var(--tb-ink); }
  .tbi-btn-line:hover { background: var(--tb-ink); color: var(--tb-board); }
  .tbi-quiet { font-size: 17px; color: var(--tb-ink); text-decoration: underline; text-decoration-color: var(--tb-frame); text-underline-offset: 4px; }
  .tbi-quiet:hover { text-decoration-color: var(--tb-ink); }

  .tbi-h1, .tbi-h2, .tbi-close h2 { font-family: var(--tb-display); font-weight: 700; line-height: 0.95; letter-spacing: -0.015em; margin: 0; color: var(--tb-ink); text-wrap: balance; }
  .tbi-h1 { font-size: 54px; }
  .tbi-h2 { font-size: 34px; max-width: 18ch; }
  @media (min-width: 720px) { .tbi-h2 { font-size: 54px; } }
  @media (min-width: 1100px) { .tbi-h1 { font-size: 88px; } }
  .tbi p { font-size: 17px; line-height: 1.55; color: var(--tb-ink-soft); max-width: 62ch; margin: 0; }

  .tbi-hero { display: grid; gap: 32px; padding: 40px 0 56px; align-items: center; }
  @media (min-width: 960px) { .tbi-hero { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 48px; padding: 64px 0 80px; } }
  .tbi-hero .tbi-lede { margin-top: 20px; font-size: 17px; }
  .tbi-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; margin-top: 28px; }

  .tbi-board { border: 6px solid var(--tb-frame); border-radius: 10px; background: var(--tb-board); padding: 6px; }

  .tbi-strip { border-top: 2px solid var(--tb-frame); padding: 48px 0 56px; }
  @media (min-width: 720px) { .tbi-strip { padding: 72px 0 88px; } }
  .tbi-strip .tbi-h2 + p { margin-top: 16px; }

  .tbi-funnel { display: grid; gap: 28px; margin-top: 36px; align-items: start; }
  @media (min-width: 900px) { .tbi-funnel { grid-template-columns: minmax(0, 600px) minmax(0, 1fr); gap: 48px; } }
  .tbi-key { list-style: none; margin: 0; padding: 0; display: grid; gap: 18px; }
  .tbi-key li { display: grid; grid-template-columns: 34px minmax(0, 1fr); gap: 12px; align-items: start; }
  .tbi-key b { display: block; font-family: var(--tb-display); font-weight: 700; font-size: 34px; line-height: 0.95; color: var(--tb-ink); }
  .tbi-key span { font-size: 15px; line-height: 1.45; color: var(--tb-ink-soft); }
  .tbi-key svg { margin-top: 6px; }

  .tbi-eras { margin-top: 36px; max-width: 640px; }
  p.tbi-row-label { font-size: 15px; font-weight: 500; color: var(--tb-ink); margin: 0 0 4px; }
  .tbi-row-label + svg + .tbi-row-label { margin-top: 20px; }
  @media (max-width: 599px) { .tbi-eranote { display: none; } }
  .tbi-axis { position: relative; height: 22px; margin-top: 6px; font-size: 13px; color: var(--tb-ink-soft); }
  .tbi-axis span { position: absolute; top: 0; transform: translateX(-50%); white-space: nowrap; }
  .tbi-table { width: 100%; max-width: 760px; border-collapse: collapse; margin-top: 28px; font-size: 15px; }
  .tbi-table th { text-align: left; font-weight: 500; color: var(--tb-ink-soft); padding: 0 12px 8px 0; font-size: 13px; }
  .tbi-table td { border-top: 1px solid var(--tb-frame); padding: 9px 12px 9px 0; color: var(--tb-ink); vertical-align: top; }
  .tbi-table td.n, .tbi-table th.n { text-align: right; padding-right: 0; }
  .tbi-table tr[data-now="true"] td { font-weight: 600; }

  .tbi-ask { margin-top: 36px; background: var(--tb-tray); border-radius: 10px; padding: 20px 16px 24px; max-width: 860px; }
  @media (min-width: 720px) { .tbi-ask { padding: 28px 32px 32px; } }
  p.tbi-q { font-family: var(--tb-display); font-weight: 600; font-size: 27px; line-height: 1.05; color: var(--tb-ink); margin: 0; }
  .tbi-memory { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; margin: 16px 0 20px; }
  .tbi-memory span { font-size: 15px; color: var(--tb-ink-soft); }
  .tbi-toggle { font: 500 15px/1 var(--tb-body); height: 36px; padding: 0 14px; border-radius: 6px; cursor: pointer;
    color: var(--tb-ink); background: var(--tb-board); border: 1.5px solid var(--tb-ink); }
  .tbi-toggle:hover { background: var(--tb-ink); color: var(--tb-board); }
  .tbi-answer { animation: tbi-swap 220ms ease-out; }
  .tbi-answer p { color: var(--tb-ink); }
  .tbi-answer p + p { margin-top: 12px; }
  @keyframes tbi-swap { from { opacity: 0.25; } to { opacity: 1; } }
  .tbi-chip { font: 500 13px/1 var(--tb-body); font-variant-numeric: tabular-nums; padding: 3px 6px; margin: 0 2px; border-radius: 6px;
    border: 1px solid var(--tb-ink-soft); background: var(--tb-board); color: var(--tb-ink); cursor: pointer; vertical-align: 1px; }
  .tbi-chip:hover { border-color: var(--tb-ink); }
  .tbi-chip[aria-pressed="true"] { background: var(--tb-ink); border-color: var(--tb-ink); color: var(--tb-board); }
  .tbi-record { margin-top: 20px; padding-top: 14px; border-top: 1px solid var(--tb-frame); font-size: 15px; line-height: 1.5; color: var(--tb-ink-soft); min-height: 46px; }
  .tbi-record b { font-weight: 600; color: var(--tb-ink); }

  .tbi-close { border-top: 2px solid var(--tb-frame); padding: 56px 0 64px; }
  .tbi-close h2 { font-size: 54px; max-width: 14ch; }
  @media (min-width: 1100px) { .tbi-close h2 { font-size: 88px; } }
  .tbi-close p { margin-top: 16px; }

  .tbi-foot { margin-top: auto; border-top: 2px solid var(--tb-frame); }
  .tbi-foot .tbi-wrap { display: flex; flex-wrap: wrap; gap: 8px 24px; justify-content: space-between; padding-top: 20px; padding-bottom: 28px; font-size: 13px; color: var(--tb-ink-soft); }
  .tbi-foot a { color: var(--tb-ink-soft); text-underline-offset: 3px; }
  .tbi-foot a:hover { color: var(--tb-ink); }
`;

export default function Landing() {
  return (
    <div className="tbi">
      <style>{CSS}</style>
      <TopBar />
      <main>
        <div className="tbi-wrap">
          <Hero />
          <FunnelStrip />
          <MemoryStrip />
          <AskStrip />
        </div>
        <section className="tbi-close" aria-labelledby="tbi-close-h">
          <div className="tbi-wrap">
            <h2 id="tbi-close-h">{MOMENTS} moments are on the board.</h2>
            <p>Go through them, ask about any player, and check every figure against its record.</p>
            <div className="tbi-actions">
              <Link className="tbi-btn tbi-btn-red" href="/playground/touchline/app">Review the match</Link>
            </div>
          </div>
        </section>
      </main>
      <footer className="tbi-foot">
        <div className="tbi-wrap">
          <span>Data: StatsBomb open data</span>
          <Link href="/playground">Back to the playground</Link>
        </div>
      </footer>
    </div>
  );
}

function TopBar() {
  return (
    <header className="tbi-top">
      <div className="tbi-wrap">
        <Link className="tbi-mark" href="/playground/touchline/intro">Touchline</Link>
        <Link className="tbi-toplink" href="/playground/touchline">The write-up</Link>
        <Link className="tbi-btn tbi-btn-line" href="/playground/touchline/app">Review the match</Link>
      </div>
    </header>
  );
}

function Hero() {
  const m = STERLING;
  return (
    <section className="tbi-hero" aria-labelledby="tbi-h1">
      <div>
        <h1 id="tbi-h1" className="tbi-h1">The passes worth showing from last night</h1>
        <p className="tbi-lede">
          Touchline reads every pass from {S.match.label} against where each player stood, and pins up the {MOMENTS} where
          a better ball was on, like {m.passer.split(" ").at(-1)}&apos;s at {m.clock}.
          Then it answers your questions with figures you can check.
        </p>
        <div className="tbi-actions">
          <Link className="tbi-btn tbi-btn-red" href="/playground/touchline/app">Review the match</Link>
          <Link className="tbi-quiet" href="/playground/touchline">The write-up</Link>
        </div>
      </div>
      <div className="tbi-board">
        <MomentBoard m={m} draw aspect={1.2} />
      </div>
    </section>
  );
}

/* ---------- How few passes matter: every read pass as a tally mark ---------- */

const GROUPS_PER_ROW = 15, TICK = 1.6, GROUP_W = 8.6, ROW_H = 10, MARK_H = 6.4;

/** One path per colour: vertical strokes, every fifth a diagonal strike, like a tally on the board. */
function tallyPaths(counts: number[]) {
  const total = counts.reduce((a, b) => a + b, 0);
  const paths = counts.map(() => [] as string[]);
  const bounds = counts.map((_, c) => counts.slice(0, c + 1).reduce((a, b) => a + b, 0));
  for (let i = 0; i < total; i++) {
    const c = bounds.findIndex((b) => i < b);
    const g = Math.floor(i / 5), k = i % 5;
    const gx = 1.2 + (g % GROUPS_PER_ROW) * GROUP_W, y = 1.4 + Math.floor(g / GROUPS_PER_ROW) * ROW_H;
    const j = ((i * 7919) % 13) / 13 - 0.5; // a fixed wobble so it reads as hand-drawn
    paths[c].push(k < 4
      ? `M${(gx + k * TICK + j * 0.3).toFixed(2)} ${(y + j * 0.4).toFixed(2)}v${(MARK_H + j * 0.6).toFixed(2)}`
      : `M${(gx - 0.8).toFixed(2)} ${(y + MARK_H * 0.8 + j * 0.3).toFixed(2)}L${(gx + 3 * TICK + 0.9).toFixed(2)} ${(y + MARK_H * 0.15).toFixed(2)}`);
  }
  const rows = Math.ceil(Math.ceil(total / 5) / GROUPS_PER_ROW);
  return { d: paths.map((p) => p.join("")), w: 1.2 + GROUPS_PER_ROW * GROUP_W, h: rows * ROW_H + 1 };
}

function Swatch({ color }: { color: string }) {
  return (
    <svg width={34} height={22} viewBox="0 0 9 7.4" aria-hidden="true" style={{ display: "block" }}>
      <path d="M1.2 0.4v6.4M2.8 0.4v6.4M4.4 0.4v6.4M6 0.4v6.4M0.4 5.5L6.9 1.4" fill="none" stroke={color} strokeWidth={0.7} strokeLinecap="round" />
    </svg>
  );
}

function FunnelStrip() {
  const groups = [
    { n: MOMENTS, color: "var(--tb-red)", text: "where a better ball was on by a margin worth showing the player" },
    { n: F.better_option - MOMENTS, color: "var(--tb-ink-soft)", text: "where something was rated a little higher, usually by a hair. A coach has no use for those." },
    { n: F.with_frame - F.better_option, color: "var(--tb-print)", text: "where the ball played was the best one on" },
  ];
  const t = tallyPaths(groups.map((g) => g.n));
  return (
    <section className="tbi-strip" aria-labelledby="tbi-funnel-h">
      <h2 id="tbi-funnel-h" className="tbi-h2">{F.with_frame} passes checked. {MOMENTS} to show the players.</h2>
      <p>
        For each pass, Touchline places every visible player and asks what else was on. Each mark below is one pass.
        The other {F.passes - F.with_frame} of the match&apos;s {F.passes} passes had no positions recorded, so they aren&apos;t judged.
      </p>
      <div className="tbi-funnel">
        <svg viewBox={`0 0 ${t.w} ${t.h}`} role="img" style={{ display: "block", width: "100%", height: "auto" }}
          aria-label={`${F.with_frame} tally marks, one per pass read: ${groups.map((g) => `${g.n} ${g.text}`).join("; ")}.`}>
          {t.d.map((d, c) => (
            <path key={c} d={d} fill="none" stroke={groups[c].color} strokeWidth={c === 0 ? 0.75 : 0.55} strokeLinecap="round" />
          ))}
        </svg>
        <ul className="tbi-key">
          {groups.map((g) => (
            <li key={g.color}>
              <Swatch color={g.color} />
              <div><b>{g.n}</b><span>{g.text}</span></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Memory with dates: England's pass completion eras ---------- */

const ENG = S.timelines.find((t) => t.team === "England")!.dims.find((d) => d.dimension === "pass_completion")!;
// Drawn at about 1 unit per pixel on desktop (the chart is capped at 640px wide).
const CW = 640, CH = 190, PAD = { l: 44, r: 16, t: 34, b: 12 };

const chart = (() => {
  let x = 0;
  const xs: number[] = [];
  ENG.series.forEach((p, i) => {
    if (i > 0 && p.tournament !== ENG.series[i - 1].tournament) x += 2.5; // the calendar between tournaments is empty
    xs.push(x);
    x += 1;
  });
  const maxX = x - 1;
  // One y-scale for both rows, fitted to the matches, snapped out to whole points.
  const vals = ENG.series.map((p) => p.value);
  const lo = Math.floor(Math.min(...vals) - 0.5), hi = Math.ceil(Math.max(...vals) + 0.5);
  const sx = (i: number) => PAD.l + (xs[i] / maxX) * (CW - PAD.l - PAD.r);
  const sy = (v: number) => PAD.t + (1 - (v - lo) / (hi - lo)) * (CH - PAD.t - PAD.b);
  const tournaments = [...new Set(ENG.series.map((p) => p.tournament))].map((t) => {
    const idx = ENG.series.flatMap((p, i) => (p.tournament === t ? [i] : []));
    return { t, label: S.matches[String(ENG.series[idx[0]].match)]?.tournament ?? t, at: (sx(idx[0]) + sx(idx.at(-1)!)) / 2 / CW };
  });
  const step = (hi - lo) > 12 ? 5 : 2;
  const ticks: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ticks.push(v);
  return { sx, sy, tournaments, ticks };
})();

const inEra = (date: string, from: string, to: string) => from <= date && date < to;
const eraSpan = (from: string, to: string) => {
  const idx = ENG.series.flatMap((p, i) => (inEra(p.date, from, to) ? [i] : []));
  return { x0: chart.sx(idx[0]) - 9, x1: chart.sx(idx.at(-1)!) + 9 };
};

/** The printed scale: faint value lines with their labels, the same in both rows. */
function Scale() {
  return (
    <g>
      {chart.ticks.map((v) => (
        <g key={v}>
          <line x1={PAD.l} x2={CW - PAD.r} y1={chart.sy(v)} y2={chart.sy(v)} stroke="var(--tb-frame)" strokeWidth={1} />
          <text className="tbi-eranote" x={PAD.l - 8} y={chart.sy(v) + 4.5} textAnchor="end" fontSize={13} fill="var(--tb-ink-soft)"
            style={{ fontFamily: "var(--tb-body)" }}>{v}%</text>
        </g>
      ))}
    </g>
  );
}

/** A marker band through the spell's median, with the ink line at its centre. */
function Band({ x0, x1, median, high }: { x0: number; x1: number; median: number; high: boolean }) {
  const y = chart.sy(median);
  return (
    <g>
      <line x1={x0} x2={x1} y1={y} y2={y} stroke="var(--tb-ink-soft)" strokeOpacity={high ? 0.4 : 0.22} strokeWidth={12} strokeLinecap="round" />
      <line x1={x0} x2={x1} y1={y} y2={y} stroke="var(--tb-ink)" strokeWidth={2} strokeLinecap="round" />
    </g>
  );
}

function Dots({ faint = false }: { faint?: boolean }) {
  return (
    <g fill="var(--tb-ink)" opacity={faint ? 0.3 : 1}>
      {ENG.series.map((p, i) => <circle key={p.match} cx={chart.sx(i)} cy={chart.sy(p.value)} r={3.5} />)}
    </g>
  );
}

/** A note in the lane above the chart, starting at the band and kept inside the board. */
function LaneNote({ x0, x1, children }: { x0: number; x1: number; children: string }) {
  const end = x0 + children.length * 7.5 > CW - PAD.r;
  return (
    <g className="tbi-eranote">
      <Note at={[end ? x1 : x0, PAD.t - 12]} size={16} anchor={end ? "end" : "start"}>{children}</Note>
    </g>
  );
}

function MemoryStrip() {
  const eras = ENG.eras;
  const sessionEra = eras.find((e) => e.id === ENG.session) ?? eras.at(-1)!;
  const flat = ENG.flat ?? { median: sessionEra.median, band: sessionEra.band, matches: sessionEra.matches, id: sessionEra.id };
  // A spell where the undated figure is wrong, to make the point on.
  const wrong = eras.find((e) => e.id !== flat.id && e.band !== flat.band) ?? eras.find((e) => e.id !== flat.id) ?? eras[0];
  const nightIdx = ENG.series.findIndex((p) => p.match === S.match.id);
  const night = ENG.series[nightIdx];
  const all = { x0: chart.sx(0) - 9, x1: chart.sx(ENG.series.length - 1) + 9 };
  return (
    <section className="tbi-strip" aria-labelledby="tbi-memory-h">
      <h2 id="tbi-memory-h" className="tbi-h2">Every figure has a start date and an end date.</h2>
      <p>
        England&apos;s pass completion has moved through {eras.length} spells since {day(eras[0].from)}. Touchline keeps
        each one with the dates it held, so last night is judged against the spell it was played in: {sessionEra.band}, {pct1(sessionEra.median)}.
        A memory without dates keeps one figure, {pct1(flat.median)}, and gives it for every date: the same for
        the spell from {day(wrong.from)} to {day(wrong.to)}, when England were {wrong.band} at {pct1(wrong.median)}, as for last night.
      </p>
      <div className="tbi-eras">
        <p className="tbi-row-label">With dates</p>
        <svg viewBox={`0 0 ${CW} ${CH}`} role="img" style={{ display: "block", width: "100%", height: "auto" }}
          aria-label={`England pass completion, match by match, with ${eras.length} dated spells: ${eras.map((e) => `${e.band} ${pct1(e.median)} from ${day(e.from)} to ${day(e.to)}`).join("; ")}.`}>
          <Scale />
          {eras.map((e) => {
            const s = eraSpan(e.from, e.to);
            return (
              <g key={e.id}>
                <Band {...s} median={e.median} high={e.band === "high"} />
                <LaneNote {...s}>{`${e.band} ${pct1(e.median)}`}</LaneNote>
              </g>
            );
          })}
          <Dots />
          {night && (
            <g>
              <circle cx={chart.sx(nightIdx)} cy={chart.sy(night.value)} r={8} fill="none" stroke="var(--tb-ink)" strokeWidth={1.5} />
              <g className="tbi-eranote">
                <Note at={[chart.sx(nightIdx) + 10, chart.sy(night.value) + 18]} size={16}>last night</Note>
              </g>
            </g>
          )}
        </svg>
        <p className="tbi-row-label">Without dates</p>
        <svg viewBox={`0 0 ${CW} ${CH}`} role="img" style={{ display: "block", width: "100%", height: "auto" }}
          aria-label={`The same matches with one undated figure, ${pct1(flat.median)}, for every date.`}>
          <Scale />
          <Dots faint />
          <Band {...all} median={flat.median} high={false} />
          <LaneNote {...all}>{`${pct1(flat.median)} for every date`}</LaneNote>
        </svg>
        <div className="tbi-axis" aria-hidden="true">
          {chart.tournaments.map((t) => <span key={t.t} style={{ left: `${t.at * 100}%` }}>{t.label}</span>)}
        </div>
      </div>
      <table className="tbi-table">
        <caption style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>England pass completion spells</caption>
        <thead>
          <tr><th scope="col">Held</th><th scope="col">Level</th><th scope="col" className="n">Median</th><th scope="col" className="n">Matches</th></tr>
        </thead>
        <tbody>
          {eras.map((e) => (
            <tr key={e.id} data-now={e.id === sessionEra.id}>
              <td>{day(e.from)} to {day(e.to)}</td>
              <td>{e.band}{e.id === sessionEra.id ? ", last night's spell" : ""}</td>
              <td className="n">{pct1(e.median)}</td>
              <td className="n">{e.matches}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/* ---------- Questions with checkable figures ---------- */

const QUESTION = A.questions.find((q) => q.id === "possession") ?? A.questions[0];

function AskStrip() {
  const [memory, setMemory] = useState(true);
  const [open, setOpen] = useState<number | null>(null);
  const side = memory ? QUESTION.on : QUESTION.off;
  const record = open !== null ? A.records[String(open)] : undefined;
  return (
    <section className="tbi-strip" aria-labelledby="tbi-ask-h">
      <h2 id="tbi-ask-h" className="tbi-h2">Ask it anything. Check every figure.</h2>
      <p>
        Every figure in an answer carries the record it came from. Turn memory off to see what it can say from last night alone.
      </p>
      <div className="tbi-ask">
        <p className="tbi-q">{QUESTION.question}</p>
        <div className="tbi-memory">
          <button type="button" className="tbi-toggle"
            onClick={() => { setMemory((v) => !v); setOpen(null); }}>
            {memory ? "Turn memory off" : "Turn memory on"}
          </button>
          <span aria-live="polite">
            {memory
              ? `Memory on: ${side.retrieved.length} records reached the model, ${side.dated} of them dated.`
              : `Memory off: ${side.retrieved.length} records reached the model, all from last night.`}
          </span>
        </div>
        <div className="tbi-answer" key={memory ? "on" : "off"}>
          {side.answer.split(/\n\n+/).map((para, i) => (
            <p key={i}>
              {splitCitations(para).map((part, k) => typeof part === "string" ? part : (
                <span key={k}>
                  {part.map((id) => (
                    <button key={id} type="button" className="tbi-chip" aria-pressed={open === id}
                      aria-label={`Record ${id}`} onClick={() => setOpen(open === id ? null : id)}>{id}</button>
                  ))}
                </span>
              ))}
            </p>
          ))}
        </div>
        <div id="tbi-record" className="tbi-record" aria-live="polite">
          {open === null
            ? "Pick a number in the answer to see the record behind it."
            : <><b>Record {open}.</b> {record?.text ?? "This record isn't in the sample shown here."}</>}
        </div>
      </div>
    </section>
  );
}
