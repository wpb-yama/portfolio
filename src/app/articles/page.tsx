"use client";

import articles from "@/data/articles";
import Link from "next/link";

function parseDate(dateStr: string): Date {
  const parts = dateStr.trim().split(" ");
  if (parts.length === 2) return new Date(`${parts[0]} 1, ${parts[1]}`);
  if (parts.length === 3) return new Date(`${parts[1]} ${parts[0]}, ${parts[2]}`);
  return new Date(0);
}

export default function ArticlesPage() {
  const sorted = [...articles]
    .filter((a) => !a.hidden)
    .sort((a, b) => parseDate(b.date).getTime() - parseDate(a.date).getTime());

  return (
    <>
      {/* -mt-20 pulls the paper background up under the layout's top offset */}
      <main className="theme-paper min-h-screen -mt-20 pt-6">
        <div className="max-w-[1100px] mx-auto px-6 py-12">
          <h2 className="text-2xl font-bold text-ink tracking-tight" style={{ fontSize: 24, margin: "0 0 10px" }}>Articles</h2>
          <p style={{ fontSize: 14, color: "var(--ink-mute)", lineHeight: 1.5, margin: "0 0 20px" }}>
            Thoughts on product, technology, and building things.
          </p>

          <div className="pb-20" style={{ borderTop: "1px solid var(--rule, rgba(128,128,128,0.25))" }}>
            {sorted.map((a) => (
              <Link
                key={a.slug}
                href={`/articles/${a.slug}`}
                className="block"
                style={{ padding: "28px 0", borderBottom: "1px solid var(--rule, rgba(128,128,128,0.25))" }}
              >
                <div className="flex items-center gap-2" style={{ fontSize: 13, color: "var(--ink-mute)", marginBottom: 12 }}>
                  <span style={{ width: 22, height: 22, borderRadius: "50%", overflow: "hidden", display: "inline-block", flexShrink: 0 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/images/about_carousel/will2.jpg" alt="Will Booth" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </span>
                  <span className="text-ink">Will Booth</span>
                  <span>· {a.date} · {a.readTime}{/read/i.test(a.readTime) ? "" : " read"}</span>
                </div>
                <h2 className="text-ink" style={{ fontFamily: "var(--font-serif)", fontSize: 20, fontWeight: 400, lineHeight: 1.25, margin: "0 0 8px" }}>
                  {a.title}
                </h2>
                <p style={{ fontSize: 14, color: "var(--ink-mute)", lineHeight: 1.5, margin: 0 }}>{a.excerpt}</p>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
