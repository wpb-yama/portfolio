"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ChevronDown, X } from "lucide-react";
import projects from "@/data/projects";
import { labItems } from "@/data/labs";
import articles from "@/data/articles";
import Arrow from "@/components/Arrow";
import { geist } from "@/lib/fonts";
import ThemeToggle from "@/components/ThemeToggle";
import { BlueprintToggle } from "@/components/Blueprint";

type MenuItem = { href: string; title: string; image?: string };
const articleLabels: Record<string, string> = {
  "ai-pm-2026": "Using AI as a product manager",
  "acquire-churn-repeat": "Acquire. Churn. Repeat",
  "post-code-era": "The post-code era",
  "outcome-led-roadmaps": "Outcome-led roadmaps",
  "cricket-odds-ai": "Ball-by-ball cricket odds with AI",
};
const menus: Record<string, { all: string; items: MenuItem[] }> = {
  "/projects": {
    all: "All projects",
    items: projects.slice(0, 5).map((p: any) => ({ href: `/projects/${p.slug}`, title: p.title, image: p.cardImage })),
  },
  "/lab": {
    all: "All labs",
    items: labItems.slice(0, 5).map((l) => ({ href: `/lab/${l.slug}`, title: l.title, image: l.image })),
  },
  "/articles": {
    all: "All articles",
    items: articles.filter((a) => !a.hidden).slice(0, 5).map((a) => ({ href: `/articles/${a.slug}`, title: articleLabels[a.slug] ?? a.title, image: a.featuredImage })),
  },
};

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/lab", label: "Lab" },
  { href: "/articles", label: "Articles" },
  { href: "/about", label: "About" },
];

const GEIST_PAGES = ["/", "/about", "/lab", "/projects", "/articles"];
const GEIST_PREFIXES = ["/articles/", "/projects/", "/lab/"]; // article pages, case studies, lab write-ups

