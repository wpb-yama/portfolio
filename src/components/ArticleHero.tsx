"use client";

import { type Article } from "@/data/articles";
import { categoryStyles, thumbnailMap } from "@/components/ArticleCard";

// Rounded hero banner for the top of an article page.
export default function ArticleHero({ article }: { article: Article }) {
  const s = categoryStyles[article.category] ?? { heroBg: "#F3F4F6", color: "#9CA3AF" };
  const thumb = thumbnailMap[article.slug];
  return (
    <div
      style={{
        height: "clamp(200px, 30vw, 360px)",
        backgroundColor: article.thumbnailBg ?? s.heroBg,
        borderRadius: 28,
        overflow: "hidden",
      }}
    >
      {article.featuredImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={article.featuredImage}
          alt={article.title}
          style={{ width: "100%", height: "100%", objectFit: article.thumbnailFit ?? "cover", display: "block" }}
        />
      ) : thumb ? thumb(s.color) : null}
    </div>
  );
}
