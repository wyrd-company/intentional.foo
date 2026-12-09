// The docs split into three sections, each a tab across the top with its own
// sidebar of groups. Every page comes from src/prototype-docs/nav.ts; only the
// grouping is ours. A page is built when its slug is in builtDocs; the rest
// show muted, without a link.
import { docsNav, releaseNav, builtDocs } from '../../../../prototype-docs/nav';

export interface Page { title: string; slug: string; built: boolean; href?: string }
export interface Group { title: string; pages: Page[] }
export interface Section { id: 'cli' | 'release' | 'reference'; tab: string; title: string; badge?: string; groups: Group[] }

const all = [...docsNav, ...releaseNav].flatMap((g) => g.items as readonly { title: string; slug: string }[]);

export const docHref = (slug: string) => (slug === '' ? '/15/docs/' : `/15/docs/${slug}/`);

const page = (slug: string): Page => {
  const item = all.find((i) => i.slug === slug);
  if (!item) throw new Error(`No page "${slug}" in nav.ts`);
  const built = builtDocs.includes(slug);
  return { title: item.title, slug, built, href: built ? docHref(slug) : undefined };
};

export const sections: Section[] = [
  {
    id: 'cli',
    tab: 'CLI',
    title: 'The intentional CLI',
    groups: [
      { title: 'Start', pages: ['', 'install', 'init', 'changesets'].map(page) },
      { title: 'Releasing', pages: ['intents', 'status', 'apply', 'verify', 'channels'].map(page) },
    ],
  },
  {
    id: 'release',
    tab: 'Release',
    title: 'Intentional Release',
    badge: 'Early preview',
    groups: [
      { title: 'For maintainers', pages: ['release', 'release/ladder', 'release/hooks', 'release/retry'].map(page) },
      { title: 'For approvers', pages: ['release/approve'].map(page) },
    ],
  },
  {
    id: 'reference',
    tab: 'Reference',
    title: 'Reference',
    groups: [
      { title: 'intentional', pages: ['config', 'release-model', 'action'].map(page) },
    ],
  },
];

export const pagesOf = (s: Section) => s.groups.flatMap((g) => g.pages);
export const firstBuilt = (s: Section) => pagesOf(s).find((p) => p.built);

// Reading order of the written pages, for Previous and Next.
export const reading = sections.flatMap(pagesOf).filter((p) => p.built);
