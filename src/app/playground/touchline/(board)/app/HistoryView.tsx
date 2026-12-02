"use client";

import { useEffect, useRef, useState } from "react";
import { day, type Dim } from "../../shared";
import { S, teamFill, teamRing } from "../kit";
import { stageName } from "./data";

const DIMS = [
  { key: "possession", label: "Possession", fmt: (v: number) => `${v.toFixed(1)}%` },
  { key: "press_height", label: "Pressing height", fmt: (v: number) => `${v.toFixed(1)} yd` },
  { key: "pass_completion", label: "Pass completion", fmt: (v: number) => `${v.toFixed(1)}%` },
  { key: "xg", label: "xG for", fmt: (v: number) => v.toFixed(2) },
  { key: "xg_against", label: "xG against", fmt: (v: number) => v.toFixed(2) },
] as const;
type DimKey = (typeof DIMS)[number]["key"];
const TEAMS = S.timelines.map((t) => t.team);
const tournamentOf = (p: Dim["series"][number]) => S.matches[String(p.match)]?.tournament ?? p.tournament;

/** Matches by index, with a gap between tournaments: the calendar between them is empty. */
function layout(d: Dim, W: number, H: number) {
  const PAD = { l: 58, r: 18, t: 60, b: 36 };
  let x = 0;
  const xs: number[] = [];
  const groups: { t: string; from: number; to: number }[] = [];
  d.series.forEach((p, i) => {
    if (i > 0 && p.tournament !== d.series[i - 1].tournament) x += 2.5;
    xs.push(x);
    const g = groups.at(-1);
    if (g?.t === p.tournament) g.to = x; else groups.push({ t: p.tournament, from: x, to: x });
    x += 1;
  });
  const maxX = Math.max(1, x - 1);
  const vals = [...d.series.map((p) => p.value), ...d.thresholds, ...d.eras.map((e) => e.median), ...(d.flat ? [d.flat.median] : [])];
  const lo = Math.min(...vals), hi = Math.max(...vals);
  const span = hi - lo || 1;
  const sx = (v: number) => PAD.l + (v / maxX) * (W - PAD.l - PAD.r);
  const sy = (v: number) => PAD.t + (1 - (v - (lo - span * 0.08)) / (span * 1.16)) * (H - PAD.t - PAD.b);
  const px = xs.map(sx);
  return { PAD, px, groups, sx, sy };
}

