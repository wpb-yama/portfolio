import Link from "next/link";

// Chevron between crumbs.
function Sep() {
  return (
    <svg aria-hidden width="14" height="14" viewBox="0 0 16 16" style={{ flexShrink: 0, color: "var(--ink-mute)" }}>
      <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Home icon › section › current page. The current page is plain text and truncates on narrow screens.
export default function Breadcrumbs({
  section,
  current,
  style,
}: {
  section: { href: string; label: string };
  current: string;
  style?: React.CSSProperties;
}) {
  return (
    <nav aria-label="Breadcrumb" style={{ margin: "0 0 28px", ...style }}>
      <style>{`
        .crumb-link { color: var(--ink-soft); text-decoration: none; transition: color .2s ease; }
        .crumb-link:hover { color: var(--ink); }
      `}</style>
      <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", alignItems: "center", gap: 8, fontSize: 14, lineHeight: 1.4, minWidth: 0 }}>
        <li style={{ listStyle: "none", display: "flex" }}>
          <Link href="/" className="crumb-link" aria-label="Home" style={{ display: "flex" }}>
            <svg aria-hidden width="16" height="16" viewBox="0 0 16 16">
              <path d="M2.5 7.2 8 2.5l5.5 4.7v6a.8.8 0 0 1-.8.8H10V9.5H6V14H3.3a.8.8 0 0 1-.8-.8z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
          </Link>
        </li>
        <li aria-hidden style={{ listStyle: "none", display: "flex" }}><Sep /></li>
        <li style={{ listStyle: "none", flexShrink: 0 }}>
          <Link href={section.href} className="crumb-link">{section.label}</Link>
        </li>
        <li aria-hidden style={{ listStyle: "none", display: "flex" }}><Sep /></li>
        <li aria-current="page" style={{ listStyle: "none", color: "var(--ink)", fontWeight: 500, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {current}
        </li>
      </ol>
    </nav>
  );
}
