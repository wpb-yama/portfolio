import FrameLines, { FrameRule } from "@/components/FrameLines";
import ProjectCardTransition from "@/components/ProjectCardTransition";
import Link from "next/link";
import projects from "@/data/projects";

// Card media (video/image) per project slug
const media: Record<string, string> = {
  "social-proofing-the-casino": "/images/social-proofing/social_proofing.jpg",
  "casino-rebuild": "/images/casino-rebuild/casino_rebuild_card.jpg",
  "sportsbook-rebuild": "/images/sportsbook/sports_rebuild.jpg",
  // Video kept for later use: "/videos/pickem-1.webm"
  pickem: "/images/pickem/pickem-card.jpg",
  reveals: "/images/reveals/reveals-card.jpg",
};


type Project = {
  slug: string;
  gradient?: string;
  title: string;
  description: string;
  cardSummary?: string;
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
    <section style={{ padding: "1.25rem 0 16px", position: "relative" }}>
      <FrameLines />
      <div style={{ maxWidth: 864, margin: "0 auto", padding: "0 1.5rem" }}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="gp-h2">Featured projects</h2>
          <Link href="/projects" className="gp-all">
            All projects ({(projects as Project[]).length})
          </Link>
        </div>
        <FrameRule tight />

        <div className="proj-grid proj-grid--3 proj-carousel">
          {featured.map((p) => (
            <Link key={p.slug} href={`/projects/${p.slug}`} className="proj-card is-link">
              {/* Slides up into the project page's header card, only when this card is clicked */}
              <ProjectCardTransition slug={p.slug}>
                <div className="proj-media">
                  {media[p.slug] ? (
                    <Media src={media[p.slug]} title={p.title} />
                  ) : (
                    <div style={{ width: "100%", height: "100%", background: p.gradient }} />
                  )}
                </div>
              </ProjectCardTransition>

              <div className="flex items-start justify-between gap-3" style={{ marginTop: 14 }}>
                <h3 className="gp-h3">{p.title}</h3>
              </div>
              <p style={{ fontSize: 15, lineHeight: 1.5, color: "var(--ink-soft)", margin: "6px 0 0" }}>
                {p.cardSummary ?? p.description}
              </p>

            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}
