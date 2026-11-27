import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { labItems } from "@/data/labs";

const projects = labItems.map((l) => ({ slug: l.slug, title: l.title, image: l.image, summary: l.description }));

const INITIAL_COUNT = 3;

export default function LabsList() {
  const visible = projects.slice(0, INITIAL_COUNT);
  const hiddenCount = projects.length - INITIAL_COUNT;

  return (
    <section style={{ padding: "0.5rem 0 3rem", background: "transparent" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 1.5rem" }}>
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-ink tracking-tight" style={{ margin: "0 0 10px" }}>Labs</h2>
          <p style={{ fontSize: 14, color: "var(--ink-mute)", margin: 0, lineHeight: 1.5 }}>
            Experiments, prototypes, and side projects
          </p>
        </div>

        <div style={{ borderTop: "1px solid var(--line)" }}>
          {visible.map((p) => (
            <Link key={p.slug} href={`/lab/${p.slug}`} className="block hover:bg-surface transition-colors">
              <div className="flex items-center gap-4" style={{ padding: "18px 0", borderBottom: "1px solid var(--line)" }}>
                <div
                  style={{
                    width: 52,
                    height: 52,
                    flexShrink: 0,
                    borderRadius: 16,
                    border: "1px solid var(--line)",
                    padding: 4,
                    background: "var(--surface)",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.image}
                    alt={p.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", borderRadius: 9 }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <span style={{ fontFamily: "var(--font-serif)", fontSize: 18, fontWeight: 400, color: "var(--ink)" }}>
                    {p.title}
                  </span>
                  <p style={{ fontSize: 13, color: "var(--ink-soft)", margin: "2px 0 0", lineHeight: 1.4 }}>{p.summary}</p>
                </div>
                <span className="flex items-center gap-1 flex-shrink-0 label-mono" style={{ fontSize: 11 }}>
                  Lab
                  <ArrowUpRight size={13} />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {hiddenCount > 0 && (
          <div style={{ display: "flex", justifyContent: "center", marginTop: 20 }}>
            <Link
              href="/lab"
              className="label-mono hover:bg-surface transition-colors"
              style={{ border: "1px solid var(--line)", borderRadius: 9999, padding: "10px 22px", background: "transparent", color: "var(--ink-soft)", textDecoration: "none" }}
            >
              Open Labs ({projects.length}) →
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
