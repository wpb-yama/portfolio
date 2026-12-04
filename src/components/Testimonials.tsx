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
  const [inView, setInView] = useState(false);

  // Autoplay only runs while the section is on screen, so it starts on page 1 when scrolled to
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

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
    if (!inView || paused || pages < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => goTo(page + 1 >= pages ? 0 : page + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pages, paused, inView]);

  // Prev / next sit in the heading row, where other sections keep their "All …" link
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
        .tm-track { scrollbar-width: none; }
        .tm-track::-webkit-scrollbar { display: none; }
        .tm-card { flex: 0 0 100%; }
        @media (min-width: 768px) { .tm-card { flex: 0 0 calc((100% - ${GAP * 2}px) / 3); } }
        /* Flat, like the rest of the page: a hairline on the left instead of a boxed card */
        .tm-card { margin: 0; scroll-snap-align: start; border-left: 1px solid var(--line); padding: 2px 0 2px 16px; display: flex; flex-direction: column; justify-content: space-between; gap: 16px; }
        .tm-quote { margin: 0; font-size: 15px; line-height: 1.6; color: var(--ink-soft); text-wrap: pretty; }
        .tm-av { width: 32px; flex: none; box-sizing: border-box; padding: 2px; border: 1px solid var(--line); border-radius: 7px; background: var(--surface); }
        .tm-av img { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 4px; }
        .tm-nav button { transition: color .15s, background .15s; }
        .tm-nav button:hover { color: var(--ink) !important; background: var(--surface) !important; }
        .tm-nav button:disabled { opacity: .35; cursor: default; }
      `}</style>

      <div
        style={{ maxWidth: 864, margin: "0 auto", padding: "0 1.5rem" }}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="gp-h2">What people say</h2>
          <div className="tm-nav flex items-center gap-1" style={{ fontSize: 14, fontWeight: 500, color: "var(--ink-soft)" }}>
            <button type="button" aria-label="Previous testimonials" style={arrow} onClick={() => goTo(page - 1)} disabled={page === 0}>
              <ChevronLeft size={16} />
            </button>
            <span aria-live="polite" style={{ minWidth: "3.2em", textAlign: "center", fontVariantNumeric: "tabular-nums" }}>
              {page + 1} / {pages}
            </span>
            <button type="button" aria-label="Next testimonials" style={arrow} onClick={() => goTo(page + 1)} disabled={page >= pages - 1}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
        <FrameRule tight />

        <div
          ref={ref}
          className="tm-track"
          onScroll={measure}
          style={{ display: "flex", gap: GAP, overflowX: "auto", scrollSnapType: "x mandatory" }}
        >
          {testimonials.map((t) => (
            <figure key={t.name} className="tm-card">
              <blockquote className="tm-quote">&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption className="flex items-center gap-3">
                <div className="tm-av">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={t.avatar} alt="" />
                </div>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 500, color: "var(--ink)", margin: 0 }}>{t.name}</p>
                  <p style={{ fontSize: 13, color: "var(--ink-mute)", margin: "1px 0 0" }}>
                    {t.role}, {t.company}
                  </p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
