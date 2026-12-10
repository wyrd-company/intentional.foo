// Release notes and changelogs, from docs/user/releases/ and docs/user/changelogs/.
import { getCollection, type CollectionEntry } from 'astro:content';
import { components, type Component } from './site';

export type Release = CollectionEntry<'releases'>;

// Asked once: while there are no releases yet, each ask makes Astro warn that the collection is empty.
const releaseEntries = getCollection('releases');
const changelogEntries = getCollection('changelogs');

const byNewest = (a: Release, b: Release) =>
  b.data.date.getTime() - a.data.date.getTime() || b.data.version.localeCompare(a.data.version, 'en', { numeric: true });

/** Every release of a component, newest first; of all components when none is named. */
export async function releasesOf(component?: Component): Promise<Release[]> {
  const all = await releaseEntries;
  const wrong = all.filter((r) => r.id !== `${r.data.component}/${r.data.version}`);
  if (wrong.length) throw new Error(`Release notes whose path is not <component>/<version>.md: ${wrong.map((r) => r.id).join(', ')}`);
  return all.filter((r) => !component || r.data.component === component.id).sort(byNewest);
}

export async function changelogOf(component: Component) {
  return (await changelogEntries).find((c) => c.id === component.id);
}

export const isoDate = (d: Date) => d.toISOString().slice(0, 10);
export const componentName = (id: string) => components.find((c) => c.id === id)?.name ?? id;

/** Where to read releases when there are none here yet. */
export const githubReleases = (c: Component) => `https://github.com/${c.repo}/releases`;
