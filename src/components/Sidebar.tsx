"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Arrow from "@/components/Arrow";

const EMAIL = "wpb665@gmail.com";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/playground", label: "Playground" },
  { href: "/writing", label: "Articles" },
  { href: "/about", label: "About" },
];

export default function Sidebar() {
  const pathname = usePathname();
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

  return (
    <aside
      className="hidden md:flex fixed top-0 left-0 bottom-0 z-40 flex-col justify-between"
      style={{
        width: 303,
        background: "var(--surface)",
        borderRight: "1px solid var(--line)",
        padding: "40px 40px 24px",
        color: "var(--ink)",
      }}
    >
      <div>
        {/* Avatar */}
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            overflow: "hidden",
            border: "2px solid var(--paper)",
            marginBottom: 22,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/about_carousel/will2.jpg"
            alt="Will Booth"
            style={{ width: "120%", height: "120%", objectFit: "cover", objectPosition: "20% 65%", marginTop: "-10%", display: "block" }}
          />
        </div>

        {/* Headline */}
        <p
          style={{
            fontFamily: "AnthropicSerif, 'Anthropic Serif', var(--font-serif)",
            fontSize: 36,
            fontWeight: 400,
            lineHeight: 1.15,
            letterSpacing: "0",
            margin: "0 0 8px",
          }}
        >
          Will Booth
        </p>
        <p
          style={{
            fontFamily: "'Source Code Pro', ui-monospace, monospace",
            fontSize: 16,
            lineHeight: 1.5,
            textTransform: "uppercase",
            color: "var(--ink-soft)",
            margin: "0 0 8px",
          }}
        >
          Senior Product Manager
        </p>
        <p style={{ fontFamily: "var(--font-sans)", fontSize: 16, lineHeight: "24px", color: "var(--ink-soft)", margin: 0 }}>
          Leading with AI. Building products people love.
        </p>

        {/* Nav: plain list */}
        <div style={{ background: "var(--paper)", borderRadius: 16, padding: 12, marginTop: 24 }}>
          <p style={{ fontFamily: "'Source Code Pro', ui-monospace, monospace", fontSize: 14, textTransform: "uppercase", margin: "4px 8px 8px" }}>
            Explore
          </p>
          <nav style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {navLinks.map(({ href, label }, i) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className="group flex items-center justify-between transition-colors hover:text-ink hover:bg-[var(--line)]"
                  style={{
                    padding: "8px 12px",
                    borderRadius: 10,
                    fontSize: 16,
                    color: active ? "var(--ink)" : "var(--ink-mute)",
                    ...(active ? { background: "var(--line)" } : {}),
                  }}
                >
                  <span>
                    {String(i + 1).padStart(2, "0")}. {label}
                  </span>
                  <Arrow className="transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              );
            })}
          </nav>
        </div>

      </div>

      <div>
        {/* Copy email: expands on hover, click copies */}
        <div style={{ marginBottom: 24 }}>
        <button
          onClick={copyEmail}
          aria-label="Copy my email"
          className="group inline-flex items-center overflow-hidden whitespace-nowrap transition-all duration-300 w-[124px] hover:w-[226px] focus-visible:w-[226px]"
          style={{
            background: "var(--ink)",
            color: "var(--paper)",
            borderRadius: 9999,
            padding: "8px 16px",
            fontSize: 12.5,
            fontWeight: 600,
            cursor: "pointer",
            border: 0,
          }}
        >
          <span className="relative block w-full" style={{ height: 20 }}>
            <span className="absolute inset-0 flex items-center transition-opacity duration-200 group-hover:opacity-0 group-focus-visible:opacity-0">
              Copy my email
            </span>
            <span className="absolute inset-0 flex items-center justify-between gap-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
              <span>{EMAIL}</span>
              <span
                style={{
                  background: "rgba(255,255,255,0.14)",
                  borderRadius: 5,
                  padding: "2px 8px",
                  fontSize: 11,
                  fontWeight: 600,
                }}
              >
                {copied ? "Copied" : "Copy"}
              </span>
            </span>
          </span>
        </button>
        </div>

        {/* Footer: © left, LinkedIn centre, email right */}
        <div
          className="flex items-center justify-between"
          style={{ borderTop: "1px solid var(--line)", paddingTop: 16, fontSize: 12, color: "var(--ink-soft)" }}
        >
          <span>© 2026</span>
          <a
            href="https://www.linkedin.com/in/wboothuk"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="hover:opacity-60 transition-opacity"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/linkedin.svg" alt="" width={16} height={16} />
          </a>
          <a href={`mailto:${EMAIL}`} className="hover:text-ink transition-colors">
            {EMAIL}
          </a>
        </div>
      </div>
    </aside>
  );
}