function useWidth(fallback: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

export default function HistoryView() {
  const [team, setTeam] = useState(TEAMS[0]);
  const [dimKey, setDimKey] = useState<DimKey>("pass_completion");
  const [pick, setPick] = useState<number | null>(null);
  const [ref, W] = useWidth(860);
  const narrow = W < 520;
  const H = narrow ? 260 : 320;

  const d = S.timelines.find((t) => t.team === team)!.dims.find((x) => x.dimension === dimKey)!;
  const dim = DIMS.find((x) => x.key === dimKey)!;
  const fmt = dim.fmt;
  const L = layout(d, W, H);
  const sessionIdx = d.series.findIndex((p) => p.match === S.match.id);
  const i = pick !== null && pick < d.series.length ? pick : sessionIdx >= 0 ? sessionIdx : d.series.length - 1;
  const point = d.series[i];
  const eraAt = d.eras.find((e) => e.from <= point.date && point.date < e.to) ?? d.eras.at(-1)!;
  const r = narrow ? 4.5 : 6;

  // Each era spans from its first match to the match before the next era starts.
  const eraSpan = (e: Dim["eras"][number]) => {
    const a = d.series.findIndex((p) => p.date >= e.from);
    const nextStart = d.series.findIndex((p) => p.date >= e.to);
    const b = (nextStart < 0 ? d.series.length : nextStart) - 1;
    return [L.px[Math.max(0, a)], L.px[Math.max(a, b)]] as const;
  };

  const choose = (k: number) => setPick(k);

  return (
    <div className="tba-page">
      <div className="tba-head">
        <div style={{ display: "grid", gap: 8 }}>
          <h1 className="tba-d">What was true, and when</h1>
          <p className="tba-lead">The memory keeps each claim with the dates it held. Pick a match to see what it would have said on that day, next to a store that keeps no dates.</p>
        </div>
      </div>
      <div className="tba-controls">
        <div className="tba-seg" role="group" aria-label="Team">
          {TEAMS.map((t) => (
            <button key={t} type="button" aria-pressed={team === t} onClick={() => { setTeam(t); setPick(null); }}>{t}</button>
          ))}
        </div>
        <div className="tba-seg" role="group" aria-label="Measure">
          {DIMS.map((x) => (
            <button key={x.key} type="button" aria-pressed={dimKey === x.key} onClick={() => { setDimKey(x.key); setPick(null); }}>{x.label}</button>
          ))}
        </div>
      </div>

      <div className="tba-frame">
        <div ref={ref} className="tba-chart">
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="group"
            aria-label={`${team} ${d.label}, match by match, with the eras the memory found`}>
            {/* band edges, printed on the board */}
            {d.thresholds.map((t, k) => (
              <g key={k}>
                <line x1={L.PAD.l} x2={W - L.PAD.r} y1={L.sy(t)} y2={L.sy(t)} stroke="var(--tb-print)" strokeWidth={1.5} strokeDasharray="5 5" />
                <text x={L.PAD.l - 8} y={L.sy(t) + 4} fontSize={13} textAnchor="end" fill="var(--tb-ink-soft)" style={{ fontFamily: "var(--tb-body)" }}>{fmt(t)}</text>
              </g>
            ))}
            {L.groups.map((g) => (
              <text key={g.t} x={(L.sx(g.from) + L.sx(g.to)) / 2} y={H - 10} fontSize={13} textAnchor="middle" fill="var(--tb-ink-soft)"
                style={{ fontFamily: "var(--tb-body)" }}>{tournamentOf(d.series.find((p) => p.tournament === g.t)!)}</text>
            ))}
            <polyline fill="none" stroke="var(--tb-print)" strokeWidth={1.5} points={d.series.map((p, k) => `${L.px[k]},${L.sy(p.value)}`).join(" ")} />

            {/* the flat store's one answer, across every date */}
            {d.flat && (
              <g>
                <line x1={L.PAD.l} x2={W - L.PAD.r} y1={L.sy(d.flat.median)} y2={L.sy(d.flat.median)} stroke="var(--tb-ink-soft)" strokeWidth={1.5} strokeDasharray="7 5" />
                <text x={W - L.PAD.r} y={L.sy(d.flat.median) + 20} fontSize={narrow ? 15 : 17} textAnchor="end" fill="var(--tb-ink-soft)" style={{ fontFamily: "var(--tb-hand)" }}>no dates</text>
              </g>
            )}

            {/* each era drawn in marker at its median, with its band written above */}
            {d.eras.map((e, k) => {
              const [x0, x1] = eraSpan(e);
              const y = L.sy(e.median);
              return (
                <g key={e.id}>
                  {k > 0 && <line x1={x0 - 10} x2={x0 - 10} y1={L.PAD.t - 56} y2={H - L.PAD.b} stroke="var(--tb-frame)" strokeWidth={2} />}
                  <line x1={x0 - 6} x2={x1 + 6} y1={y} y2={y} stroke="var(--tb-ink)" strokeWidth={3} strokeLinecap="round" />
                  <text x={x0 - 4} y={L.PAD.t - (k % 2 ? 18 : 38)} fontSize={narrow ? 15 : 21} fill="var(--tb-ink)" style={{ fontFamily: "var(--tb-hand)" }}>{e.band}</text>
                </g>
              );
            })}

            {d.series.map((p, k) => {
              const cx = L.px[k], cy = L.sy(p.value);
              const on = k === i;
              return (
                <g key={p.match} className="tba-pt" role="button" tabIndex={0} aria-pressed={on}
                  aria-label={`${p.score}, ${day(p.date)}: ${fmt(p.value)}`}
                  onClick={() => choose(k)}
                  onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); choose(k); } }}>
                  <circle cx={cx} cy={cy} r={14} fill="transparent" />
                  <circle cx={cx + 0.8} cy={cy + 1.2} r={k === sessionIdx ? r + 1.5 : r} fill="rgba(0,0,0,0.18)" />
                  <circle cx={cx} cy={cy} r={k === sessionIdx ? r + 1.5 : r} fill={teamFill(team)} stroke={teamRing(team)} strokeWidth={1.4} />
                  {on && <circle cx={cx} cy={cy} r={r + 6} fill="none" stroke="var(--tb-ink)" strokeWidth={2} />}
                  <circle className="f" cx={cx} cy={cy} r={r + 10} />
                  {k === sessionIdx && (
                    <text x={cx} y={cy + r + 22} fontSize={narrow ? 15 : 17} textAnchor="middle" fill="var(--tb-ink)" style={{ fontFamily: "var(--tb-hand)" }}>{stageName}</text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="tba-controls" style={{ justifyContent: "space-between" }}>
        <p className="tba-quiet">Each magnet is a match. Solid lines are the eras the memory found; the dashed line is the one answer a store without dates gives.</p>
        <div className="tba-steps">
          <button type="button" className="tba-btn" disabled={i === 0} onClick={() => choose(i - 1)}>Previous match</button>
          <button type="button" className="tba-btn" disabled={i === d.series.length - 1} onClick={() => choose(i + 1)}>Next match</button>
        </div>
      </div>

      <div className="tba-then" aria-live="polite">
        <div>
          <h2 className="tba-d">On {day(point.date)}</h2>
          <p className="tba-quiet">{point.score}, {tournamentOf(point)}. {dim.label} that match: {fmt(point.value)}.</p>
          <p>{team}&rsquo;s {d.label} was <b>{eraAt.band}</b>, median {fmt(eraAt.median)} over {eraAt.matches} matches.</p>
          <p className="tba-quiet">
            Era {eraAt.id}, true from {day(eraAt.from)} to {day(eraAt.to)}.
            {eraAt.supersedes ? ` It replaced era ${eraAt.supersedes}.` : ""}
            {eraAt.superseded_by ? ` It was replaced by era ${eraAt.superseded_by}.` : ""}
          </p>
        </div>
        <div>
          <h2 className="tba-d">Without dates</h2>
          {d.flat ? (
            <>
              <p className="tba-quiet">{d.eras.length > 1 ? (d.flat.band === eraAt.band ? "On this date it happens to agree." : "On this date it gives the wrong answer.") : "With one era, both answers match."}</p>
              <p>{team}&rsquo;s {d.label} is <b>{d.flat.band}</b>, median {fmt(d.flat.median)}, whatever date you ask about.</p>
              <p className="tba-quiet">It keeps the claim with the most evidence ({d.flat.matches} matches) and has no way to say when it stopped being true.</p>
            </>
          ) : (
            <p className="tba-quiet">There is no undated claim for this measure.</p>
          )}
        </div>
      </div>
    </div>
  );
}
