"use client";

import type { ReactNode } from "react";
import sessionJson from "@/data/touchline/session.json";

export type Pt = [number, number];
export type Moment = {
  id: number; period: number; clock: string; team: string; passer: string; passer_id: number; recipient: string | null;
  complete: boolean; height?: string; start: Pt;
  played: { at: Pt; p: number; gain: number; ev: number; zone: string };
  best: { at: Pt; p: number; gain: number; ev: number; threat: number; zone: string };
  gap: number; ratio: number | null;
  frame: { opponents: Pt[]; teammates: { at: Pt; keeper: boolean }[]; visible: number[] };
  norm_fact_ids: number[];
};
export type Fact = {
  id: number; kind: "era" | "tournament" | "norm"; subject: string; subject_type: "team" | "player"; dimension: string;
  dimension_label: string; band?: string; value: number; value_text: string; valid_from: string; valid_to: string;
  supersedes: number | null; superseded_by: number | null; evidence: number[]; text: string; tournament_name?: string;
};
export type Era = { id: number; band: string; from: string; to: string; median: number; matches: number; supersedes: number | null; superseded_by: number | null };
export type Dim = {
  dimension: string; label: string; thresholds: [number, number];
  series: { date: string; value: number; opponent: string; tournament: string; match: number; score: string }[];
  eras: Era[]; session: number | null; flat: { id: number; band: string; median: number; matches: number } | null;
};
export type Squad = {
  player: string; team: string; minutes: number; measurement_id: number;
  tonight: { created: number; left: number };
  norm: { created: number; left: number; minutes: number; created_id: number; left_id: number } | null;
  moments: number[];
};
export type Session = {
  session_date: string;
  match: { id: number; date: string; label: string; stage: string; tournament_name: string };
  data: { matches: number; tournaments: string[]; actions: number; passes_with_frames: number };
  xt: { cols: number; rows: number; grid: number[]; iterations: number };
  pass_model: { features: string[]; weights: number[]; test: { auc: number; logloss: number; brier: number; base_rate: number; n: number } };
  funnel: { passes: number; with_frame: number; better_option: number; material: number; median_gap: number };
  moments: Moment[]; squad: Squad[]; facts: Fact[];
  measurements: { id: number; subject: string; text: string }[];
  matches: Record<string, { date: string; label: string; tournament: string; stage: string }>;
  timelines: { team: string; dims: Dim[] }[];
};

export const S = sessionJson as unknown as Session;
export const mono = "var(--font-mono), ui-monospace, monospace";
export const pct = (v: number) => `${Math.round(v * 100)}%`;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const day = (d: string) => (d.startsWith("9999") ? "now" : `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`);

/** The pitch, attacking left to right, in StatsBomb's 120 x 80 units. */
export function Pitch({ children, heat = 0, label }: { children?: ReactNode; heat?: number; label: string }) {
  const { cols, rows, grid } = S.xt;
  const max = Math.max(...grid);
  const cw = 120 / cols, ch = 80 / rows;
  return (
    <svg viewBox="-3 -3 126 86" role="img" aria-label={label} style={{ display: "block", width: "100%", height: "auto" }}>
      <rect x={-3} y={-3} width={126} height={86} rx={3} fill="var(--tl-turf)" />
      {heat > 0 && grid.map((v, i) => (
        <rect key={i} x={(i % cols) * cw} y={Math.floor(i / cols) * ch} width={cw} height={ch}
          fill="var(--accent)" opacity={heat * Math.sqrt(v / max)} />
      ))}
      <g fill="none" stroke="var(--tl-chalk)" strokeWidth={0.35}>
        <rect x={0} y={0} width={120} height={80} />
        <line x1={60} y1={0} x2={60} y2={80} />
        <circle cx={60} cy={40} r={10} />
        <rect x={0} y={18} width={18} height={44} /><rect x={102} y={18} width={18} height={44} />
        <rect x={0} y={30} width={6} height={20} /><rect x={114} y={30} width={6} height={20} />
        <rect x={-2} y={36} width={2} height={8} /><rect x={120} y={36} width={2} height={8} />
        <path d="M18 32.7 A10 10 0 0 1 18 47.3" /><path d="M102 32.7 A10 10 0 0 0 102 47.3" />
      </g>
      <g fill="var(--tl-chalk)"><circle cx={60} cy={40} r={0.5} /><circle cx={12} cy={40} r={0.4} /><circle cx={108} cy={40} r={0.4} /></g>
      {children}
    </svg>
  );
}

