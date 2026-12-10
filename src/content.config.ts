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

export const collections = { docs };
