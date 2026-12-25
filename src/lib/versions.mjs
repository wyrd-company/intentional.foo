// The versions the docs name. A plain
// module, because the Markdown plugin in astro.config.mjs reads it too, before
// Astro's collections exist.
import { readFileSync } from 'node:fs';

/** The newest release of a component published here, which its changelog's front matter names (`task check:releases` checks it). */
const published = (id) => /^version: "([^"]+)"$/m.exec(readFileSync(`docs/user/changelogs/${id}.md`, 'utf8'))[1];

export const intentionalVersion = published('intentional');

/** Puts the current release of intentional where a docs page's code says `{{intentional-version}}`. */
export const fillVersions = (text) => text.replaceAll('{{intentional-version}}', intentionalVersion);
