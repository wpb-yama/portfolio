// Pitch geometry. StatsBomb uses a 120 x 80 yard pitch, and every event and
// freeze frame is oriented so the acting team attacks towards x = 120.
export const LENGTH = 120;
export const WIDTH = 80;
export const FINAL_THIRD = 80;

export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Distance from point p to segment a-b, and how far along the segment it falls (0..1). */
export function toSegment(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2));
  return { d: Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy)), t };
}

export const name = (e) => e?.type?.name;
export const isOpenPlayPass = (e) => name(e) === "Pass" && !e.pass?.type && e.period <= 4;
export const passComplete = (e) => !e.pass?.outcome;
export const minuteOf = (e) => e.minute + e.second / 60;
