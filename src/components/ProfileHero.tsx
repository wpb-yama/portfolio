"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { Chars, HeroBuildLayer, useHeroBuild } from "@/components/HeroBuild";
import FrameLines, { FrameRule } from "@/components/FrameLines";
import ThemeToggle from "@/components/ThemeToggle";
import EmailButton from "@/components/EmailButton";

const ROLES = ["Product Leader", "Strategist", "AI Builder", "Growth Lead"];
// Intro line under the avatar row; **…** marks bold words.
const TAGLINE =
  "Hey I'm **Will**, a **Senior Product Manager**, leading with **AI** to build **products people love**, from personalised player journeys to **agentic tools** that help teams move faster.";

// Alternating plain / bold runs: "a **b** c" -> ["a ", "b", " c"], odd indexes bold.
const TAG_PARTS = TAGLINE.split("**");

/** Profile-style hero: banner, overlapping avatar, availability pill, rotating role line. */
export default function ProfileHero() {
  const [i, setI] = useState(0);
  const [cartoon, setCartoon] = useState(false);
  const [zap, setZap] = useState(0); // bumps on every toggle to replay the burst
  const swapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (swapTimer.current) clearTimeout(swapTimer.current); }, []);
  // Banner film: play unless the visitor prefers reduced motion (and follow that setting if it changes).
  // While the intro is playing it waits: the intro cursor presses play on the banner instead.
  const vidRef = useRef<HTMLVideoElement>(null);
  const [vidOn, setVidOn] = useState(false);
  useEffect(() => {
    const v = vidRef.current;
    if (!v) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (mq.matches) { v.pause(); setVidOn(false); }
      else if (sectionRef.current?.dataset.live !== "1") { v.play().catch(() => {}); }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const toggle = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setCartoon((c) => !c); return; }
    setZap((z) => z + 1);
    if (swapTimer.current) clearTimeout(swapTimer.current);
    // swap the picture while the avatar is edge-on mid-flip
    swapTimer.current = setTimeout(() => setCartoon((c) => !c), 290);
  };
  // The intro animation (HeroBuild) assembles the hero on load; roles start rotating when it "adds rotation".
  const sectionRef = useRef<HTMLElement>(null);
  const [rolesOn, setRolesOn] = useState(false);
  useHeroBuild(sectionRef, () => setRolesOn(true));
  useEffect(() => {
    if (!rolesOn) return;
    const t = setInterval(() => setI((n) => (n + 1) % ROLES.length), 4000);
    return () => clearInterval(t);
  }, [rolesOn]);

  return (
    <section ref={sectionRef} style={{ padding: "1rem 0 1.5rem", position: "relative" }}>
      <FrameLines />
      <div style={{ maxWidth: 864, margin: "0 auto", padding: "0 1.5rem" }}>
        <div className="ph-banner" data-hb="banner">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/hero-light.jpg" alt="" />
          {/* Looping film of the previous print (hero-loop-poster.jpg), kept for later. It doesn't match
              hero-light.jpg, so it's off; with no <video> the intro skips its "press play" step.
          <video
            ref={vidRef}
            className={"ph-video" + (vidOn ? " on" : "")}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            onPlaying={() => setVidOn(true)}
          >
            <source src="/videos/hero-loop.webm" type="video/webm" />
            <source src="/videos/hero-loop.mp4" type="video/mp4" />
          </video>
          */}
          {/* Play button the intro cursor presses to start the film (only shown during the intro) */}
          <span className="ph-play" data-hb="play" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="#fff" /></svg>
          </span>
          {/* Empty image frame the intro cursor drops the banner into (only shown during the intro) */}
          <div className="hb-ph" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="M21 15l-3.1-3.1a2 2 0 00-2.8 0L6 21" />
            </svg>
            <span data-t="Drop image here" />
          </div>
          {/* Drifting blossom specks over the print (desktop only) */}
          <BannerFx />
        </div>
        <FrameRule />

        <div className="ph-row">
          <div className="ph-av" data-hb="av">
          <div className={"ph-avatar" + (zap ? " ph-zapped" : "")} key={"a" + zap}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/avatar-cartoon.jpg" alt="Will Booth cartoon avatar" loading="eager" style={{ position: "absolute", width: "250%", maxWidth: "none", height: "auto", left: "-72%", top: "-179%", objectFit: "initial", objectPosition: "initial", transform: "none", visibility: cartoon ? "visible" : "hidden" }} />
            <img src="/images/about_carousel/will2.jpg" alt="Will Booth" loading="eager" style={{ position: "absolute", width: "250%", maxWidth: "none", height: "auto", left: "-72%", top: "-179%", objectFit: "initial", objectPosition: "initial", transform: "none", visibility: cartoon ? "hidden" : "visible" }} />
          </div>
          {zap > 0 && (
            <div className="ph-burst" key={"b" + zap} aria-hidden="true">
              <i className="ph-ring" /><i className="ph-ring r2" />
              {Array.from({ length: 8 }).map((_, k) => (
                <svg key={k} className="ph-bolt" viewBox="0 0 24 24" style={{ ["--a" as string]: `${k * 45}deg`, animationDelay: `${(k % 2) * 40}ms` }}>
                  <path d="M13 2L4 14h7l-1 8 9-12h-7z" fill={k % 2 ? "#ffd23f" : "#ff8a3d"} stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
                </svg>
              ))}
              {Array.from({ length: 10 }).map((_, k) => (
                <b key={k} className="ph-spark" style={{ ["--a" as string]: `${k * 36 + 18}deg`, animationDelay: `${60 + (k % 3) * 45}ms` }} />
              ))}
            </div>
          )}
          {/* Avatar toggle, sitting on the avatar tile's bottom-right corner */}
          <button
            type="button"
            className="ph-btn"
            data-hb="btn"
            data-click-sound
            aria-pressed={cartoon}
            aria-label="Toggle cartoon avatar"
            onClick={toggle}
          >
            {/* lucide "zap", drawn like the moon/sun of the theme toggle */}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
              <path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" />
            </svg>
          </button>
          </div>
          <div className="ph-id">
            <h1 className="ph-name" data-hb="name" aria-label="Will Booth">
              <span><Chars text="Will Booth" /></span>
              <svg data-hb="badge" width="22" height="22" viewBox="0 0 24 24" aria-label="Verified">
                <path fill="#1d9bf0" d="M12 1l2.6 2 3.3-.2 1.2 3 3 1.2-.2 3.3L23 12l-2.1 2.6.2 3.3-3 1.2-1.2 3-3.3-.2L12 23l-2.6-2.1-3.3.2-1.2-3-3-1.2.2-3.3L1 12l2.1-2.6-.2-3.3 3-1.2 1.2-3 3.3.2z" />
                <path fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" d="M7.5 12.3l3 3 6-6.3" />
              </svg>
            </h1>
            <p className="ph-role" data-hb="role">
              <span className="ph-chip" data-hb="chip">
                <Chars text="Senior Product Manager" />
                <i className="ph-c tl" /><i className="ph-c tr" /><i className="ph-c bl" /><i className="ph-c br" />
              </span>
              <Chars text="& " />
              {/* split into letters only until the intro hands over to the rotation */}
              <b key={i} className="ph-swap" data-hb="spin">{rolesOn ? ROLES[i] : <Chars text={ROLES[0]} />}</b>
            </p>
          </div>
          {/* light / dark toggle, top right of the profile row (the nav hides its own on the homepage) */}
          <ThemeToggle size={16} className="ph-theme" />
        </div>

        {/* Line under the avatar row: the tagline below reads as its own short intro section.
            It stays inside this <section> because the intro animation looks it up from here. */}
        <FrameRule />

        <p className="ph-tag">
          {TAG_PARTS.map((part, k) => (k % 2 ? <b key={k}>{part}</b> : <Fragment key={k}>{part}</Fragment>))}
        </p>
        <EmailButton style={{ marginTop: 16 }} />
      </div>

      <HeroBuildLayer />

      <style>{`
        /* banner steps: 160px on phones, 200px from 640px, 280px from 1024px */
        @media (min-width: 640px) { .ph-banner { height: 200px !important; } }
        @media (min-width: 1024px) { .ph-banner { height: 280px !important; } }
        .ph-banner { position: relative; height: 160px; overflow: hidden; }
        /* Feathered edges, as on the reference: the print fades out over its outer 16px on every side */
        .ph-banner > img, .ph-banner .ph-video, .ph-fx { -webkit-mask-image: linear-gradient(to bottom, transparent, #000 16px, #000 calc(100% - 16px), transparent), linear-gradient(to right, transparent, #000 16px, #000 calc(100% - 16px), transparent); mask-image: linear-gradient(to bottom, transparent, #000 16px, #000 calc(100% - 16px), transparent), linear-gradient(to right, transparent, #000 16px, #000 calc(100% - 16px), transparent); -webkit-mask-composite: source-in; mask-composite: intersect; }
        .ph-fx { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 3; pointer-events: none; opacity: 0; transition: opacity 1.4s ease; }
        .ph-fx.on { opacity: 1; } /* fades in shortly after load (the intro animates it in itself) */
        html[data-hb="1"] .ph-fx { opacity: 0; transition: none; }
        @media (max-width: 767px) { .ph-fx { display: none; } }
        .ph-banner img { width: 100%; height: 100%; object-fit: cover; object-position: center 60%; display: block; }
        .ph-banner .ph-video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 60%; display: block; z-index: 2; opacity: 0; transition: opacity .8s ease; pointer-events: none; }
        .ph-banner .ph-video.on { opacity: 1; }
        html[data-hb="1"] .ph-banner .ph-video { opacity: 0; transition: none; }
        .ph-play { position: absolute; left: 50%; top: 50%; width: 64px; height: 64px; margin: -32px 0 0 -32px; border-radius: 50%; z-index: 3; display: flex; align-items: center; justify-content: center; padding-left: 3px; background: rgba(20, 20, 20, .55); box-shadow: 0 6px 18px rgba(0, 0, 0, .25); opacity: 0; pointer-events: none; }
        @media (prefers-reduced-motion: reduce) { .ph-banner .ph-video { display: none; } }
        /* Dark theme: night print on the same <img> (so the intro still animates it); the film is of the day print, so it stays off */
        :root[data-theme="dark"] .ph-banner > img { content: url(/images/hero-dark.jpg); }
        :root[data-theme="dark"] .ph-banner .ph-video { display: none; }
        /* Avatar sits below the banner, name + role beside it, zap button at the far right */
        .ph-row { display: flex; align-items: center; gap: 14px; }
        .ph-id { flex: 1; min-width: 0; }
        .ph-theme { align-self: flex-start; flex: none; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 8px; color: var(--ink-mute, #777); background: none; border: 0; cursor: pointer; }
        .ph-theme:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
        /* Square avatar: 96px framed tile (1px border, 4px inset), image corners 6px */
        .ph-avatar { aspect-ratio: 1; border-radius: 6px; background: #e6e4df; overflow: hidden; position: relative; z-index: 2; }
        .ph-avatar img { width: 100%; height: 100%; object-fit: cover; object-position: 30% 52%; transform: scale(2.3); transform-origin: 30% 52%; display: block; }
        .ph-av { position: relative; --av: clamp(80px, 20vw, 96px); width: var(--av); flex: none; box-sizing: border-box; padding: 4px; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); }
        .ph-av .ph-avatar { width: 100%; }
        .ph-zapped { animation: ph-flip .66s cubic-bezier(.3,.7,.3,1); }
        @keyframes ph-flip {
          0%   { transform: perspective(520px) rotateY(0) scale(1); box-shadow: 0 0 0 0 rgba(255,210,63,0); }
          44%  { transform: perspective(520px) rotateY(90deg) scale(1.12); box-shadow: 0 0 0 6px rgba(255,210,63,.55), 0 0 34px 10px rgba(255,170,40,.75); }
          46%  { transform: perspective(520px) rotateY(-90deg) scale(1.12); }
          72%  { transform: perspective(520px) rotateY(-12deg) scale(1.06); box-shadow: 0 0 0 4px rgba(255,210,63,.35), 0 0 22px 6px rgba(255,170,40,.45); }
          100% { transform: perspective(520px) rotateY(0) scale(1); box-shadow: 0 0 0 0 rgba(255,210,63,0); }
        }
        .ph-burst { position: absolute; inset: 0; z-index: 3; pointer-events: none; }
        .ph-ring { position: absolute; inset: 0; border-radius: 8px; border: 3px solid #ffd23f; opacity: 0; animation: ph-ring .7s ease-out forwards; animation-delay: .24s; }
        .ph-ring.r2 { border-color: #ff8a3d; border-width: 2px; animation-delay: .34s; }
        @keyframes ph-ring { 0% { transform: scale(.95); opacity: .95; } 100% { transform: scale(1.9); opacity: 0; } }
        .ph-bolt { position: absolute; left: 50%; top: 50%; width: 22px; height: 22px; margin: -11px 0 0 -11px; opacity: 0; filter: drop-shadow(0 0 4px rgba(255,190,40,.9)); animation: ph-bolt .6s cubic-bezier(.2,.8,.3,1) forwards; animation-delay: .22s; }
        @keyframes ph-bolt {
          0%   { opacity: 0; transform: rotate(var(--a)) translateY(calc(var(--av) * -.5)) rotate(calc(var(--a) * -1)) scale(.2); }
          25%  { opacity: 1; }
          100% { opacity: 0; transform: rotate(var(--a)) translateY(calc(var(--av) * -.98)) rotate(calc(var(--a) * -1 + 40deg)) scale(1.15); }
        }
        .ph-spark { position: absolute; left: 50%; top: 50%; width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; background: #fff3b0; box-shadow: 0 0 8px 2px rgba(255,200,60,.9); opacity: 0; animation: ph-spark .65s ease-out forwards; animation-delay: .24s; }
        @keyframes ph-spark {
          0%   { opacity: 1; transform: rotate(var(--a)) translateY(calc(var(--av) * -.52)) scale(1); }
          100% { opacity: 0; transform: rotate(var(--a)) translateY(calc(var(--av) * -1.25)) scale(.2); }
        }
        @media (prefers-reduced-motion: reduce) { .ph-zapped, .ph-ring, .ph-bolt, .ph-spark { animation: none; } }
        .ph-pill { margin-top: clamp(52px, 8vw, 74px); display: inline-flex; align-items: center; gap: 8px; border: 1px solid rgba(0,0,0,.25); background: rgba(255,255,255,.6); border-radius: 9999px; padding: 8px 16px; font-weight: 600; font-size: 14px; }
        .ph-pill i { width: 8px; height: 8px; border-radius: 50%; background: #10b981; box-shadow: 0 0 0 0 rgba(16,185,129,.6); animation: ph-pulse 2s infinite; }
        @keyframes ph-pulse { 70% { box-shadow: 0 0 0 7px rgba(16,185,129,0); } 100% { box-shadow: 0 0 0 0 rgba(16,185,129,0); } }
        .ph-name { margin: 0; line-height: 1.1; font-family: var(--font-serif); font-weight: 400; font-size: 20px; display: flex; align-items: center; gap: 10px; }
        .ph-role { margin: 4px 0 0; line-height: 1.3; font-size: 16px; color: #777; }
        .ph-role b { color: inherit; font-weight: 500; }
        .ph-chip { display: inline-block; margin: 0 .15rem; padding: 2px 6px; border: 1px solid #3b82f6; color: #1a1a1a; }
        /* Bare bolt icon on the avatar's corner, drawn like the theme toggle's moon/sun (outline in muted ink, no fill or shadow) */
        .ph-btn { position: absolute; right: -9px; bottom: -9px; z-index: 4; width: 26px; height: 26px; padding: 0; border: 0; border-radius: 50%; background: none; display: grid; place-items: center; cursor: pointer; color: var(--ink-mute, #777); transition: color .2s, scale .25s cubic-bezier(.3,1.6,.5,1); -webkit-tap-highlight-color: transparent; }
        /* 44px hit area around the 26px circle (doesn't change its measured box, which the intro animation uses) */
        .ph-btn::before { content: ""; position: absolute; inset: -9px; border-radius: 50%; }
        .ph-btn path { fill: transparent; transition: fill .2s; }
        /* hover only darkens the bolt (no movement); a yellow fill means "on" */
        @media (hover: hover) { .ph-btn:hover { color: var(--ink, #1a1a1a); } }
        /* individual scale property, so it composes with the transform GSAP leaves inline after the intro */
        .ph-btn:active { scale: .9; transition-duration: .08s; }
        @media (prefers-reduced-motion: reduce) { .ph-btn:active { scale: none; } }
        .ph-btn[aria-pressed="true"] { color: #e0a100; }
        .ph-btn[aria-pressed="true"] path { fill: #ffd23f; }
        .ph-btn:focus:not(:focus-visible) { outline: none; }
        .ph-btn:focus-visible { outline: 2px solid #3b82f6; outline-offset: 1px; }

        .ph-chip { position: relative; }
        .ph-c { position: absolute; width: 7px; height: 7px; background: #fff; border: 1px solid #3b82f6; }
        .ph-c.tl { top: -4px; left: -4px; } .ph-c.tr { top: -4px; right: -4px; }
        .ph-c.bl { bottom: -4px; left: -4px; } .ph-c.br { bottom: -4px; right: -4px; }
        @media (max-width: 480px) { .ph-role { font-size: 15px; } .ph-chip { padding: 1px 5px; white-space: nowrap; } .geist-page .ph-name { font-size: 20px; } }
        /* Phones: keep "Senior Product Manager & …" on one line beside the avatar. Smaller avatar, theme toggle
           floats top-right so the role can run under it, and the text scales with the screen
           (the line is ~20.4x its font size wide; 124px = page padding + avatar + gap). */
        @media (max-width: 480px) {
          .ph-row { position: relative; gap: 12px; }
          .ph-av { --av: 64px; }
          .ph-theme { position: absolute; top: 0; right: 0; }
          .ph-role { white-space: nowrap; font-size: min(15px, calc((100vw - 124px) / 21)); }
          .ph-chip { margin: 0 .3em 0 0; }
        }
        .ph-swap { display: inline-block; white-space: nowrap; animation: ph-in .45s ease-out; }
        @keyframes ph-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        .ph-tag { margin: 0; font-size: 16px; font-weight: 300; line-height: 1.6; color: #333; }
        .ph-tag b { font-weight: 600; color: var(--ink, #1a1a1a); }
        @media (prefers-reduced-motion: reduce) { .ph-swap { animation: none; } }
      `}</style>
    </section>
  );
}

