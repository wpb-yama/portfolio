import Link from "next/link";
import articles from "@/data/articles";
import HoverPreviewList from "@/components/HoverPreviewList";

/*
 * The one writing-row pattern, shared by /writing (grouped by year) and the
 * homepage's latest list: title, date underneath, no dividers; with a mouse,
 * the hovered article's image shows in a panel on the right (HoverPreviewList). Styles: .gp-row* / .gp-year* in globals.css.
 */

type Article = (typeof articles)[number];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Data dates look like "1 September 2026" (or "September 2026"). */
export function parseArticleDate(dateStr: string): Date {
  const parts = dateStr.trim().split(" ");
  if (parts.length === 2) return new Date(`${parts[0]} 1, ${parts[1]}`);
  if (parts.length === 3) return new Date(`${parts[1]} ${parts[0]}, ${parts[2]}`);
  return new Date(0);
}

/** Visible articles, newest first. */
export const visibleArticles: Article[] = articles
  .filter((a) => !a.hidden)
  .sort((a, b) => parseArticleDate(b.date).getTime() - parseArticleDate(a.date).getTime());

function shortDate(d: Date, withYear: boolean) {
  const s = `${d.getDate()} ${MONTHS[d.getMonth()]}`;
  return withYear ? `${s} ${d.getFullYear()}` : s;
}

function isoDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function ArticleRow({ article, withYear = false }: { article: Article; withYear?: boolean }) {
  const d = parseArticleDate(article.date);
  return (
    <li className="gp-row">
      <Link href={`/writing/${article.slug}`} className="gp-row-link" data-preview={article.featuredImage || undefined}>
        <span className="gp-h3">{article.title}</span>
        <time dateTime={isoDate(d)} className="gp-row-date">
          {shortDate(d, withYear)}
        </time>
      </Link>
    </li>
  );
}

/** /writing: the archive, with the year in the margin (a heading above each group on mobile). */
export function ArticlesByYear() {
  const years = new Map<number, Article[]>();
  for (const a of visibleArticles) {
    const y = parseArticleDate(a.date).getFullYear();
    years.set(y, [...(years.get(y) ?? []), a]);
  }
  return (
    <HoverPreviewList images={visibleArticles.map((a) => a.featuredImage)} align="row">
    <div className="gp-years">
      {[...years].map(([year, list]) => (
        <section key={year} className="gp-year" aria-labelledby={`y-${year}`}>
          <h2 id={`y-${year}`} className="gp-year-label">
            {year}
          </h2>
          <ul className="gp-rows">
            {list.map((a) => (
              <ArticleRow key={a.slug} article={a} />
            ))}
          </ul>
        </section>
      ))}
    </div>
    </HoverPreviewList>
  );
}
