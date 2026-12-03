"use client";

import FrameLines, { FrameRule } from "@/components/FrameLines";
import { useRef, useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const items = [
  { image: "/images/speaking_worktrips/speaking-turkey.jpg",     caption: "Speaking in Antalya, Turkey" },
  { image: "/images/speaking_worktrips/conference-saopaulo.jpg", caption: "Conference in São Paulo, Brazil" },
  { image: "/images/speaking_worktrips/conference-london.jpg",   caption: "Conference in London, UK" },
  { image: "/images/speaking_worktrips/research-manila.jpg",     caption: "Research team, Manila" },
  { image: "/images/speaking_worktrips/team3.jpeg",              caption: "Maracanã in Rio, Brazil" },
  { image: "/images/speaking_worktrips/team4.jpeg",              caption: "Work trip in Antalya, Turkey" },
  { image: "/images/speaking_worktrips/team1.jpeg",              caption: "Client trip in Rio, Brazil" },
  { image: "/images/speaking_worktrips/team2.jpeg",              caption: "Work trip in Rio, Brazil" },
];

const GAP = 16;

export default function SpeakingResearch() {
  const ref = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(items.length);

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const card = el.children[0] as HTMLElement | undefined;
    if (!card) return;
    const step = card.offsetWidth + GAP;
    const perView = Math.max(1, Math.round((el.clientWidth + GAP) / step));
    setPages(Math.ceil(items.length / perView));
    setPage(Math.min(Math.ceil(items.length / perView) - 1, Math.round(el.scrollLeft / (step * perView))));
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const goTo = (p: number) => {
    const el = ref.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(pages - 1, p));
    const card = el.children[0] as HTMLElement;
    const step = card.offsetWidth + GAP;
    const perView = Math.max(1, Math.round((el.clientWidth + GAP) / step));
    el.scrollTo({ left: clamped * perView * step, behavior: "smooth" });
  };

  // Prev / next sit in the heading row, matching Testimonials
  const arrow: React.CSSProperties = {
    width: 26,
    height: 26,
    padding: 0,
    border: 0,
    borderRadius: 9999,
    background: "transparent",
    color: "var(--ink-soft)",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  };

  return (
    <section style={{ padding: "1.25rem 0 16px", position: "relative" }}>
      <FrameLines />
      <style>{`
        .sr-track { scrollbar-width: none; }
        .sr-track::-webkit-scrollbar { display: none; }
        .sr-card { flex: 0 0 calc((100% - ${GAP}px) / 2); }
        @media (min-width: 768px) { .sr-card { flex: 0 0 calc((100% - ${GAP * 3}px) / 4); } }
        .sr-nav button { transition: color .15s, background .15s; }
        .sr-nav button:hover { color: var(--ink) !important; background: var(--surface) !important; }
        .sr-nav button:disabled { opacity: .35; cursor: default; }
      `}</style>

      <div style={{ maxWidth: 864, margin: "0 auto", padding: "0 1.5rem" }}>
        <div className="flex items-center justify-between gap-3">
          {/* long title: allowed to wrap on mobile so it doesn't push the nav off-screen */}
          <h2 className="gp-h2" style={{ whiteSpace: "normal", minWidth: 0 }}>Speaking, research &amp; work trips</h2>
          <div className="sr-nav flex items-center gap-1" style={{ fontSize: 14, fontWeight: 500, color: "var(--ink-soft)" }}>
            <button type="button" aria-label="Previous photos" style={arrow} onClick={() => goTo(page - 1)} disabled={page === 0}>
              <ChevronLeft size={16} />
            </button>
            <span aria-live="polite" style={{ minWidth: "3.2em", textAlign: "center", fontVariantNumeric: "tabular-nums" }}>
              {page + 1} / {pages}
            </span>
            <button type="button" aria-label="Next photos" style={arrow} onClick={() => goTo(page + 1)} disabled={page >= pages - 1}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
        <FrameRule tight />

        <div
          ref={ref}
          className="sr-track"
          onScroll={measure}
          style={{ display: "flex", gap: GAP, overflowX: "auto", scrollSnapType: "x mandatory" }}
        >
          {items.map((item) => (
            <figure key={item.image} className="sr-card" style={{ margin: 0, scrollSnapAlign: "start" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt=""
                style={{ width: "100%", aspectRatio: "3 / 2", objectFit: "cover", display: "block", borderRadius: 22 }}
              />
              <figcaption style={{ fontSize: 14, color: "var(--ink)", marginTop: 12 }}>{item.caption}</figcaption>
            </figure>
          ))}
        </div>

      </div>
    </section>
  );
}
