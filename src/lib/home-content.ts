// What the intentional product page shows as data: the release unit samples, the six steps of a release and the commands around them. The page and its Markdown copy both read it, so they say the same.

export const units = [
  {
    id: 'sample-cli',
    kind: 'One manifest.',
    text: 'A Rust crate. Its version goes into its Cargo.toml.',
    cfg: `release-units:
  sample-cli:
    path: crates/cli
    projections:
      - adapter: cargo
        file: Cargo.toml
        mode: committed
    tags:
      primary:
        role: primary
        template: "{id}@{version}"`,
    tag: 'sample-cli@2.0.3', prev: 'sample-cli@2.0.2',
  },
  {
    id: 'sample-library',
    kind: 'Several.',
    text: 'A library published to several ecosystems. One decision gives every manifest the same number.',
    cfg: `release-units:
  sample-library:
    path: packages/library
    projections:
      - adapter: npm
        file: package.json
        mode: committed
      - adapter: pub
        file: pubspec.yaml
        mode: committed
      # …one projection for each manifest
    tags:
      primary:
        role: primary
        template: "{id}@{version}"`,
    tag: 'sample-library@1.5.0', prev: 'sample-library@1.4.0',
  },
  {
    id: 'sample-module',
    kind: 'None.',
    text: 'A Go module. No file carries its version, so the tag does. Same commands.',
    cfg: `release-units:
  sample-module:
    path: .
    projections:
      - adapter: go
        file: go.mod
        mode: none
    tags:
      primary:
        role: primary
        template: "{id}@{version}"
      go:
        role: projection
        template: "v{version}"`,
    tag: 'sample-module@1.5.0', prev: 'sample-module@1.4.0',
  },
];

export const session = [
  { verb: 'add', cmd: 'intentional add --release-unit sample-library:minor --message "Add a user-visible capability."', note: 'Tell the reviewer what users will notice and how much it matters. The intent is a small Markdown file, committed with the code, so they can check one against the other.' },
  { verb: 'status', cmd: 'intentional status', note: 'See at any moment what is waiting and how significant the next release will be: pending intents, current versions from tags, next versions, any drift. Nothing is written.' },
  { verb: 'apply', cmd: 'intentional apply', note: 'At release time the descriptions are already written. One planned operation writes every manifest and changelog and consumes the intents. Preview it first with a dry run.' },
  { verb: 'commit', cmd: 'git add -A && git commit -m "chore: apply release"', note: 'Yours, with your message and your branch rules. Intentional never commits.', yours: true },
  { verb: 'tag', cmd: 'intentional tag', note: 'The record of what was released. Each annotated tag binds the version, its commit and the plan digest, so anyone can check it later.' },
  { verb: 'push', cmd: 'git push --follow-tags', note: 'Yours too, and so are building and publishing, in the CI you already run.', yours: true },
];
export const around = [
  { cmd: 'intentional check', note: 'For your reviewers, in CI: catches a release problem, such as an invalid intent or a manifest that has drifted from its tag, before it ships.' },
  { cmd: 'intentional verify sample-library@1.5.0', note: 'For anyone who depends on you: confirms a release is what its tags record, offline, from Git history alone.' },
  { cmd: 'intentional skill', note: 'For your coding agent: prints a SKILL.md that matches the installed version, so the convention is written where an agent can read and follow it.' },
];
