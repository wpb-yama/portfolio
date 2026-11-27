import Link from "next/link";

import articles from "@/data/articles";
import ArticleCard from "@/components/ArticleCard";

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
  .slice(0, 4);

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

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {recent.map((article) => (
            <ArticleCard key={article.slug} article={article} heroHeight={130} variant="paper" />
          ))}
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
