"use client";

import { useMemo, useState } from "react";
import { day, Demo, mono, Panel, Pitch, S, Seg, type Dim } from "./shared";

const DIMS = [
  { key: "possession", label: "Possession", fmt: (v: number) => `${v.toFixed(1)}%` },
  { key: "press_height", label: "Pressing height", fmt: (v: number) => `${v.toFixed(1)} yd` },
  { key: "pass_completion", label: "Pass completion", fmt: (v: number) => `${v.toFixed(1)}%` },
  { key: "xg", label: "xG for", fmt: (v: number) => v.toFixed(2) },
  { key: "xg_against", label: "xG against", fmt: (v: number) => v.toFixed(2) },
] as const;
type DimKey = (typeof DIMS)[number]["key"];
const TOURNAMENT = { euro2020: "Euro 2020", wc2022: "World Cup 2022", euro2024: "Euro 2024" } as Record<string, string>;

const W = 640, H = 230, PAD = { l: 44, r: 12, t: 26, b: 28 };

function layout(d: Dim) {
  // Matches by index, with a gap between tournaments: the calendar between them is empty.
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
  const maxX = x - 1;
  const vals = [...d.series.map((p) => p.value), ...d.thresholds];
  const lo = Math.min(...vals), hi = Math.max(...vals);
  const span = hi - lo || 1;
  const sx = (v: number) => PAD.l + (v / maxX) * (W - PAD.l - PAD.r);
  const sy = (v: number) => PAD.t + (1 - (v - (lo - span * 0.08)) / (span * 1.16)) * (H - PAD.t - PAD.b);
  return { xs, groups, sx, sy };
}