/**
 * Banner particle layer (after the reference site's hero canvas): faint specks drift diagonally
 * right and slightly down across the print, like blossom on the wind. Desktop only (hidden under
 * 768px in CSS), off for reduced motion, and paused while the banner is off screen or the tab hidden.
 */
function BannerFx() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 768px)");
    let w = 0, h = 0, raf = 0, last = 0, visible = true;
    type P = { x: number; y: number; vx: number; vy: number; r: number; a: number; tw: number; rot: number };
    let ps: P[] = [];
    const spawn = (anywhere: boolean): P => ({
      x: anywhere ? Math.random() * w : -10 - Math.random() * 40,
      y: Math.random() * h,
      vx: 45 + Math.random() * 55,          // px/s, rightwards
      vy: 8 + Math.random() * 28,           // px/s, a gentle fall
      r: 1 + Math.random() * 1.8,
      a: 0.25 + Math.random() * 0.45,
      tw: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI,
    });
    const size = () => {
      const b = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = b.width; h = b.height;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round((w * h) / 2600); // ~110 on a full-width banner
      ps = Array.from({ length: n }, () => spawn(true));
    };
    const light = () => document.documentElement.getAttribute("data-theme") !== "dark";
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      ctx.clearRect(0, 0, w, h);
      const rgb = light() ? "232, 128, 162" : "240, 150, 178";
      for (const p of ps) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.tw += dt * 2.2; p.rot += dt * 1.5;
        if (p.x > w + 10 || p.y > h + 10) Object.assign(p, spawn(false));
        const a = p.a * (0.6 + 0.4 * Math.sin(p.tw));
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = `rgba(${rgb}, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.6, p.r, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };
    const sync = () => {
      cancelAnimationFrame(raf); last = 0;
      if (reduce.matches || !desktop.matches || !visible || document.hidden) { ctx.clearRect(0, 0, w, h); return; }
      raf = requestAnimationFrame(frame);
    };
    size();
    const ro = new ResizeObserver(() => { size(); });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); });
    io.observe(cv);
    reduce.addEventListener("change", sync);
    desktop.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();
    const fadeIn = setTimeout(() => cv.classList.add("on"), 300);
    return () => {
      clearTimeout(fadeIn);
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      reduce.removeEventListener("change", sync);
      desktop.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return <canvas ref={ref} className="ph-fx" aria-hidden="true" />;
}
