import Link from "next/link";
import projects from "@/data/projects";
import Arrow from "@/components/Arrow";

// Card media (video/image) per project slug
const media: Record<string, string> = {
  "social-proofing-the-casino": "/images/social-proofing/hero.jpg",
  "casino-rebuild": "/images/casino-rebuild/zeus_bass.jpg",
  "sportsbook-rebuild": "/images/sportsbook/messi_ronaldo.jpg",
  // Video kept for later use: "/videos/pickem-1.webm"
  pickem: "/images/pickem/pickem-card.jpg",
  reveals: "/images/reveals/messi_art.jpg",
};

// Short card-sized stats (full versions live on each project page)
const stats: Record<string, { value: string; label: string }[]> = {
  "social-proofing-the-casino": [
    { value: "2", label: "New widgets" },
    { value: "1 tap", label: "Win to game" },
    { value: "GTM", label: "Tracking live" },
  ],
  "casino-rebuild": [
    { value: "1 mo", label: "Brief to Live" },
    { value: "8", label: "New widgets" },
    { value: "~20%", label: "Longer session" },
  ],
  "sportsbook-rebuild": [
    { value: "1 mo", label: "Brief to Live" },
    { value: "4", label: "New widgets" },
    { value: "65%", label: "Bets in-play" },
  ],
  pickem: [
    { value: "10 mo", label: "Brief to live" },
    { value: "5", label: "Continents" },
    { value: "3", label: "Aggregator deals" },
  ],
  reveals: [
    { value: "30%+", label: "Daily logins" },
    { value: "AI", label: "Personalised" },
    { value: "3 mo", label: "Idea to shipped" },
  ],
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
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-ink tracking-tight" style={{ margin: "0 0 10px" }}>Featured Projects</h2>
            <p style={{ fontSize: 14, color: "var(--ink-mute)", margin: 0, lineHeight: 1.5 }}>
              A selection of product work
            </p>
          </div>
          <Link
            href="/projects"
            className="label-mono"
            style={{ flexShrink: 0, whiteSpace: "nowrap", border: "1px solid var(--line)", borderRadius: 9999, padding: "8px 16px", fontSize: 11, color: "var(--ink-soft)", textDecoration: "none" }}
          >
            Projects ({(projects as Project[]).length}) <Arrow />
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
                <span className="proj-cta">View case study</span>
              </div>

              <div className="flex items-start justify-between gap-3" style={{ marginTop: 16 }}>
                <h3 style={{ fontFamily: "var(--font-serif)", fontSize: 24, fontWeight: 400, lineHeight: 1.1, margin: 0 }}>
                  {p.title}
                </h3>
              </div>
              <p className="proj-desc" style={{ fontSize: 13.5, lineHeight: 1.5, color: "var(--ink-soft)", margin: "8px 0 0" }}>
                {descriptions[p.slug] ?? p.description}
              </p>

              <div className="proj-stats">
                {(stats[p.slug] ?? p.impactStats ?? []).slice(0, 3).map((s) => (
                  <div key={s.label}>
                    <div style={{ fontFamily: "var(--font-serif)", fontSize: 20, lineHeight: 1.1 }}>{s.value}</div>
                    <div className="label-mono" style={{ fontSize: 10, marginTop: 4 }}>{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="proj-more">
                <div>
                  <dl className="proj-meta">
                    <dt>Role</dt>
                    <dd>{p.role ?? "Product Manager"}</dd>
                    <dt>Timeframe</dt>
                    <dd>{[p.season ?? p.dateRange, p.duration].filter(Boolean).join(" · ")}</dd>
                    {p.heroAward && (
                      <>
                        <dt>Award</dt>
                        <dd>{p.heroAward.title}</dd>
                      </>
                    )}
                  </dl>
                </div>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}
