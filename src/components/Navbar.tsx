"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, X } from "lucide-react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/lab", label: "Lab" },
  { href: "/articles", label: "Articles" },
  { href: "/about", label: "About" },
];

const EMAIL = "wpb665@gmail.com";
const mono = "'Source Code Pro', ui-monospace, monospace";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [copied, setCopied] = useState(false);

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
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  if (pathname === "/welcome") return null;

  return (
    <>
      <header className="fixed top-4 left-0 right-0 z-50 flex justify-center pointer-events-none">
        {/* Desktop floating pill */}
        <nav className={`${pathname === "/" || pathname.startsWith("/articles") || pathname.startsWith("/lab") || pathname.startsWith("/projects") || pathname === "/about" ? "hidden" : "hidden md:flex"} pointer-events-auto items-center gap-1 px-2 py-2 rounded-full bg-white/85 backdrop-blur-md border border-black/8 shadow-sm`}>
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors duration-150 ${
                pathname === href
                  ? "bg-[#1C1C1C] text-white"
                  : "text-[#888] hover:text-[#1C1C1C] hover:bg-black/5"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
      </header>

      {/* Mobile: left-edge tab */}
      <button
        onClick={() => setMobileOpen(true)}
        aria-label="Open menu"
        className="md:hidden fixed left-0 top-1/2 -translate-y-1/2 z-40 flex items-center justify-center"
        style={{
          width: 28,
          height: 48,
          background: "var(--surface)",
          border: "1px solid var(--line)",
          borderLeft: 0,
          borderRadius: "0 12px 12px 0",
          color: "var(--ink)",
          boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
        }}
      >
        <ChevronRight size={16} />
      </button>

      {/* Mobile: overlay */}
      <div
        onClick={() => setMobileOpen(false)}
        className={`md:hidden fixed inset-0 z-[60] bg-black/40 transition-opacity duration-300 ${
          mobileOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Mobile: drawer */}
      <aside
        aria-hidden={!mobileOpen}
        className={`md:hidden fixed top-0 left-0 bottom-0 z-[70] overflow-y-auto flex flex-col transition-transform duration-300 ease-out ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ width: "min(85vw, 320px)", background: "var(--surface)", padding: "28px 24px", color: "var(--ink)" }}
      >
        <button
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
          className="absolute top-5 right-5"
          style={{ color: "var(--ink-soft)" }}
        >
          <X size={22} />
        </button>

        <p style={{ fontFamily: "AnthropicSerif, 'Anthropic Serif', var(--font-serif)", fontSize: 34, lineHeight: 1.15, margin: "40px 0 8px" }}>
          Will Booth
        </p>
        <p style={{ fontFamily: mono, fontSize: 14, textTransform: "uppercase", color: "var(--ink-soft)", margin: "0 0 8px" }}>
          Senior Product Manager
        </p>
        <p style={{ fontSize: 16, lineHeight: "24px", color: "var(--ink-soft)", margin: "0 0 24px" }}>
          Leading with AI. Building products people love.
        </p>

        <div style={{ background: "var(--paper)", borderRadius: 16, padding: 12 }}>
          <p style={{ fontFamily: mono, fontSize: 14, textTransform: "uppercase", margin: "4px 8px 8px" }}>Explore</p>
          {navLinks.map(({ href, label }, i) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between"
                style={{
                  padding: "8px 12px",
                  borderRadius: 10,
                  fontSize: 16,
                  color: active ? "var(--ink)" : "var(--ink-mute)",
                  background: active ? "var(--line)" : "transparent",
                }}
              >
                <span>
                  {String(i + 1).padStart(2, "0")}. {label}
                </span>
                <span>→</span>
              </Link>
            );
          })}
        </div>

        <div style={{ flex: 1, minHeight: 24 }} />

        <button
          onClick={copyEmail}
          aria-label="Copy my email"
          style={{
            background: "var(--ink)",
            color: "var(--paper)",
            borderRadius: 9999,
            padding: "8px 16px",
            fontSize: 12.5,
            fontWeight: 600,
            border: 0,
            marginBottom: 24,
            alignSelf: "flex-start",
          }}
        >
          {copied ? "Copied" : "Copy my email"}
        </button>

        <div
          className="flex items-center justify-between"
          style={{ borderTop: "1px solid var(--line)", paddingTop: 16, fontSize: 12, color: "var(--ink-soft)" }}
        >
          <span>© 2026</span>
          <a href="https://www.linkedin.com/in/wboothuk" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/linkedin.svg" alt="" width={16} height={16} />
          </a>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </div>
      </aside>
    </>
  );
}