const EMAIL = "wpb665@gmail.com";
const mono = "'Source Code Pro', ui-monospace, monospace";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [hovered, setHovered] = useState<MenuItem | null>(null);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  }

  // Close on route change; lock page scroll while open
  useEffect(() => {
    setMobileOpen(false);
    setMenu(null);
  }, [pathname]);

  // Pages on the new design (Geist, dark mode, blueprint) — see .geist-page in globals.css
  const homeFont = GEIST_PAGES.includes(pathname) || GEIST_PREFIXES.some((p) => pathname.startsWith(p)) ? geist.className : "";

  const current = menu ? menus[menu]?.items.find((it) => it.href === pathname) ?? null : null;

  // /splendor-bot is embedded in an iframe on the RAG Splendor lab page
  if (pathname === "/welcome" || pathname === "/splendor-bot") return null;

  return (
    <>
      {/* Desktop: fade band behind the floating pill so scrolled text doesn't show around it */}
      <div
        aria-hidden
        className="hidden md:block fixed top-0 left-0 right-0 h-24 z-40 pointer-events-none transition-opacity duration-300"
        style={{ background: "linear-gradient(to bottom, var(--paper) 45%, color-mix(in srgb, var(--paper) 0%, transparent))", opacity: scrolled ? 1 : 0 }}
      />
      <header className={`fixed top-4 left-0 right-0 z-50 flex justify-center pointer-events-none ${homeFont}`}>
        {/* Desktop floating pill */}
        <div className="hidden md:block relative pointer-events-auto" onMouseLeave={() => setMenu(null)}>
        <nav
          className="flex items-center gap-1 px-2 py-2 rounded-full backdrop-blur-xl shadow-sm"
          style={{ background: "var(--nav-bg, color-mix(in srgb, var(--surface) 95%, transparent))", border: "1px solid var(--nav-border, var(--line))" }}
        >
          {navLinks.map(({ href, label }) => {
            const hasMenu = !!menus[href];
            const active = pathname === href || (hasMenu && pathname.startsWith(href + "/"));
            return (
              <Link
                key={href}
                href={href}
                onMouseEnter={() => { setMenu(hasMenu ? href : null); setHovered(null); }}
                className={`flex items-center gap-1 px-4 py-1.5 rounded-full text-sm font-medium transition-colors duration-150 ${
                  active
                    ? "bg-[var(--nav-active-bg,var(--ink))] text-[var(--nav-active-fg,var(--paper))]"
                    : menu === href
                      ? "bg-[var(--nav-hover,var(--line))] text-[var(--ink)]"
                      : "text-[var(--ink-mute)] hover:text-[var(--ink)] hover:bg-[var(--nav-hover,var(--line))]"
                }`}
                style={active ? { boxShadow: "var(--nav-active-ring, none)" } : undefined}
              >
                {label}
                {hasMenu && <ChevronDown size={13} style={{ transform: menu === href ? "rotate(180deg)" : undefined, transition: "transform .2s" }} />}
              </Link>
            );
          })}
          {/* Theme + blueprint toggles: only on pages styled for them (GEIST_PAGES) */}
          {homeFont && (
            <>
              <span aria-hidden className="mx-1 h-4 w-px shrink-0" style={{ background: "var(--nav-border, var(--line))" }} />
              <span onMouseEnter={() => setMenu(null)} className="flex gap-0.5">
                <ThemeToggle className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-mute)] hover:text-[var(--ink)] hover:bg-[var(--nav-hover,var(--line))] transition-colors" />
                <BlueprintToggle className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-mute)] hover:text-[var(--ink)] hover:bg-[var(--nav-hover,var(--line))] aria-pressed:text-[var(--ink)] aria-pressed:bg-[var(--nav-hover,var(--line))] transition-colors" />
              </span>
            </>
          )}
        </nav>
        {menu && menus[menu] && (
          <div className="absolute left-1/2 -translate-x-1/2" style={{ top: "100%", paddingTop: 8, width: 460 }}>
          <div
            className="flex gap-4"
            style={{ padding: 8, borderRadius: 24, background: "var(--nav-bg, var(--surface))", border: "1px solid var(--nav-border, var(--line))", boxShadow: "0 16px 40px rgba(0,0,0,0.14)" }}
          >
            <div className="flex-1 min-w-0">
              {menus[menu].items.map((it) => (
                <Link
                  key={it.href}
                  href={it.href}
                  onMouseEnter={() => setHovered(it)}
                  className="block truncate hover:bg-[var(--nav-hover,var(--line))] transition-colors"
                  style={{ padding: "9px 12px", borderRadius: 14, fontSize: 15, color: "var(--ink)", background: (hovered ?? current ?? menus[menu!].items[0])?.href === it.href ? "var(--nav-hover, var(--line))" : undefined }}
                >
                  {it.title}
                </Link>
              ))}
              <div style={{ borderTop: "1px solid var(--nav-border, var(--line))", margin: "6px 12px" }} />
              <Link href={menu} className="block hover:bg-[var(--nav-hover,var(--line))] transition-colors" style={{ padding: "9px 12px", borderRadius: 14, fontSize: 15, color: "var(--ink)" }}>
                {menus[menu].all} <Arrow />
              </Link>
            </div>
            {(() => {
              const shown = hovered ?? current ?? menus[menu].items[0];
              return shown?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={shown.image} alt="" style={{ width: 120, height: 120, objectFit: "cover", borderRadius: 16, border: "1px solid var(--nav-border, var(--line))", flexShrink: 0, alignSelf: "flex-start" }} />
              ) : null;
            })()}
          </div>
          </div>
        )}
        </div>
      </header>

      {/* Mobile: fixed bar at top, floating pill once scrolled */}
      <div
        className={`md:hidden fixed left-0 right-0 z-[80] transition-all duration-300 ${homeFont}`}
        style={{ top: scrolled ? 10 : 0, padding: scrolled ? "0 12px" : 0 }}
      >
        <div
          style={{
            borderRadius: scrolled ? 28 : 0,
            background: scrolled || mobileOpen ? "var(--nav-bg, color-mix(in srgb, var(--surface) 92%, transparent))" : "var(--paper)",
            backdropFilter: scrolled ? "blur(12px)" : undefined,
            borderTop: scrolled ? "1px solid var(--nav-border, var(--line))" : "1px solid transparent",
            borderLeft: scrolled ? "1px solid var(--nav-border, var(--line))" : "1px solid transparent",
            borderRight: scrolled ? "1px solid var(--nav-border, var(--line))" : "1px solid transparent",
            borderBottom: "1px solid var(--nav-border, var(--line))",
            boxShadow: scrolled ? "0 6px 20px rgba(0,0,0,0.12)" : "none",
            transition: "all .3s",
          }}
        >
          <div className="flex items-center justify-between" style={{ padding: "8px 16px", minHeight: 56 }}>
            <Link href="/" className="flex items-center gap-3" style={{ color: "var(--ink)", textDecoration: "none" }}>
              <span style={{ width: 36, height: 36, borderRadius: "50%", overflow: "hidden", border: "2px solid var(--paper)", display: "block", flexShrink: 0 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/about_carousel/will2.jpg" alt="Will Booth" style={{ width: "120%", height: "120%", objectFit: "cover", objectPosition: "20% 65%", marginTop: "-10%", display: "block" }} />
              </span>
              <span style={{ fontFamily: homeFont ? "inherit" : "AnthropicSerif, 'Anthropic Serif', var(--font-serif)", fontWeight: homeFont ? 500 : undefined, letterSpacing: homeFont ? "-0.02em" : undefined, fontSize: 20, lineHeight: 1, display: "block", paddingTop: 3 }}>Will Booth</span>
            </Link>
            <div className="flex items-center gap-1">
              {homeFont && (
                <>
                  <ThemeToggle size={20} className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--ink)]" />
                  <BlueprintToggle size={20} className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--ink)] aria-pressed:bg-[var(--nav-hover,var(--line))]" />
                </>
              )}
              <button
                onClick={() => setMobileOpen((o) => !o)}
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
                style={{ color: "var(--ink)", padding: 6 }}
              >
                {mobileOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
          {mobileOpen && (
            <div style={{ padding: "0 12px 12px" }}>
              <nav style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {navLinks.map(({ href, label }, i) => {
                  const active = pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
                  return (
                    <Link
                      key={href}
                      href={href}
                      className="flex items-center justify-between"
                      style={{ padding: "10px 12px", borderRadius: 12, fontSize: 16, color: active ? "var(--ink)" : "var(--ink-mute)", background: active ? "var(--nav-hover, var(--line))" : "transparent" }}
                    >
                      <span>{String(i + 1).padStart(2, "0")}. {label}</span>
                      <Arrow />
                    </Link>
                  );
                })}
              </nav>
              <button
                onClick={copyEmail}
                style={{ background: "var(--ink)", color: "var(--paper)", borderRadius: 9999, padding: "8px 16px", fontSize: 12.5, fontWeight: 600, border: 0, margin: "12px 12px 4px" }}
              >
                {copied ? "Copied" : "Copy my email"}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
