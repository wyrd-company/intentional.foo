// The Markdown copy of a product page: everything the page says, as headings,
// lists and code blocks, then where its documentation and releases are. The page
// is built from components, so the copy is written from the same data modules
// (home-content, release-content, site/data) and the same wording, not converted from it.
import { getCollection } from 'astro:content';
import { ecosystems, installs, unitOf } from '../components/site/data';
import { units, session, around } from './home-content';
import { TAG, ADOPT_CMD, dests, levels, levelLabel, questions } from './release-content';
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
    'Early preview. A tag is not yet in your users\' hands. [Intentional Release](/release/index.md) takes the build you tested everywhere they get it, with the accountability you choose.',
    '',
  ];
}

function releaseLines(): string[] {
  return [
    'Intentional Release is in early preview. Join it from the product page.',
    '',
    '## Stop writing release glue for every repository',
    '',
    'Every repository rewrites the same waiting, checking, approving and retrying between release steps. Intentional Release does that work, from the tag to everywhere your users get it.',
    '',
    '## See every step. Recover without starting over',
    '',
    'The early preview offers Tracked: every step followed from tag to publication, and a failed one held in view. Approval is planned, as the Gated level. This is one release, step by step:',
    '',
    `1. The tag \`${TAG}\`. Created by \`intentional tag\`. From here the service does the waiting and handing off between steps, and records each one against this tag.`,
    '2. Your workflows build it, once. Building, signing and uploading stay yours. Every later step uses this build.',
    '3. Staging tests the build your users will get. Each package is tested before anyone can install it. A build that fails here goes no further. A crate is the exception: [crates.io](/docs/release/release-chain.md) gets a package made again at publish time.',
    '4. Someone you trust vouches for it (planned, with Gated). They approve this staged build with one press in GitHub. That is the build that ships.',
    `5. The build goes to every destination:`,
    '',
    ...dests.map((d) => `   - ${d.name}: ${d.text} (${d.done}.)${d.fails ? ' A failed step does not leave you working out what already shipped. The release holds here, in view. Re-run this step alone; the destinations that succeeded are not redone.' : ''}`),
    '',
    '6. What you tested is what everyone has. Every registry, package index and environment the repository releases to has the build that staging tested. None was skipped without you knowing. The crate on crates.io is checked against that build by checksum, after it is published.',
    '',
    '## Know what you are approving',
    '',
    'Planned. Approval comes with the Gated level. The early preview does not have it.',
    '',
    'The release check on the commit shows each step and gate, with links to its runs, so approving does not start with digging through workflows. With Gated, one press approves the staged build. The gates are planned to work for private repositories on any GitHub plan, and to use GitHub\'s own environment reviewers where your plan has them.',
    '',
    '## Answer questions. Get exactly the workflows you need',
    '',
    'Each repository gets the workflows its own answers call for, so they differ where your repositories differ and work the same way everywhere else. Each versions with `intentional` first, and Release reads the release model the CLI writes.',
    '',
    '### Run the interview',
    '',
    ...fence('$ ' + ADOPT_CMD, 'sh'),
    'You get a chain of small workflows, one for each step, that you can follow, change and re-run alone, and a list of the setup your answers call for. Among other things, it asks:',
    '',
    ...questions.map((q, i) => `${i + 1}. ${q}`),
    '',
    '### Choose how much accountability',
    '',
    'Riskier releases get more ceremony. Your answers suggest a level, and each level adds to the one before it. Only Tracked is available now; the template offers it whatever the answers suggest.',
    '',
    ...levels.map((l) => `- ${l.name}. ${levelLabel(l).trim()} ${l.n > 1 ? 'Adds: ' : ''}${l.text}`),
    '',
    '### Commit the workflows and install the GitHub App',
    '',
    'Installing the Intentional Release GitHub App registers the repository. The next time CI passes on your default branch with intents pending, `version.yml` applies them, commits the version, tags it and starts the release.',
    '',
    'At the planned Proven and Gated levels, you will choose who makes release commits and tags: Intentional Release, or your own GitHub App, with its key kept where you keep it.',
    '',
    '## Join the early preview',
    '',
    'Leave your email on the product page, and we will tell you when your repositories can join the early preview. No need to wait: Release builds on [`intentional`](/index.md), the CLI that versions and tags. Install that today.',
    '',
  ];
}
