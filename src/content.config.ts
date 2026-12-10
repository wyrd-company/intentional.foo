// The user documentation: every Markdown page in docs/user/ under cli/ and
// release/, and the docs home, index.md. A page's folder is its section and
// its front matter places it in the navigation, so adding a page is adding a
// file. docs/user/LICENSE, and the release notes and changelogs in
// docs/user/releases/ and docs/user/changelogs/, are not docs pages.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const docs = defineCollection({
  loader: glob({ base: './docs/user', pattern: ['index.md', 'cli/**/*.md', 'release/**/*.md'] }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    /** The page's kind, which is its group in the navigation. The docs home has none. */
    kind: z.enum(['tutorial', 'how-to', 'explanation', 'reference']).optional(),
    audience: z.enum(['users', 'developers']).default('users'),
    /** Its place within its group. */
    order: z.number().int().default(0),
    /** Ends the page with the Intentional Release early preview form. */
    'early-preview': z.boolean().default(false),
  }),
});

// One release's notes: docs/user/releases/<component>/<version>.md. The id is the path, such as intentional/0.4.0.
const releases = defineCollection({
  loader: glob({ base: './docs/user/releases', pattern: '*/*.md', generateId: ({ entry }) => entry.replace(/\.md$/, '') }),
  schema: z.object({
    component: z.enum(['intentional', 'intentional-release']),
    version: z.string(),
    date: z.coerce.date(),
    title: z.string(),
  }),
});

// A component's whole changelog, verbatim: docs/user/changelogs/<component>.md. The id is the component.
const changelogs = defineCollection({
  loader: glob({ base: './docs/user/changelogs', pattern: '*.md', generateId: ({ entry }) => entry.replace(/\.md$/, '') }),
  schema: z.object({}).passthrough(),
});

export const collections = { docs, releases, changelogs };
