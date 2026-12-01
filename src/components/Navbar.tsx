"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Ellipsis, X, House, Briefcase, FlaskConical, Newspaper, User, Mail, Check, type LucideIcon } from "lucide-react";
import { geist } from "@/lib/fonts";
import ThemeToggle from "@/components/ThemeToggle";
import { BlueprintToggle } from "@/components/Blueprint";
import ScrollProgress from "@/components/ScrollProgress";

const navLinks: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/projects", label: "Projects", icon: Briefcase },
  { href: "/playground", label: "Playground", icon: FlaskConical },
  { href: "/writing", label: "Writing", icon: Newspaper },
  { href: "/about", label: "About", icon: User },
];

const GEIST_PAGES = ["/", "/about", "/playground", "/projects", "/writing"];
const GEIST_PREFIXES = ["/writing/", "/projects/", "/playground/"]; // article pages, case studies, lab write-ups

const EMAIL = "wpb665@gmail.com";
const mono = "'Source Code Pro', ui-monospace, monospace";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [copied, setCopied] = useState(false);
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
  }, [pathname]);

  // Pages on the new design (Geist, dark mode, blueprint) — see .geist-page in globals.css
  const homeFont = GEIST_PAGES.includes(pathname) || GEIST_PREFIXES.some((p) => pathname.startsWith(p)) ? geist.className : "";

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
        {/* Desktop floating pill: icons only, label appears as a tooltip on hover/focus */}
        <nav
          className="hidden md:flex pointer-events-auto items-center gap-1 p-1.5 rounded-full backdrop-blur-xl shadow-sm"
          style={{ background: "var(--nav-bg, color-mix(in srgb, var(--surface) 95%, transparent))", border: "1px solid var(--nav-border, var(--line))" }}
        >
          {navLinks.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
            return (
              <Link
                key={href}
                href={href}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className={`group relative flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-150 ${
                  active
                    ? "bg-[var(--nav-active-bg,var(--ink))] text-[var(--nav-active-fg,var(--paper))]"
                    : "text-[var(--ink-mute)] hover:text-[var(--ink)] hover:bg-[var(--nav-hover,var(--line))]"
                }`}
                style={active ? { boxShadow: "var(--nav-active-ring, none)" } : undefined}
              >
                <Icon size={19} strokeWidth={1.75} aria-hidden />
                <span
                  aria-hidden
                  className="pointer-events-none absolute top-full mt-2.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium opacity-0 -translate-y-0.5 transition-all duration-150 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0"
                  style={{ background: "var(--nav-bg, var(--surface))", color: "var(--ink)", border: "1px solid var(--nav-border, var(--line))", boxShadow: "0 6px 16px rgba(0,0,0,0.12)" }}
                >
                  {label}
                </span>
              </Link>
            );
          })}
          {/* Theme + blueprint toggles: only on pages styled for them (GEIST_PAGES) */}
          {homeFont && (
            <>
              <span aria-hidden className="mx-1 h-5 w-px shrink-0" style={{ background: "var(--nav-border, var(--line))" }} />
              <ThemeToggle size={18} className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--ink-mute)] hover:text-[var(--ink)] hover:bg-[var(--nav-hover,var(--line))] transition-colors" />
              <BlueprintToggle size={18} className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--ink-mute)] hover:text-[var(--ink)] hover:bg-[var(--nav-hover,var(--line))] aria-pressed:text-[var(--ink)] aria-pressed:bg-[var(--nav-hover,var(--line))] transition-colors" />
            </>
          )}
          <ScrollProgress divider />
        </nav>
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
          {/* Once scrolled, the floating pill is narrower: everything steps down a size so the name, page icons
              and progress ring all fit on a 360px phone (the name truncates as a last resort) */}
          <div className="flex items-center justify-between" style={{ padding: scrolled ? "6px 10px" : "8px 16px", minHeight: scrolled ? 48 : 56, gap: 8, transition: "padding .3s, min-height .3s" }}>
            <Link href="/" className="flex items-center" style={{ color: "var(--ink)", textDecoration: "none", gap: scrolled ? 8 : 12, minWidth: 0, transition: "gap .3s" }}>
              <span style={{ width: scrolled ? 30 : 36, height: scrolled ? 30 : 36, transition: "width .3s, height .3s", borderRadius: "50%", overflow: "hidden", border: "2px solid var(--paper)", display: "block", flexShrink: 0 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/about_carousel/will2.jpg" alt="Will Booth" style={{ width: "120%", height: "120%", objectFit: "cover", objectPosition: "20% 65%", marginTop: "-10%", display: "block" }} />
              </span>
              <span style={{ fontFamily: homeFont ? "inherit" : "AnthropicSerif, 'Anthropic Serif', var(--font-serif)", fontWeight: homeFont ? 500 : undefined, letterSpacing: homeFont ? "-0.02em" : undefined, fontSize: scrolled ? 16 : 20, lineHeight: 1.1, display: "block", paddingTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0, transition: "font-size .3s" }}>Will Booth</span>
            </Link>
            <div className="flex items-center shrink-0">
              {/* Page icons, as on desktop (the avatar and name are the Home link) */}
              <nav aria-label="Main" className="flex items-center">
                {navLinks.filter((l) => l.href !== "/").map(({ href, label, icon: Icon }) => {
                  const active = pathname === href || pathname.startsWith(href + "/");
                  return (
                    <Link
                      key={href}
                      href={href}
                      aria-label={label}
                      aria-current={active ? "page" : undefined}
                      className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                        active ? "bg-[var(--nav-active-bg,var(--ink))] text-[var(--nav-active-fg,var(--paper))]" : "text-[var(--ink-mute)] active:bg-[var(--nav-hover,var(--line))]"
                      }`}
                      style={active ? { boxShadow: "var(--nav-active-ring, none)" } : undefined}
                    >
                      <Icon size={18} strokeWidth={1.75} aria-hidden />
                    </Link>
                  );
                })}
              </nav>
              <ScrollProgress size={20} slot={32} />
              <button
                type="button"
                onClick={() => setMobileOpen((o) => !o)}
                aria-label={mobileOpen ? "Close menu" : "More options"}
                data-click-sound
                aria-expanded={mobileOpen}
                className="flex h-8 w-8 items-center justify-center rounded-full"
                style={{ color: "var(--ink)", background: mobileOpen ? "var(--nav-hover, var(--line))" : "transparent" }}
              >
                {mobileOpen ? <X size={20} /> : <Ellipsis size={20} />}
              </button>
            </div>
          </div>
          {mobileOpen && (
            // The less-used extras: display options and email, as rows in the desktop pill's style
            <div className="mnav" data-click-sound style={{ padding: "4px 10px 12px" }}>
              {homeFont && (
                <>
                  <ThemeToggle size={19} withLabel className="mnav-row" />
                  <BlueprintToggle size={19} withLabel className="mnav-row aria-pressed:text-[var(--ink)]" />
                  <span aria-hidden style={{ display: "block", height: 1, margin: "8px 14px", background: "var(--nav-border, var(--line))" }} />
                </>
              )}
              <button type="button" onClick={copyEmail} className="mnav-row" style={{ width: "100%" }}>
                {copied ? <Check size={19} strokeWidth={1.75} aria-hidden /> : <Mail size={19} strokeWidth={1.75} aria-hidden />}
                {copied ? "Copied to clipboard" : "Copy my email"}
              </button>
              <style>{`
                .mnav { animation: mnav-in .22s cubic-bezier(.2,.8,.3,1); }
                @keyframes mnav-in { from { opacity: 0; transform: translateY(-6px); } }
                .mnav-row { display: flex; width: 100%; align-items: center; gap: 12px; padding: 10px 14px; border-radius: 9999px;
                  font-size: 16px; font-weight: 500; letter-spacing: -0.01em; text-align: left; text-decoration: none;
                  color: var(--ink-mute); background: transparent; border: 0; cursor: pointer;
                  transition: background-color .15s, color .15s; -webkit-tap-highlight-color: transparent; }
                .mnav-row:active { background: var(--nav-hover, var(--line)); color: var(--ink); }
                .mnav-row.is-active { background: var(--nav-active-bg, var(--ink)); color: var(--nav-active-fg, var(--paper)); box-shadow: var(--nav-active-ring, none); }
                @media (prefers-reduced-motion: reduce) { .mnav { animation: none; } }
              `}</style>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
