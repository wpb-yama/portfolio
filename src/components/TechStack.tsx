// Logos live in public/images/logos/tools (full colour where the brand has one).
// `mono` logos are black, so they flip to white in dark mode.
type Tool = { label: string; icon: string; mono?: boolean };

const groups: { title: string; tools: Tool[] }[] = [
  {
    title: "Build",
    tools: [
      { label: "Claude", icon: "/images/logos/tools/claude.svg" },
      { label: "Cursor", icon: "/images/logos/tools/cursor.svg", mono: true },
      { label: "v0", icon: "/images/logos/tools/v0.svg", mono: true },
      { label: "GitHub", icon: "/images/logos/tools/github.svg", mono: true },
      { label: "Vercel", icon: "/images/logos/tools/vercel.svg", mono: true },
    ],
  },
  {
    title: "Plan and design",
    tools: [
      { label: "Jira", icon: "/images/logos/tools/jira.svg" },
      { label: "Figma", icon: "/images/logos/tools/figma.svg" },
      { label: "NotebookLM", icon: "/images/logos/tools/notebooklm.svg", mono: true },
    ],
  },
];

export default function TechStack() {
  return (
    <section className="py-8">
      <style>{`
        .ts-pill { display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px 6px 10px; border: 1px solid var(--line); border-radius: 9999px; background: var(--surface); font-family: var(--font-mono); font-size: 13px; line-height: 1.2; color: var(--ink); white-space: nowrap; }
        .ts-pill img { width: 16px; height: 16px; object-fit: contain; flex-shrink: 0; }
        :root[data-theme="dark"] .geist-page .ts-mono { filter: invert(1); }
      `}</style>
      <div className="max-w-[1100px] mx-auto px-6 ab-grid">
        <h2 className="gp-h2" style={{ marginBottom: 24 }}>Stack</h2>

        <div className="flex flex-col" style={{ gap: 24 }}>
          {groups.map((g) => (
            <div key={g.title}>
              <h3 style={{ fontSize: 15, fontWeight: 400, color: "var(--ink-soft)", margin: "0 0 10px" }}>{g.title}</h3>
              <ul className="flex flex-wrap" style={{ listStyle: "none", padding: 0, margin: 0, gap: 8 }}>
                {g.tools.map((t) => (
                  <li key={t.label} className="ts-pill">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={t.icon} alt="" width={16} height={16} className={t.mono ? "ts-mono" : undefined} />
                    {t.label}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