export function TimelineDemo() {
  const [team, setTeam] = useState<"England" | "France">("England");
  const [dimKey, setDimKey] = useState<DimKey>("pass_completion");
  const d = S.timelines.find((t) => t.team === team)!.dims.find((x) => x.dimension === dimKey)!;
  const fmt = DIMS.find((x) => x.key === dimKey)!.fmt;
  const [pick, setPick] = useState<number | null>(null);
  const L = useMemo(() => layout(d), [d]);
  const sessionIdx = d.series.findIndex((p) => p.match === S.match.id);
  const i = pick !== null && pick < d.series.length ? pick : sessionIdx >= 0 ? sessionIdx : d.series.length - 1;
  const point = d.series[i];
  const eraAt = d.eras.find((e) => e.from <= point.date && point.date < e.to) ?? d.eras.at(-1)!;
  const bandIdx = (median: number) => (median < d.thresholds[0] ? 0 : median > d.thresholds[1] ? 2 : 1);
  const idxOfDate = (date: string) => {
    const k = d.series.findIndex((p) => p.date >= date);
    return k < 0 ? d.series.length - 1 : k;
  };

  return (
    <Demo>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
        <Seg label="Team" value={team} onChange={(v) => { setTeam(v); setPick(null); }} options={[{ key: "England", label: "England" }, { key: "France", label: "France" }]} />
        <Seg label="Measure" value={dimKey} onChange={(v) => { setDimKey(v); setPick(null); }} options={DIMS.map((x) => ({ key: x.key, label: x.label }))} />
      </div>
      <div className="tl-panel" style={{ marginTop: 14 }}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${team} ${d.label}, match by match, with the eras the memory found`} style={{ display: "block", width: "100%", height: "auto" }}>
          {d.eras.map((e) => {
            const a = idxOfDate(e.from);
            const b = e.to.startsWith("9999") ? d.series.length : idxOfDate(e.to);
            const x0 = L.sx(L.xs[a]) - 6, x1 = L.sx(L.xs[Math.max(a, b - 1)]) + 6;
            const op = [0.06, 0.12, 0.22][bandIdx(e.median)];
            return (
              <g key={e.id}>
                <rect x={x0} y={PAD.t - 18} width={x1 - x0} height={H - PAD.t - PAD.b + 18} rx={6} fill="var(--accent)" opacity={op} />
                <text x={x0 + 6} y={PAD.t - 6} fontSize={11} fill="var(--ink-soft)">{e.band} · fact {e.id}</text>
              </g>
            );
          })}
          {d.thresholds.map((t, k) => (
            <g key={k}>
              <line x1={PAD.l} x2={W - PAD.r} y1={L.sy(t)} y2={L.sy(t)} stroke="var(--ink-mute)" strokeDasharray="3 4" strokeWidth={0.8} opacity={0.6} />
              <text x={PAD.l - 6} y={L.sy(t) + 3.5} fontSize={10} textAnchor="end" fill="var(--ink-mute)" fontFamily="var(--font-mono)">{fmt(t)}</text>
            </g>
          ))}
          {L.groups.map((g) => (
            <text key={g.t} x={(L.sx(g.from) + L.sx(g.to)) / 2} y={H - 8} fontSize={11} textAnchor="middle" fill="var(--ink-mute)">{TOURNAMENT[g.t]}</text>
          ))}
          {sessionIdx >= 0 && (
            <g>
              <line x1={L.sx(L.xs[sessionIdx])} x2={L.sx(L.xs[sessionIdx])} y1={PAD.t} y2={H - PAD.b} stroke="var(--ink)" strokeWidth={1} strokeDasharray="2 3" />
            </g>
          )}
          <polyline fill="none" stroke="var(--ink-mute)" strokeWidth={1} opacity={0.5}
            points={d.series.map((p, k) => `${L.sx(L.xs[k])},${L.sy(p.value)}`).join(" ")} />
          {d.series.map((p, k) => (
            <circle key={p.match} cx={L.sx(L.xs[k])} cy={L.sy(p.value)} r={k === i ? 5.5 : 3.6}
              fill={k === sessionIdx ? "var(--ink)" : "var(--paper)"} stroke={k === i ? "var(--accent)" : "var(--ink)"} strokeWidth={k === i ? 2.5 : 1.2}
              style={{ cursor: "pointer" }} onClick={() => setPick(k)} tabIndex={0} role="button"
              aria-label={`${p.score}, ${day(p.date)}: ${fmt(p.value)}`}
              onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") setPick(k); }} />
          ))}
        </svg>
        <p style={{ fontSize: 12, color: "var(--ink-mute)", margin: "6px 0 0" }}>
          Each dot is a match; tap one to ask the memory about that date. Dashed lines are the band edges, set from every side in the data. The filled dot is the quarter-final.
        </p>
      </div>
      <div className="tl-grid" style={{ gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)" }}>
        <Panel title={`Asked on ${day(point.date)}`} note={point.score}>
          <p style={{ fontSize: 14, lineHeight: 1.55, color: "var(--ink)", margin: 0 }}>
            <span style={{ fontWeight: 600 }}>{eraAt.band}</span>, median <span style={{ fontFamily: mono }}>{fmt(eraAt.median)}</span> over {eraAt.matches} matches.
          </p>
          <p style={{ fontSize: 12.5, color: "var(--ink-mute)", margin: "6px 0 0" }}>
            Fact {eraAt.id}, true {day(eraAt.from)} to {day(eraAt.to)}{eraAt.supersedes ? `, replaced fact ${eraAt.supersedes}` : ""}{eraAt.superseded_by ? `, replaced by fact ${eraAt.superseded_by}` : ""}. That match: <span style={{ fontFamily: mono }}>{fmt(point.value)}</span>.
          </p>
        </Panel>
        <Panel title="A store without dates">
          {d.flat && (
            <>
              <p style={{ fontSize: 14, lineHeight: 1.55, color: "var(--ink)", margin: 0 }}>
                <span style={{ fontWeight: 600 }}>{d.flat.band}</span>, median <span style={{ fontFamily: mono }}>{fmt(d.flat.median)}</span>, whatever date you ask about.
              </p>
              <p style={{ fontSize: 12.5, color: "var(--ink-mute)", margin: "6px 0 0" }}>
                It returns the claim with the most evidence ({d.flat.matches} matches) and has no way to say it stopped being true.
                {d.eras.length > 1 ? (d.flat.band === eraAt.band ? " On this date it happens to agree." : " On this date it's wrong.") : " With one era, both answers match."}
              </p>
            </>
          )}
        </Panel>
      </div>
    </Demo>
  );
}

export function ThreatMapDemo() {
  const { cols, rows, grid } = S.xt;
  const [cell, setCell] = useState<number | null>(null);
  const cw = 120 / cols, ch = 80 / rows;
  const v = cell === null ? null : grid[cell];
  return (
    <Demo>
      <div className="tl-panel">
        <div onMouseLeave={() => setCell(null)}>
          <Pitch heat={0.92} label="Expected threat across the pitch, attacking left to right">
            {grid.map((_, k) => (
              <rect key={k} x={(k % cols) * cw} y={Math.floor(k / cols) * ch} width={cw} height={ch} fill="transparent"
                stroke={k === cell ? "var(--ink)" : "none"} strokeWidth={0.4}
                onMouseEnter={() => setCell(k)} onClick={() => setCell(k)} />
            ))}
          </Pitch>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: 10, marginTop: 10, minHeight: 22 }}>
          <span style={{ fontSize: 12, color: "var(--ink-mute)" }}>Attacking →</span>
          <span style={{ fontSize: 13.5, color: "var(--ink)", marginLeft: "auto" }}>
            {v === null ? "Hover or tap a zone" : (
              <>Possession here ends in a goal <span style={{ fontFamily: mono, color: "var(--accent)" }}>{(v * 100).toFixed(1)}%</span> of the time</>
            )}
          </span>
        </div>
      </div>
    </Demo>
  );
}
