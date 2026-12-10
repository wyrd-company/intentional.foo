// Checks the built site in dist/ beyond its links (scripts/check-links.mjs):
//  - the head of every indexable page: title, description, an absolute canonical URL for its own address, social tags;
//  - the 404 and signup confirmation are noindex, have no canonical, and stay out of the sitemap, and every other page is in it;
//  - every docs, product and release page links its Markdown copy, which is built and starts with a title; a product copy
//    says what its page says;
//  - llms.txt starts with a title and lists every Markdown copy of the docs and the releases, each of which resolves;
//  - the release feed is well-formed XML whose item links are built pages;
//  - public/_headers serves the Markdown copies as text/markdown.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';

const dist = path.resolve(process.argv[2] ?? 'dist');
const site = 'https://intentional.foo';
const noindex = new Set(['/404/', '/waitlist-confirmed/']);
const problems = [];
const fail = (msg) => problems.push(msg);
const read = (p) => readFileSync(path.join(dist, p), 'utf8');
const attr = (tag, name) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

const pages = [];
const walk = (dir) => readdirSync(dir).forEach((name) => {
  const p = path.join(dir, name);
  if (name === 'pagefind' || name === '_astro') return;
  if (statSync(p).isDirectory()) walk(p); else pages.push(p);
});
walk(dist);
const url = (file) => '/' + path.relative(dist, file).replace(/index\.html$/, '').replace(/404\.html$/, '404/');
const htmlFiles = pages.filter((f) => f.endsWith('.html'));

// Heads and the sitemap.
const sitemap = [...read('sitemap-0.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
for (const file of htmlFiles) {
  const page = url(file);
  const html = readFileSync(file, 'utf8');
  const head = /<head[^>]*>([\s\S]*?)<\/head>/.exec(html)?.[1] ?? '';
  const metas = [...head.matchAll(/<(meta|link)\b[^>]*>/g)].map((m) => m[0]);
  const meta = (key, val) => metas.find((t) => t.startsWith('<meta') && (attr(t, 'name') === val || attr(t, 'property') === val) && key);
  if (!/<title>[^<]+<\/title>/.test(head)) fail(`${page}: no title`);
  if (noindex.has(page)) {
    if (!meta(1, 'robots')?.includes('noindex')) fail(`${page}: not noindex`);
    if (metas.some((t) => attr(t, 'rel') === 'canonical')) fail(`${page}: noindex but has a canonical URL`);
    if (sitemap.includes(site + page)) fail(`${page}: noindex but in the sitemap`);
    continue;
  }
  if (!meta(1, 'description')) fail(`${page}: no description`);
  for (const p of ['og:title', 'og:description', 'og:image', 'og:url', 'twitter:image']) if (!meta(1, p)) fail(`${page}: no ${p}`);
  const canonical = metas.find((t) => attr(t, 'rel') === 'canonical');
  if (attr(canonical ?? '', 'href') !== site + page) fail(`${page}: canonical is ${attr(canonical ?? '', 'href')}, not ${site + page}`);
  if (!sitemap.includes(site + page)) fail(`${page}: not in the sitemap`);
  if (!metas.some((t) => attr(t, 'rel') === 'alternate' && attr(t, 'type') === 'application/rss+xml')) fail(`${page}: no link to the release feed`);
  // Its Markdown copy.
  const alt = metas.find((t) => attr(t, 'rel') === 'alternate' && attr(t, 'type') === 'text/markdown');
  const copy = attr(alt ?? '', 'href');
  if (!copy) { fail(`${page}: no link to its Markdown copy`); continue; }
  if (!existsSync(path.join(dist, copy))) { fail(`${page}: its Markdown copy ${copy} is not built`); continue; }
  if (!/^# \S/.test(read(copy))) fail(`${copy}: does not start with a title`);
  if (/^\/(release\/)?$/.test(page)) {
    const said = decode(attr(meta(1, 'description'), 'content'));
    if (!read(copy).includes(said)) fail(`${copy}: does not carry the page's description`);
  }
}
for (const loc of sitemap) if (!htmlFiles.some((f) => site + url(f) === loc)) fail(`sitemap lists ${loc}, which is not built`);

// llms.txt.
const llms = read('llms.txt');
if (!llms.startsWith('# ')) fail('llms.txt does not start with a title');
const listed = [...llms.matchAll(/\]\((https:\/\/intentional\.foo[^)]*)\)/g)].map((m) => m[1]);
for (const link of listed) if (!existsSync(path.join(dist, new URL(link).pathname))) fail(`llms.txt links ${link}, which is not built`);
for (const file of pages.filter((f) => f.endsWith('.md'))) {
  if (!listed.includes(site + '/' + path.relative(dist, file))) fail(`llms.txt does not list ${'/' + path.relative(dist, file)}`);
}

// The release feed: balanced tags, and every item a built page.
const feed = read('releases.xml');
const stack = [];
for (const [, close, name, selfClose] of feed.replace(/<\?[\s\S]*?\?>/, '').matchAll(/<(\/?)([\w:]+)[^>]*?(\/?)>/g)) {
  if (selfClose) continue;
  if (!close) stack.push(name); else if (stack.pop() !== name) { fail(`releases.xml: </${name}> does not close its tag`); break; }
}
if (stack.length) fail('releases.xml: unclosed tags');
for (const [, link] of feed.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>/g)) {
  if (!htmlFiles.some((f) => site + url(f) === link)) fail(`releases.xml links ${link}, which is not built`);
}

// Headers.
if (!/^\/\*\.md\n\s+Content-Type: text\/markdown/m.test(read('_headers'))) fail('_headers does not serve /*.md as text/markdown');

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Checked the heads, sitemap, Markdown copies, llms.txt and release feed of ${htmlFiles.length} pages in ${path.relative(process.cwd(), dist) || '.'}.`);
