// The docs split into sections, one per product, each a tab across the top
// with its own sidebar. A page's section is its folder in docs/user/; its
// group is its audience and kind, from its front matter, in the order of the
// user documentation standard. Only written pages exist, so every page listed
// here has a link.
import { getCollection, type CollectionEntry } from 'astro:content';

type Entry = CollectionEntry<'docs'>;
type Kind = NonNullable<Entry['data']['kind']>;

export interface Page { id: string; title: string; href: string }
export interface Group { title: string; pages: Page[] }
export interface Section { id: string; tab: string; title: string; badge?: string; groups: Group[] }

const sectionList = [
  { id: 'cli', tab: 'CLI', title: 'The intentional CLI' },
  { id: 'release', tab: 'Release', title: 'Intentional Release', badge: 'Early preview' },
];

const kinds: { id: Kind; title: string }[] = [
  { id: 'tutorial', title: 'Tutorials' },
  { id: 'how-to', title: 'How-to guides' },
  { id: 'explanation', title: 'Explanation' },
  { id: 'reference', title: 'Reference' },
];
const audiences = [
  { id: 'users', title: 'Users' },
  { id: 'developers', title: 'Developers' },
] as const;

export const docHref = (id: string) => (id === 'index' ? '/docs/' : `/docs/${id}/`);
export const sectionOf = (id: string) => (id === 'index' ? undefined : id.split('/')[0]);

const toPage = (e: Entry): Page => ({ id: e.id, title: e.data.title, href: docHref(e.id) });

export async function docsNav() {
  const entries = await getCollection('docs');
  const unknown = entries.filter((e) => e.id !== 'index' && !sectionList.some((s) => s.id === sectionOf(e.id)));
  if (unknown.length) throw new Error(`Docs pages outside a section: ${unknown.map((e) => e.id).join(', ')}`);
  const untyped = entries.filter((e) => e.id !== 'index' && !e.data.kind);
  if (untyped.length) throw new Error(`Docs pages without a kind: ${untyped.map((e) => e.id).join(', ')}`);

  const sections: Section[] = sectionList
    .map((s) => {
      const mine = entries.filter((e) => sectionOf(e.id) === s.id);
      // The audience names the group only where a section serves both.
      const both = new Set(mine.map((e) => e.data.audience)).size > 1;
      const groups = audiences.flatMap((a) =>
        kinds.map((k) => ({
          title: both ? `${a.title}: ${k.title}` : k.title,
          pages: mine
            .filter((e) => e.data.audience === a.id && e.data.kind === k.id)
            .sort((x, y) => x.data.order - y.data.order || x.data.title.localeCompare(y.data.title))
            .map(toPage),
        })),
      ).filter((g) => g.pages.length > 0);
      return { ...s, groups };
    })
    .filter((s) => s.groups.length > 0);

  const home = entries.find((e) => e.id === 'index');
  // Reading order, for Previous and Next: the home, then each section's pages as the sidebar lists them.
  const reading = [...(home ? [toPage(home)] : []), ...sections.flatMap((s) => s.groups.flatMap((g) => g.pages))];
  return { sections, reading };
}
