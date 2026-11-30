import Link from "next/link";
import projects from "@/data/projects";

// Card media (video/image) per project slug
const media: Record<string, string> = {
  "social-proofing-the-casino": "/images/social-proofing/hero.jpg",
  "casino-rebuild": "/images/casino-rebuild/zeus_bass.jpg",
  "sportsbook-rebuild": "/images/sportsbook/messi_ronaldo.jpg",
  // Video kept for later use: "/videos/pickem-1.webm"
  pickem: "/images/pickem/pickem-card.jpg",
  reveals: "/images/reveals/messi_art.jpg",
};

// The single strongest outcome per card (full stats live on each project page)
const lead: Record<string, { value: string; label: string }> = {
  "social-proofing-the-casino": { value: "1 tap", label: "from a win to the game" },
  "casino-rebuild": { value: "~20%", label: "longer sessions" },
  "sportsbook-rebuild": { value: "65%", label: "of bets placed in-play" },
  pickem: { value: "5", label: "continents live" },
  reveals: { value: "30%+", label: "more daily logins" },
};

// Card-specific descriptions (project data keeps the longer versions)
const descriptions: Record<string, string> = {
  "social-proofing-the-casino": "Live and biggest wins that drive players into play",
  "casino-rebuild": "A B2B casino rebuilt end to end in one month",
  "sportsbook-rebuild": "A B2B sportsbook rebuilt in one month",
  pickem: "A B2B 'More or Less' player props sportsbook",
  reveals: "AI-powered personalisation to increase DAU",
};

type Project = {
  slug: string;
  gradient?: string;
  title: string;
  description: string;
  type?: string;
  category?: string[];
  duration?: string;
  season?: string;
  role?: string;
  dateRange?: string;
  heroAward?: { title: string } | null;
  impactStats?: { value: string; label: string }[];
};

const featured = (projects as Project[])
  .filter((p) => media[p.slug] || p.slug === "casino-rebuild" || p.slug === "sportsbook-rebuild")
  .slice(0, 3);

function Media({ src, title }: { src: string; title: string }) {
  const isVideo = src.endsWith(".webm") || src.endsWith(".mp4");
  return isVideo ? (
    <video src={src} autoPlay loop muted playsInline />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={title} />
  );
}

export default function FeaturedProjectsList() {
  return (
    <section style={{ padding: "3rem 0" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 1.5rem" }}>
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="gp-h2">Featured projects</h2>
          <Link href="/projects" className="gp-all hover:bg-surface transition-colors">
            All projects ({(projects as Project[]).length})
          </Link>
        </div>

        <div className="proj-grid proj-grid--3">
          {featured.map((p) => (
            <Link key={p.slug} href={`/projects/${p.slug}`} className="proj-card is-link">
              <div className="proj-media">
                {media[p.slug] ? (
                  <Media src={media[p.slug]} title={p.title} />
                ) : (
                  <div style={{ width: "100%", height: "100%", background: p.gradient }} />
                )}
              </div>

              <div className="flex items-start justify-between gap-3" style={{ marginTop: 16 }}>
                <h3 className="gp-h3">{p.title}</h3>
              </div>
              <p className="proj-desc" style={{ fontSize: 15, lineHeight: 1.5, color: "var(--ink-soft)", margin: "6px 0 0" }}>
                {descriptions[p.slug] ?? p.description}
              </p>

              {lead[p.slug] && (
                <p className="gp-lead">
                  <strong>{lead[p.slug].value}</strong> {lead[p.slug].label}
                </p>
              )}
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}
