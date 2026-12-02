import projects from '@/data/projects';
import ProjectPage from './ProjectPage';
import JsonLd from '@/components/JsonLd';
import { pageMeta, abs, OG_IMAGE } from '@/lib/site';

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

// Description, canonical and share card: read by crawlers and link previews, not shown on the page.
// No `title`, so the tab keeps the site title.
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  return pageMeta({
    title: `${p.heroTitle ?? p.title} — Will Booth`,
    description: p.description ?? p.cardSummary,
    path: `/projects/${p.slug}`,
    image: p.cardImage ?? OG_IMAGE,
    type: 'article',
  });
}

export default async function Page({ params }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return (
    <>
      {p && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'CreativeWork',
            name: p.heroTitle ?? p.title,
            description: p.description ?? p.cardSummary,
            url: abs(`/projects/${p.slug}`),
            image: abs(p.cardImage ?? OG_IMAGE),
            keywords: (p.tags ?? []).join(', '),
            inLanguage: 'en-GB',
            author: { '@id': abs('/#person') },
          }}
        />
      )}
      <ProjectPage />
    </>
  );
}
