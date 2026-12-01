"use client";

import { useRef, useState } from "react";

/**
 * Wraps a list whose links carry data-preview="<image src>", and adds a preview column on the right:
 * hovering (or tabbing to) a row fades that row's image in. align="row" puts the image's top level with
 * the hovered row's top and slides it between rows; align="top" keeps it pinned at the top of the list.
 * `images` lists every src up front so they're all loaded and can cross-fade.
 * The preview is hidden on touch and small screens.
 */
export default function HoverPreviewList({ children, images, align = "top" }: { children: React.ReactNode; images: (string | undefined)[]; align?: "top" | "row" }) {
  const wrap = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);

  const pick = (e: React.SyntheticEvent) => {
    const link = (e.target as HTMLElement).closest<HTMLElement>("[data-preview]");
    const next = link?.dataset.preview ?? null;
    if (align === "row" && link && wrap.current && frame.current) {
      // the image's top lines up with the top of the hovered row (its hover tint)
      const y = Math.max(0, link.getBoundingClientRect().top - wrap.current.getBoundingClientRect().top);
      // appearing: jump straight to the row; already showing: slide to it
      frame.current.classList.toggle("no-slide", !active);
      frame.current.style.setProperty("--hp-y", `${y}px`);
    }
    if (next !== active) setActive(next);
  };

  return (
    <div ref={wrap} className="hp-wrap" onPointerOver={pick} onPointerLeave={() => setActive(null)} onFocus={pick} onBlur={() => setActive(null)}>
      <div className="hp-list">{children}</div>
      <aside className="hp-pane" aria-hidden>
        <div ref={frame} className={"hp-frame" + (active ? " is-on" : "")}>
          {[...new Set(images.filter((s): s is string => Boolean(s)))].map((src) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt="" className={src === active ? "is-on" : undefined} />
          ))}
        </div>
      </aside>
      <style>{`
        .hp-wrap { display: grid; grid-template-columns: minmax(0, 1fr); }
        .hp-pane { display: none; }
        @media (min-width: 900px) and (hover: hover) {
          .hp-wrap { grid-template-columns: minmax(0, 1fr) 260px; column-gap: 56px; }
          .hp-pane { display: block; position: relative; }
          .hp-frame { position: absolute; top: 0; left: 0; right: 0; aspect-ratio: 16 / 10; border-radius: 14px; overflow: hidden;
            background: var(--surface-strong); box-shadow: 0 18px 40px -22px rgba(0,0,0,.35);
            translate: 0 var(--hp-y, 0px); opacity: 0; scale: .96;
            transition: translate .45s cubic-bezier(.22,1,.36,1), opacity .25s ease, scale .35s cubic-bezier(.3,1.3,.5,1); }
          .hp-frame.no-slide { transition: opacity .25s ease, scale .35s cubic-bezier(.3,1.3,.5,1); }
          .hp-frame.is-on { opacity: 1; scale: 1; }
          .hp-frame img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block;
            opacity: 0; transition: opacity .25s ease; }
          .hp-frame img.is-on { opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) { .hp-frame { scale: 1 !important; transition: opacity .15s !important; } }
      `}</style>
    </div>
  );
}
