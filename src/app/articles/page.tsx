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
          <p className="label-mono" style={{ marginBottom: 12 }}>Articles</p>
          <h1 style={{ fontSize: "clamp(2rem, 4vw, 2.75rem)", lineHeight: 1.15, margin: "0 0 12px" }}>
            <span style={{ color: "var(--accent)", marginRight: 10 }}>✳</span>Writing &amp; Thinking
          </h1>
          <p style={{ fontSize: 16, color: "var(--ink-soft)", margin: "0 0 40px" }}>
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
