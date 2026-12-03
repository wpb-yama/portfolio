"use client";

// Memory with dates: England's eras for one measure at a time, as dated bands,
// against the single figure a memory without dates would give.
import { useState } from "react";
import Link from "next/link";
import { day, type Dim } from "../../shared";
import { S } from "../kit";
import { APP, Arrow } from "./ui";

const DIMS = [
  { key: "possession", label: "Possession", fmt: (v: number) => `${v.toFixed(1)}%` },
  { key: "press_height", label: "Pressing height", fmt: (v: number) => `${v.toFixed(1)} yd` },
  { key: "pass_completion", label: "Pass completion", fmt: (v: number) => `${v.toFixed(1)}%` },
  { key: "xg", label: "xG for", fmt: (v: number) => v.toFixed(2) },
  { key: "xg_against", label: "xG against", fmt: (v: number) => v.toFixed(2) },
] as const;
type DimKey = (typeof DIMS)[number]["key"];

const ENGLAND = S.timelines.find((t) => t.team === "England")!;
// Drawn at about 1 unit per pixel on desktop.
const CW = 720, CH = 260, PAD = { l: 52, r: 20, t: 36, b: 16 };

function niceStep(range: number) {
  const raw = range / 3, mag = 10 ** Math.floor(Math.log10(raw));
  return ([1, 2, 2.5, 5, 10].find((m) => m * mag >= raw) ?? 10) * mag;
}

function layout(d: Dim) {
  let x = 0;
  const xs: number[] = [];
  d.series.forEach((p, i) => {
    if (i > 0 && p.tournament !== d.series[i - 1].tournament) x += 2.5; // the calendar between tournaments is empty
    xs.push(x);
    x += 1;
  });
  const maxX = Math.max(1, x - 1);
  // One scale fitted to the matches and the spell medians.
  const vals = [...d.series.map((p) => p.value), ...d.eras.map((e) => e.median)];
  const min = Math.min(...vals), max = Math.max(...vals), pad = (max - min || 1) * 0.08;
  const lo = min - pad, hi = max + pad;
  const sx = (i: number) => Math.round((PAD.l + (xs[i] / maxX) * (CW - PAD.l - PAD.r)) * 100) / 100;
  const sy = (v: number) => Math.round((PAD.t + (1 - (v - lo) / (hi - lo)) * (CH - PAD.t - PAD.b)) * 100) / 100;
  const step = niceStep(hi - lo);
  const ticks: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) ticks.push(Math.round(v * 1000) / 1000);
  const tournaments = [...new Set(d.series.map((p) => p.tournament))].map((t) => {
    const idx = d.series.flatMap((p, i) => (p.tournament === t ? [i] : []));
    return { t, label: S.matches[String(d.series[idx[0]].match)]?.tournament ?? t, at: (sx(idx[0]) + sx(idx.at(-1)!)) / 2 / CW };
  });
  const span = (from: string, to: string) => {
    const idx = d.series.flatMap((p, i) => (from <= p.date && p.date < to ? [i] : []));
    return idx.length ? { x0: sx(idx[0]) - 10, x1: sx(idx.at(-1)!) + 10 } : null;
  };
  return { sx, sy, ticks, tournaments, span };
}

