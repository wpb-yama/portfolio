"use client";

// The Touchline product page, v2 "sports club" direction (see DESIGN-v2.md).
// Every "photo" is a moment drawn on grass; every figure comes from the session data.
import { useRef, useState } from "react";
import Link from "next/link";
import { S, type Moment } from "../kit";
import AskSection, { ASK_CSS } from "./Ask";
import MemorySection, { MEMORY_CSS } from "./Memory";
import { APP, Arrow, CSS, GoCircle, GrassCard, Hl, PillLink, pct, surname, zoneText } from "./ui";

const F = S.funnel;
const MOMENTS = S.moments.length;
const STERLING = S.moments.at(-1)!;
const better = (m: Moment) => `${surname(m.passer)}: a better ball into ${zoneText(m.best.zone)}`;

export default function Landing() {
  return (
    <div className="tbi">
      <style>{CSS + MEMORY_CSS + ASK_CSS + PAGE_CSS}</style>
      <div className="tbi-panel">
        <Hero />
        <main>
          <IntroRow />
          <Features />
          <Carousel />
          <MemorySection />
          <AskSection />
          <Squad />
        </main>
        <Footer />
      </div>
    </div>
  );
}

/* ---------- 1. Hero ---------- */

function Hero() {
  return (
    <header className="tbi-hero tbi-grass">
      <div className="tbi-hero-board"><GrassBoard m={STERLING} /></div>
      <div className="tbi-notch"><Link href="/playground/touchline/intro" className="tbi-word">Touchline</Link></div>
      <nav className="tbi-nav" aria-label="Sections">
        <div className="tbi-nav-l">
          <a className="tbi-tag tbi-tag-w" href="#moments">Moments</a>
          <a className="tbi-tag tbi-tag-w" href="#memory">Memory</a>
          <a className="tbi-tag tbi-tag-w" href="#ask">Ask</a>
          <a className="tbi-tag tbi-tag-w" href="#squad">Squad</a>
        </div>
        <div className="tbi-nav-r"><PillLink href={APP}>Review the match</PillLink></div>
      </nav>
      <div className="tbi-hero-text">
        <h1>The passes worth showing from last night</h1>
        <p>
          {MOMENTS} moments from {S.match.label}, each with the better ball that was on. This one is {surname(STERLING.passer)} at {STERLING.clock}.
        </p>
        <PillLink href={APP} tone="light">Review the match</PillLink>
      </div>
      <div className="tbi-appcard">
        <p className="tbi-appcard-h">{MOMENTS} moments ready</p>
        <p>From {S.funnel.with_frame} passes checked</p>
        <Link className="tbi-btn-line" href={`${APP}#tape`}>Open the tape <Arrow size={15} /></Link>
      </div>
    </header>
  );
}

/** The hero's board, drawn once on load. */
function GrassBoard({ m }: { m: Moment }) {
  return <GrassCard m={m} aspect={1.5} draw className="tbi-bare" />;
}

/* ---------- 2. Intro row: two moments stepped with the arrows ---------- */

function IntroRow() {
  const [i, setI] = useState(0);
  const n = S.moments.length;
  const a = S.moments[i % n], b = S.moments[(i + 1) % n];
  return (
    <section className="tbi-sec tbi-intro" aria-label="Two of the moments">
      <GrassCard m={a} aspect={1.25} className="tbi-intro-card" key={`a${a.id}`}>
        <span className="tbi-tag tbi-tag-w tbi-pos-tl">{a.clock}</span>
        <div className="tbi-intro-cap">
          <p>{better(a)}</p>
          <GoCircle href={`${APP}#tape`} label={`Open ${a.passer} at ${a.clock} in the tape`} />
        </div>
      </GrassCard>
      <div className="tbi-intro-mid">
        <span className="tbi-tag">Last night</span>
        <p className="tbi-statement">
          Touchline went through {S.match.label} pass by pass and kept the {n} worth a coach&apos;s morning.
        </p>
        <PillLink href={APP}>Review the match</PillLink>
        <div className="tbi-circs tbi-intro-step">
          <button type="button" className="tbi-circ" aria-label="Previous moments" onClick={() => setI((i + n - 1) % n)}><Arrow dir="left" size={18} /></button>
          <button type="button" className="tbi-circ tbi-circ-fill" aria-label="Next moments" onClick={() => setI((i + 1) % n)}><Arrow dir="right" size={18} /></button>
        </div>
      </div>
      <div className="tbi-intro-right">
        <GrassCard m={b} aspect={1.25} className="tbi-intro-card" key={`b${b.id}`}>
          <span className="tbi-tag tbi-tag-w tbi-pos-tl">{b.team}</span>
          <p className="tbi-intro-title">{surname(b.passer)}, {b.clock}</p>
        </GrassCard>
        <p className="tbi-intro-note" aria-live="polite">
          {b.passer} played a ball with a {pct(b.played.p)} chance of arriving. One into {zoneText(b.best.zone)} had {pct(b.best.p)}.
        </p>
      </div>
    </section>
  );
}

