// The release page and its Markdown copy share the example, destinations and interview questions.

export const TAG = 'sample-cli@2.0.3';
export const ADOPT_CMD = 'toha apply gh:wyrd-company/intentional-release#templates/release-chain .';
export const dests = [
  { id: 'gh', name: 'GitHub Releases', text: 'The tested files are attached to the published release.', done: 'Published' },
  { id: 'crates', name: 'crates.io', text: 'The run checks the packaged crates before publishing, then waits until Cargo can download the staged bytes.', done: 'Available' },
  { id: 'npm', name: 'npm', text: 'The run publishes the staged tarballs, then waits until npm serves the same bytes to installers.', done: 'Available' },
  { id: 'brew', name: 'Homebrew tap', text: 'The run pushes the staged formula to your tap.', done: 'Updated' },
  { id: 'action', name: 'Action major tag', text: 'The floating major tag moves to this release’s commit.', done: 'Moved' },
];
export const questions = [
  'Where do people get what this repository releases?',
  'Announce each release once every target serves it?',
  'Which workflow builds and tests each push to the default branch?',
  'Does the default branch require a pull request for every change?',
];
