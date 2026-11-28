import Link from "next/link";

const EMAIL = "wpb665@gmail.com";
const mono = "'Source Code Pro', ui-monospace, monospace";
const links = [
  { href: "/projects", label: "Projects" },
  { href: "/lab", label: "Lab" },
  { href: "/articles", label: "Articles" },
  { href: "/about", label: "About" },
];

export default function LetsTalk() {
  return (
    <section style={{ padding: "2rem 0 3rem" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 1.5rem" }}>
        <div
          className="grid md:grid-cols-2"
          style={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 28, overflow: "hidden" }}
        >
          <div className="md:border-r" style={{ padding: 28, borderRightColor: "var(--line)" }}>
            <div style={{ width: 76, height: 76, borderRadius: "50%", overflow: "hidden", position: "relative", border: "2px solid var(--paper)", marginBottom: 16 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/about_carousel/will2.jpg" alt="Will Booth" style={{ position: "absolute", width: "250%", maxWidth: "none", left: "-72%", top: "-179%", display: "block" }} />
            </div>
            <p style={{ fontFamily: "AnthropicSerif, 'Anthropic Serif', var(--font-serif)", fontSize: 26, lineHeight: 1.2, margin: "0 0 16px", color: "var(--ink)" }}>
              Say hello! Let&apos;s work together.
            </p>
            <div className="flex items-center gap-5">
              <a
                href={`mailto:${EMAIL}`}
                className="hover:opacity-80 transition-opacity"
                style={{ background: "var(--ink)", color: "var(--paper)", borderRadius: 9999, height: 28, padding: "0 14px", display: "inline-flex", alignItems: "center", fontSize: 12, fontWeight: 600 }}
              >
                Let&apos;s talk
              </a>
              <a href="https://www.linkedin.com/in/wboothuk" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="hover:opacity-60 transition-opacity">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/linkedin.svg" alt="" width={16} height={16} />
              </a>
            </div>
            <p style={{ fontSize: 13, color: "var(--ink-soft)", margin: "16px 0 0" }}>
              United Kingdom · {EMAIL} · © 2026
            </p>
          </div>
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
                  <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
}
