// What the site knows about its two products, in one place: the machine-readable
// files (llms.txt, the release feed, the Markdown copies) and the "Report a
// problem" links read it. The product pages keep their own copy; scripts/check-built.mjs
// fails when a Markdown copy's description drifts from its page's.
export const SITE_NAME = 'intentional';
export const SITE_DESCRIPTION = 'Documentation for intentional, the release command line tool, and Intentional Release, the release chain for GitHub Actions.';
export const SITE_REPO = 'wyrd-company/intentional.foo';
/** The product's own repository, which links to each component's. A page about one component links to that component's `repo` instead. */
export const PRODUCT_REPO = 'wyrd-company/intentional';

export interface Component {
  /** The id used in release and changelog paths. */
  id: 'intentional' | 'intentional-release';
  /** The docs section, which is also the product page's `product` prop. */
  section: 'cli' | 'release';
  name: string;
  repo: string;
  /** The product page's path. */
  path: string;
  title: string;
  description: string;
}

export const components: Component[] = [
  {
    id: 'intentional',
    section: 'cli',
    name: 'intentional',
    repo: 'wyrd-company/intentional-cli',
    path: '/',
    title: 'intentional: releases that say what they change',
    description: 'Say what each change means for users when you make it. intentional turns that into the next version and changelog for everything your repository releases, recorded as Git tags anyone can verify.',
  },
  {
    id: 'intentional-release',
    section: 'release',
    name: 'Intentional Release',
    repo: 'wyrd-company/intentional-release',
    path: '/release/',
    title: 'Intentional Release: stop writing release glue for every repository',
    description: 'Intentional Release builds, tests, gates and publishes each tagged version through GitHub Actions — from package registries, containers and cross-platform package managers to Cloudflare Workers and static sites. Early preview.',
  },
];

export const componentById = (id: string) => components.find((c) => c.id === id);
export const componentBySection = (section?: string) => components.find((c) => c.section === section);

export const MARKDOWN_TYPE = 'text/markdown; charset=utf-8';
/** The Markdown copy of a page, beside it: `/docs/cli/install/` is `/docs/cli/install.md`. A page that is the root of a folder, such as `/release/`, has `index.md` in it. */
export const markdownHref = (path: string, leaf = true) => (leaf ? path.replace(/\/$/, '') + '.md' : path.replace(/\/?$/, '/') + 'index.md');
export const releasesHref = (id: string, version: string) => `/releases/${id}/${version}/`;
export const changelogHref = (id: string) => `/releases/${id}/changelog/`;
export const RELEASES_FEED = '/releases.xml';

/** The text of the Markdown copy of a page: its title, a one-line description, then its Markdown. */
export function pageMarkdown(title: string, description: string | undefined, body: string): string {
  // A relative image points at a file that is not served beside the copy, so its description stands in.
  const text = body.replace(/!\[([^\]]*)\]\((?![a-z]+:|\/)[^)]*\)/g, (_, alt) => (alt ? `*Figure: ${alt}*` : ''));
  return `# ${title}\n\n${description ? `${description}\n\n` : ''}${text.trim()}\n`;
}

/** A GitHub issue draft the visitor reviews and submits on GitHub. */
export function issueReportUrl(page: string, title: string, component?: Component): string {
  const repo = component?.repo ?? SITE_REPO;
  const body = [
    '## Problem',
    '',
    'Describe the problem and what you expected to happen.',
    '',
    '## Page details',
    '',
    `Page: ${page}`,
    `Title: ${title}`,
  ];
  if (component) body.push(`Product: ${component.name}`);
  const url = new URL(`https://github.com/${repo}/issues/new`);
  url.searchParams.set('title', `Page problem: ${title}`);
  url.searchParams.set('body', body.join('\n'));
  return url.href;
}
