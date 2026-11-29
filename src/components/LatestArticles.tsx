import Link from "next/link";

import articles from "@/data/articles";
import { categoryStyles, thumbnailMap } from "@/components/ArticleCard";

function parseDate(dateStr: string): Date {
  const parts = dateStr.trim().split(" ");
  if (parts.length === 2) return new Date(`${parts[0]} 1, ${parts[1]}`);
  if (parts.length === 3) return new Date(`${parts[1]} ${parts[0]}, ${parts[2]}`);
  return new Date(0);
}

const visibleArticles = articles.filter((a) => !a.hidden);
const total = visibleArticles.length;

const recent = [...visibleArticles]
  .sort((a, b) => parseDate(b.date).getTime() - parseDate(a.date).getTime())
  .slice(0, 3);

export default function LatestArticles() {
  return (
    <section style={{ padding: "3rem 0", background: "transparent" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 1.5rem" }}>

        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-2xl font-bold text-ink tracking-tight" style={{ margin: "0 0 10px" }}>Articles</h2>
            <p style={{ fontSize: 14, color: "var(--ink-mute)", margin: 0, lineHeight: 1.5 }}>
              Thoughts on product, technology, and building things
            </p>
          </div>
        </div>

        <div style={{ borderTop: "1px solid var(--line)" }}>
          {recent.map((article) => {
            const s = categoryStyles[article.category] ?? { heroBg: "#F3F4F6", color: "#9CA3AF" };
            const thumb = thumbnailMap[article.slug];
            return (
              <div key={article.slug} style={{ borderBottom: "1px solid var(--line)", padding: "6px 0" }}>
                <Link href={`/articles/${article.slug}`} className="block">
                  <div className="flex items-center gap-4 hover:bg-surface transition-colors" style={{ padding: "12px", borderRadius: 16 }}>
                    <div style={{ width: 52, height: 52, flexShrink: 0, borderRadius: 16, border: "1px solid var(--line)", padding: 4, background: "var(--surface)" }}>
                      <div style={{ width: "100%", height: "100%", borderRadius: 9, overflow: "hidden", backgroundColor: article.thumbnailBg ?? s.heroBg }}>
                        {article.featuredImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={article.featuredImage} alt={article.title} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                        ) : thumb ? thumb(s.color) : null}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <span style={{ fontFamily: "var(--font-serif)", fontSize: 18, fontWeight: 400, color: "var(--ink)" }}>{article.title}</span>
                      <p style={{ fontSize: 13, color: "var(--ink-soft)", margin: "2px 0 0", lineHeight: 1.4 }} className="line-clamp-1">{article.excerpt}</p>
                    </div>
                    <span className="flex-shrink-0 label-mono hidden md:inline" style={{ fontSize: 11 }}>{article.date}</span>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>

        <div style={{ display: "flex", justifyContent: "center", marginTop: 28 }}>
          <Link
            href="/articles"
            className="label-mono hover:bg-surface transition-colors"
            style={{ border: "1px solid var(--line)", borderRadius: 9999, padding: "10px 22px", fontSize: 11, color: "var(--ink-soft)", textDecoration: "none" }}
          >
            Open Articles ({total}) →
          </Link>
        </div>

      </div>
    </section>
  );
}
