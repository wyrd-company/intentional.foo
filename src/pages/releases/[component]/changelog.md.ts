// The Markdown copy of a component's changelog: the generated file, verbatim.
import type { APIRoute, GetStaticPaths } from 'astro';
import { changelogOf, githubReleases } from '../../../lib/releases';
import { MARKDOWN_TYPE, components, type Component } from '../../../lib/site';

export const getStaticPaths = (() => components.map((component) => ({ params: { component: component.id }, props: { component } }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ component: Component }> = async ({ props: { component } }) => {
  const entry = await changelogOf(component);
  const body = entry?.body ?? `# ${component.name} changelog\n\nThe changelog has not been published here yet. Read [the releases on GitHub](${githubReleases(component)}).\n`;
  return new Response(body.endsWith('\n') ? body : body + '\n', { headers: { 'Content-Type': MARKDOWN_TYPE } });
};
