// The Markdown copy of one release's notes.
import type { APIRoute, GetStaticPaths } from 'astro';
import { releasesOf, type Release } from '../../../lib/releases';
import { MARKDOWN_TYPE, pageMarkdown } from '../../../lib/site';

export const getStaticPaths = (async () =>
  (await releasesOf()).map((release) => ({ params: { component: release.data.component, version: release.data.version }, props: { release } }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ release: Release }> = ({ props: { release } }) =>
  new Response(pageMarkdown(release.data.title, undefined, release.body ?? ''), { headers: { 'Content-Type': MARKDOWN_TYPE } });
