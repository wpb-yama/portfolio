// Game loop for Booth-chō: input, movement with collision, camera, depth-sorted
// rendering, falling petals and name labels. React owns the HUD and dialogs and
// talks to the engine through callbacks.

import { COLS, MAP_H, MAP_W, ROWS, TILE, type Rect, type World, type WorldObject } from "./map";
import { buildPlayer, PLAYER_H, PLAYER_W, type Dir } from "./sprites";

export type EngineCallbacks = {
  onTarget(o: WorldObject | null): void;
  onInteract(o: WorldObject): void;
  onFirstMove(): void;
  onStep(): void;
};

type Petal = { x: number; y: number; vx: number; vy: number; ph: number; c: number };

const WALK = 68; // art px per second
const RUN = 112;
const LABEL_RANGE = 90;

const KEYMAP: Record<string, Dir> = {
  ArrowUp: "up", KeyW: "up",
  ArrowDown: "down", KeyS: "down",
  ArrowLeft: "left", KeyA: "left",
  ArrowRight: "right", KeyD: "right",
};

export class WorldEngine {
  paused = false;
  private ctx: CanvasRenderingContext2D;
  private frames = buildPlayer();
  private raf = 0;
  private last = 0;
  private time = 0;
  private held = new Set<Dir>();
  private running = false;
  private player: { x: number; y: number; dir: Dir; moving: boolean; anim: number; frame: number };
  private target: { x: number; y: number; obj?: WorldObject } | null = null;
  private stuck = 0;
  private cam = { x: 0, y: 0, ready: false };
  private scale = 3;
  private dpr = 1;
  private current: WorldObject | null = null;
  private petals: Petal[] = [];
  private moved = false;
  private debug: boolean;
  private cleanup: (() => void)[] = [];

  constructor(
    private canvas: HTMLCanvasElement,
    private world: World,
    private cb: EngineCallbacks,
    private opts: { font: string; reducedMotion: boolean },
  ) {
    this.ctx = canvas.getContext("2d")!;
    this.player = { x: world.spawn.x, y: world.spawn.y, dir: "up", moving: false, anim: 0, frame: 0 };
    this.debug = typeof location !== "undefined" && location.search.includes("debug");
    // ?at=x,y starts the player somewhere else (testing, and deep links later)
    const at = typeof location !== "undefined" ? new URLSearchParams(location.search).get("at") : null;
    const [ax, ay] = (at ?? "").split(",").map(Number);
    if (Number.isFinite(ax) && Number.isFinite(ay) && at) Object.assign(this.player, { x: ax, y: ay });
  }

