"use client";

import { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Arrow from "@/components/Arrow";

const DEST = "/";

// Deterministic PRNG so server and client render identical star positions
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Star = { x: number; y: number; size: number; delay: number };

function makeStars(count: number, seed: number, minSize: number, maxSize: number): Star[] {
  const rnd = mulberry32(seed);
  return Array.from({ length: count }, () => ({
    x: +(rnd() * 100).toFixed(2),
    y: +(rnd() * 100).toFixed(2),
    size: +(minSize + rnd() * (maxSize - minSize)).toFixed(2),
    delay: +(rnd() * 9).toFixed(2),
  }));
}

const glyphs = [
  { t: "⊹ ࣪ ˖", x: 12, y: 48, c: "#F4A6C0" },
  { t: "⋆.˚", x: 73, y: 82, c: "#7CC8C0" },
  { t: "˚.⋆", x: 84, y: 24, c: "#aba695" },
  { t: "✦", x: 22, y: 18, c: "#aba695" },
  { t: "⋆ ˚｡⋆", x: 58, y: 12, c: "#F4A6C0" },
  { t: "˖ ࣪ ⊹", x: 8, y: 80, c: "#aba695" },
];

export default function WelcomeIntro() {
  const router = useRouter();
  const busy = useRef(false);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const layers = useMemo(
    () => ({
      far: makeStars(70, 11, 1, 1.6),
      mid: makeStars(45, 23, 1.4, 2.2),
      near: makeStars(25, 37, 2, 3),
    }),
    []
  );

  // Custom glowing cursor (fine pointers only)
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = cursorRef.current;
    if (!el) return;
    document.documentElement.setAttribute("data-welcome-cursor-active", "");
    let raf = 0;
    let x = -100;
    let y = -100;
    const move = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;
      el.style.opacity = "1";
      el.dataset.mode = (e.target as HTMLElement)?.closest("a,button") ? "link" : "";
      if (!raf) {
        raf = requestAnimationFrame(() => {
          el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
          raf = 0;
        });
      }
    };
    window.addEventListener("mousemove", move);
    return () => {
      window.removeEventListener("mousemove", move);
      cancelAnimationFrame(raf);
      document.documentElement.removeAttribute("data-welcome-cursor-active");
    };
  }, []);

  // Occasional white shooting star: a glyph that streaks across the screen
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = rootRef.current;
    if (!root) return;
    let timer: ReturnType<typeof setTimeout>;

    function spawn() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      // sparkle head with a thin tapering trail behind it
      const el = document.createElement("span");
      el.className = "shooting-star";
      el.innerHTML = '<i class="shooting-star__trail"></i><i class="shooting-star__head"></i>';
      // mostly travels down-left (like the reference), sometimes down-right
      const toRight = Math.random() > 0.7;
      const startX = toRight ? Math.random() * w * 0.6 : w * 0.4 + Math.random() * w * 0.6;
      const startY = Math.random() * h * 0.4;
      const dx = (toRight ? 1 : -1) * (w * (0.5 + Math.random() * 0.4));
      const dy = h * (0.35 + Math.random() * 0.35);
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      el.style.left = `${startX}px`;
      el.style.top = `${startY}px`;
      el.style.setProperty("--shoot-dx", `${dx}px`);
      el.style.setProperty("--shoot-dy", `${dy}px`);
      el.style.setProperty("--shoot-angle", `${angle}deg`);
      el.style.setProperty("--shoot-duration", `${1.4 + Math.random() * 0.8}s`);
      root!.appendChild(el);
      el.addEventListener("animationend", () => el.remove());
      timer = setTimeout(spawn, 2500 + Math.random() * 3500);
    }

    timer = setTimeout(spawn, 1200);
    return () => clearTimeout(timer);
  }, []);

  async function enter() {
    if (busy.current) return;
    busy.current = true;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push(DEST);
      return;
    }

    const r = ctaRef.current?.getBoundingClientRect();
    const x = r ? r.left + r.width / 2 : window.innerWidth / 2;
    const y = r ? r.top + r.height / 2 : window.innerHeight / 2;

    const disc = document.createElement("div");
    disc.setAttribute("aria-hidden", "true");
    Object.assign(disc.style, {
      position: "fixed",
      left: `${x}px`,
      top: `${y}px`,
      width: "260vmax",
      height: "260vmax",
      marginLeft: "-130vmax",
      marginTop: "-130vmax",
      borderRadius: "50%",
      background: "var(--paper)",
      zIndex: "9999",
      pointerEvents: "none",
      transform: "scale(0.01)",
      willChange: "transform",
    });
    document.documentElement.appendChild(disc);

    try {
      await disc.animate(
        [{ transform: "scale(0.01)" }, { transform: "scale(1)" }],
        { duration: 1100, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" }
      ).finished;
    } catch {}

    router.push(DEST);

    // Wait for the new route to mount (this component unmounts), then fade the disc out
    const start = performance.now();
    while (window.location.pathname === "/welcome" && performance.now() - start < 3000) {
      await new Promise((res) => setTimeout(res, 50));
    }
    try {
      await disc.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 400,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards",
      }).finished;
    } catch {}
    disc.remove();
  }

  // Enter key triggers the CTA
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        enter();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={rootRef} className="welcome-root">
      {/* Starfield layers */}
      {(["far", "mid", "near"] as const).map((k) => (
        <div key={k} aria-hidden="true" className={`starfield starfield--${k}`}>
          {layers[k].map((s, i) => (
            <span
              key={i}
              className="star"
              style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }}
            />
          ))}
        </div>
      ))}

      {/* Glyph stars */}
      <div aria-hidden="true" className="welcome-glyphs">
        {glyphs.map((g) => (
          <span key={g.t} style={{ left: `${g.x}%`, top: `${g.y}%`, color: g.c }}>
            {g.t}
          </span>
        ))}
      </div>

      <main className="welcome-content">
        <p className="welcome-eyebrow">Welcome to</p>
        <h1 className="welcome-title">Will&apos;s World</h1>
        <Link
          ref={ctaRef}
          href={DEST}
          onClick={(e) => {
            e.preventDefault();
            enter();
          }}
          className="welcome-cta"
        >
          Explore <Arrow />
        </Link>
        <p className="welcome-sub">
          <strong>Building products</strong> people love. Why not <strong>explore?</strong>
        </p>
      </main>

      <div ref={cursorRef} className="welcome-cursor" aria-hidden="true">
        <span className="welcome-cursor__shape" />
      </div>
    </div>
  );
}
