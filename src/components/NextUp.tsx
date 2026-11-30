import Link from "next/link";
import Arrow from "@/components/Arrow";

// "Next up" banner shown at the end of project, article and lab pages.
export default function NextUp({
  href,
  title,
  description,
  cta = "Read next",
}: {
  href: string;
  title: string;
  description?: string;
  cta?: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between gap-6 transition-all duration-300 hover:-translate-y-[2px] hover:shadow-[0_12px_28px_rgba(36,36,36,0.08)]"
      style={{
        textDecoration: "none",
        background: "var(--surface)",
        border: "1px solid var(--line)",
        borderRadius: 20,
        padding: "24px 28px",
      }}
    >
      <div style={{ minWidth: 0 }}>
        <p className="label-mono" style={{ margin: "0 0 6px", color: "var(--ink-soft)" }}>Next up</p>
        <p style={{ fontFamily: "var(--font-serif)", fontSize: 28, fontWeight: 400, lineHeight: 1.15, color: "var(--ink)", margin: 0 }}>
          {title}
        </p>
        {description && (
          <p className="line-clamp-2" style={{ fontSize: 14, color: "var(--ink-soft)", lineHeight: 1.5, margin: "8px 0 0" }}>
            {description}
          </p>
        )}
      </div>
      <span
        className="flex-shrink-0 hidden sm:inline-block"
        style={{
          background: "var(--ink)",
          color: "var(--paper)",
          borderRadius: 9999,
          padding: "10px 20px",
          fontFamily: "var(--font-mono)",
          fontSize: 12,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          whiteSpace: "nowrap",
        }}
      >
        {cta} <Arrow />
      </span>
    </Link>
  );
}
