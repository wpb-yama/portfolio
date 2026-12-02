import ProjectCardTransition from '@/components/ProjectCardTransition';
import Link from 'next/link';
import projects from '@/data/projects';
import { geist, geistMono } from '@/lib/fonts';
import { BlueprintOverlay } from '@/components/Blueprint';
import FrameLines, { FrameRule } from '@/components/FrameLines';
import { pageMeta } from '@/lib/site';

// Read by crawlers and link previews only; the tab keeps the site title
export const metadata = pageMeta({
  title: 'Projects — Will Booth',
  description: 'Case studies of products Will Booth has led in iGaming: casino and sportsbook rebuilds, live win feeds, player props, gacha rewards, score predictions and regulatory reporting.',
  path: '/projects',
});

function ProjectCard({ project }) {
  return (
    <Link href={`/projects/${project.slug}`} className="proj-card is-link" style={{ textDecoration: 'none', height: '100%' }}>
      {/* Slides up into the project page's header card, only when this card is clicked */}
      <ProjectCardTransition slug={project.slug}>
        <div className="proj-media" style={{ aspectRatio: '16 / 10', background: project.gradient }}>
          {project.cardImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={project.cardImage} alt="" />
          )}
        </div>
      </ProjectCardTransition>
      <div style={{ padding: '14px 0 0', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <h2 className="gp-h3" style={{ margin: '0 0 6px' }}>{project.title}</h2>
        {/* one-line summary (cardSummary in data/projects.js) */}
        <p style={{ fontSize: 15, color: 'var(--ink-soft)', lineHeight: 1.5, margin: 0 }}>
          {project.cardSummary ?? project.description}
        </p>
      </div>
    </Link>
  );
}

export default function ProjectsPage() {
  return (
    <>
      {/* -mt-20 pulls the paper background up under the layout's top offset */}
      <main className={`theme-paper geist-page ${geist.variable} ${geistMono.variable} min-h-screen -mt-20 pt-6`}>
        {/* dashed guide lines framing the section, as on the homepage */}
        <section className="gp-framed mt-12 md:mt-20 mb-20 py-7">
          <FrameLines bottom />
          <div className="max-w-[864px] mx-auto px-6">
            <h1 className="gp-h2">Projects</h1>
            <p className="gp-sub">Selected projects and products I&apos;ve built.</p>
            <FrameRule tight />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {projects.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </div>
          </div>
        </section>
        <BlueprintOverlay drawing="Projects" />
      </main>
    </>
  );
}