/* ---------- 3. Feature cards: how few passes matter ---------- */

function Ring() {
  const R = 62, C = 2 * Math.PI * R;
  const share = (k: number) => (k / F.with_frame) * C;
  const near = F.better_option - MOMENTS;
  return (
    <svg viewBox="0 0 160 160" width={180} height={180} role="img"
      aria-label={`${MOMENTS} of ${F.with_frame} passes worth showing; ${near} more had a slightly better option`}>
      <circle cx={80} cy={80} r={R} fill="none" stroke="var(--line)" strokeWidth={14} />
      <circle cx={80} cy={80} r={R} fill="none" stroke="var(--orange)" strokeOpacity={0.3} strokeWidth={14}
        strokeDasharray={`${share(F.better_option).toFixed(2)} ${C.toFixed(2)}`} transform="rotate(-90 80 80)" />
      <circle cx={80} cy={80} r={R} fill="none" stroke="var(--orange)" strokeWidth={14} strokeLinecap="round"
        strokeDasharray={`${Math.max(share(MOMENTS), 0.5).toFixed(2)} ${C.toFixed(2)}`} transform="rotate(-90 80 80)" />
      <text x={80} y={82} textAnchor="middle" fontSize={34} fontWeight={500} fill="var(--ink)" letterSpacing="-1">{MOMENTS}</text>
      <text x={80} y={102} textAnchor="middle" fontSize={12} fill="var(--soft)">of {F.with_frame}</text>
    </svg>
  );
}

function Features() {
  const big = S.moments[0], small = S.moments[4] ?? S.moments[1];
  return (
    <section className="tbi-sec" aria-labelledby="tbi-feat-h">
      <h2 id="tbi-feat-h" className="tbi-h2 tbi-feat-h">{F.with_frame} passes checked. {MOMENTS} to show the players.</h2>
      <div className="tbi-feat">
        <GrassCard m={big} aspect={1.6} notes={false} className="tbi-feat-big">
          <div className="tbi-feat-text">
            <h3>Every pass, judged</h3>
            <p>{F.with_frame} passes, each placed against every visible player. The other {F.passes - F.with_frame} had no positions recorded.</p>
          </div>
          <div className="tbi-pos-br"><GoCircle href={`${APP}#tape`} label="Open the tape" light /></div>
        </GrassCard>
        <div className="tbi-ringcard">
          <Ring />
          <p className="tbi-ringcard-h">Worth showing</p>
          <p>{F.better_option - MOMENTS} more had something a little better on, usually by a hair.</p>
        </div>
        <GrassCard m={small} aspect={1} className="tbi-feat-small">
          <p className="tbi-feat-small-t">{pct(small.best.p)} on, not {pct(small.played.p)} played</p>
        </GrassCard>
      </div>
      <p className="tbi-hlline">
        Most passes had something slightly better on. Touchline keeps only the ones <Hl>worth a coach&apos;s time</Hl> and
        draws <Hl>the ball that was on</Hl>.
      </p>
    </section>
  );
}

/* ---------- 4. Moments carousel ---------- */

