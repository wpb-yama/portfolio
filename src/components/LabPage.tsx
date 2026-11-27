import type { CSSProperties } from "react";

export const labSectionTitle: CSSProperties = {
  fontSize: 22, fontWeight: 400, fontFamily: "var(--font-serif)",
  color: "#1C1C1C", margin: "0 0 20px", lineHeight: 1.2,
};

export function LabHeader({ tags, title, subtitle }: { tags: string[]; title: string; subtitle: string }) {
  return (
    <div style={{ marginBottom: 40 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
        {tags.map((t) => <span key={t} className="proj-tag">{t}</span>)}
      </div>
      <h1 className="text-2xl font-normal text-ink tracking-tight" style={{ fontSize: 24, margin: "0 0 10px" }}>{title}</h1>
      <p style={{ fontSize: 15, color: "#888", margin: "8px 0 0" }}>{subtitle}</p>
    </div>
  );
}

export function LabEyebrow({ children, tight }: { children: React.ReactNode; tight?: boolean }) {
  return <p className="label-mono" style={{ margin: tight ? "0 0 20px" : "0 0 16px" }}>{children}</p>;
}
