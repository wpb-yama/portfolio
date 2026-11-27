"use client";

import articles from "@/data/articles";
import ArticleCard from "@/components/ArticleCard";
import Sidebar from "@/components/Sidebar";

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
      <Sidebar />
      {/* -mt-20 pulls the paper background up under the layout's top offset */}
      <main className="theme-paper min-h-screen -mt-20 pt-6 md:pl-[303px]">
        <div className="max-w-[1100px] mx-auto px-6 py-12">
          <h2 className="text-2xl font-bold text-ink tracking-tight" style={{ fontSize: 24, margin: "0 0 10px" }}>Writing &amp; Thinking</h2>
          <p style={{ fontSize: 14, color: "var(--ink-mute)", lineHeight: 1.5, margin: "0 0 20px" }}>
            Thoughts on product, technology, and building things.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pb-20">
            {sorted.map((article) => (
              <ArticleCard key={article.slug} article={article} heroHeight={180} variant="paper" />
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
