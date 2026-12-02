"use client";

// Shared pieces for the Touchline site and app: the printed pitch, magnets and
// marker strokes. Coordinates are StatsBomb's 120 x 80 pitch, with the passing
// side attacking left to right.
import type { ReactNode } from "react";
import { S, type Moment, type Pt } from "../shared";

export { S };
export type { Moment, Pt };

const OTHER: Record<string, string> = { England: "France", France: "England" };
export const teamFill = (team: string) => (team === "France" ? "var(--tb-blue)" : "var(--tb-white)");
export const teamRing = (team: string) => (team === "France" ? "var(--tb-blue)" : "var(--tb-ink)");
/** Round SVG coordinates so server and browser maths print the same string (avoids hydration mismatches). */
export const r2 = (v: number) => Math.round(v * 100) / 100;

export const opponentOf = (team: string) => OTHER[team] ?? "France";

/** The pitch as it's printed on the board: thin faded lines, no fill. */
export function PitchPrint() {
  return (
    <g fill="none" stroke="var(--tb-print)" strokeWidth={0.45}>
      <rect x={0} y={0} width={120} height={80} />
      <line x1={60} y1={0} x2={60} y2={80} />
      <circle cx={60} cy={40} r={10} />
      <circle cx={60} cy={40} r={0.5} fill="var(--tb-print)" />
      <rect x={0} y={18} width={18} height={44} /><rect x={102} y={18} width={18} height={44} />
      <rect x={0} y={30} width={6} height={20} /><rect x={114} y={30} width={6} height={20} />
      <path d="M18 32.7 A10 10 0 0 1 18 47.3" /><path d="M102 32.7 A10 10 0 0 0 102 47.3" />
      <circle cx={12} cy={40} r={0.4} fill="var(--tb-print)" /><circle cx={108} cy={40} r={0.4} fill="var(--tb-print)" />
    </g>
  );
}

/** A magnet: team colour with a thin rim and the slight shadow a real one casts. */
export function Magnet({ at, team, size = 1.5, delay, ring }: { at: Pt; team: string; size?: number; delay?: number; ring?: boolean }) {
  return (
    <g className={delay !== undefined ? "tb-drop" : undefined} style={delay !== undefined ? { animationDelay: `${delay}ms` } : undefined}>
      <circle cx={at[0] + 0.25} cy={at[1] + 0.35} r={size} fill="rgba(0,0,0,0.18)" />
      <circle cx={at[0]} cy={at[1]} r={size} fill={teamFill(team)} stroke={teamRing(team)} strokeWidth={0.35} />
      {ring && <circle cx={at[0]} cy={at[1]} r={size + 1.1} fill="none" stroke="var(--tb-ink)" strokeWidth={0.4} />}
    </g>
  );
}

/** A marker stroke with a slight hand-drawn bow. `draw` animates it on, once. */
export function MarkerLine({ from, to, color, dashed, draw, delay = 0, width = 0.8, scale = 1 }: {
  from: Pt; to: Pt; color: string; dashed?: boolean; draw?: boolean; delay?: number; width?: number; scale?: number;
}) {
  const [x1, y1] = from, [x2, y2] = to;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const bow = Math.min(2.2 * scale, len * 0.05);
  const cx = mx - ((y2 - y1) / len) * bow, cy = my + ((x2 - x1) / len) * bow;
  const d = `M${r2(x1)} ${r2(y1)} Q${r2(cx)} ${r2(cy)} ${r2(x2)} ${r2(y2)}`;
  const ang = Math.atan2(y2 - cy, x2 - cx);
  const head = 2.2 * scale;
  const hx = (a: number) => r2(x2 - head * Math.cos(ang + a)), hy = (a: number) => r2(y2 - head * Math.sin(ang + a));
  const anim = draw ? { animationDelay: `${delay}ms` } : undefined;
  return (
    <g className={draw ? "tb-stroke" : undefined} style={anim}>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round"
        strokeDasharray={dashed ? `${r2(2 * scale)} ${r2(1.6 * scale)}` : undefined} pathLength={draw && !dashed ? 1 : undefined}
        className={draw ? (dashed ? "tb-fadein" : "tb-draw") : undefined} style={anim} />
      <path d={`M${hx(0.45)} ${hy(0.45)} L${r2(x2)} ${r2(y2)} L${hx(-0.45)} ${hy(-0.45)}`} fill="none" stroke={color}
        strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"
        className={draw ? "tb-fadein" : undefined} style={draw ? { animationDelay: `${delay + 500}ms` } : undefined} />
    </g>
  );
}

