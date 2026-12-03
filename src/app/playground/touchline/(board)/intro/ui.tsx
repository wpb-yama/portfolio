"use client";

// Shared pieces for the v2 product page (DESIGN-v2.md): the stylesheet, pill
// buttons, arrow circles, grass cards and highlighted words.
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { MomentBoard, type Moment } from "../kit";

export const pct = (p: number) => `${Math.round(p * 100)}%`;
export const surname = (name: string) => name.split(" ").at(-1) ?? name;
export const zoneText = (z: string) => (z === "box" ? "the box" : `the ${z}`);
export const APP = "/playground/touchline/app";

export function Arrow({ dir = "ne", size = 16 }: { dir?: "ne" | "left" | "right"; size?: number }) {
  const d = dir === "ne" ? "M7 17L17 7M9 7h8v8" : dir === "left" ? "M19 12H5M11 6l-6 6 6 6" : "M5 12h14M13 6l6 6-6 6";
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

/** A pill button with the arrow in its own circle, as the references do. `tone` is the pill colour. */
export function PillLink({ href, children, tone = "dark" }: { href: string; children: ReactNode; tone?: "dark" | "light" }) {
  return (
    <Link href={href} className={`tbi-btn tbi-btn-${tone}`}>
      <span>{children}</span>
      <span className="tbi-arr"><Arrow /></span>
    </Link>
  );
}

/** A round black arrow button sitting on an image card. */
export function GoCircle({ href, label, light = false }: { href: string; label: string; light?: boolean }) {
  return (
    <Link href={href} className={light ? "tbi-go tbi-go-light" : "tbi-go"} aria-label={label}>
      <Arrow size={18} />
    </Link>
  );
}

/** Key words sit in a deep green pill. */
export function Hl({ children }: { children: ReactNode }) {
  return <span className="tbi-hl">{children}</span>;
}

/** A moment drawn on mown grass: the page's stand-in for photography. */
export function GrassCard({ m, aspect, draw = false, notes = true, className = "", style, children }: {
  m: Moment; aspect: number; draw?: boolean; notes?: boolean; className?: string; style?: CSSProperties; children?: ReactNode;
}) {
  return (
    <div className={`tbi-grass ${className}`} style={style}>
      <div className="tbi-grass-board"><MomentBoard m={m} aspect={aspect} draw={draw} notes={notes} /></div>
      {children}
    </div>
  );
}

export const CSS = `
  .tbi {
    --court: #A3B596; --court-line: rgba(255,255,255,.5); --panel: #F1F1EF; --card: #FFFFFF; --ink: #141414; --on-ink: #FFFFFF;
    --soft: #555555; --line: rgba(20,20,20,.13); --green: #2F6B57; --orange: #DD6B3D; --orange-tile: #C2522A;
    box-sizing: border-box; min-height: 100%; padding: 3vw; color: var(--ink);
    font-family: var(--tbi-font), system-ui, sans-serif; font-variant-numeric: tabular-nums;
    background:
      linear-gradient(172deg, transparent 0 18%, var(--court-line) 18% calc(18% + 14px), transparent calc(18% + 14px)),
      linear-gradient(176deg, transparent 0 63%, var(--court-line) 63% calc(63% + 14px), transparent calc(63% + 14px)),
      linear-gradient(90deg, transparent 0 calc(100% - 1.6vw - 7px), var(--court-line) calc(100% - 1.6vw - 7px) calc(100% - 1.6vw + 7px), transparent calc(100% - 1.6vw + 7px)),
      var(--court);
  }
  :root[data-theme="dark"] .tbi {
    --court: #3F4B3B; --court-line: rgba(255,255,255,.13); --panel: #16181A; --card: #1F2224; --ink: #E9ECEA; --on-ink: #16181A;
    --soft: #A9B0AC; --line: rgba(255,255,255,.14);
  }
  @media (max-width: 600px) { .tbi { padding: 8px; } }
  .tbi *, .tbi *::before, .tbi *::after { box-sizing: border-box; }
  .tbi *:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
  .tbi-grass *:focus-visible, .tbi-hero *:focus-visible, .tbi-tile *:focus-visible, .tbi-player *:focus-visible { outline-color: #fff; }

  .tbi-panel { background: var(--panel); border-radius: 28px; padding: 14px; }
  @media (max-width: 600px) { .tbi-panel { border-radius: 20px; padding: 8px; } }
  .tbi-sec { padding: 96px clamp(8px, 3vw, 40px) 8px; }
  @media (max-width: 600px) { .tbi-sec { padding-top: 64px; } }
  .tbi h1, .tbi h2, .tbi h3 { font-weight: 500; letter-spacing: -0.03em; line-height: 1.05; margin: 0; }
  .tbi-h2 { font-size: clamp(36px, 4.6vw, 60px); text-wrap: balance; }
  .tbi-center { text-align: center; }
  .tbi p { margin: 0; font-size: 16px; line-height: 1.55; color: var(--soft); }
  .tbi a { color: inherit; }

  .tbi-tag { display: inline-flex; align-items: center; height: 28px; padding: 0 12px; border-radius: 999px; border: 1px solid var(--line);
    background: var(--card); font-size: 13px; color: var(--ink); white-space: nowrap; }
  .tbi-tag-w { background: transparent; border-color: rgba(255,255,255,.85); color: #fff; }

  .tbi-btn { display: inline-flex; align-items: center; gap: 12px; height: 46px; padding: 0 5px 0 20px; border-radius: 999px; border: 0;
    font: 500 15px/1 var(--tbi-font), system-ui, sans-serif; text-decoration: none; white-space: nowrap; cursor: pointer; }
  .tbi-btn .tbi-arr { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; transition: transform .2s; }
  .tbi-btn:hover .tbi-arr { transform: rotate(45deg); }
  .tbi-btn-dark { background: var(--ink); color: var(--on-ink); }
  .tbi-btn-dark .tbi-arr { background: var(--on-ink); color: var(--ink); }
  .tbi-btn-light { background: #fff; color: #141414; }
  .tbi-btn-light .tbi-arr { background: #141414; color: #fff; }
  .tbi-btn-line { display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 18px; border-radius: 999px; border: 1px solid currentColor;
    background: transparent; color: inherit; font: 500 15px/1 var(--tbi-font), system-ui, sans-serif; text-decoration: none; white-space: nowrap; cursor: pointer; }
  .tbi-circ { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; border: 1px solid var(--ink);
    background: transparent; color: var(--ink); cursor: pointer; padding: 0; }
  .tbi-circ-fill { background: var(--ink); color: var(--on-ink); }
  .tbi-circs { display: flex; gap: 10px; }
  .tbi-go { width: 44px; height: 44px; flex: 0 0 auto; border-radius: 50%; display: grid; place-items: center; background: #141414; color: #fff; }
  .tbi-go-light { background: #fff; color: #141414; width: 64px; height: 64px; }

  .tbi-hl { background: var(--green); color: #fff; border-radius: 999px; padding: 0 .3em .04em;
    -webkit-box-decoration-break: clone; box-decoration-break: clone; }

  .tbi-grass { position: relative; overflow: hidden; border-radius: 24px; color: #fff; isolation: isolate;
    background:
      radial-gradient(120% 95% at 50% 42%, transparent 52%, rgba(0,0,0,.34)),
      repeating-linear-gradient(90deg, rgba(255,255,255,.075) 0 60px, transparent 60px 120px),
      #3E7D4A;
    --tb-board: transparent; --tb-print: rgba(255,255,255,.8); --tb-ink: #fff; --tb-red: #FF9F70; --tb-blue: #2F5BD3; --tb-white: #fff; }
  .tbi-grass-board { position: relative; z-index: 0; }
  .tbi-frost { background: rgba(12,28,16,.36); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px);
    border: 1px solid rgba(255,255,255,.22); border-radius: 16px; color: #fff; }
`;