function Carousel() {
  const row = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => {
    const el = row.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(".tbi-mcard");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 280) + 12), behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <section id="moments" className="tbi-sec" aria-labelledby="tbi-moments-h">
      <div className="tbi-car">
        <div className="tbi-car-head">
          <span className="tbi-tag">Moments</span>
          <h2 id="tbi-moments-h" className="tbi-h2">Explore the moments</h2>
        </div>
        <div className="tbi-car-row" ref={row} tabIndex={0} role="region" aria-label="Moments, scroll sideways">
          {S.moments.map((m) => (
            <GrassCard key={m.id} m={m} aspect={1.05} className="tbi-mcard">
              <span className="tbi-tag tbi-tag-w tbi-pos-tr">{m.team}</span>
              <div className="tbi-mcard-cap tbi-frost">
                <div>
                  <span className="tbi-tag tbi-tag-w">{m.clock}</span>
                  <p>{better(m)}</p>
                </div>
                <GoCircle href={`${APP}#tape`} label={`Open ${m.passer} at ${m.clock} in the tape`} />
              </div>
            </GrassCard>
          ))}
        </div>
        <div className="tbi-car-foot">
          <p>Each card is one pass where a better ball was on. Open it in the tape to see where every player stood.</p>
          <div className="tbi-circs">
            <button type="button" className="tbi-circ" aria-label="Scroll back" onClick={() => scroll(-1)}><Arrow dir="left" size={18} /></button>
            <button type="button" className="tbi-circ tbi-circ-fill" aria-label="Scroll on" onClick={() => scroll(1)}><Arrow dir="right" size={18} /></button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 7. Squad ---------- */

const initials = (name: string) => name.split(" ").map((w) => w[0]).join("").slice(0, 2);

function Squad() {
  const rows = S.squad.filter((r) => r.team === "England" && r.moments.length > 0);
  const cards = rows.map((r) => (
    <div key={r.player} className="tbi-player">
      <span className="tbi-initials" aria-hidden="true">{initials(r.player)}</span>
      <div className="tbi-player-cap tbi-frost">
        <p className="tbi-player-name">{r.player}</p>
        <p>{r.tonight.created.toFixed(3)} vs {r.norm ? r.norm.created.toFixed(3) : "no norm"} threat per 90</p>
      </div>
    </div>
  ));
  cards.splice(Math.min(2, cards.length), 0, (
    <div key="all" className="tbi-tile tbi-squad-tile">
      <p className="tbi-squad-tile-t">See the whole squad against their norms.</p>
      <Link className="tbi-btn-line" href={`${APP}#squad`}>See the squad <Arrow size={15} /></Link>
    </div>
  ));
  return (
    <section id="squad" className="tbi-sec" aria-labelledby="tbi-squad-h">
      <h2 id="tbi-squad-h" className="tbi-h2 tbi-center">Each player against his own norm</h2>
      <p className="tbi-center tbi-squad-sub">Threat created per 90 minutes last night, against his figure from the matches before.</p>
      <div className="tbi-squad-row" tabIndex={0} role="region" aria-label="Players, scroll sideways">{cards}</div>
    </section>
  );
}

/* ---------- 8. Footer ---------- */

function Footer() {
  return (
    <footer className="tbi-sec tbi-footwrap">
      <div className="tbi-foot">
        <div className="tbi-foot-brand">
          <Link href="/playground/touchline/intro" className="tbi-foot-word">Touchline</Link>
          <p className="tbi-foot-tag">
            Last night&apos;s match, <Hl>read pass by pass</Hl>,<br />with every figure dated<br />and <Hl>checkable</Hl>.
          </p>
        </div>
        <nav className="tbi-foot-col" aria-label="Review">
          <h3>Review</h3>
          <Link href={`${APP}#tape`}>Tape</Link>
          <Link href={`${APP}#squad`}>Squad</Link>
          <Link href={`${APP}#ask`}>Ask</Link>
          <Link href={`${APP}#history`}>History</Link>
        </nav>
        <nav className="tbi-foot-col" aria-label="About">
          <h3>About</h3>
          <Link href="/playground/touchline">The write-up</Link>
          <Link href="/playground">Playground</Link>
        </nav>
        <div className="tbi-foot-col">
          <h3>Data</h3>
          <span>Data: StatsBomb open data</span>
        </div>
      </div>
    </footer>
  );
}

