// The Markdown copy of a component's releases page.
import type { APIRoute, GetStaticPaths } from 'astro';
import { releasesOf, isoDate } from '../../../lib/releases';
import { MARKDOWN_TYPE, components, markdownHref, pageMarkdown, releasesHref, changelogHref, type Component } from '../../../lib/site';

export const getStaticPaths = (() => components.map((component) => ({ params: { component: component.id }, props: { component } }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ component: Component }> = async ({ props: { component } }) => {
  const releases = await releasesOf(component);
  const lines = releases.length
    ? releases.map((r) => `- [${r.data.title}](${markdownHref(releasesHref(component.id, r.data.version))}): ${r.data.version}, ${isoDate(r.data.date)}`)
    : [`No release of ${component.name} has been published here yet. Read [its releases on GitHub](https://github.com/${component.repo}/releases).`];
  lines.push('', `[Full changelog](${markdownHref(changelogHref(component.id))})`);
  return new Response(pageMarkdown(`${component.name} releases`, `What changed in each release of ${component.name}, newest first.`, lines.join('\n')), { headers: { 'Content-Type': MARKDOWN_TYPE } });
};