/** Handwritten marker note on the board. */
export function Note({ at, children, color = "var(--tb-ink)", anchor = "start", size = 3.6, delay }: {
  at: Pt; children: ReactNode; color?: string; anchor?: "start" | "middle" | "end"; size?: number; delay?: number;
}) {
  return (
    <text x={at[0]} y={at[1]} fill={color} fontSize={size} textAnchor={anchor}
      style={{ fontFamily: "var(--tb-hand)", ...(delay !== undefined ? { animationDelay: `${delay}ms` } : {}) }}
      className={delay !== undefined ? "tb-fadein" : undefined}>
      {children}
    </text>
  );
}

const ANIM = `
  .tb-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: tb-draw 900ms cubic-bezier(.6,.05,.3,1) forwards; }
  .tb-fadein { opacity: 0; animation: tb-fade 400ms ease-out forwards; }
  .tb-drop { opacity: 0; animation: tb-drop 380ms cubic-bezier(.2,.8,.3,1.2) forwards; transform-box: fill-box; transform-origin: center; }
  @keyframes tb-draw { to { stroke-dashoffset: 0; } }
  @keyframes tb-fade { to { opacity: 1; } }
  @keyframes tb-drop { from { opacity: 0; transform: scale(1.6); } to { opacity: 1; transform: scale(1); } }
  @media (prefers-reduced-motion: reduce) { .tb-draw { stroke-dashoffset: 0; } .tb-fadein, .tb-drop { opacity: 1; } }
`;

/**
 * The board for one moment: printed pitch, every visible player as a magnet,
 * the ball played (dashed black marker) and the ball that was on (red marker).
 * `draw` plays the one-time drawing sequence; `notes` adds handwritten figures.
 */
export function MomentBoard({ m, draw = false, notes = true, label, fit = true, aspect = 1.5 }: {
  m: Moment; draw?: boolean; notes?: boolean; label?: string; fit?: boolean; aspect?: number;
}) {
  const v = fit ? viewFor(m, aspect) : FULL_VIEW;
  const s = v.s;
  const opp = opponentOf(m.team);
  const step = (i: number) => (draw ? i : undefined);
  const nPlayers = m.frame.teammates.length + m.frame.opponents.length;
  const linesAt = draw ? 120 + nPlayers * 35 : 0;
  const pctOf = (p: number) => `${Math.round(p * 100)}%`;
  const ns = 3.6 * Math.max(s, 0.62); // notes shrink less than magnets, so they stay legible
  const playedNote = notePlace(m.start, m.played.at, v);
  const onNote = notePlace(m.start, m.best.at, v);
  return (
    <svg viewBox={`${r2(v.x)} ${r2(v.y)} ${r2(v.w)} ${r2(v.h)}`} role="img" style={{ display: "block", width: "100%", height: "auto" }}
      aria-label={label ?? `${m.passer} at ${m.clock}: the ball played (${pctOf(m.played.p)} to arrive) and the ball that was on (${pctOf(m.best.p)})`}>
      <style>{ANIM}</style>
      <PitchPrint />
      {m.frame.opponents.map((o, i) => <Magnet key={`o${i}`} at={o} team={opp} size={1.5 * s} delay={step(i * 35)} />)}
      {m.frame.teammates.map((t, i) => <Magnet key={`t${i}`} at={t.at} team={m.team} size={1.5 * s} delay={step((m.frame.opponents.length + i) * 35)} />)}
      <Magnet at={m.start} team={m.team} size={1.7 * s} ring delay={step(0)} />
      <MarkerLine from={m.start} to={m.played.at} color="var(--tb-ink)" dashed draw={draw} delay={linesAt} width={0.8 * s} scale={s} />
      <MarkerLine from={m.start} to={m.best.at} color="var(--tb-red)" draw={draw} delay={linesAt + 700} width={1 * s} scale={s} />
      <circle cx={m.best.at[0]} cy={m.best.at[1]} r={2.9 * s} fill="none" stroke="var(--tb-red)" strokeWidth={0.5 * s}
        className={draw ? "tb-fadein" : undefined} style={draw ? { animationDelay: `${linesAt + 1500}ms` } : undefined} />
      {notes && (
        <>
          <Note at={playedNote.at} anchor={playedNote.anchor} size={ns} delay={draw ? linesAt + 600 : undefined}>{pctOf(m.played.p)} played</Note>
          <Note at={onNote.at} anchor={onNote.anchor} size={ns} color="var(--tb-red)" delay={draw ? linesAt + 1600 : undefined}>{pctOf(m.best.p)} on</Note>
        </>
      )}
    </svg>
  );
}

