"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { Chars, HeroBuildLayer, useHeroBuild } from "@/components/HeroBuild";
import FrameLines, { FrameRule } from "@/components/FrameLines";
import ThemeToggle from "@/components/ThemeToggle";

const EMAIL = "wpb665@gmail.com";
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
            <span>Drop image here</span>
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
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
              <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
            </svg>
          </button>
          </div>
          <div className="ph-id">
            <h1 className="ph-name" data-hb="name">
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
        {/* Envelope swaps for a paper plane on hover */}
        <a href={`mailto:${EMAIL}`} className="ph-cta">
          <span className="ph-cta-ic" aria-hidden="true">
            <svg className="ph-cta-mail" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>
            <svg className="ph-cta-send" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.5 21.7a.5.5 0 0 0 .9 0L22 2.7a.5.5 0 0 0-.7-.6L2.3 8.5a.5.5 0 0 0 0 .9l7.9 3.2a2 2 0 0 1 1.1 1.1z" />
              <path d="m21.9 2.1-10.9 10.9" />
            </svg>
          </span>
          Send Email
        </a>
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
        .ph-banner img { width: 100%; height: 100%; object-fit: cover; object-position: center 52%; display: block; }
        .ph-banner .ph-video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 52%; display: block; z-index: 2; opacity: 0; transition: opacity .8s ease; pointer-events: none; }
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
        /* Bare bolt icon on the avatar's corner: white fill + ink outline so it reads on the photo and the page */
        .ph-btn { position: absolute; right: -9px; bottom: -9px; z-index: 4; width: 26px; height: 26px; padding: 0; border: 0; border-radius: 50%; background: none; display: grid; place-items: center; cursor: pointer; color: #222; transition: background .2s, color .2s, scale .25s cubic-bezier(.3,1.6,.5,1); -webkit-tap-highlight-color: transparent; }
        /* 44px hit area around the 32px circle (doesn't change its measured box, which the intro animation uses) */
        .ph-btn::before { content: ""; position: absolute; inset: -6px; border-radius: 50%; }
        .ph-btn svg { filter: drop-shadow(0 1px 1.5px rgba(0,0,0,.35)); }
        .ph-btn path { fill: #fff; transition: fill .2s, transform .25s cubic-bezier(.3,1.6,.5,1); transform-origin: 50% 50%; }
        /* hover is a light tint plus a yellow, tilted bolt; a solid fill only ever means "on" */
        @media (hover: hover) {
          .ph-btn:hover path { fill: #ffd23f; transform: rotate(-10deg); }
        }
        /* individual scale property, so it composes with the transform GSAP leaves inline after the intro */
        .ph-btn:active { scale: .9; transition-duration: .08s; }
        .ph-btn[aria-pressed="true"] path { fill: #ffd23f; }
        .ph-btn:focus:not(:focus-visible) { outline: none; }
        @media (prefers-reduced-motion: reduce) { .ph-btn, .ph-btn path { transition: background .2s, color .2s, fill .2s; } .ph-btn:hover path { transform: none; } .ph-btn:active { scale: none; } }
        /* the button now sits on the print: keep it a solid chip in the dark and blueprint themes too */


        .ph-chip { position: relative; }
        .ph-c { position: absolute; width: 7px; height: 7px; background: #fff; border: 1px solid #3b82f6; }
        .ph-c.tl { top: -4px; left: -4px; } .ph-c.tr { top: -4px; right: -4px; }
        .ph-c.bl { bottom: -4px; left: -4px; } .ph-c.br { bottom: -4px; right: -4px; }
        @media (max-width: 480px) { .ph-role { font-size: 15px; } .ph-chip { padding: 1px 5px; white-space: nowrap; } .geist-page .ph-name { font-size: 20px; } }
        .ph-swap { display: inline-block; white-space: nowrap; animation: ph-in .45s ease-out; }
        @keyframes ph-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        .ph-tag { margin: 0; font-size: 16px; font-weight: 300; line-height: 1.6; color: #333; }
        .ph-tag b { font-weight: 600; color: var(--ink, #1a1a1a); }
        /* "Send Email": small dark gradient button with a hairline ring; the envelope swaps for a plane on hover */
        .ph-cta { position: relative; display: inline-flex; align-items: center; gap: 7px; margin-top: 16px; height: 34px; padding: 0 13px 0 11px; border-radius: 7px; background: linear-gradient(to bottom, #52525b, #18181b 50%, #000); box-shadow: 0 0 0 1px #78716c, 0 1px 2px rgba(0,0,0,.18); color: #fafafa; font-size: 13px; font-weight: 300; letter-spacing: .01em; text-decoration: none; transition: filter .2s, box-shadow .2s, transform .1s; }
        .ph-cta:hover { filter: brightness(1.25); box-shadow: 0 0 0 1px #a8a29e, 0 4px 12px rgba(0,0,0,.22); }
        .ph-cta:active { transform: translateY(1px); }
        .ph-cta:focus-visible { outline: 2px solid #3b82f6; outline-offset: 3px; }
        .ph-cta-ic { position: relative; width: 16px; height: 16px; display: inline-grid; place-items: center; }
        .ph-cta-ic svg { position: absolute; transition: opacity .2s ease-out, transform .2s ease-out; }
        .ph-cta-send { opacity: 0; transform: scale(.5); }
        .ph-cta:hover .ph-cta-mail, .ph-cta:focus-visible .ph-cta-mail { opacity: 0; transform: scale(.5); }
        .ph-cta:hover .ph-cta-send, .ph-cta:focus-visible .ph-cta-send { opacity: 1; transform: scale(1); }
        /* dark mode: the same button inverted (light gradient, dark text) so it stands out on the dark page */
        :root[data-theme="dark"] .ph-cta { background: linear-gradient(to bottom, #ffffff, #e4e4e7 50%, #d4d4d8); color: #18181b; box-shadow: 0 0 0 1px #a1a1aa, 0 1px 2px rgba(0,0,0,.4); }
        :root[data-theme="dark"] .ph-cta:hover { filter: brightness(1.06); box-shadow: 0 0 0 1px #e4e4e7, 0 4px 14px rgba(0,0,0,.5); }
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
