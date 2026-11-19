'use client';

import Link from 'next/link';
import projects from '@/data/projects';
import Sidebar from '@/components/Sidebar';

function ProjectCard({ project }) {
  const displayCategory = project.category.find((c) => c !== 'B2B') ?? project.category[0];
  return (
    <Link href={`/projects/${project.slug}`} className="proj-card is-link" style={{ textDecoration: 'none', height: '100%' }}>
      <div className="proj-media" style={{ aspectRatio: '16 / 10', background: project.gradient }}>
        {project.cardImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={project.cardImage} alt="" />
        )}
        <span className="proj-cta">View case study</span>
      </div>
      <div style={{ padding: '14px 6px 6px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        {displayCategory && (
          <span className="proj-tag" style={{ alignSelf: 'flex-start', marginBottom: 10, fontSize: 10 }}>{displayCategory}</span>
        )}
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 20, fontWeight: 400, color: 'var(--ink)', lineHeight: 1.25, margin: '0 0 12px', flex: 1 }}>
          {project.title}
        </h2>
        <div className="label-mono" style={{ fontSize: 10 }}>
          {project.season} · {project.duration}
        </div>
      </div>
    </Link>
  );
}

export default function ProjectsPage() {
  return (
    <>
      <Sidebar />
      {/* -mt-20 pulls the paper background up under the layout's top offset */}
      <main className="theme-paper min-h-screen -mt-20 pt-6 md:pl-[303px]">
        <div className="max-w-[1100px] mx-auto px-6 py-12">
          <p className="label-mono" style={{ marginBottom: 12 }}>Projects</p>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.75rem)', lineHeight: 1.15, margin: '0 0 12px' }}>
            <span style={{ color: 'var(--accent)', marginRight: 10 }}>✳</span>Selected Work
          </h1>
          <p style={{ fontSize: 16, color: 'var(--ink-soft)', margin: '0 0 40px' }}>
            A selection of product work across iGaming, AI and platform delivery.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pb-20">
            {projects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
