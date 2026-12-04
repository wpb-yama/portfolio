import type { CSSProperties } from "react";

export type FanCard = { src: string; alt: string; caption?: string; position?: string };

// A hand of photo cards that spreads out from a stacked pile on page load, then lifts a card on hover
// (or focuses it, by keyboard or tap) and shows its caption underneath. Pure CSS: each card's place in the fan comes from --i (its offset
// from the middle card), so it works for any number of cards and needs no client JavaScript.
export default function FanCards({ cards, className, size = "md" }: { cards: FanCard[]; className?: string; size?: "md" | "sm" }) {
  const mid = (cards.length - 1) / 2;
  return (
    <div className={`fan ${size === "sm" ? "fan-sm" : ""} ${className ?? ""}`} role="list" aria-label="Photos">
      <style>{`
        /* --step shrinks on mid-width screens so the five cards never run past the page edge */
        .fan { --card-w: 220px; --step: clamp(90px, calc((100vw - 48px - var(--card-w)) / 4.6), 165px); --rot: 9deg; --arc: 12px;
          position: relative; height: calc(var(--card-w) * 4 / 3 + 130px); display: flex; justify-content: center; }
        @media (max-width: 640px) { .fan { --card-w: 128px; --step: 50px; --rot: 8deg; --arc: 7px; height: calc(var(--card-w) * 4 / 3 + 96px); } }
        /* Small fan, for use inside a text column */
        .fan.fan-sm { --card-w: 150px; --step: 88px; --rot: 8deg; --arc: 8px; height: calc(var(--card-w) * 4 / 3 + 90px); }
        @media (max-width: 640px) { .fan.fan-sm { --card-w: 96px; --step: 44px; --rot: 7deg; --arc: 5px; height: calc(var(--card-w) * 4 / 3 + 72px); } }
        .fan-sm .fan-card { border-width: 4px; border-radius: 12px; }
        .fan-sm .fan-slot:hover .fan-card, .fan-sm .fan-slot:focus .fan-card { transform: translateY(-10px) scale(1.04); }

        /* Final place in the fan; the opening animation starts every card from the same centred pile */
        .fan-slot { position: absolute; top: 12px; width: var(--card-w); aspect-ratio: 3 / 4; will-change: transform;
          transform: translateX(calc(var(--i) * var(--step))) translateY(calc(var(--i) * var(--i) * var(--arc))) rotate(calc(var(--i) * var(--rot)));
          animation: fan-open 1.1s cubic-bezier(.22, 1, .36, 1) both; animation-delay: calc(200ms + var(--d) * 70ms); }
        @keyframes fan-open {
          0% { transform: translateY(36px) rotate(calc(var(--i) * 1.5deg)) scale(.92); opacity: 0; }
          18% { opacity: 1; }
        }
        .fan-slot:hover, .fan-slot:focus { z-index: 50 !important; }
        .fan-slot { outline: none; }

        .fan-card { width: 100%; height: 100%; border-radius: 18px; overflow: hidden; background: var(--surface);
          border: 6px solid #fff; box-shadow: 0 14px 34px rgba(0, 0, 0, .16), 0 2px 6px rgba(0, 0, 0, .08);
          transition: transform .35s cubic-bezier(.22, 1, .36, 1), box-shadow .35s ease; }
        .fan-slot:focus-visible .fan-card { outline: 2px solid var(--ink); outline-offset: 3px; }
        .fan-slot:hover .fan-card, .fan-slot:focus .fan-card { transform: translateY(-16px) scale(1.04); box-shadow: 0 24px 48px rgba(0, 0, 0, .22), 0 4px 10px rgba(0, 0, 0, .1); }
        .fan-card img { width: 100%; height: 100%; object-fit: cover; display: block; }
        /* Pure white frames glare on the dark page */
        :root[data-theme="dark"] .fan-card { border-color: #d9d3c8; }

        /* Caption sits below the card, counter-rotated so it reads level, and never covers a photo */
        .fan-cap { position: absolute; left: 50%; top: calc(100% + 14px); white-space: nowrap; pointer-events: none;
          transform: translateX(-50%) rotate(calc(var(--i) * var(--rot) * -1)) translateY(-4px); opacity: 0;
          transition: opacity .25s ease, transform .3s cubic-bezier(.22, 1, .36, 1);
          background: var(--ink); color: var(--paper); font-size: 13px; font-weight: 500; line-height: 1;
          padding: 8px 12px; border-radius: 999px; box-shadow: 0 8px 20px rgba(0, 0, 0, .18); }
        .fan-slot:hover .fan-cap, .fan-slot:focus .fan-cap { opacity: 1; transform: translateX(-50%) rotate(calc(var(--i) * var(--rot) * -1)) translateY(0); }

        @media (prefers-reduced-motion: reduce) { .fan-slot { animation: none; } .fan-card, .fan-cap { transition: none; } }
      `}</style>
      {cards.map((c, i) => (
        <div key={c.src} role="listitem" className="fan-slot" tabIndex={0}
          style={{ "--i": i - mid, "--d": Math.abs(i - mid), zIndex: i + 1 } as CSSProperties}>
          <div className="fan-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.src} alt={c.alt} style={{ objectPosition: c.position ?? "center" }} decoding="async" />
          </div>
          {c.caption && <span className="fan-cap" aria-hidden>{c.caption}</span>}
        </div>
      ))}
    </div>
  );
}