  start() {
    const on = <K extends keyof WindowEventMap>(t: K, fn: (e: WindowEventMap[K]) => void) => {
      window.addEventListener(t, fn as EventListener, { passive: false });
      this.cleanup.push(() => window.removeEventListener(t, fn as EventListener));
    };
    on("keydown", (e) => this.onKey(e, true));
    on("keyup", (e) => this.onKey(e, false));
    on("blur", () => { this.held.clear(); this.running = false; });
    on("resize", () => this.resize());
    const down = (e: PointerEvent) => this.onPointer(e);
    this.canvas.addEventListener("pointerdown", down);
    this.cleanup.push(() => this.canvas.removeEventListener("pointerdown", down));

    this.resize();
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - (this.last || t)) / 1000);
      this.last = t;
      this.time += dt;
      if (!this.paused) this.update(dt);
      this.updatePetals(dt);
      this.updateCamera(dt);
      this.render();
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.cleanup.forEach((f) => f());
  }

  /** Called by the HUD's prompt button and the Enter key. */
  interact() {
    if (this.current && !this.paused) this.cb.onInteract(this.current);
  }

  setPaused(p: boolean) {
    this.paused = p;
    this.held.clear();
    this.target = null;
  }

  /* ── Input ── */

  private onKey(e: KeyboardEvent, down: boolean) {
    const el = e.target as HTMLElement | null;
    if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA")) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Shift") this.running = down;
    const dir = KEYMAP[e.code] ?? KEYMAP[e.key];
    if (dir) {
      e.preventDefault();
      if (this.paused) return;
      if (down) {
        this.held.add(dir);
        this.target = null;
      } else this.held.delete(dir);
      return;
    }
    if (down && !this.paused && (e.key === "Enter" || e.code === "Space" || e.code === "KeyE")) {
      e.preventDefault();
      if (!e.repeat) this.interact();
    }
  }

  private toWorld(clientX: number, clientY: number) {
    const r = this.canvas.getBoundingClientRect();
    return {
      x: this.cam.x + ((clientX - r.left) * this.dpr) / this.scale,
      y: this.cam.y + ((clientY - r.top) * this.dpr) / this.scale,
    };
  }

  private onPointer(e: PointerEvent) {
    if (this.paused) return;
    const p = this.toWorld(e.clientX, e.clientY);
    if (this.debug) console.log("[world] click", Math.round(p.x), Math.round(p.y));
    // Clicked an interactive object? Walk to its door and open it on arrival.
    const hit = this.world.objects
      .filter((o) => o.action && o.interact && p.x >= o.x && p.x < o.x + o.sprite.width && p.y >= o.y && p.y < o.base + 6)
      .sort((a, b) => b.base - a.base)[0];
    if (hit?.interact) {
      const i = hit.interact;
      this.target = { x: i.x + i.w / 2, y: i.y + Math.min(i.h - 2, 10), obj: hit };
    } else {
      this.target = { x: p.x, y: p.y };
    }
    this.stuck = 0;
    this.markMoved();
  }

  private markMoved() {
    if (this.moved) return;
    this.moved = true;
    this.cb.onFirstMove();
  }

  /* ── Simulation ── */

  private blocked(px: number, py: number) {
    const box: Rect = { x: px - 5, y: py - 4, w: 10, h: 4 };
    if (box.x < 2 || box.x + box.w > MAP_W - 2 || box.y < 8 || py > MAP_H - 2) return true;
    for (const [cx, cy] of [[box.x, box.y], [box.x + box.w, box.y], [box.x, py], [box.x + box.w, py]]) {
      const tx = Math.floor(cx / TILE), ty = Math.floor(cy / TILE);
      if (tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS && this.world.water[ty * COLS + tx]) return true;
    }
    for (const o of this.world.objects) {
      const s = o.solid;
      if (s && box.x < s.x + s.w && box.x + box.w > s.x && box.y < s.y + s.h && box.y + box.h > s.y) return true;
    }
    return false;
  }

  private update(dt: number) {
    const p = this.player;
    let dx = 0, dy = 0;
    if (this.held.has("left")) dx -= 1;
    if (this.held.has("right")) dx += 1;
    if (this.held.has("up")) dy -= 1;
    if (this.held.has("down")) dy += 1;
    if (dx || dy) this.markMoved();

    if (!dx && !dy && this.target) {
      const tx = this.target.x - p.x, ty = this.target.y - p.y;
      const d = Math.hypot(tx, ty);
      if (d < 1.5) {
        const obj = this.target.obj;
        this.target = null;
        if (obj) {
          p.dir = "up";
          this.refreshCurrent();
          if (this.current === obj) this.cb.onInteract(obj);
        }
      } else {
        dx = tx / d;
        dy = ty / d;
      }
    }

    const len = Math.hypot(dx, dy);
    p.moving = len > 0;
    if (p.moving) {
      dx /= len;
      dy /= len;
      if (Math.abs(dx) > Math.abs(dy) + 0.01) p.dir = dx < 0 ? "left" : "right";
      else p.dir = dy < 0 ? "up" : "down";
      const v = (this.running ? RUN : WALK) * dt;
      // Never step past a tap target
      const max = this.target ? Math.hypot(this.target.x - p.x, this.target.y - p.y) : Infinity;
      const step = Math.min(v, max);
      const ox = p.x, oy = p.y;
      if (!this.blocked(p.x + dx * step, p.y)) p.x += dx * step;
      if (!this.blocked(p.x, p.y + dy * step)) p.y += dy * step;
      if (this.target) {
        this.stuck = Math.hypot(p.x - ox, p.y - oy) < step * 0.3 ? this.stuck + dt : 0;
        if (this.stuck > 0.35) {
          const obj = this.target.obj;
          this.target = null;
          this.refreshCurrent();
          if (obj && this.current === obj) this.cb.onInteract(obj);
        }
      }
      p.anim += dt * (this.running ? 1.6 : 1);
      const f = [1, 0, 2, 0][Math.floor(p.anim * 8) % 4];
      if (f !== p.frame && f !== 0) this.cb.onStep();
      p.frame = f;
    } else {
      p.anim = 0;
      p.frame = 0;
    }
    this.refreshCurrent();
  }

  private refreshCurrent() {
    const { x, y } = this.player;
    let best: WorldObject | null = null;
    for (const o of this.world.objects) {
      const i = o.interact;
      if (i && o.action && x >= i.x && x <= i.x + i.w && y >= i.y && y <= i.y + i.h) best = o;
    }
    if (best !== this.current) {
      this.current = best;
      this.cb.onTarget(best);
    }
  }

  /* ── Camera and drawing ── */

  private resize() {
    const cssW = this.canvas.clientWidth || window.innerWidth;
    const cssH = this.canvas.clientHeight || window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(cssW * this.dpr);
    this.canvas.height = Math.round(cssH * this.dpr);
    const ideal = Math.max(2, Math.min(cssW / 440, cssH / 280));
    this.scale = Math.max(2, Math.round(ideal * this.dpr));
    this.cam.ready = false;
  }

  private viewSize() {
    return { w: this.canvas.width / this.scale, h: this.canvas.height / this.scale };
  }

  private updateCamera(dt: number) {
    const v = this.viewSize();
    const clamp = (val: number, view: number, size: number) =>
      size <= view ? (size - view) / 2 : Math.max(0, Math.min(size - view, val));
    const tx = clamp(this.player.x - v.w / 2, v.w, MAP_W);
    const ty = clamp(this.player.y - PLAYER_H / 2 - v.h / 2, v.h, MAP_H);
    if (!this.cam.ready) {
      this.cam.x = tx;
      this.cam.y = ty;
      this.cam.ready = true;
    } else {
      const k = 1 - Math.exp(-dt * 7);
      this.cam.x += (tx - this.cam.x) * k;
      this.cam.y += (ty - this.cam.y) * k;
    }
  }

  private updatePetals(dt: number) {
    if (this.opts.reducedMotion) return;
    const v = this.viewSize();
    const want = Math.round((v.w * v.h) / 4200);
    while (this.petals.length < want) {
      this.petals.push({
        x: this.cam.x + Math.random() * v.w,
        y: this.cam.y + Math.random() * v.h,
        vx: 6 + Math.random() * 10,
        vy: 10 + Math.random() * 12,
        ph: Math.random() * 6.28,
        c: Math.random() < 0.6 ? 0 : 1,
      });
    }
    for (const pt of this.petals) {
      pt.x += (pt.vx + Math.sin(this.time * 2 + pt.ph) * 10) * dt;
      pt.y += pt.vy * dt;
      if (pt.y > this.cam.y + v.h + 4 || pt.x > this.cam.x + v.w + 4 || pt.x < this.cam.x - 30) {
        pt.x = this.cam.x - 20 + Math.random() * (v.w + 20);
        pt.y = this.cam.y - 4 - Math.random() * 20;
      }
    }
  }

  private render() {
    const { ctx, scale: s } = this;
    const v = this.viewSize();
    const ox = Math.round(-this.cam.x * s);
    const oy = Math.round(-this.cam.y * s);
    const camX = -ox / s, camY = -oy / s;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#2f5539";
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(s, 0, 0, s, ox, oy);

    ctx.drawImage(this.world.ground, 0, 0);

    // Depth-sorted objects and player
    const p = this.player;
    const visible = this.world.objects.filter(
      (o) => o.sprite.width > 1 && o.x < camX + v.w && o.x + o.sprite.width > camX && o.y < camY + v.h && o.base > camY,
    );
    const items: { base: number; draw: () => void }[] = visible.map((o) => ({
      base: o.base,
      draw: () => ctx.drawImage(o.sprite, o.x, o.y),
    }));
    items.push({
      base: p.y,
      draw: () => {
        const px = Math.round(p.x), py = Math.round(p.y);
        ctx.fillStyle = "rgba(20,30,20,0.25)";
        ctx.fillRect(px - 4, py - 2, 8, 3);
        ctx.fillRect(px - 6, py - 1, 12, 1);
        const bob = p.moving && p.frame !== 0 ? 1 : 0;
        ctx.drawImage(this.frames[p.dir][p.frame], px - PLAYER_W / 2, py - PLAYER_H + 1 - bob);
      },
    });
    items.sort((a, b) => a.base - b.base).forEach((i) => i.draw());

    // Tap target marker
    if (this.target && !this.target.obj) {
      const pulse = Math.floor(this.time * 4) % 2;
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      const tx = Math.round(this.target.x), ty = Math.round(this.target.y);
      ctx.fillRect(tx - 3 - pulse, ty, 2, 1);
      ctx.fillRect(tx + 2 + pulse, ty, 2, 1);
      ctx.fillRect(tx, ty - 2 - pulse, 1, 2);
      ctx.fillRect(tx, ty + 1 + pulse, 1, 2);
    }

    // Petals
    for (const pt of this.petals) {
      ctx.fillStyle = pt.c ? "#fde1ea" : "#f3a7bf";
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 2, 1);
      if (Math.sin(this.time * 5 + pt.ph) > 0) ctx.fillRect(Math.round(pt.x) + 1, Math.round(pt.y) + 1, 1, 1);
    }

    if (this.debug) {
      ctx.lineWidth = 1 / s;
      for (const o of this.world.objects) {
        if (o.solid) { ctx.strokeStyle = "red"; ctx.strokeRect(o.solid.x, o.solid.y, o.solid.w, o.solid.h); }
        if (o.interact) { ctx.strokeStyle = "cyan"; ctx.strokeRect(o.interact.x, o.interact.y, o.interact.w, o.interact.h); }
      }
    }

    // Name labels near the player, drawn crisp at screen resolution
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const fs = Math.round(13 * this.dpr);
    ctx.font = `${fs}px ${this.opts.font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const o of visible) {
      if (!o.label) continue;
      const cx = o.x + o.sprite.width / 2;
      const d = Math.hypot(cx - p.x, o.base - p.y);
      if (d > LABEL_RANGE && o !== this.current) continue;
      const alpha = o === this.current ? 1 : Math.max(0, Math.min(1, (LABEL_RANGE - d) / 30));
      if (alpha <= 0) continue;
      const sx = Math.round(cx * s + ox);
      const sy = Math.round(o.y * s + oy - 8 * this.dpr);
      const w = ctx.measureText(o.label).width + 16 * this.dpr;
      const h = fs + 10 * this.dpr;
      ctx.globalAlpha = alpha;
      const active = o === this.current;
      ctx.fillStyle = active ? "#fbf6ea" : "rgba(29,27,38,0.85)";
      ctx.fillRect(sx - w / 2, sy - h / 2, w, h);
      if (active) {
        ctx.fillStyle = "#1d1b26";
        const b = Math.max(2, Math.round(2 * this.dpr));
        ctx.fillRect(sx - w / 2, sy - h / 2, w, b);
        ctx.fillRect(sx - w / 2, sy + h / 2 - b, w, b);
        ctx.fillRect(sx - w / 2, sy - h / 2, b, h);
        ctx.fillRect(sx + w / 2 - b, sy - h / 2, b, h);
      }
      ctx.fillStyle = active ? "#1d1b26" : "#fbf6ea";
      ctx.fillText(o.label, sx, sy + 1);
      ctx.globalAlpha = 1;
    }
  }
}