export type View = { x: number; y: number; w: number; h: number; s: number };
export const FULL_VIEW: View = { x: -4, y: -4, w: 128, h: 88, s: 1 };

/**
 * Frame the part of the pitch where the moment happens: the passer and both
 * targets, with room around them, at a fixed aspect ratio, never wider than
 * the pitch. `s` is how much of the full board this is, used to scale magnets,
 * strokes and notes so they stay the same size on screen.
 */
export function viewFor(m: Moment, aspect = 1.5, pad = 11, minW = 52): View {
  const pts = [m.start, m.played.at, m.best.at];
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  let w = Math.max(Math.max(...xs) - Math.min(...xs) + 2 * pad, minW);
  let h = Math.max(Math.max(...ys) - Math.min(...ys) + 2 * pad, w / aspect);
  w = Math.max(w, h * aspect);
  if (w >= FULL_VIEW.w || h >= FULL_VIEW.h) {
    // Too spread out to crop: show the whole pitch at the requested aspect.
    w = Math.max(FULL_VIEW.w, FULL_VIEW.h * aspect);
    h = w / aspect;
  }
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const clamp = (c: number, size: number, lo: number, span: number) =>
    size >= span ? lo + (span - size) / 2 : Math.min(Math.max(c - size / 2, lo), lo + span - size);
  const x = clamp(cx, w, FULL_VIEW.x, FULL_VIEW.w);
  const y = clamp(cy, h, FULL_VIEW.y, FULL_VIEW.h);
  return { x, y, w, h, s: Math.max(0.45, w / FULL_VIEW.w) };
}

/** Put a note just past the tip of its line, kept inside the view. */
export function notePlace(from: Pt, to: Pt, v: View): { at: Pt; anchor: "start" | "middle" | "end" } {
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  const gap = 4.2 * v.s;
  let x = to[0] + (dx / len) * gap, y = to[1] + (dy / len) * gap + 1.2 * v.s;
  const anchor: "start" | "middle" | "end" = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "start" : "end") : "middle";
  const m = 2 * v.s;
  x = Math.min(Math.max(x, v.x + m + (anchor === "start" ? 0 : 10 * v.s)), v.x + v.w - m - (anchor === "end" ? 0 : 10 * v.s));
  y = Math.min(Math.max(y, v.y + 4 * v.s), v.y + v.h - m);
  return { at: [r2(x), r2(y)], anchor };
}

/** Split an answer into text and citation ids. Handles [12] and [12, 40]. */
export function splitCitations(text: string): (string | number[])[] {
  return text.split(/(\[\d+(?:\s*,\s*\d+)*\])/g).filter(Boolean).map((p) => {
    const m = p.match(/^\[([\d,\s]+)\]$/);
    return m ? m[1].split(",").map((x) => +x.trim()) : p;
  });
}
