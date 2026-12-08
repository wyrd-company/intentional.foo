// Data for alternative 11, copied from alternative 5's data.ts and reshaped
// around release units. `{v}` marks the version line that `apply` rewrites;
// every other byte of each file stays as written.

export type Level = 'patch' | 'minor' | 'major';
export const levels: Level[] = ['patch', 'minor', 'major'];

/** Semantic version arithmetic: 1.4.0 -> 1.4.1 / 1.5.0 / 2.0.0. */
export function bump(v: string, level: Level): string {
  const [maj, min, pat] = v.split('.').map(Number);
  if (level === 'major') return `${maj + 1}.0.0`;
  if (level === 'minor') return `${maj}.${min + 1}.0`;
  return `${maj}.${min}.${pat + 1}`;
}

export type Manifest = {
  id: string;
  label: string;
  file: string;
  unit: string;
  lines: string[];
};

export type Unit = {
  id: string;
  version: string;
  kind: string; // one manifest, several, none
  tag: (v: string) => string;
};

// Three release units: one version, one changelog and one primary tag each.
export const units: Unit[] = [
  { id: 'sample-library', version: '1.4.0', kind: 'six manifests', tag: (v) => `sample-library@${v}` },
  { id: 'toolbox', version: '1.4.0', kind: 'one manifest', tag: (v) => `toolbox@${v}` },
  // Go modules take their version from the tag, with a v prefix.
  { id: 'sample-module', version: '1.4.0', kind: 'no manifest, tag only', tag: (v) => `v${v}` },
];

export const manifests: Manifest[] = [
  {
    id: 'npm', label: 'npm', file: 'packages/library/package.json', unit: 'sample-library',
    lines: [
      '{',
      '  "name": "@example/sample-library",',
      '  "version": "{v}",',
      '  "type": "module",',
      '  "exports": "./dist/index.js"',
      '}',
    ],
  },
  {
    id: 'cargo', label: 'Cargo', file: 'crates/library/Cargo.toml', unit: 'sample-library',
    lines: [
      '[package]',
      'name = "sample-library"',
      'version = "{v}"  # set by apply',
      'edition = "2021"',
      '',
      '[dependencies]',
      'serde = "1"',
    ],
  },
  {
    id: 'pub', label: 'Pub', file: 'packages/library/pubspec.yaml', unit: 'sample-library',
    lines: [
      'name: sample_library',
      'description: A sample Dart library.',
      'version: {v}',
      '',
      'environment:',
      "  sdk: '>=3.3.0 <4.0.0'",
    ],
  },
  {
    id: 'python', label: 'Python', file: 'pyproject.toml', unit: 'sample-library',
    lines: [
      '[project]',
      'name = "sample-library"',
      'version = "{v}"',
      'requires-python = ">=3.9"',
      '',
      '[build-system]',
      'requires = ["hatchling"]',
    ],
  },
  {
    id: 'msbuild', label: 'MSBuild', file: 'src/Library/Library.csproj', unit: 'sample-library',
    lines: [
      '<Project Sdk="Microsoft.NET.Sdk">',
      '  <PropertyGroup>',
      '    <OutputType>Library</OutputType>',
      '    <Version>{v}</Version>',
      '    <Nullable>enable</Nullable>',
      '  </PropertyGroup>',
      '</Project>',
    ],
  },
  {
    id: 'generic', label: 'Any YAML field', file: 'deploy/service.yml', unit: 'sample-library',
    lines: [
      '# Any JSON, TOML or YAML field.',
      'service:',
      '  name: sample-api',
      '  version: {v}  # kept in step',
      '  port: 8080',
    ],
  },
  {
    id: 'devcontainer', label: 'Dev Container', file: 'src/toolbox/devcontainer-feature.json', unit: 'toolbox',
    lines: [
      '{',
      '  "id": "toolbox",',
      '  "version": "{v}",',
      '  "name": "Toolbox",',
      '  "options": {}',
      '}',
    ],
  },
  {
    id: 'go', label: 'Go modules', file: 'go.mod', unit: 'sample-module',
    lines: [],
  },
];

export const messages: Record<Level, string> = {
  patch: 'Fix a crash when the config file is empty.',
  minor: 'Add a user-visible capability.',
  major: 'Remove the deprecated sync API.',
};

export const installTabs = [
  { id: 'brew', label: 'Homebrew', cmd: 'brew install wyrd-company/tools/intentional' },
  { id: 'cargo', label: 'Cargo', cmd: 'cargo install intentional-cli --locked' },
  { id: 'npm', label: 'npm', cmd: 'npm install --global @wyrd-company/intentional' },
  { id: 'npx', label: 'npx', cmd: 'npx --yes @wyrd-company/intentional --version' },
];

// Intentional Release.
export type Rung = 'versioned' | 'tracked' | 'proven' | 'gated';
export const ladder: { id: Rung; label: string; adds: string }[] = [
  { id: 'versioned', label: 'Versioned', adds: 'Versions, changelogs and verifiable tags from intentional.' },
  { id: 'tracked', label: 'Tracked', adds: 'Every step followed from tag to publication, held and retried when it fails.' },
  { id: 'proven', label: 'Proven', adds: 'A record of who released what, from which commit and workflow, and what was checked.' },
  { id: 'gated', label: 'Gated', adds: 'Production waits for a person you trust to approve the staged build, with one press in GitHub.' },
];

export const destinations = [
  { id: 'gh', label: 'GitHub Releases', note: 'the staged build attached to the release' },
  { id: 'crates', label: 'crates.io', note: 'tested from the very file published' },
  { id: 'npm', label: 'npm', note: 'tested from the very file published' },
  { id: 'brew', label: 'Homebrew tap', note: 'brew users get the build staging tested' },
  { id: 'action', label: 'Action major tag', note: 'v2 moves to the new release' },
];
