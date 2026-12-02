// Low-level helpers for drawing pixel art into offscreen canvases.
// Everything is drawn at native resolution (1 unit = 1 art pixel) and scaled up
// with smoothing off when rendered.

export type Ctx = CanvasRenderingContext2D;

export function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  return { c, ctx };
}

/** Small deterministic PRNG so the world looks the same on every visit. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

export function rect(ctx: Ctx, col: string, x: number, y: number, w = 1, h = 1) {
  ctx.fillStyle = col;
  ctx.fillRect(x, y, w, h);
}

/** Filled pixel circle. */
export function disc(ctx: Ctx, col: string, cx: number, cy: number, r: number) {
  ctx.fillStyle = col;
  for (let y = -r; y <= r; y++) {
    const half = Math.floor(Math.sqrt(r * r - y * y + r * 0.6));
    ctx.fillRect(cx - half, cy + y, half * 2 + 1, 1);
  }
}

/** Darken (amt < 1) or lighten (amt > 1) a #rrggbb colour. */
export function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * amt)));
  const r = ch((n >> 16) & 255);
  const g = ch((n >> 8) & 255);
  const b = ch(n & 255);
  return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

/** Build a sprite from rows of palette characters ('.' = transparent). */
export function fromGrid(rows: string[], pal: Record<string, string>, flip = false) {
  const w = Math.max(...rows.map((r) => r.length));
  const { c, ctx } = makeCanvas(w, rows.length);
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const col = pal[row[x]];
      if (!col) continue;
      rect(ctx, col, flip ? w - 1 - x : x, y);
    }
  });
  return c;
}
