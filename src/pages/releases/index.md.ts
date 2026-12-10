// The Markdown copy of the releases page: every release, newest first.
import type { APIRoute } from 'astro';
import { releasesOf, isoDate, componentName } from '../../lib/releases';
import { MARKDOWN_TYPE, pageMarkdown, markdownHref, releasesHref, components } from '../../lib/site';

export const GET: APIRoute = async () => {
  const releases = await releasesOf();
  const lines = releases.length
    ? releases.map((r) => `- [${r.data.title}](${markdownHref(releasesHref(r.data.component, r.data.version))}): ${componentName(r.data.component)} ${r.data.version}, ${isoDate(r.data.date)}`)
    : ['No release has been published here yet.', '', ...components.map((c) => `- [${c.name} releases on GitHub](https://github.com/${c.repo}/releases)`)];
  return new Response(pageMarkdown('Releases', 'What changed in each release of intentional and Intentional Release, newest first.', lines.join('\n')), { headers: { 'Content-Type': MARKDOWN_TYPE } });
};
