"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * Reading-progress ring for the nav pill. Hidden at the top of the page (and on pages too short
 * to scroll), it grows in once you scroll and fills as you go; clicking it scrolls back to the top.
 * The ring is updated straight on the SVG each frame, so scrolling never re-renders React.
 */
export default function ScrollProgress({ size = 22, slot = 40, divider = false }: { size?: number; slot?: number; divider?: boolean }) {
  const pathname = usePathname();
  const ring = useRef<SVGCircleElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      ring.current?.style.setProperty("stroke-dashoffset", String(1 - p));
      // at the bottom the ring is full: show the up arrow without needing a hover
      btn.current?.classList.toggle("is-done", p > 0.995);
      setShown(max > 80 && window.scrollY > 8); // only re-renders when this flips
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // page height changes as images load and sections reveal
    const ro = new ResizeObserver(onScroll);
    ro.observe(document.body);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      ro.disconnect();
    };
  }, [pathname]);

  const r = size / 2 - 2;
  return (
    <span
      className="sp-slot"
      style={{ width: shown ? slot + (divider ? 9 : 0) : 0, opacity: shown ? 1 : 0 }}
      aria-hidden={!shown}
    >
      {divider && <span aria-hidden className="sp-div" />}
      <button
        ref={btn}
        type="button"
        className="sp-btn"
        aria-label="Back to top"
        tabIndex={shown ? 0 : -1}
        onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
        style={{ width: slot, height: slot }}
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }} aria-hidden>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--nav-border, var(--line))" strokeWidth="2" />
          <circle ref={ring} cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
        </svg>
        <svg className="sp-up" width="10" height="10" viewBox="0 0 10 10" aria-hidden>
          <path d="M5 8V2M2.5 4.5L5 2l2.5 2.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <style>{`
        .sp-slot { display: inline-flex; align-items: center; flex-shrink: 0; overflow: hidden; transition: width .35s cubic-bezier(.3,1.3,.5,1), opacity .25s ease; }
        .sp-div { margin: 0 4px; height: 20px; width: 1px; flex-shrink: 0; background: var(--nav-border, var(--line)); }
        .sp-btn { position: relative; flex-shrink: 0; display: grid; place-items: center; border-radius: 9999px; color: var(--ink); background: transparent; border: 0; cursor: pointer; transition: background-color .15s; }
        .sp-btn > * { grid-area: 1 / 1; }
        .sp-btn:hover { background: var(--nav-hover, var(--line)); }
        /* the up arrow appears inside the ring on hover, as a hint that it goes back to the top */
        .sp-up { opacity: 0; transform: translateY(2px); transition: opacity .15s, transform .15s; }
        .sp-btn:hover .sp-up, .sp-btn:focus-visible .sp-up, .sp-btn.is-done .sp-up { opacity: 1; transform: none; }
        @media (prefers-reduced-motion: reduce) { .sp-slot, .sp-up { transition: none; } }
      `}</style>
    </span>
  );
}
