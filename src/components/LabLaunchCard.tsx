type Props = {
  href: string;
  image: string;
  alt: string;
  label: string;
  note?: string;
  accent?: string;
  tint?: string;
  secondary?: { href: string; label: string };
};

export default function LabLaunchCard({
  href, image, alt, label, note = "Free · opens in a new tab", accent = "#d45b35",
  tint = "rgba(246,242,234,0.5)", secondary,
}: Props) {
  return (
    <div style={{ maxWidth: 760, margin: "0 auto 64px" }}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        style={{ position: "relative", display: "block", aspectRatio: "16 / 9", width: "100%", borderRadius: 16, overflow: "hidden", border: "1px solid #E5E5E5", textDecoration: "none" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt={alt} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, background: tint }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: 18, fontWeight: 600, padding: "14px 32px", borderRadius: 999, background: accent, color: "white", boxShadow: "0 8px 24px rgba(0,0,0,0.25)" }}>
            <span aria-hidden>▶</span> {label}
          </span>
          <span style={{ fontSize: 13, color: "#fff", fontWeight: 500, textShadow: "0 1px 4px rgba(0,0,0,0.6)" }}>{note}</span>
        </div>
      </a>
      {secondary && (
        <p style={{ textAlign: "center", margin: "12px 0 0", fontSize: 14 }}>
          <a href={secondary.href} target="_blank" rel="noopener noreferrer" style={{ color: "var(--ink-soft)", textDecoration: "underline" }}>{secondary.label}</a>
        </p>
      )}
    </div>
  );
}
