"use client";

const tools = [
  {
    label: "Claude AI",
    icon: "https://cdn.simpleicons.org/claude/000000",
    description: "Thinking partner for discovery, PRD drafting, and stakeholder comms",
  },
  {
    label: "Jira",
    icon: "https://cdn.simpleicons.org/jira/000000",
    description: "Sprint planning, backlog management, and delivery tracking",
  },
  {
    label: "v0",
    icon: "https://cdn.simpleicons.org/v0/000000",
    description: "Fast UI exploration from structured prompts",
  },
  {
    label: "Figma",
    icon: "https://cdn.simpleicons.org/figma/000000",
    description: "Interface design, components, and prototyping",
  },
  {
    label: "NotebookLM",
    icon: "https://cdn.simpleicons.org/googlegemini/000000",
    description: "Research synthesis and interview distillation",
  },
  {
    label: "GitHub",
    icon: "https://cdn.simpleicons.org/github/000000",
    description: "Version control, PR reviews, and issue tracking",
  },
  {
    label: "Cursor",
    icon: "https://cdn.simpleicons.org/cursor/000000",
    description: "Implementation and refactoring with AI",
  },
  {
    label: "Vercel",
    icon: "https://cdn.simpleicons.org/vercel/000000",
    description: "Deployments, previews, and release checks",
  },
];

function ToolCard({ label, icon, description }: { label: string; icon: string; description: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "18px 0",
        borderBottom: "1px solid var(--line)",
      }}
    >
      <div
        style={{
          width: 52,
          height: 52,
          flexShrink: 0,
          borderRadius: 14,
          border: "1px solid var(--line)",
          padding: 4,
          background: "var(--surface)",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 9,
            background: "var(--paper)",
            border: "1px solid var(--line)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={icon}
            alt=""
            width={22}
            height={22}
            style={{ width: 22, height: 22, objectFit: "contain" }}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
            }}
          />
        </div>
      </div>
      <div style={{ minWidth: 0 }}>
        <p style={{ fontFamily: "var(--font-sans)", fontSize: 15, fontWeight: 600, color: "var(--ink)", margin: 0 }}>
          {label}
        </p>
        <p style={{ fontSize: 13, color: "var(--ink-mute)", lineHeight: 1.4, margin: "2px 0 0" }}>
          {description}
        </p>
      </div>
    </div>
  );
}

export default function TechStack() {
  return (
    <section className="py-12">
      <div className="max-w-[1100px] mx-auto px-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-ink tracking-tight" style={{ margin: "0 0 10px" }}>
          Tools
        </h2>
          <p style={{ fontSize: 14, color: "var(--ink-mute)", margin: 0, lineHeight: 1.5 }}>
            Tools I use daily to discover, prioritise, and deliver.
          </p>
        </div>

        <div
          style={{ borderTop: "1px solid var(--line)", columnGap: 48 }}
          className="grid grid-cols-1 md:grid-cols-2"
        >
          {tools.map((tool) => (
            <ToolCard key={tool.label} {...tool} />
          ))}
        </div>
      </div>
    </section>
  );
}
