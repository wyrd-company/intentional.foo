// The versions the docs name: each product's, and the docs' own. A plain
// module, because the Markdown plugin in astro.config.mjs reads it too, before
// Astro's collections exist.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';

// Intentional Release does not publish its releases to this site yet, so the version of the
// template these docs describe is kept here, and Renovate proposes each new one (renovate.json).
const RELEASE_CHAIN = '0.10.0';

/** The newest of these versions that is not a prerelease, which a plain install does not give. */
export const newestStable = (versions) => versions.filter((v) => !v.includes('-')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).at(-1);

/** The release of intentional that a plain install gives, from the release notes published here. */
export const intentionalVersion = newestStable(
  readdirSync('docs/user/releases/intentional').filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)),
);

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
