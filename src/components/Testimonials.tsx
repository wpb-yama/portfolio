"use client";

import FrameLines, { FrameRule } from "@/components/FrameLines";
import { useRef, useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const testimonials = [
  {
    quote:
      "Will's strong ownership mindset and commercial awareness helped reduce delivery waste. He balances customer needs, technical constraints, and business goals exceptionally.",
    name: "Tsanislava Yordanova",
    role: "Senior Delivery Manager",
    company: "WA Technology",
    avatar: "/avatars/tsans.jfif",
  },
  {
    quote:
      "Will brings clarity to ambiguity & balances customer needs with realities. As an Engineering Manager, I value how you partner with us; not to build features, but to build the right things.",
    name: "Daryl Camilleri",
    role: "Engineering Manager",
    company: "WA Technology",
    avatar: "/avatars/daryl.jfif",
  },
  {
    quote:
      "Will has combined strategic clarity with an exceptional ability to execute, turning vision into measurable results. Any team would be fortunate to have a leader who cares as deeply.",
    name: "Dave Hickey",
    role: "CEO",
    company: "DaithiBet",
    avatar: "/avatars/DaveHickey.jfif",
  },
  {
    quote:
      "Working together over the years, through every high and low, you've continuously brought resilience and an unwavering commitment to building something meaningful.",
    name: "Joe Adair",
    role: "Senior Sales Manager",
    company: "Sporting Risk",
    avatar: "/avatars/joeadair.jfif",
  },
  {
    quote:
      "As a designer, you hope to work with people who have a vision, are driven to make a big impact, and who constantly push themselves to grow—and Will was certainly that.",
    name: "Eduardo de Souza",
    role: "Design Leader",
    company: "WA Technology",
    avatar: "/avatars/eduardodesouza.png",
  },
  {
    quote:
      "It was a pleasure working alongside Will. His commitment and reliability made him someone I could always count on.",
    name: "Andreia Barros",
    role: "Account Manager",
    company: "Playtech",
    avatar: "/avatars/andreiabarros.jfif",
  },
  {
    quote:
      "Working with Will made projects smoother and more efficient. His hard work and accountability never went unnoticed.",
    name: "Michael Stephen",
    role: "Head of Trading Ops",
    company: "Angstrom Sports",
    avatar: "/avatars/michaelstephen.jfif",
  },
  {
    quote:
      "Will has been the sole architect of the product from inception to launch. Defining the product, how it works end-to-end and collaborating effectively with all business stakeholders.",
    name: "Morgan Collins",
    role: "Head of Product",
    company: "WA Technology",
    avatar: "/avatars/morgancollins.png",
  },
  {
    quote:
      "It was a pleasure to manage and work alongside Will. His commitment and work ethic were unquestionable, and he was always someone I could rely on.",
    name: "Sean Bannister",
    role: "Head of Tax",
    company: "Edwin Coe LLP",
    avatar: "/avatars/seanbannister.jfif",
  },
  {
    quote:
      "Will was a fantastic teammate. He consistently delivered high-quality work and supported others whenever needed.",
    name: "Michael Graham",
    role: "Head of Tax",
    company: "Sanders Chartered Accountants",
    avatar: "/avatars/michaelgraham.jfif",
  },
  {
    quote:
      "Will was a fantastic team member to manage. His hard work and commitment never went unnoticed, and I could always count on him to deliver.",
    name: "Michael Phillips",
    role: "Head of Sportsbook & Casino",
    company: "BestOdds",
    avatar: "/avatars/michaelphillips.jfif",
  },
];

const GAP = 16;
const AUTOPLAY_MS = 5000;

export default function Testimonials() {
  const ref = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(testimonials.length);
  const [paused, setPaused] = useState(false);

  const perViewOf = (el: HTMLDivElement) => {
    const card = el.children[0] as HTMLElement;
    const step = card.offsetWidth + GAP;
    return { step, perView: Math.max(1, Math.round((el.clientWidth + GAP) / step)) };
  };

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el || !el.children[0]) return;
    const { step, perView } = perViewOf(el);
    const total = Math.ceil(testimonials.length / perView);
    setPages(total);
    setPage(Math.min(total - 1, Math.round(el.scrollLeft / (step * perView))));
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const goTo = (p: number) => {
    const el = ref.current;
    if (!el) return;
    const { step, perView } = perViewOf(el);
    const clamped = Math.max(0, Math.min(pages - 1, p));
    el.scrollTo({ left: clamped * perView * step, behavior: "smooth" });
  };

  // Next page every 5s, back to the start after the last. Pauses while hovered or focused and is
  // off for reduced motion. Re-arms on every page change, so a manual move restarts the clock.
  useEffect(() => {
    if (paused || pages < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => goTo(page + 1 >= pages ? 0 : page + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pages, paused]);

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
    <section style={{ padding: "1.25rem 0 16px", position: "relative" }}>
      <FrameLines />
      <style>{`
        .tm-track { scrollbar-width: none; }
        .tm-track::-webkit-scrollbar { display: none; }
        .tm-card { flex: 0 0 100%; }
        @media (min-width: 768px) { .tm-card { flex: 0 0 calc((100% - ${GAP * 2}px) / 3); } }
      `}</style>

      <div
        style={{ maxWidth: 864, margin: "0 auto", padding: "0 1.5rem" }}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <h2 className="gp-h2">What people say</h2>
        <FrameRule tight />

        <div
          ref={ref}
          className="tm-track"
          onScroll={measure}
          style={{ display: "flex", gap: GAP, overflowX: "auto", scrollSnapType: "x mandatory" }}
        >
          {testimonials.map((t) => (
            <figure
              key={t.name}
              className="tm-card"
              style={{
                margin: 0,
                scrollSnapAlign: "start",
                border: "1px solid var(--line)",
                borderRadius: 18,
                background: "var(--surface)",
                padding: 16,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 14,
              }}
            >
              <blockquote style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: "var(--ink)" }}>
                &ldquo;{t.quote}&rdquo;
              </blockquote>
              <figcaption className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={t.avatar}
                  alt=""
                  style={{ width: 28, height: 28, borderRadius: 9999, objectFit: "cover", flexShrink: 0 }}
                />
                <div>
                  <p style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)", margin: 0 }}>{t.name}</p>
                  <p style={{ fontSize: 12, color: "var(--ink-mute)", margin: "2px 0 0" }}>
                    {t.role}, {t.company}
                  </p>
                </div>
              </figcaption>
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
