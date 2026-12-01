import Link from "next/link";

import { ArticleRow, visibleArticles } from "@/components/ArticleList";
import HoverPreviewList from "@/components/HoverPreviewList";

// Same row pattern as /writing; the year goes in the date here since there's no year column
const recent = visibleArticles.slice(0, 3);

export default function LatestArticles() {
  return (
    <section style={{ padding: "3rem 0", background: "transparent" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 1.5rem" }}>
        <div className="flex items-center justify-between gap-3 mb-5">
          <h2 className="gp-h2">Writing</h2>
          <Link href="/writing" className="gp-all">
            All writing ({visibleArticles.length})
          </Link>
        </div>

        <HoverPreviewList images={recent.map((a) => a.featuredImage)}>
        <ul className="gp-rows">
          {recent.map((article) => (
            <ArticleRow key={article.slug} article={article} withYear />
          ))}
        </ul>
        </HoverPreviewList>
      </div>
    </section>
  );
}
