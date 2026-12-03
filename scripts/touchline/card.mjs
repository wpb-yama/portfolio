// The playground card: the last moment of the quarter-final on the tactics
// whiteboard, framed on the action like the product's own board.
//   node card.mjs  ->  public/images/labs/touchline.svg
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..", "..");
const s = JSON.parse(await readFile(join(ROOT, "src", "data", "touchline", "session.json"), "utf8"));
const m = s.moments.at(-1);

// Board palette (light mode), see src/app/playground/touchline/(board)/DESIGN.md.
const board = "#F3F6F5", frame = "#C5CDCB", print = "#A9C9B3", ink = "#1B1F23", red = "#D2312B";
const kit = (team) => (team === "France" ? "#1F4FC4" : "#FFFFFF");
const other = (team) => (team === "France" ? "England" : "France");

// Frame the passer and both targets at the card's 16:10, with room around them.
const W = 1600, H = 1000, aspect = W / H;
const pts = [m.start, m.played.at, m.best.at];
const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
let w = Math.max(Math.max(...xs) - Math.min(...xs) + 26, 58);
let h = Math.max(Math.max(...ys) - Math.min(...ys) + 22, w / aspect);
w = Math.max(w, h * aspect); h = w / aspect;
const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
const vx = Math.min(Math.max(cx - w / 2, -3), 123 - w), vy = Math.min(Math.max(cy - h / 2, -3), 83 - h);
const u = w / 100; // scale for sizes, so the drawing reads the same whatever the crop

const f = (n) => +n.toFixed(2);
const magnet = (at, team, r = 1.5) =>
  `<circle cx="${f(at[0] + 0.25 * u)}" cy="${f(at[1] + 0.35 * u)}" r="${f(r * u)}" fill="rgba(0,0,0,0.16)"/>` +
  `<circle cx="${f(at[0])}" cy="${f(at[1])}" r="${f(r * u)}" fill="${kit(team)}" stroke="${team === "France" ? kit(team) : ink}" stroke-width="${f(0.35 * u)}"/>`;
const arrow = (a, b, color, width, dash) => {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), hd = 2.4 * u;
  const p = (d) => `${f(b[0] - hd * Math.cos(ang + d))} ${f(b[1] - hd * Math.sin(ang + d))}`;
  return `<path d="M${f(a[0])} ${f(a[1])} L${f(b[0])} ${f(b[1])}" fill="none" stroke="${color}" stroke-width="${f(width * u)}" stroke-linecap="round"${dash ? ` stroke-dasharray="${f(2 * u)} ${f(1.6 * u)}"` : ""}/>` +
    `<path d="M${p(0.45)} L${f(b[0])} ${f(b[1])} L${p(-0.45)}" fill="none" stroke="${color}" stroke-width="${f(width * u)}" stroke-linecap="round" stroke-linejoin="round"/>`;
};

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f(vx)} ${f(vy)} ${f(w)} ${f(h)}" width="${W}" height="${H}">
<rect x="${f(vx)}" y="${f(vy)}" width="${f(w)}" height="${f(h)}" fill="${board}"/>
<g fill="none" stroke="${print}" stroke-width="${f(0.45 * u)}">
<rect x="0" y="0" width="120" height="80"/><line x1="60" y1="0" x2="60" y2="80"/><circle cx="60" cy="40" r="10"/>
<rect x="0" y="18" width="18" height="44"/><rect x="102" y="18" width="18" height="44"/>
<rect x="0" y="30" width="6" height="20"/><rect x="114" y="30" width="6" height="20"/>
<path d="M18 32.7 A10 10 0 0 1 18 47.3"/><path d="M102 32.7 A10 10 0 0 0 102 47.3"/>
</g>
${m.frame.opponents.map((o) => magnet(o, other(m.team))).join("")}
${m.frame.teammates.map((t) => magnet(t.at, m.team)).join("")}
${arrow(m.start, m.played.at, ink, 0.8, true)}
${arrow(m.start, m.best.at, red, 1.1, false)}
<circle cx="${f(m.best.at[0])}" cy="${f(m.best.at[1])}" r="${f(3 * u)}" fill="none" stroke="${red}" stroke-width="${f(0.55 * u)}"/>
${magnet(m.start, m.team, 1.8)}<circle cx="${f(m.start[0])}" cy="${f(m.start[1])}" r="${f(3 * u)}" fill="none" stroke="${ink}" stroke-width="${f(0.4 * u)}"/>
<rect x="${f(vx + 0.6 * u)}" y="${f(vy + 0.6 * u)}" width="${f(w - 1.2 * u)}" height="${f(h - 1.2 * u)}" rx="${f(1.2 * u)}" fill="none" stroke="${frame}" stroke-width="${f(1.2 * u)}"/>
</svg>`;

await writeFile(join(ROOT, "public", "images", "labs", "touchline.svg"), svg);
console.log(`card: moment ${m.id} (${m.clock} ${m.passer}), view ${f(vx)} ${f(vy)} ${f(w)} ${f(h)}`);
