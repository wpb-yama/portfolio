import FrameLines from "@/components/FrameLines";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import { getContributions, GITHUB_USER, type Contributions } from "@/lib/github";

const EMAIL = "wpb665@gmail.com";
// --home-* are set on the homepage only (Geist); other pages keep the fallbacks
const mono = "var(--gp-mono, 'Source Code Pro', ui-monospace, monospace)";
const links = [
  { href: "/projects", label: "Projects" },
  { href: "/playground", label: "Playground" },
  { href: "/writing", label: "Writing" },
  { href: "/about", label: "About" },
];

const WEEKS = 30; // weeks shown; older weeks clip off the left on narrow screens
const CELL = 12;
const GAP = 3;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LEVEL_OPACITY = [0, 0.3, 0.5, 0.75, 1];

function GithubIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

function GithubPanel({ data }: { data: Contributions }) {
  const weeks = data.weeks.slice(-WEEKS);
  // Label a column when its month differs from the previous column's
  const monthOf = (w: (typeof weeks)[number]) => {
    const d = w.find(Boolean);
    return d ? Number(d.date.slice(5, 7)) - 1 : -1;
  };
  const stats = [
    { value: data.total.toLocaleString("en-GB"), unit: "", label: "contributions in the last year" },
    { value: String(data.activeDays), unit: "", label: "active days" },
    { value: String(data.longestStreak), unit: data.longestStreak === 1 ? "day" : "days", label: "longest streak" },
  ];

  return (
    <div style={{ padding: 28, minWidth: 0 }}>
      <div className="flex items-center justify-between" style={{ marginBottom: 20 }}>
        <p className="flex items-center gap-2 lt-label" style={{ fontFamily: mono, fontSize: 14, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--ink-soft)", margin: 0 }}>
          <GithubIcon /> GitHub
        </p>
        <a href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noopener noreferrer" className="hover:opacity-70 transition-opacity" style={{ fontSize: 14, color: "var(--ink)", textDecoration: "none" }}>
          @{GITHUB_USER} <Arrow dir="up-right" />
        </a>
      </div>

      <div className="flex justify-between gap-4" style={{ marginBottom: 22 }}>
        {stats.map((s) => (
          <div key={s.label}>
            <p style={{ fontSize: 22, lineHeight: 1.1, color: "var(--ink)", margin: "0 0 4px" }}>
              {s.value}
              {s.unit && <span style={{ fontSize: 14, color: "var(--ink-soft)" }}> {s.unit}</span>}
            </p>
            <p style={{ fontSize: 12.5, lineHeight: 1.35, color: "var(--ink-mute)", margin: 0 }}>{s.label}</p>
          </div>
        ))}
      </div>

      <div className="flex" style={{ gap: 8 }}>
        {/* Weekday labels (Mon, Wed, Fri), offset by the month row */}
        <div style={{ display: "grid", gridTemplateRows: `14px repeat(7, ${CELL}px)`, rowGap: GAP, fontSize: 10.5, color: "var(--ink-mute)", flexShrink: 0 }}>
          {["", "", "Mon", "", "Wed", "", "Fri", ""].map((d, i) => (
            <span key={i} style={{ lineHeight: `${CELL}px` }}>{d}</span>
          ))}
        </div>
        <div className="flex justify-end" style={{ overflow: "hidden", flex: 1, minWidth: 0 }}>
          <div className="flex" style={{ gap: GAP, flexShrink: 0 }}>
            {weeks.map((w, i) => {
              const m = monthOf(w);
              const label = i > 0 && m !== monthOf(weeks[i - 1]) ? MONTHS[m] : "";
              return (
                <div key={i} style={{ display: "grid", gridTemplateColumns: `${CELL}px`, gridTemplateRows: `14px repeat(7, ${CELL}px)`, rowGap: GAP, width: CELL, flexShrink: 0 }}>
                  <span style={{ fontSize: 10.5, color: "var(--ink-mute)", whiteSpace: "nowrap", lineHeight: "12px" }}>{label}</span>
                  {w.map((d, j) =>
                    d ? (
                      <span
                        key={j}
                        title={`${d.count} contribution${d.count === 1 ? "" : "s"} on ${d.date}`}
                        style={{
                          borderRadius: 3,
                          background: d.level ? `color-mix(in srgb, var(--accent) ${LEVEL_OPACITY[d.level] * 100}%, var(--paper))` : "var(--line)",
                        }}
                      />
                    ) : (
                      <span key={j} />
                    ),
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default async function LetsTalk() {
  const data = await getContributions();
  return (
    <section style={{ padding: "1.25rem 0 16px", position: "relative" }}>
      <FrameLines bottom />
      <div style={{ maxWidth: 864, margin: "0 auto", padding: "0 1.5rem" }}>
        <div
          className="grid md:grid-cols-2"
          style={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 28, overflow: "hidden" }}
        >
          {/* Centred on mobile, where this sits stacked above the GitHub panel */}
          <div className="md:border-r text-center md:text-left" style={{ padding: 28, borderRightColor: "var(--line)" }}>
            <div className="mx-auto md:mx-0" style={{ width: 76, height: 76, borderRadius: "50%", overflow: "hidden", position: "relative", border: "2px solid var(--paper)", marginBottom: 16 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/about_carousel/will2.jpg" alt="Will Booth" style={{ position: "absolute", width: "250%", maxWidth: "none", left: "-72%", top: "-179%", display: "block" }} />
            </div>
            <p style={{ fontFamily: "var(--gp-display, AnthropicSerif, 'Anthropic Serif', var(--font-serif))", fontSize: 26, lineHeight: 1.2, margin: "0 0 16px", color: "var(--ink)" }}>
              Let&apos;s work together.
            </p>
            <div className="flex items-center justify-center md:justify-start gap-5">
              <a
                href={`mailto:${EMAIL}`}
                className="hover:opacity-80 transition-opacity"
                style={{ background: "var(--ink)", color: "var(--paper)", borderRadius: 9999, height: 28, padding: "0 14px", display: "inline-flex", alignItems: "center", fontSize: 12, fontWeight: 600 }}
              >
                Let&apos;s talk
              </a>
              <a href={`mailto:${EMAIL}`} aria-label="Email" className="hover:opacity-60 transition-opacity" style={{ color: "var(--ink)", display: "inline-flex" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
              </a>
              <a href="https://www.linkedin.com/in/wboothuk" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="hover:opacity-60 transition-opacity">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/linkedin.svg" alt="" width={16} height={16} />
              </a>
            </div>
            <p style={{ fontSize: 13, color: "var(--ink-soft)", margin: "16px 0 0" }}>
              Based in Manchester, UK
            </p>
          </div>
          {data ? (
            <div className="border-t md:border-t-0" style={{ borderTopColor: "var(--line)", minWidth: 0 }}>
              <GithubPanel data={data} />
            </div>
          ) : (
            // Fallback if GitHub can't be reached at build time
            <div className="hidden md:block" style={{ padding: 28 }}>
              <p style={{ fontFamily: mono, fontSize: 14, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--ink-soft)", margin: "0 0 10px" }}>
                Explore
              </p>
              <nav className="flex flex-col">
                {links.map(({ href, label }, i) => (
                  <Link
                    key={href}
                    href={href}
                    className="group flex items-center justify-between transition-colors hover:bg-[var(--line)]"
                    style={{ padding: "8px 12px", borderRadius: 10, fontSize: 16, color: "var(--ink)", borderBottom: i < links.length - 1 ? "1px solid var(--line)" : 0 }}
                  >
                    <span>{String(i + 1).padStart(2, "0")}. {label}</span>
                    <Arrow className="transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                ))}
              </nav>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
