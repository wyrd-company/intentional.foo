// The Markdown copy of a product page: what the product is, how to install it
// and where its documentation and releases are. The page itself is built from
// components, so the copy is written from the same facts, not converted from it.
import { getCollection } from 'astro:content';
import { installs } from '../components/site/data';
import { docHref } from '../components/docs/sections';
import { components, markdownHref, pageMarkdown, type Component } from './site';

export async function productMarkdown(component: Component): Promise<string> {
  const docs = (await getCollection('docs'))
    .filter((e) => e.id.startsWith(`${component.section}/`))
    .sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
  const lines: string[] = [];
  if (component.section === 'cli') {
    lines.push('## Install', '', ...installs.map((i) => `- ${i.label} (${i.hint}): \`${i.cmd}\``), '');
  } else {
    lines.push('Intentional Release is in early preview. Join it from the product page.', '');
  }
  lines.push('## Documentation', '');
  lines.push(...docs.map((e) => `- [${e.data.title}](${markdownHref(docHref(e.id))}): ${e.data.description}`), '');
  lines.push('## Releases', '', `- [Release notes](/releases/${component.id}/) and [changelog](/releases/${component.id}/changelog/)`, `- [Source](https://github.com/${component.repo})`);
  const others = components.filter((c) => c !== component).map((c) => `[${c.name}](${markdownHref(c.path, false)})`);
  lines.push('', `Also from this site: ${others.join(', ')}.`);
  return pageMarkdown(component.name, component.description, lines.join('\n'));
}
