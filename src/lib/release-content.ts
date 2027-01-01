// The release page and its Markdown copy share the example, capabilities, destinations and interview questions.

export const TAG = 'sample-cli@2.0.3';
export const ADOPT_CMD = 'toha apply gh:wyrd-company/intentional-release#templates/release-chain .';
export const dests = [
  { id: 'gh', name: 'GitHub Releases', text: 'The tested files are attached to the published release.', done: 'Published' },
  { id: 'crates', name: 'crates.io', text: 'The run checks the packaged crates before publishing, then waits until Cargo can download the staged bytes.', done: 'Available' },
  { id: 'npm', name: 'npm', text: 'The run publishes the staged tarballs, then waits until npm serves the same bytes to installers.', done: 'Available' },
  { id: 'brew', name: 'Homebrew tap', text: 'The run pushes the staged formula to your tap.', done: 'Updated' },
  { id: 'action', name: 'Action major tag', text: 'The floating major tag moves to this release’s commit.', done: 'Moved' },
];
export const capabilities = [
  {
    name: 'Package registries',
    text: 'Publish to npm (including platform packages), crates.io, PyPI and NuGet with GitHub Actions OIDC trusted publishing, then verify each registry serves the staged bytes.',
    href: '/docs/release/release-chain/#package-registries',
    linkText: 'Package registries',
  },
  {
    name: 'GitHub Releases & package managers',
    text: 'Publish clean GitHub Releases with multi-unit notes, update Homebrew taps directly or by pull request, ship Linux packages to APT, RPM and AUR repositories, and publish Windows packages to Scoop, WinGet and Chocolatey with optional Authenticode signing.',
    href: '/docs/release/release-chain/#github-release',
    linkText: 'GitHub Releases and package managers',
  },
  {
    name: 'Containers, Features & Actions',
    text: 'Promote verified GHCR container images and Dev Container Features by digest without rebuilding, and maintain GitHub Actions floating major tags from 1.0.0 onward.',
    href: '/docs/release/release-chain/#ghcr-container-images',
    linkText: 'GHCR and Features',
  },
  {
    name: 'Cloudflare Workers, static sites & Pages',
    text: 'Stage a bundle per environment from the tagged commit, deploy and live-verify pre-production environments in order, deploy production’s own staged bundle, and ship GitHub Pages sites with optional infrastructure stall gates.',
    href: '/docs/release/deploy-cloudflare-worker/',
    linkText: 'Deploy a Cloudflare Worker',
  },
  {
    name: 'Optional production approval',
    text: 'Hold production deployment and publishing for human review using GitHub environment reviewers or the optional approval service at release.intentional.foo on any GitHub plan.',
    href: '/docs/release/adopt/#set-up-approval',
    linkText: 'Set up approval',
  },
  {
    name: 'Runners, merge queues & tracing',
    text: 'Target custom or self-hosted GitHub Actions runners per OS, integrate with GitHub merge queues, and export OpenTelemetry traces for every release run.',
    href: '/docs/release/choose-runners/',
    linkText: 'Choose runners',
  },
  {
    name: 'Automated template updates',
    text: 'Keep generated release workflows current with rolling update pull requests, and answer newly added interview questions locally or in the optional browser Interview UI on release.intentional.foo.',
    href: '/docs/release/update-template/',
    linkText: 'Automate template updates',
  },
];
export const questions = [
  'Where do people get what this repository releases?',
  'Deploy a Cloudflare Worker or static site across environments?',
  'Require human approval before production deployment or publishing?',
  'Which workflow builds and tests each push to the default branch?',
  'Does the default branch require a pull request for every change?',
];
