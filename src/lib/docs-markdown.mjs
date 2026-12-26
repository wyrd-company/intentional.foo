// Links between docs pages are written as relative links to their Markdown
// files, such as [Install](install.md#homebrew), so that they also work where
// the Markdown itself is read. This Sätteri plugin rewrites them to the pages'
// URLs on the site, and fails the build on a link that leaves docs/user/.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fillVersions, intentionalVersion } from './versions.mjs';

const root = path.resolve('docs/user');

const rewrite = (node, ctx) => {
  const m = /^([^:#?/][^:#?]*\.md)(#.*)?$/.exec(node.url ?? '');
  if (!m || !ctx.fileURL) return;
  const from = fileURLToPath(ctx.fileURL);
  if (!from.startsWith(root + path.sep)) return;
  const target = path.relative(root, path.resolve(path.dirname(from), m[1]));
  if (target.startsWith('..')) throw new Error(`${from}: the link ${node.url} leaves docs/user/`);
  const id = target.replace(/\.md$/, '').split(path.sep).join('/');
  ctx.setField(node, 'url', (id === 'index' ? '/docs/' : `/docs/${id}/`) + (m[2] ?? ''));
};

// Example output that shows the current release, such as `intentional --version`,
// is written with {{intentional-version}} and filled in here. The version is in
// the plugin's name so that a new one changes Astro's configuration, which makes
// it render its cached pages again.
const fill = (node, ctx) => {
  const value = fillVersions(node.value);
  if (value !== node.value) ctx.setField(node, 'value', value);
};
export const docsVersions = { name: `docs-versions@${intentionalVersion}`, code: fill, inlineCode: fill };

export const docsLinks = { name: 'docs-links', link: rewrite, definition: rewrite };

// A wide table scrolls sideways inside the page, so it takes keyboard focus
// for a keyboard user to scroll it, as code blocks do.
export const docsTables = { name: 'docs-tables', element: { filter: ['table'], visit(node, ctx) { ctx.setProperty(node, 'tabIndex', 0); } } };
