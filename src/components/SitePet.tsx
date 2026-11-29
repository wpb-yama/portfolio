"use client";

import { useEffect, useRef, useState } from "react";

const WOW = ["Woooow!", "Whoa, slow down!", "Wheeeee!", "Easy on the scroll!", "Where are we going?!", "Hold on tight!"];

const PHRASES = [
  "Ow!",
  "How rude!",
  "Stop that already!",
  "Hey, personal space!",
  "I'm working here!",
  "Rude. Going this way.",
  "Oi! That tickles!",
  "Not the face!",
];

/** Elements the pet can stand on. Add data-perch to anything else. */
const PERCH_SELECTOR = ".proj-card, [data-perch], article";
const SPEED = 46; // px per second
const TOP_LIMIT = 90; // don't climb under the navbar

/**
 * A small orange critter that walks along the bottom of the screen and,
 * as the page scrolls, stands and walks on top of cards.
 */
export default function SitePet() {
  const root = useRef<HTMLDivElement>(null);
  const hitRef = useRef<HTMLButtonElement>(null);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.display = "none";
      return;
    }

    const W = 44;
    const H = 56;
    let x = 80;
    let y = window.innerHeight; // viewport y of the pet's feet
    let vy = 0;
    let dir = 1;
    let pause = 0; // seconds left sitting
    let nextPause = 3 + Math.random() * 4;
    let last = performance.now();
    let raf = 0;
    let say: (list: string[]) => void = () => {};
    let lastScrollY = window.scrollY;
    let wowCooldown = 0;

    const surfaceAt = (cx: number) => {
      let best = window.innerHeight;
      document.querySelectorAll<HTMLElement>(PERCH_SELECTOR).forEach((n) => {
        const r = n.getBoundingClientRect();
        if (r.width < 120 || r.height < 60) return;
        if (cx < r.left + 6 || cx > r.right - 6) return;
        if (r.top < TOP_LIMIT || r.top > window.innerHeight - 24) return;
        // the lowest card top the pet could land on (never rise above current feet when falling)
        if (r.top < best) best = r.top;
      });
      return best;
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      // horizontal walking / sitting
      if (pause > 0) {
        pause -= dt;
        el.dataset.state = "sit";
      } else {
        el.dataset.state = "walk";
        x += dir * SPEED * dt;
        const max = window.innerWidth - W - 8;
        if (x < 8) { x = 8; dir = 1; }
        if (x > max) { x = max; dir = -1; }
        nextPause -= dt;
        if (nextPause <= 0) {
          pause = 1.5 + Math.random() * 2.5;
          nextPause = 4 + Math.random() * 6;
          if (Math.random() < 0.4) dir *= -1;
        }
      }

      // vertical: stick to the card he is on, fall (or hop up) otherwise
      const target = surfaceAt(x + W / 2);
      if (y > target + 1) {
        // hop up onto a card that has scrolled up into him
        // snap so he never sinks into the card as it scrolls up
        y = target;
        vy = 0;
      } else if (y < target - 1) {
        vy += 1800 * dt; // fall
        y = Math.min(target, y + vy * dt);
      } else {
        y = target;
        vy = 0;
      }

      // fast scrolling (or a big drop) makes him react
      const sy = window.scrollY;
      const scrollSpeed = Math.abs(sy - lastScrollY) / Math.max(dt, 0.001);
      lastScrollY = sy;
      wowCooldown -= dt;
      if (wowCooldown <= 0 && (scrollSpeed > 1600 || vy > 900)) {
        say(WOW);
        wowCooldown = 6;
      }

      el.style.transform = `translate3d(${x}px, ${y - H}px, 0)`;
      el.style.setProperty("--flip", String(dir));
      raf = requestAnimationFrame(tick);
    };

    const hit = hitRef.current;
    let bubbleTimer: ReturnType<typeof setTimeout>;
    let lastMsg = -1;
    say = (list) => {
      let n = Math.floor(Math.random() * list.length);
      if (n === lastMsg) n = (n + 1) % list.length;
      lastMsg = n;
      setMsg(list[n]);
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(() => setMsg(null), 1800);
    };
    // tapping: complain and walk the other way
    const onTap = () => {
      dir *= -1;
      pause = 0;
      nextPause = 4 + Math.random() * 6;
      say(PHRASES);
    };
    hit?.addEventListener("click", onTap);

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(bubbleTimer);
      hit?.removeEventListener("click", onTap);
    };
  }, []);

  return (
    <div
      ref={root}
      aria-hidden="true"
      data-state="walk"
      style={{ position: "fixed", left: 0, top: 0, width: 44, height: 56, zIndex: 70, pointerEvents: "none", willChange: "transform" }}
    >
      {msg && <div className="pet-bubble" role="status">{msg}</div>}
      <button ref={hitRef} type="button" className="pet-hit" aria-label="Poke the pet" />
      <div className="pet-flip">
        <div className="pet-body">
          <svg width="44" height="56" viewBox="0 0 44 56" fill="none" style={{ display: "block", overflow: "visible" }}>
            <ellipse cx="22" cy="54" rx="14" ry="1.8" fill="#242424" opacity="0.16" />
            <g className="pet-leg pet-leg-a"><rect x="11" y="42" width="8" height="10" rx="3" fill="#B85C3C" /></g>
            <g className="pet-leg pet-leg-b"><rect x="25" y="42" width="8" height="10" rx="3" fill="#B85C3C" /></g>
            <rect x="4" y="6" width="36" height="38" rx="9" fill="#D97757" />
            <rect x="4" y="6" width="36" height="3" rx="1.5" fill="#fff" opacity="0.18" />
            <g className="pet-eyes" fill="#2a1a14">
              <rect x="13" y="20" width="5" height="8" rx="2.5" />
              <rect x="26" y="20" width="5" height="8" rx="2.5" />
            </g>
          </svg>
        </div>
      </div>
      <style>{`
        .pet-flip { transform: scaleX(var(--flip, 1)); transform-origin: 50% 100%; }
        .pet-body { transform-origin: 50% 100%; }
        [data-state="walk"] .pet-body { animation: pet-bob .42s ease-in-out infinite; }
        [data-state="sit"] .pet-body { transform: scale(1.03, .95); transition: transform .25s; }
        .pet-hit { position: absolute; inset: -6px; z-index: 2; background: none; border: 0; padding: 0; cursor: pointer; pointer-events: auto; border-radius: 12px; }
        .pet-bubble { position: absolute; bottom: 100%; left: 50%; transform: translateX(-50%); margin-bottom: 6px; white-space: nowrap; background: #fff; color: #242424; border: 1px solid rgba(0,0,0,.2); border-radius: 12px; padding: 6px 11px; font: 600 13px/1.2 ui-sans-serif, system-ui, sans-serif; box-shadow: 0 4px 12px rgba(0,0,0,.15); pointer-events: none; animation: pet-pop .18s ease-out; }
        .pet-bubble::after { content: ""; position: absolute; top: 100%; left: 50%; margin-left: -5px; border: 5px solid transparent; border-top-color: #fff; }
        @keyframes pet-pop { from { opacity: 0; transform: translateX(-50%) scale(.85); } }
        .pet-leg { transform-box: fill-box; transform-origin: 50% 0; }
        [data-state="walk"] .pet-leg-a { animation: pet-step .42s ease-in-out infinite; }
        [data-state="walk"] .pet-leg-b { animation: pet-step .42s ease-in-out infinite reverse; }
        .pet-eyes { transform-box: fill-box; transform-origin: 50% 50%; animation: pet-blink 4.5s infinite; }
        @keyframes pet-bob { 50% { transform: translateY(-3px); } }
        @keyframes pet-step { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
        @keyframes pet-blink { 0%,94%,100% { transform: scaleY(1); } 97% { transform: scaleY(.1); } }
      `}</style>
    </div>
  );
}
