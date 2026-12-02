"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { labItems } from "@/data/labs";
import ArticleTOC, { type TOCItem } from "@/components/ArticleTOC";
import { BlueprintOverlay } from "@/components/Blueprint";
import { geist, geistMono } from "@/lib/fonts";

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// Paper-themed wrapper for every /lab page. The index brings its own layout;
// write-ups use the case-study design (.geist-page .gp-case), a contents rail
// built from their <h2>s, and a card for the next lab.
export default function LabShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isIndex = pathname === "/playground";
  const [items, setItems] = useState<TOCItem[]>([]);

  useEffect(() => {
    if (isIndex) return;
    // Read the rendered headings on the next frame, once the page's DOM is in place.
    const frame = requestAnimationFrame(() => {
    const heads = Array.from(document.querySelectorAll<HTMLElement>(".lab-shell h2:not([data-toc-skip])"));
    const used = new Set<string>();
    setItems(
      heads.map((h, i) => {
        let id = h.id || slugify(h.textContent ?? "") || `section-${i}`;
        while (used.has(id)) id += "-2";
        used.add(id);
        h.id = id;
        // Prefer the small section label above the heading ("The Question") over the heading itself
        const prev = h.previousElementSibling;
        const label = prev?.matches("p.label-mono, p[style*=\"Roobert\"]") ? prev.textContent?.trim() : "";
        return { id, text: h.dataset.toc || label || (h.textContent ?? ""), level: 2 as const };
      })
    );
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, isIndex]);

  const idx = labItems.findIndex((x) => pathname === `/playground/${x.slug}`);
  const next = idx >= 0 ? labItems[(idx + 1) % labItems.length] : null;
  const design = `geist-page gp-case ${geist.variable} ${geistMono.variable}`;

  // The index brings its own page (same layout as /projects and /writing); the
  // legacy .lab-shell rules would restyle its headings and double the top offset.
  if (isIndex) return <>{children}</>;
  // A lab's own product pages and apps (e.g. /playground/touchline/app) bring
  // their own full-screen design; only the write-up itself gets the shell.
  if (pathname.split("/").filter(Boolean).length > 2) return <>{children}</>;

  return (
    // -mt-20 pulls the paper background up under the layout's top offset
    <div className={`lab-shell theme-paper ${design} min-h-screen -mt-20 pt-24`}>
      {!isIndex && (
        <ArticleTOC
          key={pathname}
          items={items}
          backHref="/playground"
          backLabel="Playground"
          next={next ? { title: next.title, href: `/playground/${next.slug}` } : null}
          nextLabel="Next lab"
        />
      )}
      {children}
      {next && (
        <section className="cs-next lab-next max-w-[888px] mx-auto px-6 pb-20" aria-labelledby="next-lab">
          <h2 id="next-lab" className="gp-h3" data-toc-skip>
            Next lab
          </h2>
          <Link href={`/playground/${next.slug}`} className="proj-card is-link cs-next-card" style={{ textDecoration: "none" }}>
            <div className="proj-media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={next.image} alt="" />
            </div>
            <div className="cs-next-text">
              <span className="gp-h3">{next.title}</span>
              <span className="cs-next-desc">{next.description}</span>
            </div>
          </Link>
        </section>
      )}
      {!isIndex && <BlueprintOverlay drawing="Playground" />}
    </div>
  );
}
