import { notFound } from "next/navigation";
import Link from "next/link";
import articles, { type BodyBlock } from "@/data/articles";
import ArticleTOC, { type TOCItem } from "@/components/ArticleTOC";
import CopyLinkButton from "@/components/CopyLinkButton";
import Arrow from "@/components/Arrow";
import { ArticleRow } from "@/components/ArticleList";
import { BlueprintOverlay } from "@/components/Blueprint";
import { geist, geistMono } from "@/lib/fonts";
import { parseArticleDate } from "@/components/ArticleList";
import JsonLd from "@/components/JsonLd";
import { pageMeta, abs, OG_IMAGE } from "@/lib/site";

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// ── Static params ──────────────────────────────────────────────────────────────

export function generateStaticParams() {
  return articles.filter((a) => !a.hidden).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = articles.find((a) => a.slug === slug);
  if (!article) return {};
  return {
    title: `${article.title} — Will Booth`,
    // Description, canonical and share card: read by crawlers and link previews, not shown on the page
    ...pageMeta({
      title: article.title,
      description: article.excerpt,
      path: `/writing/${article.slug}`,
      image: article.featuredImage ?? OG_IMAGE,
      type: "article",
      publishedTime: ymd(parseArticleDate(article.date)),
    }),
  };
}

// ── Body renderer (styles: .gp-article in globals.css) ─────────────────────────

function renderBlock(block: BodyBlock, index: number, isLead: boolean) {
  switch (block.type) {
    case "h2":
      return (
        <h2 key={index} id={block.id} className="ga-h2">
          {block.text}
        </h2>
      );
    case "h3":
      return (
        <h3 key={index} id={block.id} className="ga-h3">
          {block.text}
        </h3>
      );
    case "p":
      return (
        <p key={index} className={isLead ? "ga-p ga-lead" : "ga-p"}>
          {block.text}
        </p>
      );
    case "blockquote":
      return (
        <blockquote key={index} className="ga-quote">
          {block.text}
        </blockquote>
      );
    case "ul":
      return (
        <ul key={index} className="ga-list">
          {block.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      );
    case "callout":
      return (
        <div key={index} className="ga-callout">
          <span aria-hidden>{block.icon}</span>
          <p>{block.text}</p>
        </div>
      );
    case "image":
      return (
        <figure key={index} className="ga-figure">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={block.src} alt={block.alt} />
          {block.caption && <figcaption>{block.caption}</figcaption>}
        </figure>
      );
    default:
      return null;
  }
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = articles.find((a) => a.slug === slug);
  if (!article || article.hidden) notFound();

  const visible = articles.filter((a) => !a.hidden);
  const nextUp =
    visible.find((a) => article.relatedSlugs?.includes(a.slug)) ??
    visible[(visible.findIndex((a) => a.slug === slug) + 1) % visible.length];

  const toc: TOCItem[] = article.body
    .filter((b): b is Extract<BodyBlock, { type: "h2" }> => b.type === "h2")
    .map((b) => ({ id: b.id, text: b.text, level: 2 }));

  // The first paragraph is set larger as the way in
  const leadIndex = article.body.findIndex((b) => b.type === "p");
  const readTime = `${article.readTime}${/read/i.test(article.readTime) ? "" : " read"}`;

  return (
    // -mt-20 pulls the paper background up under the layout's top offset
    <div className={`theme-paper geist-page gp-article ${geist.variable} ${geistMono.variable} min-h-screen -mt-20 pt-24`}>
      {/* Inside the page so the rail picks up the page's type */}
      <ArticleTOC
        items={toc}
        backHref="/writing"
        backLabel="All articles"
        next={nextUp ? { title: nextUp.title, href: `/writing/${nextUp.slug}` } : null}
        nextLabel="Next article"
      />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: article.title,
          description: article.excerpt,
          datePublished: ymd(parseArticleDate(article.date)),
          url: abs(`/writing/${article.slug}`),
          image: abs(article.featuredImage ?? OG_IMAGE),
          inLanguage: "en-GB",
          author: { "@id": abs("/#person") },
          publisher: { "@id": abs("/#person") },
        }}
      />
      <article className="ga-col">
        {/* ── Header ──────────────────────────────────────────────────────── */}
        <header className="ga-header">
          <Link href="/writing" className="ga-back">
            <Arrow dir="left" /> Writing
          </Link>
          <h1 className="ga-title">{article.title}</h1>
          <p className="ga-standfirst">{article.excerpt}</p>
          <div className="ga-byline">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/about_carousel/will2.jpg" alt="" />
            <div>
              <p className="ga-author">Will Booth</p>
              <p className="ga-meta">
                {article.date}, {readTime}
              </p>
            </div>
            <CopyLinkButton />
          </div>
        </header>

        {/* ── Hero image ──────────────────────────────────────────────────── */}
        {article.featuredImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={article.featuredImage}
            alt={article.title}
            className="ga-hero"
            style={{ objectFit: article.thumbnailFit === "contain" ? "contain" : "cover" }}
          />
        )}

        {/* ── Body ────────────────────────────────────────────────────────── */}
        <div className="ga-body">
          {article.body.map((block, i) => renderBlock(block, i, i === leadIndex))}
          <p className="ga-signoff">Thanks for reading.</p>
        </div>

        {/* ── Read next: same row as /writing ────────────────────────────── */}
        {nextUp && (
          <section className="ga-next" aria-labelledby="read-next">
            <h2 id="read-next" className="gp-h3">
              Read next
            </h2>
            <ul className="gp-rows">
              <ArticleRow article={nextUp} withYear />
            </ul>
          </section>
        )}
      </article>
      <BlueprintOverlay drawing="Article" />
    </div>
  );
}