export function Panel({ title, note, children }: { title?: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section className="tl-panel">
      {(title || note) && (
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 12 }}>
          {title && <h4 style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)", margin: 0 }}>{title}</h4>}
          {note && <span style={{ fontSize: 12, color: "var(--ink-mute)", marginLeft: "auto" }}>{note}</span>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: { key: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="tl-seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.key} type="button" aria-pressed={value === o.key} onClick={() => onChange(o.key)}>{o.label}</button>
      ))}
    </div>
  );
}

export const STYLES = `
  .tl-demo { --tl-turf: color-mix(in srgb, #2f6b3f 14%, var(--paper)); --tl-chalk: color-mix(in srgb, var(--ink) 38%, transparent); --tl-played: var(--ink); --tl-opp: #b4483c; --tl-eng: #ffffff; --tl-fra: #1f4fc4;
    border: 1px solid var(--line); border-radius: 24px; background: var(--surface); padding: 18px; }
  .tl-grid { display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr); gap: 14px; margin-top: 14px; }
  .tl-col { display: grid; gap: 14px; align-content: start; min-width: 0; }
  .tl-panel { background: var(--paper); border: 1px solid var(--line); border-radius: 16px; padding: 16px; min-width: 0; }
  .tl-seg { display: inline-flex; border: 1px solid var(--line); border-radius: 999px; padding: 3px; background: var(--paper); max-width: 100%; overflow-x: auto; scrollbar-width: none; }
  .tl-seg button { flex: 0 0 auto; font: inherit; font-size: 12.5px; border: 0; background: transparent; color: var(--ink-soft); padding: 6px 11px; border-radius: 999px; cursor: pointer; white-space: nowrap; }
  .tl-seg button[aria-pressed="true"] { background: var(--accent); color: #fff; }
  .tl-row { all: unset; box-sizing: border-box; display: grid; grid-template-columns: 46px minmax(0, 1fr) auto; align-items: center; gap: 10px; width: 100%; padding: 9px 8px; border-radius: 10px; cursor: pointer; }
  .tl-row + .tl-row { margin-top: 2px; }
  .tl-row:hover { background: var(--surface); }
  .tl-row[aria-pressed="true"] { background: color-mix(in srgb, var(--accent) 10%, var(--paper)); }
  .tl-row:focus-visible, .tl-chip:focus-visible, .tl-q:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .tl-q { font: inherit; font-size: 13px; text-align: left; padding: 8px 12px; border-radius: 12px; border: 1px solid var(--line); background: var(--paper); color: var(--ink-soft); cursor: pointer; }
  .tl-q[aria-pressed="true"] { border-color: var(--ink); color: var(--ink); }
  .tl-chip { font: inherit; font-family: ${mono}; font-size: 10.5px; line-height: 1; padding: 3px 5px; margin: 0 1px; border-radius: 6px; border: 1px solid var(--line); background: var(--surface); color: var(--accent); cursor: pointer; vertical-align: 2px; }
  .tl-chip[aria-pressed="true"] { background: var(--accent); color: #fff; border-color: var(--accent); }
  .tl-kv { display: grid; grid-template-columns: auto 1fr 1fr; gap: 6px 14px; font-size: 13px; align-items: baseline; }
  .tl-kv .h { font-size: 11.5px; color: var(--ink-mute); text-transform: uppercase; letter-spacing: 0.04em; }
  .tl-kv .k { color: var(--ink-mute); } .tl-kv .v { font-family: ${mono}; color: var(--ink); text-align: right; }
  .tl-badge { font-size: 11.5px; padding: 3px 8px; border-radius: 999px; border: 1px solid var(--line); color: var(--ink-soft); white-space: nowrap; }
  .tl-badge.ok::before { content: "✓ "; color: #2f8a4f; }
  .tl-badge.no::before { content: "✗ "; color: var(--tl-opp); }
  .tl-table { width: 100%; border-collapse: collapse; font-size: 13px; }
  .tl-table th { text-align: left; font-weight: 500; color: var(--ink-mute); font-size: 11.5px; padding: 0 6px 8px; }
  .tl-table td { padding: 7px 6px; border-top: 1px solid var(--line); color: var(--ink); vertical-align: middle; }
  @media (max-width: 760px) { .tl-grid { grid-template-columns: minmax(0, 1fr); } .tl-demo { padding: 12px; } }
`;

/** Shell shared by each demo block. */
export function Demo({ children }: { children: ReactNode }) {
  return (
    <div className="tl-demo">
      <style>{STYLES}</style>
      {children}
    </div>
  );
}
