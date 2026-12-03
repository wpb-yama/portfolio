// Expected threat: how likely possession in each zone is to end in a goal.
//
// The pitch is cut into a COLS x ROWS grid. For each zone we count shots,
// goals, move attempts (passes and carries) and where successful moves ended.
// A zone's value is then
//
//   value = P(shoot) * P(score | shoot) + P(move) * sum over zones of P(move ends there) * value there
//
// which has itself on both sides, so we start from zero and iterate until the
// grid stops changing. Failed moves count as attempts but carry no value,
// which is what makes a risky ball cost something.
import { LENGTH, WIDTH, name } from "./pitch.mjs";

export const COLS = 16;
export const ROWS = 12;
const N = COLS * ROWS;

export function zone([x, y]) {
  const c = Math.min(COLS - 1, Math.max(0, Math.floor((x / LENGTH) * COLS)));
  const r = Math.min(ROWS - 1, Math.max(0, Math.floor((y / WIDTH) * ROWS)));
  return r * COLS + c;
}

export class ThreatCounter {
  constructor() {
    this.shots = new Float64Array(N);
    this.goals = new Float64Array(N);
    this.moves = new Float64Array(N);
    this.trans = Array.from({ length: N }, () => new Map());
    this.actions = 0;
  }

  add(e) {
    if (e.period > 4 || !e.location) return;
    const t = name(e);
    if (t === "Shot") {
      if (e.shot.type?.name === "Penalty") return; // a penalty says nothing about open play from that spot
      const z = zone(e.location);
      this.shots[z]++;
      if (e.shot.outcome?.name === "Goal") this.goals[z]++;
      this.actions++;
    } else if (t === "Pass" || t === "Carry") {
      const z = zone(e.location);
      this.moves[z]++;
      this.actions++;
      const end = t === "Pass" ? e.pass.end_location : e.carry.end_location;
      const ok = t === "Carry" || !e.pass.outcome;
      if (ok && end) {
        const to = zone(end);
        this.trans[z].set(to, (this.trans[z].get(to) ?? 0) + 1);
      }
    }
  }

  solve({ tolerance = 1e-6, maxIter = 100 } = {}) {
    const pShoot = new Float64Array(N);
    const pMove = new Float64Array(N);
    const pGoal = new Float64Array(N);
    for (let z = 0; z < N; z++) {
      const total = this.shots[z] + this.moves[z];
      if (total === 0) continue;
      pShoot[z] = this.shots[z] / total;
      pMove[z] = this.moves[z] / total;
      pGoal[z] = this.shots[z] ? this.goals[z] / this.shots[z] : 0;
    }
    let grid = new Float64Array(N);
    let iterations = 0;
    for (; iterations < maxIter; iterations++) {
      const next = new Float64Array(N);
      let delta = 0;
      for (let z = 0; z < N; z++) {
        let onward = 0;
        if (this.moves[z]) for (const [to, n] of this.trans[z]) onward += (n / this.moves[z]) * grid[to];
        next[z] = pShoot[z] * pGoal[z] + pMove[z] * onward;
        delta = Math.max(delta, Math.abs(next[z] - grid[z]));
      }
      grid = next;
      if (delta < tolerance) break;
    }
    return { grid: Array.from(grid), iterations: iterations + 1, actions: this.actions };
  }
}

/** Threat at a point, bilinearly smoothed between zone centres so values don't jump at grid lines. */
export function threatAt(grid, [x, y]) {
  const fx = Math.min(COLS - 1, Math.max(0, (x / LENGTH) * COLS - 0.5));
  const fy = Math.min(ROWS - 1, Math.max(0, (y / WIDTH) * ROWS - 0.5));
  const c0 = Math.floor(fx), r0 = Math.floor(fy);
  const c1 = Math.min(COLS - 1, c0 + 1), r1 = Math.min(ROWS - 1, r0 + 1);
  const tx = fx - c0, ty = fy - r0;
  const g = (r, c) => grid[r * COLS + c];
  return (
    g(r0, c0) * (1 - tx) * (1 - ty) + g(r0, c1) * tx * (1 - ty) + g(r1, c0) * (1 - tx) * ty + g(r1, c1) * tx * ty
  );
}
