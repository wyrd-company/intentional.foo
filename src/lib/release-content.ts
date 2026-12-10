// What the Intentional Release page shows as data: the tag of the example, the destinations, the accountability levels and the setup questions. The page and its Markdown copy both read it, so they say the same.

export const TAG = 'sample-cli@2.0.3';
export const ADOPT_CMD = 'toha apply gh:wyrd-company/intentional-release#templates/release-chain .';
export const dests = [
  { id: 'gh', name: 'GitHub Releases', text: 'The build that staging tested is attached to the release.', done: 'Attached' },
  { id: 'crates', name: 'crates.io', text: 'Published, then watched until people can really install it, however long the registry takes. cargo publish packages the crate again, so the staged file is not the one uploaded. After publishing, the service compares the registry\'s checksum with the staged digest.', done: 'Available', fails: true },
  { id: 'npm', name: 'npm', text: 'Published, then confirmed available to install.', done: 'Available' },
  { id: 'brew', name: 'Homebrew tap', text: 'Your tap gets the build that staging tested.', done: 'Available' },
  { id: 'action', name: 'Action major tag', text: 'The floating major tag, v2, moves to this release.', done: 'Moved' },
];
// Lowest first: each level adds to the one before it.
export const levels = [
  { n: 1, id: 'versioned', name: 'Versioned', now: false, text: 'Releases that say what they change: versions, changelogs and verifiable tags from intentional.' },
  { n: 2, id: 'tracked', name: 'Tracked', now: true, text: 'Every step followed from tag to publication. A failed one holds in view until re-run.' },
  { n: 3, id: 'proven', name: 'Proven', now: false, text: 'Proof for later: who released what, from which commit and workflow, and what was checked.' },
  { n: 4, id: 'gated', name: 'Gated', now: false, text: 'Production waits for a person you trust to approve the staged build, with one press in GitHub.' },
];
export const questions = [
  'Where do people get what this repository releases?',
  'Do people outside this repository\'s maintainers install or use what it releases?',
  'Does what this repository releases run inside other projects\' builds, CI or release workflows?',
  'Do people sign in through what this repository releases, or trust it with their data, money or secrets?',
];

/** What the ladder says about a level's availability. */
export const levelLabel = (l: (typeof levels)[number]) => (l.now ? 'Available now. ' : l.n === 1 ? 'Comes with Tracked. ' : 'Planned. ');
