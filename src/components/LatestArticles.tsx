import Link from "next/link";

import { ArticleRow, visibleArticles } from "@/components/ArticleList";

// Same row pattern as /articles; the year goes in the date here since there's no year column
const recent = visibleArticles.slice(0, 3);

export default function LatestArticles() {
  return (
    <section style={{ padding: "3rem 0", background: "transparent" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 1.5rem" }}>
        <div className="flex items-center justify-between gap-3 mb-5">
          <h2 className="gp-h2">Articles</h2>
          <Link href="/articles" className="gp-all hover:bg-surface transition-colors">
            All articles ({visibleArticles.length})
          </Link>
        </div>

        <ul className="gp-rows">
          {recent.map((article) => (
            <ArticleRow key={article.slug} article={article} withYear />
          ))}
        </ul>
      </div>
    </section>
  );
}
