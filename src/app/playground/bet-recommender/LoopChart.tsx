"use client";

import { useState } from "react";
import loop from "@/data/bet-recs/loop.json";

type Row = { day: number; arm: string; hit: number; organic: number; coverage: number };
type Run = { beta: number; daily: Row[] };
const DATA = loop as unknown as { launch_day: number; runs: Run[] };

// Series in fixed categorical order (validated light + dark); the holdout is a grey reference line.
const SERIES = [
  { arm: "frozen", label: "Frozen", color: "var(--lc-1)" },
  { arm: "fair", label: "Retrained, fair check", color: "var(--lc-2)" },
  { arm: "explore", label: "Retrained + exploration", color: "var(--lc-3)" },
  { arm: "holdout", label: "Popular picks", color: "var(--lc-ref)" },
] as const;
const METRICS = [
  { key: "organic", label: "Bets they'd have placed anyway" },
  { key: "hit", label: "What a sportsbook sees" },
] as const;
type MetricKey = (typeof METRICS)[number]["key"];

const W = 640, H = 300, PAD = { l: 44, r: 16, t: 16, b: 34 };
const Y_MAX = 0.18;
const mono = "var(--font-mono), ui-monospace, monospace";

function weekly(run: Run, arm: string, metric: MetricKey) {
  const out: number[] = [];
  for (let w = 0; w < 7; w++) {
    const d0 = DATA.launch_day + 7 * w;
    const rows = run.daily.filter((r) => r.arm === arm && r.day >= d0 && r.day < d0 + 7);
    out.push(rows.reduce((s, r) => s + r[metric], 0) / rows.length);
  }
  return out;
}

export default function LoopChart() {
  const run = DATA.runs.find((r) => r.beta === 1) ?? DATA.runs[0];
  const [metric, setMetric] = useState<MetricKey>("organic");
  const [hover, setHover] = useState<number | null>(null);
  const series = SERIES.map((s) => ({ ...s, values: weekly(run, s.arm, metric) }));
  const x = (i: number) => PAD.l + (i * (W - PAD.l - PAD.r)) / 6;
  const y = (v: number) => PAD.t + (1 - v / Y_MAX) * (H - PAD.t - PAD.b);
  const ticks = [0, 0.05, 0.1, 0.15];

  return (
    <figure className="lc-root" style={{ margin: 0 }}>
      <style>{`
        .lc-root { --lc-1: #257de0; --lc-2: #f47230; --lc-3: #00b894; --lc-ref: #a8a29a; }
        :root[data-theme="dark"] .lc-root { --lc-1: #338ced; --lc-2: #e76624; --lc-3: #00a888; --lc-ref: #6f6a63; }
        .lc-panel { background: var(--paper); border: 1px solid var(--line); border-radius: 16px; padding: 16px; }
        .lc-seg { display: inline-flex; gap: 4px; padding: 3px; border: 1px solid var(--line); border-radius: 999px; }
        .lc-seg button { all: unset; cursor: pointer; font-size: 13px; padding: 5px 12px; border-radius: 999px; color: var(--ink-mute); }
        .lc-seg button[aria-pressed="true"] { background: var(--ink); color: var(--paper); }
        .lc-seg button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
      `}</style>
      <div className="lc-panel">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, marginBottom: 12 }}>
          <div className="lc-seg" role="group" aria-label="Measure">
            {METRICS.map((m) => (
              <button key={m.key} aria-pressed={metric === m.key} onClick={() => setMetric(m.key)}>{m.label}</button>
            ))}
          </div>
          <ul style={{ display: "flex", flexWrap: "wrap", gap: "6px 16px", listStyle: "none", margin: 0, padding: 0 }}>
            {SERIES.map((s) => (
              <li key={s.arm} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--ink-mute)" }}>
                <span aria-hidden style={{ width: 14, height: 2, borderRadius: 2, background: s.color }} />{s.label}
              </li>
            ))}
          </ul>
        </div>
        <div style={{ position: "relative" }}>
          <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img"
               aria-label="Weekly hit rate after launch for four groups of players" onMouseLeave={() => setHover(null)}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeWidth={1} />
                <text x={PAD.l - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize={11} fill="var(--ink-mute)"
                      fontFamily={mono}>{Math.round(t * 100)}%</text>
              </g>
            ))}
            {series[0].values.map((_, i) => (
              <text key={i} x={x(i)} y={H - 10} textAnchor={i === series[0].values.length - 1 ? "end" : "middle"} fontSize={11} fill="var(--ink-mute)">Week {i + 1}</text>
            ))}
            {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={H - PAD.b} stroke="var(--ink-mute)" strokeWidth={1} />}
            {series.map((s) => (
              <g key={s.arm}>
                <path d={s.values.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join("")} fill="none" stroke={s.color}
                      strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                {hover !== null && (
                  <circle cx={x(hover)} cy={y(s.values[hover])} r={4.5} fill={s.color} stroke="var(--paper)" strokeWidth={2} />
                )}
              </g>
            ))}
            {series[0].values.map((_, i) => (
              <rect key={i} x={x(i) - (W - PAD.l - PAD.r) / 12} y={PAD.t} width={(W - PAD.l - PAD.r) / 6}
                    height={H - PAD.t - PAD.b} fill="transparent" onMouseEnter={() => setHover(i)}
                    onClick={() => setHover(i)} />
            ))}
          </svg>
          {hover !== null && (
            <div role="status" style={{
              position: "absolute", top: 8, left: `${(x(hover) / W) * 100}%`,
              transform: hover > 3 ? "translateX(calc(-100% - 12px))" : "translateX(12px)",
              background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 12, padding: "10px 12px",
              boxShadow: "0 8px 24px rgba(0,0,0,0.12)", pointerEvents: "none", minWidth: 200,
            }}>
              <div style={{ fontSize: 12, color: "var(--ink-mute)", marginBottom: 6 }}>
                Week {hover + 1}{hover === 0 ? " (all groups on the launch model)" : ""}
              </div>
              {series.map((s) => (
                <div key={s.arm} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--ink)" }}>
                  <span aria-hidden style={{ width: 8, height: 8, borderRadius: 8, background: s.color }} />
                  <span style={{ flex: 1 }}>{s.label}</span>
                  <span style={{ fontFamily: mono }}>{(s.values[hover] * 100).toFixed(1)}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </figure>
  );
}
