"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { Chars, HeroBuildLayer, useHeroBuild } from "@/components/HeroBuild";

const ROLES = ["Product Leader", "Strategist", "AI Builder", "Growth Lead"];
const TAGLINE = "Leading with AI. Building products people love.";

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
    <section ref={sectionRef} style={{ padding: "1rem 0 0", position: "relative" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 1.5rem" }}>
        <div className="ph-banner" data-hb="banner">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/hero-loop-poster.jpg" alt="" />
          {/* Looping film of the print. Sits over the still (which is its first frame), fades in once it is
              really playing and the intro is done; reduced-motion visitors keep the still and never download it. */}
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
        </div>

        <div className="ph-row">
          <div className="ph-av" data-hb="av">
          <div className={"ph-avatar" + (zap ? " ph-zapped" : "")} key={"a" + zap}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/sticker-will.png" alt="Will Booth cartoon avatar" loading="eager" style={{ position: "absolute", inset: 0, transform: "none", objectPosition: "center", objectFit: "contain", padding: "10%", boxSizing: "border-box", visibility: cartoon ? "visible" : "hidden" }} />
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
          </div>
          <button
            type="button"
            className="ph-btn"
            data-hb="btn"
            data-click-sound
            aria-pressed={cartoon}
            aria-label="Toggle cartoon avatar"
            onClick={toggle}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
              <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
            </svg>
          </button>
        </div>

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
        <p className="ph-tag" data-hb="tag">
          {TAGLINE.split(" ").map((w, k) => (
            <Fragment key={k}>{k > 0 && " "}<span className="hb-w"><Chars text={w} /></span></Fragment>
          ))}
        </p>
      </div>

      <HeroBuildLayer />

      <style>{`
        @media (min-width: 768px) { .ph-banner { height: clamp(240px, 29vw, 320px) !important; } }
        .ph-banner { height: clamp(130px, 22vw, 240px); border-radius: 22px; overflow: hidden; box-shadow: 0 12px 24px -12px rgba(0,0,0,.35); }
        .ph-banner img { width: 100%; height: 100%; object-fit: cover; object-position: center 52%; display: block; }
        .ph-banner .ph-video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 52%; display: block; z-index: 2; opacity: 0; transition: opacity .8s ease; pointer-events: none; }
        .ph-banner .ph-video.on { opacity: 1; }
        html[data-hb="1"] .ph-banner .ph-video { opacity: 0; transition: none; }
        .ph-play { position: absolute; left: 50%; top: 50%; width: 64px; height: 64px; margin: -32px 0 0 -32px; border-radius: 50%; z-index: 3; display: flex; align-items: center; justify-content: center; padding-left: 3px; background: rgba(20, 20, 20, .55); box-shadow: 0 6px 18px rgba(0, 0, 0, .25); opacity: 0; pointer-events: none; }
        @media (prefers-reduced-motion: reduce) { .ph-banner .ph-video { display: none; } }
        .ph-row { display: flex; align-items: flex-start; justify-content: space-between; margin-top: calc(clamp(34px, 5vw, 52px) * -1); padding: 0 .5rem 0 clamp(14px, 3vw, 44px); }
        .ph-avatar { width: clamp(80px, 12vw, 120px); aspect-ratio: 1; border-radius: 50%; border: 3px solid #fff; background: #e6e4df; overflow: hidden; box-shadow: 0 4px 14px rgba(0,0,0,.18); position: relative; z-index: 2; }
        .ph-avatar img { width: 100%; height: 100%; object-fit: cover; object-position: 30% 52%; transform: scale(2.3); transform-origin: 30% 52%; display: block; }
        .ph-av { position: relative; width: clamp(80px, 12vw, 120px); --av: clamp(80px, 12vw, 120px); flex: none; }
        .ph-av .ph-avatar { width: 100%; }
        .ph-zapped { animation: ph-flip .66s cubic-bezier(.3,.7,.3,1); }
        @keyframes ph-flip {
          0%   { transform: perspective(520px) rotateY(0) scale(1); box-shadow: 0 4px 14px rgba(0,0,0,.18); }
          44%  { transform: perspective(520px) rotateY(90deg) scale(1.12); box-shadow: 0 0 0 6px rgba(255,210,63,.55), 0 0 34px 10px rgba(255,170,40,.75); }
          46%  { transform: perspective(520px) rotateY(-90deg) scale(1.12); }
          72%  { transform: perspective(520px) rotateY(-12deg) scale(1.06); box-shadow: 0 0 0 4px rgba(255,210,63,.35), 0 0 22px 6px rgba(255,170,40,.45); }
          100% { transform: perspective(520px) rotateY(0) scale(1); box-shadow: 0 4px 14px rgba(0,0,0,.18); }
        }
        .ph-burst { position: absolute; inset: 0; z-index: 3; pointer-events: none; }
        .ph-ring { position: absolute; inset: 0; border-radius: 50%; border: 3px solid #ffd23f; opacity: 0; animation: ph-ring .7s ease-out forwards; animation-delay: .24s; }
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
        .ph-name { margin: .6rem 0 0; line-height: 1.1; font-family: var(--font-serif); font-weight: 400; font-size: clamp(32px, 4.4vw, 44px); display: flex; align-items: center; gap: 10px; }
        .ph-role { margin: 0 0 .6rem; line-height: 1.3; font-size: clamp(18px, 2.4vw, 24px); color: #777; }
        .ph-role b { color: inherit; font-weight: 500; }
        .ph-chip { display: inline-block; margin: 0 .15rem; padding: 2px 6px; border: 1px solid #3b82f6; color: #1a1a1a; }
        .ph-row { justify-content: flex-start; gap: 16px; }
        .ph-btn { position: relative; margin-top: clamp(40px, 6vw, 62px); width: 32px; height: 32px; border-radius: 50%; border: 1px solid #333; background: transparent; display: grid; place-items: center; cursor: pointer; color: #222; transition: background .2s, color .2s, scale .25s cubic-bezier(.3,1.6,.5,1); -webkit-tap-highlight-color: transparent; }
        /* 44px hit area around the 32px circle (doesn't change its measured box, which the intro animation uses) */
        .ph-btn::before { content: ""; position: absolute; inset: -6px; border-radius: 50%; }
        .ph-btn path { transition: fill .2s, transform .25s cubic-bezier(.3,1.6,.5,1); transform-origin: 50% 50%; }
        /* hover is a light tint plus a yellow, tilted bolt; a solid fill only ever means "on" */
        @media (hover: hover) {
          .ph-btn:not([aria-pressed="true"]):hover { background: color-mix(in srgb, currentColor 8%, transparent); }
          .ph-btn:hover path { fill: #ffd23f; transform: rotate(-10deg); }
        }
        /* individual scale property, so it composes with the transform GSAP leaves inline after the intro */
        .ph-btn:active { scale: .9; transition-duration: .08s; }
        .ph-btn[aria-pressed="true"] { background: #222; color: #fff; }
        .ph-btn[aria-pressed="true"] path { fill: #ffd23f; }
        .ph-btn:focus:not(:focus-visible) { outline: none; }
        @media (prefers-reduced-motion: reduce) { .ph-btn, .ph-btn path { transition: background .2s, color .2s, fill .2s; } .ph-btn:hover path { transform: none; } .ph-btn:active { scale: none; } }
        .ph-chip { position: relative; }
        .ph-c { position: absolute; width: 7px; height: 7px; background: #fff; border: 1px solid #3b82f6; }
        .ph-c.tl { top: -4px; left: -4px; } .ph-c.tr { top: -4px; right: -4px; }
        .ph-c.bl { bottom: -4px; left: -4px; } .ph-c.br { bottom: -4px; right: -4px; }
        @media (max-width: 480px) { .ph-role { font-size: 16px; } .ph-chip { padding: 2px 5px; } }
        .ph-swap { display: inline-block; white-space: nowrap; animation: ph-in .45s ease-out; }
        @keyframes ph-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        .ph-tag { margin: 0; font-size: 16px; color: #333; }
        @media (prefers-reduced-motion: reduce) { .ph-swap { animation: none; } }
      `}</style>
    </section>
  );
}
