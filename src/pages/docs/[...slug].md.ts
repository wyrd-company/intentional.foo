// The Markdown copy of each docs page, beside it: /docs/cli/install/ is /docs/cli/install.md,
// and the docs home is /docs/index.md. The Markdown is the source file's, so links between
// pages (relative .md links) keep resolving.
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import { MARKDOWN_TYPE, pageMarkdown } from '../../lib/site';
import { fillVersions } from '../../lib/versions.mjs';

export const getStaticPaths = (async () => {
  const entries = await getCollection('docs');
  return entries.map((entry) => ({ params: { slug: entry.id }, props: { entry } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ entry: CollectionEntry<'docs'> }> = ({ props: { entry } }) =>
  new Response(pageMarkdown(entry.data.title, undefined, fillVersions(entry.body ?? '')), { headers: { 'Content-Type': MARKDOWN_TYPE } });
