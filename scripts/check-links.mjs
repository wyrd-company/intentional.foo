// Checks the built site in dist/: every link and image on the site's own
// pages resolves to a built file, every #fragment to an id on its page, and no
// page links into design documents (specifications, technical designs,
// decision records, domain models) in a source repository.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';

const dist = path.resolve(process.argv[2] ?? 'dist');
const site = 'https://intentional.foo';
const design = /github\.com\/wyrd-company\/[^/]+\/(blob|tree)\/[^/]+\/docs\/(specifications|designs|decisions|domain-models|policies)\//;

// Old addresses that now redirect, and where each must lead.
const redirects = { '/docs/release/': '/docs/release/adopt/', '/docs/verify/': '/docs/cli/release-verification/' };

const files = [];
const walk = (dir) => readdirSync(dir).forEach((name) => {
  const p = path.join(dir, name);
  if (statSync(p).isDirectory()) walk(p); else if (p.endsWith('.html')) files.push(p);
});
walk(dist);

const ids = new Map();
const idsOf = (file) => {
  if (!ids.has(file)) ids.set(file, new Set([...readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return ids.get(file);
};
const target = (pathname) => {
  const p = path.join(dist, decodeURIComponent(pathname));
  for (const f of [p, path.join(p, 'index.html'), `${p}.html`]) if (existsSync(f) && statSync(f).isFile()) return f;
  return undefined;
};

const problems = [];
for (const file of files) {
  const html = readFileSync(file, 'utf8');
  const page = '/' + path.relative(dist, file).replace(/index\.html$/, '').replace(/\.html$/, '/');
  for (const [, attr, raw] of html.matchAll(/\s(href|src|poster|action)="([^"]*)"/g)) {
    const ref = raw.replace(/&amp;/g, '&');
    if (design.test(ref)) { problems.push(`${page}: links into a design document: ${ref}`); continue; }
    let url;
    try { url = new URL(ref, site + page); } catch { problems.push(`${page}: unparseable ${attr}: ${ref}`); continue; }
    if (url.origin !== site) continue;
    const to = url.pathname === page && ref.startsWith('#') ? file : target(url.pathname);
    if (!to) { problems.push(`${page}: ${attr} ${ref} does not resolve`); continue; }
    if (url.hash && to.endsWith('.html') && !idsOf(to).has(decodeURIComponent(url.hash.slice(1)))) {
      problems.push(`${page}: ${ref} has no #${url.hash.slice(1)} on its page`);
    }
  }
}
for (const [from, to] of Object.entries(redirects)) {
  const file = target(from);
  if (!file || !readFileSync(file, 'utf8').includes(`url=${to}`)) problems.push(`${from} does not redirect to ${to}`);
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Checked the links of ${files.length} pages in ${path.relative(process.cwd(), dist) || '.'}.`);
