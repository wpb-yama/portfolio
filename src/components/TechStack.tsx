import FrameLines, { FrameRule } from "@/components/FrameLines";

// Logos live in public/images/logos/tools (full colour where the brand has one).
// `mono` logos are black, so they flip to white in dark mode.
type Tool = { label: string; icon: string; mono?: boolean };

const tools: Tool[] = [
  { label: "Claude", icon: "/images/logos/tools/claude.svg" },
  { label: "Gemini AI", icon: "/images/logos/tools/gemini.svg" },
  { label: "Cursor", icon: "/images/logos/tools/cursor.svg", mono: true },
  { label: "Antigravity", icon: "/images/logos/tools/antigravity.svg" },
  { label: "v0", icon: "/images/logos/tools/v0.svg", mono: true },
  { label: "React", icon: "/images/logos/tools/react.svg" },
  { label: "Next.js", icon: "/images/logos/tools/nextjs.svg", mono: true },
  { label: "Node.js", icon: "/images/logos/tools/nodejs.svg" },
  { label: "shadcn/ui", icon: "/images/logos/tools/shadcn.svg", mono: true },
  { label: "SQL", icon: "/images/logos/tools/sql.svg", mono: true },
  { label: "GitHub", icon: "/images/logos/tools/github.svg", mono: true },
  { label: "Vercel", icon: "/images/logos/tools/vercel.svg", mono: true },
  { label: "AWS", icon: "/images/logos/tools/aws.svg" },
  { label: "Cloudflare", icon: "/images/logos/tools/cloudflare.svg" },
  { label: "Jira", icon: "/images/logos/tools/jira.svg" },
  { label: "Figma", icon: "/images/logos/tools/figma.svg" },
  { label: "NotebookLM", icon: "/images/logos/tools/notebooklm.svg", mono: true },
];

export default function TechStack() {
  return (
    <section style={{ padding: "1.25rem 0 16px", position: "relative" }}>
      <FrameLines />
      <style>{`
        .ts-pill { display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px 6px 10px; border: 1px solid var(--line); border-radius: 9999px; background: var(--surface); font-family: var(--font-mono); font-size: 13px; line-height: 1.2; color: var(--ink); white-space: nowrap; }
        .ts-pill img { width: 16px; height: 16px; object-fit: contain; flex-shrink: 0; }
        :root[data-theme="dark"] .geist-page .ts-mono { filter: invert(1); }
      `}</style>
      <div style={{ maxWidth: 864, margin: "0 auto", padding: "0 1.5rem" }}>
        <h2 className="gp-h2">Tech Stack</h2>
        <FrameRule tight />

        <ul className="flex flex-wrap" style={{ listStyle: "none", padding: 0, margin: 0, gap: 8 }}>
          {tools.map((t) => (
            <li key={t.label} className="ts-pill">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={t.icon} alt="" width={16} height={16} className={t.mono ? "ts-mono" : undefined} />
              {t.label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
