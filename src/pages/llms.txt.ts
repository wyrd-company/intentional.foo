// /llms.txt, in the llmstxt.org format: an H1 with the site's name, a blockquote summary, then H2 sections of
// link lists (`- [title](url): notes`). The products, then each section's docs pages in reading order, then the
// releases, each linking its Markdown copy.
import type { APIRoute } from 'astro';
import { docsNav } from '../components/docs/sections';
import { getCollection } from 'astro:content';
import { components, markdownHref, releasesHref, changelogHref, SITE_DESCRIPTION, SITE_NAME } from '../lib/site';
import { releasesOf, componentName } from '../lib/releases';

const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();
const text = (s: string) => oneLine(s).replace(/[[\]]/g, '\\$&');
const entry = (title: string, url: string, note?: string) => `- [${text(title)}](${url})${note ? `: ${oneLine(note)}` : ''}`;

export const GET: APIRoute = async ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const docs = new Map((await getCollection('docs')).map((e) => [e.id, e.data.description]));
  const { sections } = await docsNav();
  const lines = [`# ${SITE_NAME}`, '', `> ${SITE_DESCRIPTION}`, '', '## Products', ''];
  for (const c of components) lines.push(entry(c.name, url(markdownHref(c.path, false)), c.description));
  lines.push('', '## Documentation', '', entry('Documentation home', url('/docs/index.md'), docs.get('index')));
  for (const s of sections) {
    lines.push('', `## ${text(s.title)} docs`, '');
    for (const g of s.groups) for (const p of g.pages) lines.push(entry(p.title, url(markdownHref(p.href)), docs.get(p.id)));
  }
  lines.push('', '## Releases', '');
  lines.push(entry('Releases', url('/releases/index.md'), 'What changed in each release of both products, newest first.'));
  for (const c of components) {
    lines.push(entry(`${c.name} releases`, url(`/releases/${c.id}/index.md`), `The releases of ${c.name}, newest first.`));
    lines.push(entry(`${c.name} changelog`, url(markdownHref(changelogHref(c.id))), `Every change of every release of ${c.name}.`));
  }
  for (const r of await releasesOf()) {
    lines.push(entry(r.data.title, url(markdownHref(releasesHref(r.data.component, r.data.version))), `${componentName(r.data.component)} ${r.data.version}, released ${r.data.date.toISOString().slice(0, 10)}.`));
  }
  lines.push('', '## Optional', '', entry('Release feed', url('/releases.xml'), 'RSS of every release.'), entry('Sitemap', url('/sitemap-index.xml')));
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
