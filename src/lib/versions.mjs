// The versions the docs name: each product's, and the docs' own. A plain
// module, because the Markdown plugin in astro.config.mjs reads it too, before
// Astro's collections exist.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

// Intentional Release does not publish its releases to this site yet, so the version of the
// template these docs describe is kept here, and Renovate proposes each new one (renovate.json).
const RELEASE_CHAIN = '0.5.4';

/** The newest release of a component published here, which its changelog's front matter names (`task check:releases` checks it). */
const published = (id) => /^version: "([^"]+)"$/m.exec(readFileSync(`docs/user/changelogs/${id}.md`, 'utf8'))[1];

export const intentionalVersion = published('intentional');

/** What each section's docs describe: the name and version its user sees, and where that release is described. */
export const documented = {
  cli: { name: 'intentional', version: intentionalVersion, href: `/releases/intentional/${intentionalVersion}/` },
  release: {
    name: 'release-chain',
    version: RELEASE_CHAIN,
    href: `https://github.com/wyrd-company/intentional-release/releases/tag/release-chain%40${RELEASE_CHAIN}`,
  },
};

// The site deploys on every push to main, between its releases too, so its version carries the commit it was built from.
const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
export const docsVersion = {
  version: `${JSON.parse(readFileSync('package.json', 'utf8')).version}+${commit.slice(0, 7)}`,
  href: `https://github.com/wyrd-company/intentional.foo/commit/${commit}`,
};

/** Puts the current release of intentional where a docs page's code says `{{intentional-version}}`. */
export const fillVersions = (text) => text.replaceAll('{{intentional-version}}', intentionalVersion);
