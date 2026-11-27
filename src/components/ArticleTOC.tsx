"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export type TOCItem = { id: string; text: string; level: 2 | 3 };

const mono = "'Source Code Pro', ui-monospace, monospace";

// Left rail for article pages: back link, table of contents, back to top.
export default function ArticleTOC({ items, backHref = "/", backLabel = "Home" }: { items: TOCItem[]; backHref?: string; backLabel?: string }) {
  const [active, setActive] = useState(items[0]?.id ?? "");

  useEffect(() => {
    if (!items.length) return;
    const observers: IntersectionObserver[] = [];
    items.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActive(id); },
        { rootMargin: "-30% 0px -60% 0px" }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, [items]);

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <aside
      className="hidden md:flex fixed top-0 left-0 bottom-0 z-40 flex-col justify-between"
      style={{ width: 303, background: "var(--surface)", borderRight: "1px solid var(--line)", padding: "40px 40px 24px" }}
    >
      <div>
        {/* Avatar: back to homepage */}
        <Link
          href="/"
          aria-label="Back to homepage"
          className="block hover:opacity-80 transition-opacity"
          style={{ width: 40, height: 40, borderRadius: "50%", overflow: "hidden", border: "2px solid var(--paper)", marginBottom: 22 }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/about_carousel/will2.jpg"
            alt="Will Booth"
            style={{ width: "120%", height: "120%", objectFit: "cover", objectPosition: "20% 65%", marginTop: "-10%", display: "block" }}
          />
        </Link>

        <Link
          href={backHref}
          className="hover:text-ink transition-colors"
          style={{ fontFamily: mono, fontSize: 14, textTransform: "uppercase", color: "var(--ink)" }}
        >
          ← {backLabel}
        </Link>

        {items.length > 0 && (
          <>
            <div style={{ background: "var(--paper)", borderRadius: 16, padding: 12, marginTop: 36 }}>
              <p style={{ fontFamily: mono, fontSize: 14, textTransform: "uppercase", margin: "4px 8px 8px" }}>
                Table of contents
              </p>
              <nav style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {items.map(({ id, text }, i) => {
                  const on = active === id;
                  return (
                    <a
                      key={id}
                      href={`#${id}`}
                      onClick={(e) => { e.preventDefault(); scrollTo(id); }}
                      className="group flex items-center justify-between gap-2 text-left transition-colors hover:text-ink hover:bg-[var(--line)]"
                      style={{
                        padding: "8px 12px",
                        borderRadius: 10,
                        fontFamily: "var(--font-sans)",
                        fontSize: 16,
                        color: on ? "var(--ink)" : "var(--ink-mute)",
                        ...(on ? { background: "var(--line)" } : {}),
                        border: 0,
                        cursor: "pointer",
                      }}
                    >
                      <span>
                        {String(i + 1).padStart(2, "0")}. {text}
                      </span>
                      <span className="transition-transform duration-200 group-hover:translate-x-1" style={{ flexShrink: 0 }}>→</span>
                    </a>
                  );
                })}
              </nav>
            </div>
          </>
        )}
      </div>

      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="hover:text-ink transition-colors text-left"
        style={{ fontFamily: mono, fontSize: 13, textTransform: "uppercase", color: "var(--ink-soft)", background: "none", border: 0, cursor: "pointer", padding: 0 }}
      >
        ↑ Back to top
      </button>
    </aside>
  );
}
