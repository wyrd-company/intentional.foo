// The Markdown copy of a product page: everything the page says, as headings,
// lists and code blocks, then where its documentation and releases are. The page
// is built from components, so the copy is written from the same data modules
// (home-content, release-content, site/data) and the same wording, not converted from it.
import { getCollection } from 'astro:content';
import { ecosystems, installs, unitOf } from '../components/site/data';
import { units, session, around } from './home-content';
import { TAG, ADOPT_CMD, dests, capabilities, questions } from './release-content';
import { docHref } from '../components/docs/sections';
import { components, markdownHref, pageMarkdown, type Component } from './site';

export async function productMarkdown(component: Component): Promise<string> {
  const docs = (await getCollection('docs'))
    .filter((e) => e.id.startsWith(`${component.section}/`))
    .sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
  const lines: string[] = component.section === 'cli' ? cliLines() : releaseLines();
  lines.push('## Documentation', '');
  lines.push(...docs.map((e) => `- [${e.data.title}](${markdownHref(docHref(e.id))}): ${e.data.description}`), '');
  lines.push('## Releases', '', `- [Release notes](/releases/${component.id}/) and [changelog](/releases/${component.id}/changelog/)`, `- [Source](https://github.com/${component.repo})`);
  const others = components.filter((c) => c !== component).map((c) => `[${c.name}](${markdownHref(c.path, false)})`);
  lines.push('', `Also from this site: ${others.join(', ')}.`);
  return pageMarkdown(component.name, component.description, lines.join('\n'));
}

const fence = (code: string, lang = '') => ['```' + lang, code, '```', ''];

function cliLines(): string[] {
  return [
    '## Releases that say what they change',
    '',
    'A breaking change shipped as a fix is found by your users. With `intentional`, whoever makes a change, person or coding agent, says what it means for users while it is fresh. The version and changelog follow.',
    '',
    '## One way to release, whatever the language',
    '',
    'Declare the change once, and `intentional apply` writes that version into every manifest that carries it. All your projects manage versions the same way, whatever their language. One release commit changes these files:',
    '',
    ...ecosystems.map((e) => `- ${e.label} (\`${e.file}\`, release unit ${unitOf[e.id]}): ${e.noFileChange ? 'No line changes.' : `${e.from} becomes ${e.to}.`} ${e.note}`),
    '',
    '## Version your CLI separately from your library',
    '',
    'Your CLI can ship a fix without your library, and your users still see one library, even when its version lives in several manifests or in none. So each is a release unit, with its own version and changelog. Describe them once, in `.intentional/config.yml`.',
    '',
    ...units.flatMap((u) => [`### ${u.kind.replace(/\.$/, '')}: ${u.id}`, '', u.text, '', ...fence(u.cfg, 'yaml'), `Tag: \`${u.prev}\` becomes \`${u.tag}\`.`, '']),
    '## Keep your release process. Add four commands.',
    '',
    'A release tool should not take over the steps you want to own. Intentional only versions and tags. It never commits, pushes, publishes or calls a hosting platform. Steps marked "yours" stay yours.',
    '',
    ...session.map((s, i) => `${i + 1}. ${s.verb}${s.yours ? ' (yours)' : ''}: \`${s.cmd}\`. ${s.note}`),
    '',
    '### For everyone around it',
    '',
    ...around.flatMap((a) => [`- \`$ ${a.cmd}\`: ${a.note}`]),
    '',
    '## Install',
    '',
    'One native executable: no service to sign up for, no credentials to hand over. Prebuilt for Linux (x64, arm64), macOS (arm64) and Windows (x64); elsewhere, Cargo builds it from source.',
    '',
    ...installs.map((i) => `- ${i.label} (${i.hint}): \`${i.cmd}\``),
    '',
    'Then run `intentional init`. It finds your manifests and proposes release units, with its evidence, for you to confirm, even in a repository that already releases or uses Changesets. [Get started in the docs](/docs/cli/get-started.md).',
    '',
    '## Ship it without writing release glue',
    '',
    'Early preview. [Intentional Release](/release/index.md) builds, tests, publishes and deploys from that tag through GitHub Actions.',
    '',
  ];
}

function releaseLines(): string[] {
  return [
    'Intentional Release is in early preview. Join it from the product page.',
    '',
    '## Stop writing release glue for every repository',
    '',
    'Build from the tagged commit, smoke-test staged packages, live-verify pre-production Cloudflare environments, optionally pause for human approval, and publish the verified artifacts or deploy to Cloudflare or GitHub Pages.',
    '',
    '## See every step. Recover without starting over',
    '',
    'This example shows a release whose crates.io upload succeeds before the registry serves the crate. Try the interactive example on the product page.',
    '',
    `1. **The tag:** \`${TAG}\`. The version workflow tags the release and starts the **Release** run at that tag.`,
    '2. **Build and test.** The run builds from the tagged commit, stages the files with their digests and smoke tests them before publishing.',
    '3. **Publish.** The run publishes to the targets you chose. This example uses five.',
    '',
    ...dests.map((d) => `   - ${d.name}: ${d.text} (${d.done}.)`),
    '',
    '4. **Finish the release.** If the registry wait times out, choose **Re-run failed jobs** in GitHub Actions. The successful upload carries over, and the wait runs again. Hooks that follow a registry wait for it to serve the release. The optional announcement follows publication and hooks.',
    '',
    '[Recover a release](/docs/release/recover-standalone.md).',
    '',
    '## One chain for every target you ship',
    '',
    'Pick only the targets and gates each repository needs. Publish targets ship the smoke-tested artifacts in dependency order, and deployments verify pre-production Cloudflare environments before production or publish to GitHub Pages, with optional infrastructure stall gates.',
    '',
    ...capabilities.map((c) => `- **${c.name}:** ${c.text}`),
    '',
    '## Answer questions. Get exactly the workflows you need',
    '',
    'The template reads the Release Model that the intentional CLI writes and generates the workflows for your repository.',
    '',
    '### Run the interview',
    '',
    ...fence(ADOPT_CMD, 'sh'),
    'Name your publish targets and any workflows you want to run as release hooks. The template prints a setup list based on your answers.',
    '',
    ...questions.map((q, i) => `${i + 1}. ${q}`),
    '',
    '### Commit the workflows and follow the setup list',
    '',
    'After setup, a successful CI run on the default branch with change intents pending starts the **Version** workflow. It applies the intents and lands the version commit directly or through a release pull request. After that commit lands, the workflow tags it and starts **Release**.',
    '',
    '## Join the early preview',
    '',
    'Leave your email on the product page, and we will tell you when your repositories can join the early preview. No need to wait: Release builds on [`intentional`](/index.md), the CLI that versions and tags. Install that today.',
    '',
  ];
}
