"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Ink-wash hero: Mount Fuji appears on paper, boats and hills fade in,
 * then the cherry blossom branches grow in from the corners.
 * The five images in /public/images/sakura-hero are the same scene built up in stages.
 */
export default function SakuraHero() {
  const [playing, setPlaying] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Start once the images are in the browser, so the timing isn't eaten by loading.
  useEffect(() => {
    let cancelled = false;
    const files = [1, 2, 3, 4, 5].map((n) => `/images/sakura-hero/stage${n}.jpg`);
    Promise.all(
      files.map(
        (src) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = img.onerror = () => resolve();
            img.src = src;
          })
      )
    ).then(() => {
      if (!cancelled) setPlaying(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const replay = () => {
    setPlaying(false);
    // wait two frames so the browser really resets before starting again
    requestAnimationFrame(() => requestAnimationFrame(() => setPlaying(true)));
  };

  return (
    <section style={{ padding: "1rem 0" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 1.5rem" }}>
        <div ref={ref} className={`sakura-hero${playing ? " play" : ""}`}>
          <div className="sk-stage">
            {/* eslint-disable @next/next/no-img-element */}
            <img className="sk-s1" src="/images/sakura-hero/stage1.jpg" alt="" />
            <img className="sk-s2" src="/images/sakura-hero/stage2.jpg" alt="" />
            <img className="sk-s3" src="/images/sakura-hero/stage3.jpg" alt="" />
            <img className="sk-s4" src="/images/sakura-hero/stage4.jpg" alt="" />
            <img
              className="sk-s5"
              src="/images/sakura-hero/stage5.jpg"
              alt="Ink-wash painting of Mount Fuji framed by cherry blossom branches"
            />
            {/* eslint-enable @next/next/no-img-element */}
          </div>

          <div className="sk-copy">
            <h1>Will Booth</h1>
            <div className="sk-rule" />
            <p>Senior Product Manager</p>
          </div>

          <button type="button" className="sk-replay" onClick={replay} aria-label="Replay the hero animation">
            Replay
          </button>
        </div>
      </div>

      <style>{`
        /* Registered so the tree-reveal radii can animate smoothly */
        @property --sk-a { syntax: "<length>"; inherits: true; initial-value: -16cqw; }
        @property --sk-b { syntax: "<length>"; inherits: true; initial-value: -16cqw; }
        @property --sk-c { syntax: "<length>"; inherits: true; initial-value: -16cqw; }
        @property --sk-d { syntax: "<length>"; inherits: true; initial-value: -16cqw; }

        .sakura-hero {
          --sk-feather: 16cqw;
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 9;
          max-height: calc(100vh - 7rem);
          min-height: 280px;
          overflow: hidden;
          border-radius: 20px;
          background: #ecebe6;
          container-type: inline-size;
        }
        .sakura-hero .sk-stage { position: absolute; inset: 0; transform-origin: 62% 55%; }
        .sakura-hero .sk-stage img {
          position: absolute; inset: 0; width: 100%; height: 100%;
          object-fit: cover; object-position: center; display: block; user-select: none;
        }

        /* starting states */
        .sakura-hero .sk-s1, .sakura-hero .sk-s2, .sakura-hero .sk-s3, .sakura-hero .sk-s4 { opacity: 0; }
        .sakura-hero .sk-s5 {
          -webkit-mask-image:
            radial-gradient(circle at 100% 0%,   #000 var(--sk-a), transparent calc(var(--sk-a) + var(--sk-feather))),
            radial-gradient(circle at 0% 100%,   #000 var(--sk-b), transparent calc(var(--sk-b) + var(--sk-feather))),
            radial-gradient(circle at 0% 0%,     #000 var(--sk-c), transparent calc(var(--sk-c) + var(--sk-feather))),
            radial-gradient(circle at 100% 100%, #000 var(--sk-d), transparent calc(var(--sk-d) + var(--sk-feather)));
                  mask-image:
            radial-gradient(circle at 100% 0%,   #000 var(--sk-a), transparent calc(var(--sk-a) + var(--sk-feather))),
            radial-gradient(circle at 0% 100%,   #000 var(--sk-b), transparent calc(var(--sk-b) + var(--sk-feather))),
            radial-gradient(circle at 0% 0%,     #000 var(--sk-c), transparent calc(var(--sk-c) + var(--sk-feather))),
            radial-gradient(circle at 100% 100%, #000 var(--sk-d), transparent calc(var(--sk-d) + var(--sk-feather)));
        }

        /* timeline (seconds): 0 Fuji, 1.6 petals, 2.8 boats, 3.8 hills, 5.0 tree grows in */
        .sakura-hero.play .sk-stage { animation: sk-settle 14s cubic-bezier(.2,.6,.2,1) forwards; }
        .sakura-hero.play .sk-s1 { animation: sk-fade 2.2s ease-out 0s forwards; }
        .sakura-hero.play .sk-s2 { animation: sk-fade 1.8s ease-in-out 1.6s forwards; }
        .sakura-hero.play .sk-s3 { animation: sk-fade 1.8s ease-in-out 2.8s forwards; }
        .sakura-hero.play .sk-s4 { animation: sk-fade 2.4s ease-in-out 3.8s forwards; }
        .sakura-hero.play .sk-s5 {
          animation:
            sk-ga 4.6s cubic-bezier(.4,.05,.3,1) 5.0s forwards,
            sk-gc 4.4s cubic-bezier(.4,.05,.3,1) 5.8s forwards,
            sk-gb 4.2s cubic-bezier(.4,.05,.3,1) 5.2s forwards,
            sk-gd 4.2s cubic-bezier(.4,.05,.3,1) 5.4s forwards;
        }
        @keyframes sk-fade   { to { opacity: 1; } }
        @keyframes sk-settle { from { transform: scale(1.06); } to { transform: scale(1); } }
        @keyframes sk-ga { to { --sk-a: 120cqw; } }
        @keyframes sk-gb { to { --sk-b: 120cqw; } }
        @keyframes sk-gc { to { --sk-c: 120cqw; } }
        @keyframes sk-gd { to { --sk-d: 120cqw; } }

        /* centre title: ink settling on paper, once the scene is built */
        .sakura-hero .sk-copy {
          position: absolute; left: 0; right: 0; top: 60%; transform: translateY(-50%);
          text-align: center; color: #25211e; pointer-events: none; opacity: 0; filter: blur(10px);
        }
        .sakura-hero .sk-copy h1 {
          margin: 0; font-family: var(--font-serif); font-weight: 300; line-height: 1;
          font-size: clamp(28px, 8.2cqw, 112px); letter-spacing: .2em; padding-left: .2em; text-transform: uppercase;
          text-shadow: 0 0 28px rgba(236,235,230,.85), 0 0 8px rgba(236,235,230,.7);
        }
        .sakura-hero .sk-rule { width: clamp(50px, 9cqw, 120px); height: 1px; margin: clamp(10px, 2cqw, 24px) auto; background: rgba(37,33,30,.45); }
        .sakura-hero .sk-copy p {
          margin: 0; font-family: 'Manrope', ui-sans-serif, system-ui, sans-serif; font-weight: 400; line-height: 1;
          font-size: clamp(9px, 1.25cqw, 15px); letter-spacing: .5em; padding-left: .5em; text-transform: uppercase; opacity: .8;
          text-shadow: 0 0 14px rgba(236,235,230,.9);
        }
        .sakura-hero.play .sk-copy { animation: sk-ink 3s ease-out 9.2s forwards; }
        @keyframes sk-ink { to { opacity: 1; filter: blur(0); } }

        .sakura-hero .sk-replay {
          position: absolute; right: 14px; bottom: 14px; z-index: 5; cursor: pointer;
          border: 1px solid rgba(40,36,32,.3); background: rgba(236,235,230,.75); color: #2a2622;
          font: 500 10px 'Manrope', ui-sans-serif, system-ui, sans-serif; letter-spacing: .18em; text-transform: uppercase; padding: 8px 12px; border-radius: 9999px;
        }
        .sakura-hero .sk-replay:hover { background: #2a2622; color: #ecebe6; }

        /* people who prefer less motion get the finished picture straight away */
        @media (prefers-reduced-motion: reduce) {
          .sakura-hero .sk-s1, .sakura-hero .sk-s2, .sakura-hero .sk-s3, .sakura-hero .sk-s4 { opacity: 1; }
          .sakura-hero .sk-s5 { -webkit-mask-image: none; mask-image: none; }
          .sakura-hero .sk-copy { opacity: 1; filter: none; }
          .sakura-hero .sk-stage, .sakura-hero .sk-s1, .sakura-hero .sk-s2, .sakura-hero .sk-s3,
          .sakura-hero .sk-s4, .sakura-hero .sk-s5, .sakura-hero .sk-copy { animation: none !important; }
        }
      `}</style>
    </section>
  );
}
