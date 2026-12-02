"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Briefcase, FlaskConical, Newspaper, User, type LucideIcon } from "lucide-react";
import { geist } from "@/lib/fonts";
// Blueprint toggle hidden from the nav for now (re-add the import and the two buttons below to bring it back)
// import { BlueprintToggle } from "@/components/Blueprint";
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

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Pages on the new design (Geist, dark mode, blueprint) — see .geist-page in globals.css
  const homeFont = GEIST_PAGES.includes(pathname) || GEIST_PREFIXES.some((p) => pathname.startsWith(p)) ? geist.className : "";

  // /splendor-bot is embedded in an iframe on the RAG Splendor lab page
  if (pathname === "/splendor-bot") return null;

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
          {/* No theme toggle in the nav: the light/dark switch lives in the homepage hero (ProfileHero).
              Blueprint toggle is hidden too:
              <BlueprintToggle size={18} className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--ink-mute)] hover:text-[var(--ink)] hover:bg-[var(--nav-hover,var(--line))] aria-pressed:text-[var(--ink)] aria-pressed:bg-[var(--nav-hover,var(--line))] transition-colors" /> */}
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
            background: scrolled ?"var(--nav-bg, color-mix(in srgb, var(--surface) 92%, transparent))" : "var(--paper)",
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
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