export default function MemorySection() {
  const [key, setKey] = useState<DimKey>("pass_completion");
  const meta = DIMS.find((x) => x.key === key)!;
  const d = ENGLAND.dims.find((x) => x.dimension === key)!;
  const L = layout(d);
  const eras = d.eras;
  const sessionEra = eras.find((e) => e.id === d.session) ?? eras.at(-1)!;
  const flat = d.flat ?? { id: sessionEra.id, band: sessionEra.band, median: sessionEra.median, matches: sessionEra.matches };
  // A spell where the undated figure is wrong, to make the point on.
  const wrong = eras.find((e) => e.id !== flat.id && e.band !== flat.band) ?? eras.find((e) => e.id !== flat.id) ?? null;
  const nightIdx = d.series.findIndex((p) => p.match === S.match.id);
  const night = nightIdx >= 0 ? d.series[nightIdx] : null;
  const fmt = meta.fmt;

  return (
    <section id="memory" className="tbi-sec" aria-labelledby="tbi-memory-h">
      <h2 id="tbi-memory-h" className="tbi-h2 tbi-center">Every figure has a start date and an end date</h2>
      <p className="tbi-center tbi-mem-sub">
        England&apos;s {d.label.split(" (")[0]} since {day(d.series[0].date)}, match by match. Each band is a spell Touchline remembers with the dates it held.
      </p>
      <div className="tbi-tabs" role="group" aria-label="Measure">
        {DIMS.map((x) => (
          <button key={x.key} type="button" className="tbi-tab" aria-pressed={x.key === key} onClick={() => setKey(x.key)}>{x.label}</button>
        ))}
      </div>
      <div className="tbi-mem">
        <div className="tbi-mem-card">
          <svg viewBox={`0 0 ${CW} ${CH}`} role="img" style={{ display: "block", width: "100%", height: "auto" }}
            aria-label={`England ${d.label}, match by match, with ${eras.length} dated ${eras.length === 1 ? "spell" : "spells"}: ${eras.map((e) => `${e.band} ${fmt(e.median)} from ${day(e.from)} to ${day(e.to)}`).join("; ")}.`}>
            {L.ticks.map((v) => (
              <g key={v}>
                <line x1={PAD.l} x2={CW - PAD.r} y1={L.sy(v)} y2={L.sy(v)} stroke="var(--line)" strokeWidth={1} />
                <text className="tbi-mem-lab" x={PAD.l - 10} y={L.sy(v) + 4.5} textAnchor="end" fontSize={13} fill="var(--soft)">{fmt(v)}</text>
              </g>
            ))}
            {eras.map((e) => {
              const s = L.span(e.from, e.to);
              if (!s) return null;
              const y = L.sy(e.median);
              const right = s.x0 + 110 > CW - PAD.r;
              return (
                <g key={e.id}>
                  <rect x={s.x0} y={y - 8} width={s.x1 - s.x0} height={16} rx={8} fill="var(--green)" fillOpacity={e.id === sessionEra.id ? 0.3 : 0.18} />
                  <line x1={s.x0 + 6} x2={s.x1 - 6} y1={y} y2={y} stroke="var(--green)" strokeWidth={2} strokeLinecap="round" />
                  <text className="tbi-mem-lab" x={right ? s.x1 : s.x0 + 2} y={y - 14} textAnchor={right ? "end" : "start"} fontSize={13} fontWeight={500} fill="var(--ink)">
                    {e.band} {fmt(e.median)}
                  </text>
                </g>
              );
            })}
            <g fill="var(--ink)">
              {d.series.map((p, i) => <circle key={p.match} cx={L.sx(i)} cy={L.sy(p.value)} r={4} />)}
            </g>
            {night && (
              <g>
                <circle cx={L.sx(nightIdx)} cy={L.sy(night.value)} r={10} fill="none" stroke="var(--ink)" strokeWidth={1.5} />
                <text className="tbi-mem-lab" x={L.sx(nightIdx) + 15} y={L.sy(night.value) + 4.5} fontSize={13} fill="var(--ink)">quarter-final</text>
              </g>
            )}
          </svg>
          <div className="tbi-axis" aria-hidden="true">
            {L.tournaments.map((t) => <span key={t.t} style={{ left: `${t.at * 100}%` }}>{t.label}</span>)}
          </div>
          <table className="tbi-table">
            <caption className="tbi-sr">England {d.label} spells</caption>
            <thead>
              <tr><th scope="col">Held</th><th scope="col">Level</th><th scope="col" className="n">Median</th><th scope="col" className="n">Matches</th></tr>
            </thead>
            <tbody>
              {eras.map((e) => (
                <tr key={e.id} data-now={e.id === sessionEra.id}>
                  <td>{day(e.from)} to {day(e.to)}</td>
                  <td>{e.band}{e.id === sessionEra.id ? ", the quarter-final's spell" : ""}</td>
                  <td className="n">{fmt(e.median)}</td>
                  <td className="n">{e.matches}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="tbi-tile tbi-mem-tile" aria-live="polite">
          <span className="tbi-tag tbi-tag-w">Without dates</span>
          <p className="tbi-tile-big">{fmt(flat.median)}</p>
          <p className="tbi-tile-text">
            A memory without dates keeps one figure and gives it for every date.
            {wrong
              ? ` From ${day(wrong.from)} to ${day(wrong.to)} England were ${wrong.band} at ${fmt(wrong.median)}, and it would still say ${fmt(flat.median)}.`
              : " Here there has only been one spell, so the dates and the single figure agree."}
          </p>
          <Link className="tbi-btn-line" href={`${APP}#history`}>See the history <Arrow size={15} /></Link>
        </div>
      </div>
    </section>
  );
}

export const MEMORY_CSS = `
  .tbi-mem-sub { max-width: 60ch; margin: 16px auto 0; }
  .tbi-tabs { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 28px; }
  .tbi-tab { height: 36px; padding: 0 16px; border-radius: 999px; border: 1px solid var(--line); background: var(--card); color: var(--ink);
    font: 500 14px/1 var(--tbi-font), system-ui, sans-serif; cursor: pointer; }
  .tbi-tab:hover { border-color: var(--ink); }
  .tbi-tab[aria-pressed="true"] { background: var(--ink); color: var(--on-ink); border-color: var(--ink); }
  .tbi-mem { display: grid; gap: 14px; margin-top: 28px; }
  @media (min-width: 960px) { .tbi-mem { grid-template-columns: minmax(0, 2.2fr) minmax(0, 1fr); } }
  .tbi-mem-card { background: var(--card); border-radius: 24px; padding: 24px clamp(12px, 2.4vw, 32px); min-width: 0; }
  @media (max-width: 599px) { .tbi-mem-lab { display: none; } }
  .tbi-axis { position: relative; height: 22px; margin-top: 6px; font-size: 13px; color: var(--soft); }
  .tbi-axis span { position: absolute; top: 0; transform: translateX(-50%); white-space: nowrap; }
  .tbi-table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 14px; }
  .tbi-table th { text-align: left; font-weight: 500; color: var(--soft); padding: 0 12px 8px 0; font-size: 13px; }
  .tbi-table td { border-top: 1px solid var(--line); padding: 9px 12px 9px 0; color: var(--ink); vertical-align: top; }
  .tbi-table td.n, .tbi-table th.n { text-align: right; padding-right: 0; }
  .tbi-table tr[data-now="true"] td { font-weight: 600; }
  .tbi-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  .tbi-tile { background: var(--orange-tile); color: #fff; border-radius: 24px; padding: 28px; display: flex; flex-direction: column; align-items: flex-start; gap: 16px; }
  .tbi .tbi-tile p { color: #fff; }
  .tbi .tbi-tile-big { font-size: clamp(56px, 6vw, 80px); font-weight: 500; letter-spacing: -0.04em; line-height: 1; margin-top: auto; }
  .tbi .tbi-tile-text { font-size: 17px; line-height: 1.45; }
`;
