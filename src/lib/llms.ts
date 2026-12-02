import { PERSON, SITE_DESCRIPTION, abs } from "@/lib/site";
import { sections, projectEntries, labEntries, articleEntries, bodyToMarkdown, type IndexEntry } from "@/lib/siteIndex";

// llms.txt (https://llmstxt.org): a Markdown guide to the site for AI agents. llms-full.txt adds
// the full text of every article. Both are built from the site's data at build time.

const fmtDate = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
const list = (entries: IndexEntry[]) =>
  entries.map((e) => `- [${e.title}](${e.url})${e.description ? `: ${e.description}` : ""}`).join("\n");

function header() {
  return `# ${PERSON.name}

> ${SITE_DESCRIPTION}

Currently ${PERSON.jobTitle} at ${PERSON.employer}, working with sportsbooks and casinos. Will has 8+ years of experience building and scaling digital products in iGaming, from early-stage start-ups to software used by millions; before iGaming, Will gave financial advice to high-net-worth clients at law firms and banks. Specialisms: using AI to personalise user journeys, building agentic systems that keep teams efficient, and shipping API-driven products built to scale.

## Contact

- Email: ${PERSON.email}
- LinkedIn: ${PERSON.linkedin}
- GitHub: ${PERSON.github}
- CV (PDF): ${abs("/cv.pdf")}

## Sections

${list(sections)}

## Projects

Product case studies: the problem, the approach, what shipped and the results.

${list(projectEntries)}

## Writing

${articleEntries.map((e) => `- [${e.title}](${e.url}) (${fmtDate(e.date)}): ${e.description}`).join("\n")}

## Playground

Experiments and prototypes, most built with Claude.

${list(labEntries)}
`;
}

export function llmsTxt() {
  return `${header()}
## Optional

- [Full text of every article](${abs("/llms-full.txt")})
- [Booth-chō](https://world.willbooth.dev): the portfolio as a pixel-art Japanese town (a game, not text)
- [Sitemap](${abs("/sitemap.xml")})
`;
}

export function llmsFullTxt() {
  const articles = articleEntries
    .map((e) => `## ${e.title}\n\n${fmtDate(e.date)} · ${e.url}\n\n${bodyToMarkdown(e.body)}`)
    .join("\n\n---\n\n");
  return `${header()}
---

# Articles

${articles}
`;
}

export const textResponse = (body: string) =>
  new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
