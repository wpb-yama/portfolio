// Where the two handwritten notes go on a Tape board. The kit's notePlace puts
// each note just past the tip of its line; when the two lines end close
// together (both in the box), the notes can land on each other or on the
// passer. Here the "on" note keeps its place where it can, and the "played"
// note moves to the other side of its tip when it would collide.
import type { Moment, Pt } from "../../shared";

export type View = { x: number; y: number; w: number; h: number; s: number };
export type Anchor = "start" | "middle" | "end";
export type Placed = { at: Pt; anchor: Anchor };
type Box = { x0: number; x1: number; y0: number; y1: number };

export const NOTE_SIZE = 3.6;
// Edu NSW ACT Foundation runs wide; this overestimates a little on purpose.
const CHAR_W = 0.55;

function noteBox(p: Placed, text: string, size: number): Box {
  const w = text.length * CHAR_W * size;
  const x0 = p.anchor === "start" ? p.at[0] : p.anchor === "middle" ? p.at[0] - w / 2 : p.at[0] - w;
  return { x0, x1: x0 + w, y0: p.at[1] - 0.8 * size, y1: p.at[1] + 0.25 * size };
}
const around = (c: Pt, r: number): Box => ({ x0: c[0] - r, x1: c[0] + r, y0: c[1] - r, y1: c[1] + r });
const hits = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

/** Keep a note inside the view, the same way the kit's notePlace does. */
function inside(p: Placed, v: View): Placed {
  const m = 2 * v.s;
  const x = Math.min(Math.max(p.at[0], v.x + m + (p.anchor === "start" ? 0 : 10 * v.s)), v.x + v.w - m - (p.anchor === "end" ? 0 : 10 * v.s));
  const y = Math.min(Math.max(p.at[1], v.y + 4 * v.s), v.y + v.h - m);
  return { at: [x, y], anchor: p.anchor };
}

/** Other places around a line's tip, opposite side first. */
function around4(tip: Pt, v: View, preferBelow: boolean): Placed[] {
  const g = 4.2 * v.s, size = NOTE_SIZE * v.s;
  const below: Placed = { at: [tip[0], tip[1] + g + 0.8 * size], anchor: "middle" };
  const above: Placed = { at: [tip[0], tip[1] - g], anchor: "middle" };
  const right: Placed = { at: [tip[0] + g, tip[1] + 0.3 * size], anchor: "start" };
  const left: Placed = { at: [tip[0] - g, tip[1] + 0.3 * size], anchor: "end" };
  return (preferBelow ? [below, above, right, left] : [above, below, left, right]).map((p) => inside(p, v));
}

export function placeNotes(
  m: Moment, v: View, playedText: string, onText: string,
  notePlace: (from: Pt, to: Pt, v: View) => Placed,
): { played: Placed; on: Placed } {
  const size = NOTE_SIZE * v.s;
  const passer = around(m.start, 3.2 * v.s);
  const ring = around(m.best.at, 3.2 * v.s);
  const free = (p: Placed, text: string, avoid: Box[]) => {
    const b = noteBox(p, text, size);
    return avoid.every((o) => !hits(b, o));
  };

  const onFirst = notePlace(m.start, m.best.at, v);
  const onCands = [onFirst, ...around4(m.best.at, v, m.best.at[1] >= m.start[1])];
  const on = onCands.find((p) => free(p, onText, [passer])) ?? onFirst;
  const onBox = noteBox(on, onText, size);

  const playedFirst = notePlace(m.start, m.played.at, v);
  const onIsAbove = (onBox.y0 + onBox.y1) / 2 < m.played.at[1];
  const playedCands = [playedFirst, ...around4(m.played.at, v, onIsAbove)];
  const played = playedCands.find((p) => free(p, playedText, [onBox, passer, ring])) ?? playedFirst;
  return { played, on };
}
