'use client';

import ProjectCardTransition from '@/components/ProjectCardTransition';
import Link from 'next/link';
import projects from '@/data/projects';
import { geist, geistMono } from '@/lib/fonts';
import { BlueprintOverlay } from '@/components/Blueprint';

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
      <div style={{ padding: '14px 6px 6px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <h2 className="gp-h3" style={{ margin: '0 0 12px', flex: 1 }}>{project.title}</h2>
        <div className="label-mono">{[project.season, project.duration?.toLowerCase()].filter(Boolean).join(', ')}</div>
      </div>
    </Link>
  );
}

export default function ProjectsPage() {
  return (
    <>
      {/* -mt-20 pulls the paper background up under the layout's top offset */}
      <main className={`theme-paper geist-page ${geist.variable} ${geistMono.variable} min-h-screen -mt-20 pt-6`}>
        <div className="max-w-[1100px] mx-auto px-6 py-12 md:pt-20">
          <h1 className="gp-h2">Projects</h1>
          <p className="gp-sub">Selected projects and products I&apos;ve built.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pb-20">
            {projects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </div>
        <BlueprintOverlay drawing="Projects" />
      </main>
    </>
  );
}
