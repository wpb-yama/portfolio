"use client";

import { useEffect, useState } from "react";

const ROLES = ["Product Leader", "Strategist", "AI Builder", "Growth Lead"];

/** Profile-style hero: banner, overlapping avatar, availability pill, rotating role line. */
export default function ProfileHero() {
  const [i, setI] = useState(0);
  const [cartoon, setCartoon] = useState(false);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % ROLES.length), 2600);
    return () => clearInterval(t);
  }, []);

  return (
    <section style={{ padding: "1rem 0 0" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 1.5rem" }}>
        <div className="ph-banner">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/hero-banner.jpg" alt="" />
        </div>

        <div className="ph-row">
          <div className="ph-avatar">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {cartoon ? (
              <img src="/sticker-will.png" alt="Will Booth cartoon avatar" style={{ transform: "none", objectPosition: "center", objectFit: "contain", padding: "10%" }} />
            ) : (
              <img src="/images/about_carousel/will2.jpg" alt="Will Booth" style={{ position: "absolute", width: "250%", maxWidth: "none", height: "auto", left: "-72%", top: "-179%", objectFit: "initial", objectPosition: "initial", transform: "none" }} />
            )}
          </div>
          <button
            type="button"
            className="ph-btn"
            aria-pressed={cartoon}
            aria-label="Toggle cartoon avatar"
            onClick={() => setCartoon((c) => !c)}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
              <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
            </svg>
          </button>
        </div>

        <h1 className="ph-name">
          Will Booth
          <svg width="22" height="22" viewBox="0 0 24 24" aria-label="Verified">
            <path fill="#1d9bf0" d="M12 1l2.6 2 3.3-.2 1.2 3 3 1.2-.2 3.3L23 12l-2.1 2.6.2 3.3-3 1.2-1.2 3-3.3-.2L12 23l-2.6-2.1-3.3.2-1.2-3-3-1.2.2-3.3L1 12l2.1-2.6-.2-3.3 3-1.2 1.2-3 3.3.2z" />
            <path fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" d="M7.5 12.3l3 3 6-6.3" />
          </svg>
        </h1>
        <p className="ph-role">
          I&apos;m a <span className="ph-chip">
            Senior Product Manager
            <i className="ph-c tl" /><i className="ph-c tr" /><i className="ph-c bl" /><i className="ph-c br" />
          </span>
          &amp; <b key={i} className="ph-swap">{ROLES[i]}</b>
        </p>
        <p className="ph-tag">Leading with AI. Building products people love.</p>
      </div>

      <style>{`
        .ph-banner { height: clamp(130px, 22vw, 240px); border-radius: 22px; overflow: hidden; box-shadow: 0 12px 24px -12px rgba(0,0,0,.35); }
        .ph-banner img { width: 100%; height: 100%; object-fit: cover; object-position: center 40%; display: block; }
        .ph-row { display: flex; align-items: flex-start; justify-content: space-between; margin-top: calc(clamp(34px, 5vw, 52px) * -1); padding: 0 .5rem 0 clamp(14px, 3vw, 44px); }
        .ph-avatar { width: clamp(80px, 12vw, 120px); aspect-ratio: 1; border-radius: 50%; border: 3px solid #fff; background: #e6e4df; overflow: hidden; box-shadow: 0 4px 14px rgba(0,0,0,.18); position: relative; z-index: 2; }
        .ph-avatar img { width: 100%; height: 100%; object-fit: cover; object-position: 30% 52%; transform: scale(2.3); transform-origin: 30% 52%; display: block; }
        .ph-pill { margin-top: clamp(52px, 8vw, 74px); display: inline-flex; align-items: center; gap: 8px; border: 1px solid rgba(0,0,0,.25); background: rgba(255,255,255,.6); border-radius: 9999px; padding: 8px 16px; font-weight: 600; font-size: 14px; }
        .ph-pill i { width: 8px; height: 8px; border-radius: 50%; background: #10b981; box-shadow: 0 0 0 0 rgba(16,185,129,.6); animation: ph-pulse 2s infinite; }
        @keyframes ph-pulse { 70% { box-shadow: 0 0 0 7px rgba(16,185,129,0); } 100% { box-shadow: 0 0 0 0 rgba(16,185,129,0); } }
        .ph-name { margin: .6rem 0 0; line-height: 1.1; font-family: var(--font-serif); font-weight: 400; font-size: clamp(30px, 4vw, 42px); display: flex; align-items: center; gap: 10px; }
        .ph-role { margin: 0 0 .6rem; line-height: 1.3; font-size: clamp(18px, 2.4vw, 24px); color: #777; }
        .ph-role b { color: #1a1a1a; font-weight: 600; }
        .ph-chip { display: inline-block; margin: 0 .15rem; padding: 2px 6px; border: 1px solid #3b82f6; color: #1a1a1a; }
        .ph-row { justify-content: flex-start; gap: 16px; }
        .ph-btn { margin-top: clamp(40px, 6vw, 62px); width: 32px; height: 32px; border-radius: 50%; border: 1px solid #333; background: transparent; display: grid; place-items: center; cursor: pointer; color: #222; transition: background .2s, color .2s; }
        .ph-btn:hover, .ph-btn[aria-pressed="true"] { background: #222; color: #fff; }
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