const PAGE_CSS = `
  .tbi-pos-tl { position: absolute; top: 16px; left: 16px; z-index: 1; }
  .tbi-pos-tr { position: absolute; top: 14px; right: 14px; z-index: 1; }
  .tbi-pos-br { position: absolute; right: 20px; bottom: 20px; z-index: 1; }

  /* hero */
  .tbi-hero { display: flex; flex-direction: column; justify-content: flex-end; gap: 20px; padding: 88px 20px 20px; min-height: 620px; border-radius: 22px; }
  .tbi-hero::after { content: ""; position: absolute; inset: 0; z-index: 0; pointer-events: none;
    background: linear-gradient(20deg, rgba(6,18,10,.78) 0%, rgba(6,18,10,.45) 34%, transparent 62%); }
  .tbi-hero > * { position: relative; z-index: 1; }
  .tbi-hero > .tbi-hero-board { z-index: 0; }
  .tbi-bare { background: none; border-radius: 0; overflow: visible; }
  .tbi-hero-board { width: 100%; }
  .tbi-hero-text { display: flex; flex-direction: column; align-items: flex-start; gap: 18px; max-width: 640px; }
  .tbi-hero-text h1 { color: #fff; font-size: clamp(40px, 5.6vw, 80px); line-height: 1.02; max-width: 12ch; }
  .tbi .tbi-hero-text p { color: rgba(255,255,255,.92); font-size: 16px; max-width: 48ch; }
  .tbi-notch { position: absolute; top: 0; left: 50%; transform: translateX(-50%); z-index: 2; height: 52px; padding: 0 34px;
    display: grid; place-items: center; background: var(--panel); border-radius: 0 0 22px 22px; }
  .tbi-notch::before, .tbi-notch::after { content: ""; position: absolute; top: 0; width: 22px; height: 22px; }
  .tbi-notch::before { left: -22px; background: radial-gradient(circle at 0 100%, transparent 21.5px, var(--panel) 22px); }
  .tbi-notch::after { right: -22px; background: radial-gradient(circle at 100% 100%, transparent 21.5px, var(--panel) 22px); }
  .tbi-word { font-size: 21px; font-weight: 600; letter-spacing: -0.03em; text-decoration: none; color: var(--ink); }
  .tbi .tbi-notch .tbi-word { color: var(--ink); }
  .tbi-nav { position: absolute; top: 14px; left: 16px; right: 16px; display: flex; justify-content: space-between; align-items: center; z-index: 2; }
  .tbi-nav-l { display: flex; gap: 6px; }
  .tbi-nav-l a { height: 34px; padding: 0 14px; text-decoration: none; }
  .tbi-nav-l a:hover { background: rgba(255,255,255,.16); }
  .tbi-nav-r .tbi-btn { height: 42px; }
  .tbi-nav-r .tbi-btn .tbi-arr { width: 32px; height: 32px; }
  .tbi-appcard { background: #fff; color: #141414; border-radius: 18px; padding: 18px 20px; display: flex; flex-direction: column; gap: 6px; align-items: flex-start; max-width: 230px; }
  .tbi .tbi-appcard p { color: #555; font-size: 14px; }
  .tbi .tbi-appcard .tbi-appcard-h { color: #141414; font-size: 22px; font-weight: 500; letter-spacing: -0.03em; line-height: 1.1; }
  .tbi-appcard .tbi-btn-line { margin-top: 8px; height: 36px; font-size: 14px; color: #141414; }
  .tbi-appcard *:focus-visible { outline-color: #141414; }
  .tbi-notch *:focus-visible { outline-color: var(--ink); }
  @media (max-width: 959px) {
    .tbi-nav-l, .tbi-nav-r { display: none; }
    .tbi-hero { padding: 64px 12px 16px; }
    .tbi-hero-board { margin: 0 -12px; width: calc(100% + 24px); }
    .tbi-appcard { display: none; }
  }
  @media (min-width: 960px) {
    .tbi-hero { aspect-ratio: 16 / 9; min-height: 600px; padding: 24px 28px 28px; }
    .tbi-hero-board { position: absolute; top: 72px; right: 2%; width: 54%; }
    .tbi-hero-text { max-width: 46%; }
    .tbi-appcard { position: absolute; right: 24px; bottom: 24px; }
  }

  /* intro row */
  .tbi-intro { display: grid; gap: 28px; align-items: start; }
  @media (min-width: 900px) { .tbi-intro { grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr) minmax(0, 1fr); gap: 36px; } }
  .tbi-intro-card { aspect-ratio: 1.25; }
  .tbi-intro-cap { position: absolute; left: 18px; right: 18px; bottom: 18px; z-index: 1; display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; }
  .tbi .tbi-intro-cap p { color: #fff; font-size: 19px; line-height: 1.2; font-weight: 500; letter-spacing: -0.02em; max-width: 16ch;
    text-shadow: 0 1px 12px rgba(0,0,0,.55); }
  .tbi-intro-card::after { content: ""; position: absolute; inset: 45% 0 0; background: linear-gradient(transparent, rgba(6,18,10,.6)); z-index: 0; pointer-events: none; }
  .tbi-intro-mid { display: flex; flex-direction: column; align-items: flex-start; gap: 22px; padding-top: 6px; }
  .tbi .tbi-statement { font-size: clamp(24px, 2.3vw, 30px); line-height: 1.18; letter-spacing: -0.025em; color: var(--ink); font-weight: 500; }
  .tbi-intro-step { align-self: flex-end; margin-top: 8px; }
  .tbi .tbi-intro-title { position: absolute; left: 18px; bottom: 16px; z-index: 1; color: #fff; font-size: 22px; font-weight: 500; letter-spacing: -0.03em;
    text-shadow: 0 1px 12px rgba(0,0,0,.55); }
  .tbi .tbi-intro-note { margin-top: 14px; font-size: 14px; max-width: 42ch; }

  /* features */
  .tbi-feat-h { max-width: 17ch; }
  .tbi-feat { display: grid; gap: 14px; margin-top: 36px; align-items: start; }
  @media (min-width: 900px) { .tbi-feat { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr); } }
  .tbi-feat-big { aspect-ratio: 1.6; }
  .tbi-feat-big::after { content: ""; position: absolute; inset: 0; background: linear-gradient(25deg, rgba(6,18,10,.72), transparent 60%); pointer-events: none; }
  .tbi-feat-text { position: absolute; left: 24px; bottom: 22px; right: 110px; z-index: 1; }
  .tbi-feat-text h3 { font-size: clamp(32px, 3.6vw, 48px); color: #fff; }
  .tbi .tbi-feat-text p { color: rgba(255,255,255,.92); font-size: 14px; margin-top: 8px; max-width: 36ch; }
  .tbi-ringcard { background: var(--card); border-radius: 24px; padding: 20px 22px 24px; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 6px; }
  .tbi .tbi-ringcard-h { color: var(--ink); font-size: 22px; font-weight: 500; letter-spacing: -0.03em; margin-top: 4px; }
  .tbi .tbi-ringcard p { font-size: 14px; }
  .tbi-feat-small { aspect-ratio: 1; }
  .tbi .tbi-feat-small-t { position: absolute; left: 18px; right: 18px; bottom: 16px; z-index: 1; color: #fff; font-size: 21px; font-weight: 500;
    letter-spacing: -0.03em; line-height: 1.12; text-shadow: 0 1px 12px rgba(0,0,0,.6); }
  .tbi .tbi-hlline { margin: 36px 0 0 auto; max-width: 30ch; font-size: clamp(20px, 2vw, 25px); line-height: 1.45; color: var(--ink); letter-spacing: -0.02em; }
  @media (max-width: 899px) { .tbi .tbi-hlline { margin-left: 0; } }

  /* carousel */
  .tbi-car { background: var(--card); border-radius: 26px; padding: 32px clamp(14px, 3vw, 40px); }
  .tbi-car-head { position: relative; display: flex; justify-content: center; align-items: center; min-height: 48px; }
  .tbi-car-head .tbi-tag { position: absolute; left: 0; }
  @media (max-width: 700px) { .tbi-car-head { flex-direction: column; gap: 14px; } .tbi-car-head .tbi-tag { position: static; } }
  .tbi-car-row { display: grid; grid-auto-flow: column; grid-auto-columns: calc((100% - 36px) / 4); gap: 12px; margin-top: 32px;
    overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; padding-bottom: 2px; }
  .tbi-car-row::-webkit-scrollbar { display: none; }
  @media (max-width: 1100px) { .tbi-car-row { grid-auto-columns: calc((100% - 24px) / 3); } }
  @media (max-width: 800px) { .tbi-car-row { grid-auto-columns: 78%; } }
  .tbi-mcard { aspect-ratio: 4 / 5; scroll-snap-align: start; }
  .tbi-mcard-cap { position: absolute; left: 10px; right: 10px; bottom: 10px; z-index: 1; padding: 12px; display: flex; align-items: flex-end; justify-content: space-between; gap: 10px; }
  .tbi-mcard-cap .tbi-tag { height: 24px; font-size: 12px; padding: 0 10px; }
  .tbi .tbi-mcard-cap p { color: #fff; font-size: 16px; line-height: 1.2; font-weight: 500; letter-spacing: -0.02em; margin-top: 8px; }
  .tbi-mcard-cap .tbi-go { width: 38px; height: 38px; }
  .tbi-car-foot { display: flex; justify-content: space-between; align-items: center; gap: 20px; margin-top: 28px; }
  .tbi .tbi-car-foot p { font-size: 14px; max-width: 46ch; }

  /* squad */
  .tbi-squad-sub { margin-top: 12px; }
  .tbi-squad-row { display: grid; grid-auto-flow: column; grid-auto-columns: calc((100% - 48px) / 5); gap: 12px; margin-top: 36px;
    overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
  .tbi-squad-row::-webkit-scrollbar { display: none; }
  @media (max-width: 1100px) { .tbi-squad-row { grid-auto-columns: calc((100% - 24px) / 3); } }
  @media (max-width: 700px) { .tbi-squad-row { grid-auto-columns: 72%; } }
  .tbi-player, .tbi-squad-tile { aspect-ratio: 1; border-radius: 24px; scroll-snap-align: start; }
  .tbi-player { position: relative; overflow: hidden; color: #fff; background: linear-gradient(160deg, #4A5F8C, #1E2A44); }
  .tbi-initials { position: absolute; top: -8%; left: 50%; transform: translateX(-50%); font-size: clamp(110px, 11vw, 160px); font-weight: 600;
    letter-spacing: -0.06em; color: rgba(255,255,255,.13); line-height: 1; user-select: none; }
  .tbi-player-cap { position: absolute; left: 10px; right: 10px; bottom: 10px; padding: 10px 12px; text-align: center; }
  .tbi .tbi-player-cap p { color: rgba(255,255,255,.9); font-size: 12px; line-height: 1.35; }
  .tbi .tbi-player-cap .tbi-player-name { color: #fff; font-size: 18px; font-weight: 500; letter-spacing: -0.02em; }
  .tbi-squad-tile { justify-content: center; align-items: center; text-align: center; padding: 22px; }
  .tbi .tbi-squad-tile-t { font-size: 20px; font-weight: 500; letter-spacing: -0.02em; line-height: 1.2; }

  /* footer */
  .tbi-footwrap { padding-bottom: 0; }
  .tbi-foot { background: var(--card); border-radius: 24px; padding: 36px clamp(18px, 3vw, 44px) 44px; display: grid; gap: 32px; }
  @media (min-width: 860px) { .tbi-foot { grid-template-columns: minmax(0, 1.6fr) repeat(3, minmax(0, 1fr)); } }
  .tbi-foot-brand { display: flex; flex-direction: column; gap: 48px; }
  .tbi-foot-word { font-size: 30px; font-weight: 600; letter-spacing: -0.03em; text-decoration: none; }
  .tbi .tbi-foot-tag { font-size: clamp(22px, 2.2vw, 27px); line-height: 1.4; color: var(--ink); letter-spacing: -0.02em; }
  .tbi-foot-col { display: flex; flex-direction: column; gap: 12px; font-size: 14px; color: var(--soft); }
  .tbi-foot-col h3 { font-size: 19px; color: var(--ink); margin-bottom: 4px; }
  .tbi-foot-col a { text-decoration: none; color: var(--soft); }
  .tbi-foot-col a:hover { color: var(--ink); text-decoration: underline; text-underline-offset: 3px; }
`;
