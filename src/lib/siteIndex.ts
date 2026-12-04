import projects from "@/data/projects";
import { listedLabs as labItems } from "@/data/labs";
import { visibleArticles, parseArticleDate } from "@/components/ArticleList";
import type { BodyBlock } from "@/data/articles";
import { abs } from "@/lib/site";

// Every public page, built from the same data the site renders, so sitemap.xml and llms.txt stay
// in step with it. Hidden articles and unlisted playground pages (not in data/labs.ts, or marked hidden there) are left out.

export type IndexEntry = { title: string; url: string; description: string; date?: Date };

type Project = { slug: string; title: string; description?: string; cardSummary?: string; season?: string };

export const sections: IndexEntry[] = [
  { title: "Home", url: abs("/"), description: "Overview: featured projects, playground, writing, experience and testimonials." },
  { title: "About", url: abs("/about"), description: "Background, the tools Will builds with, and speaking and research trips." },
  { title: "Projects", url: abs("/projects"), description: "Case studies of products Will has led in iGaming." },
  { title: "Playground", url: abs("/playground"), description: "Experiments, prototypes and side projects, mostly built with AI." },
  { title: "Writing", url: abs("/writing"), description: "Articles on product management, AI and building software." },
];

export const projectEntries: IndexEntry[] = (projects as Project[]).map((p) => ({
  title: p.title,
  url: abs(`/projects/${p.slug}`),
  description: p.description ?? p.cardSummary ?? "",
}));

export const labEntries: IndexEntry[] = labItems.map((l) => ({
  title: l.title,
  url: abs(`/playground/${l.slug}`),
  description: l.description,
}));

export const articleEntries: (IndexEntry & { date: Date; body: BodyBlock[] })[] = visibleArticles.map((a) => ({
  title: a.title,
  url: abs(`/writing/${a.slug}`),
  description: a.excerpt,
  date: parseArticleDate(a.date),
  body: a.body,
}));

/** An article body as Markdown, for llms-full.txt. */
export function bodyToMarkdown(body: BodyBlock[]): string {
  return body
    .map((b) => {
      switch (b.type) {
        case "h2": return `### ${b.text}`;
        case "h3": return `#### ${b.text}`;
        case "p": return b.text;
        case "blockquote": return `> ${b.text}`;
        case "ul": return b.items.map((i) => `- ${i}`).join("\n");
        case "callout": return `> ${b.text}`;
        case "image": return `![${b.alt}](${abs(b.src)})${b.caption ? `\n*${b.caption}*` : ""}`;
      }
    })
    .join("\n\n");
}
