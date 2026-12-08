// Shared docs navigation for the prototypes. `slug` pages that exist in an
// alternative are built; the rest render in navigation as not-yet-written.
export const docsNav = [
  {
    section: 'Start',
    items: [
      { title: 'Get started', slug: '' },
      { title: 'Install', slug: 'install' },
      { title: 'Initialize a repository', slug: 'init' },
    ],
  },
  {
    section: 'Release',
    items: [
      { title: 'Declare changes', slug: 'intents' },
      { title: 'Preview and check', slug: 'status' },
      { title: 'Apply and tag', slug: 'apply' },
      { title: 'Verify a release', slug: 'verify' },
      { title: 'Channels and prereleases', slug: 'channels' },
    ],
  },
  {
    section: 'Reference',
    items: [
      { title: 'Configuration', slug: 'config' },
      { title: 'Release Model', slug: 'release-model' },
      { title: 'GitHub Action', slug: 'action' },
      { title: 'Adopt from Changesets', slug: 'changesets' },
    ],
  },
] as const;

export const builtDocs = ['', 'verify'];
