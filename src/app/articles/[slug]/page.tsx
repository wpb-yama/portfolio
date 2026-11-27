import { notFound } from "next/navigation";
import articles, { type BodyBlock } from "@/data/articles";
import summaries from "@/data/summaries.json";
import TLDRWidget from "@/components/TLDRWidget";
import ArticleTOC, { type TOCItem } from "@/components/ArticleTOC";
import NextUp from "@/components/NextUp";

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
  return { title: `${article.title} — Will Booth` };
}

// ── Body renderer ──────────────────────────────────────────────────────────────

function renderBlock(block: BodyBlock, index: number, sectionNo?: number) {
  switch (block.type) {
    case "h2":
      return (
        <div key={index} className="mt-16 mb-5 scroll-mt-8" id={block.id}>
          {sectionNo !== undefined && (
            <p className="label-mono" style={{ margin: "0 0 12px" }}>{String(sectionNo).padStart(2, "0")}</p>
          )}
          <h2 style={{ fontSize: 22, fontWeight: 400, fontFamily: "var(--font-serif)", color: "var(--ink)", margin: 0, lineHeight: 1.2 }}>
            {block.text}
          </h2>
        </div>
      );
    case "h3":
      return (
        <h3
          key={index}
          id={block.id}
          className="text-[1.1rem] text-ink mt-8 mb-3 leading-snug scroll-mt-8"
        >
          {block.text}
        </h3>
      );
    case "p":
      return (
        <p key={index} className="text-[15px] text-ink-soft leading-[1.8] mb-5">
          {block.text}
        </p>
      );
    case "blockquote":
      return (
        <blockquote
          key={index}
          className="border-l-2 border-accent pl-5 my-6 text-[1.1rem] text-ink leading-snug italic font-serif"
        >
          {block.text}
        </blockquote>
      );
    case "ul":
      return (
        <ul key={index} className="my-5 flex flex-col gap-2">
          {block.items.map((item, i) => (
            <li key={i} className="flex items-start gap-3 text-[15px] text-ink-soft leading-[1.8]">
              <span className="mt-[10px] w-[5px] h-[5px] rounded-full bg-accent flex-shrink-0" />
              {item}
            </li>
          ))}
        </ul>
      );
    case "callout":
      return (
        <div
          key={index}
          className="my-6 flex gap-3 bg-surface border border-line rounded-2xl px-5 py-4"
        >
          <span className="text-[18px] flex-shrink-0 mt-[1px]">{block.icon}</span>
          <p className="text-[15px] text-ink-soft leading-[1.8]">{block.text}</p>
        </div>
      );
    case "image":
      return (
        <figure key={index} className="my-8">
          <img src={block.src} alt={block.alt} className="w-full rounded-2xl border border-line" />
          {block.caption && (
            <figcaption className="label-mono text-center mt-3">{block.caption}</figcaption>
          )}
        </figure>
      );
    default:
      return null;
  }
}

// ── Page ───────────────────────────────────────────────────────────────────────

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = articles.find((a) => a.slug === slug);
  if (!article || article.hidden) notFound();

  const bullets: string[] =
    (summaries as Record<string, string[]>)[slug] ?? [];

  const visible = articles.filter((a) => !a.hidden);
  const nextUp =
    visible.find((a) => article.relatedSlugs?.includes(a.slug)) ??
    visible[(visible.findIndex((a) => a.slug === slug) + 1) % visible.length];

  let sectionCount = 0;
  const toc: TOCItem[] = article.body
    .filter((b): b is Extract<BodyBlock, { type: "h2" }> => b.type === "h2")
    .map((b) => ({ id: b.id, text: b.text, level: 2 }));

  return (
    <>
      <ArticleTOC items={toc} backHref="/articles" backLabel="Articles" />
      {/* -mt-20 pulls the paper background up under the layout's top offset */}
      <div className="theme-paper min-h-screen -mt-20 pt-6 md:pl-[303px]">
      <div className="max-w-[1100px] mx-auto px-6 py-10">

        {/* ── Article header ────────────────────────────────────────────────── */}
        <div style={{ marginBottom: 40 }}>
          <div className="flex flex-wrap items-center gap-2" style={{ marginBottom: 16 }}>
            <span className="proj-tag">{article.category}</span>
            <span className="proj-tag">{article.date}</span>
            <span className="proj-tag">{article.readTime}</span>
          </div>
          <h1 className="text-2xl font-normal text-ink tracking-tight" style={{ fontSize: 24, margin: "0 0 10px" }}>
            {article.title}
          </h1>
          <p style={{ fontSize: 15, color: "var(--ink-mute)", lineHeight: 1.6, margin: "8px 0 0", maxWidth: 720 }}>
            {article.excerpt}
          </p>
        </div>

        {/* ── Hero image ────────────────────────────────────────────────────── */}
        {article.featuredImage && (
          <div style={{ maxWidth: 760, margin: "0 0 48px" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.featuredImage}
              alt={article.title}
              style={{ width: "100%", aspectRatio: "16 / 9", objectFit: article.thumbnailFit === "contain" ? "contain" : "cover", display: "block", borderRadius: 16, border: "1px solid var(--line)", background: "var(--surface)" }}
            />
          </div>
        )}

        {/* ── Content ───────────────────────────────────────────────────────── */}
        <div className="max-w-[720px]">
          {bullets.length > 0 && <TLDRWidget bullets={bullets} />}
          {article.body.map((block, i) => renderBlock(block, i, block.type === "h2" ? ++sectionCount : undefined))}
          <div className="mt-12 pt-6" style={{ borderTop: "1px solid var(--line)" }}>
            <p className="label-mono" style={{ margin: "0 0 10px" }}>Thanks for reading</p>
            <p className="text-[15px] leading-[1.8]" style={{ color: "var(--ink-soft)", margin: 0 }}>—Will</p>
          </div>
        </div>

        {/* ── Next up ──────────────────────────────────────────────────────── */}
        {nextUp && (
          <div className="mt-16">
            <NextUp href={`/articles/${nextUp.slug}`} title={nextUp.title} description={nextUp.excerpt} />
          </div>
        )}

      </div>
      </div>
    </>
  );
}
