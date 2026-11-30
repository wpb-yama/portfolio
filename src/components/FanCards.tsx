import type { CSSProperties } from "react";

export type FanCard = { src: string; alt: string; caption?: string; position?: string };

// A hand of photo cards that spreads out from a stacked pile on page load, then lifts a card on hover
// and shows its caption underneath. Pure CSS: each card's place in the fan comes from --i (its offset
// from the middle card), so it works for any number of cards and needs no client JavaScript.
export default function FanCards({ cards, className }: { cards: FanCard[]; className?: string }) {
  const mid = (cards.length - 1) / 2;
  return (
    <div className={`fan ${className ?? ""}`} role="list" aria-label="Photos">
      <style>{`
        .fan { --card-w: 220px; --step: 165px; --rot: 9deg; --arc: 12px;
          position: relative; height: calc(var(--card-w) * 4 / 3 + 130px); display: flex; justify-content: center; }
        @media (max-width: 640px) { .fan { --card-w: 128px; --step: 50px; --rot: 8deg; --arc: 7px; height: calc(var(--card-w) * 4 / 3 + 96px); } }

        /* Final place in the fan; the opening animation starts every card from the same centred pile */
        .fan-slot { position: absolute; top: 12px; width: var(--card-w); aspect-ratio: 3 / 4; will-change: transform;
          transform: translateX(calc(var(--i) * var(--step))) translateY(calc(var(--i) * var(--i) * var(--arc))) rotate(calc(var(--i) * var(--rot)));
          animation: fan-open 1.1s cubic-bezier(.22, 1, .36, 1) both; animation-delay: calc(200ms + var(--d) * 70ms); }
        @keyframes fan-open {
          0% { transform: translateY(36px) rotate(calc(var(--i) * 1.5deg)) scale(.92); opacity: 0; }
          18% { opacity: 1; }
        }
        .fan-slot:hover { z-index: 50 !important; }

        .fan-card { width: 100%; height: 100%; border-radius: 18px; overflow: hidden; background: var(--surface);
          border: 6px solid #fff; box-shadow: 0 14px 34px rgba(0, 0, 0, .16), 0 2px 6px rgba(0, 0, 0, .08);
          transition: transform .35s cubic-bezier(.22, 1, .36, 1), box-shadow .35s ease; }
        .fan-slot:hover .fan-card { transform: translateY(-16px) scale(1.04); box-shadow: 0 24px 48px rgba(0, 0, 0, .22), 0 4px 10px rgba(0, 0, 0, .1); }
        .fan-card img { width: 100%; height: 100%; object-fit: cover; display: block; }

        /* Caption sits below the card, counter-rotated so it reads level, and never covers a photo */
        .fan-cap { position: absolute; left: 50%; top: calc(100% + 14px); white-space: nowrap; pointer-events: none;
          transform: translateX(-50%) rotate(calc(var(--i) * var(--rot) * -1)) translateY(-4px); opacity: 0;
          transition: opacity .25s ease, transform .3s cubic-bezier(.22, 1, .36, 1);
          background: var(--ink); color: var(--paper); font-size: 13px; font-weight: 500; line-height: 1;
          padding: 8px 12px; border-radius: 999px; box-shadow: 0 8px 20px rgba(0, 0, 0, .18); }
        .fan-slot:hover .fan-cap { opacity: 1; transform: translateX(-50%) rotate(calc(var(--i) * var(--rot) * -1)) translateY(0); }

        @media (prefers-reduced-motion: reduce) { .fan-slot { animation: none; } .fan-card, .fan-cap { transition: none; } }
      `}</style>
      {cards.map((c, i) => (
        <div key={c.src} role="listitem" className="fan-slot"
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
