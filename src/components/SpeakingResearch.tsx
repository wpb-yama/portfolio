"use client";

import FrameLines from "@/components/FrameLines";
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

  const arrow: React.CSSProperties = {
    width: 28,
    height: 28,
    borderRadius: 9999,
    border: "1px solid var(--line)",
    background: "var(--paper)",
    color: "var(--ink-mute)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  };

  return (
    <section className="gp-framed py-8">
      <FrameLines />
      <style>{`
        .sr-track { scrollbar-width: none; }
        .sr-track::-webkit-scrollbar { display: none; }
        .sr-card { flex: 0 0 calc((100% - ${GAP}px) / 2); }
        @media (min-width: 768px) { .sr-card { flex: 0 0 calc((100% - ${GAP * 3}px) / 4); } }
        /* beside the About page heading column there is room for three */
        @media (min-width: 900px) { .sr-card { flex: 0 0 calc((100% - ${GAP * 2}px) / 3); } }
      `}</style>

      <div className="max-w-[864px] mx-auto px-6 ab-grid">
        <h2 className="gp-h2" style={{ marginBottom: 20 }}>Speaking, research &amp; work trips</h2>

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

        <div className="flex items-center justify-center gap-3" style={{ marginTop: 20 }}>
          <button type="button" aria-label="Previous" style={arrow} onClick={() => goTo(page - 1)}>
            <ChevronLeft size={14} />
          </button>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: pages }).map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Page ${i + 1}`}
                onClick={() => goTo(i)}
                style={{
                  width: 6,
                  height: 6,
                  padding: 0,
                  border: 0,
                  borderRadius: 9999,
                  cursor: "pointer",
                  background: i === page ? "var(--ink)" : "var(--line)",
                }}
              />
            ))}
          </div>
          <button type="button" aria-label="Next" style={arrow} onClick={() => goTo(page + 1)}>
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}
