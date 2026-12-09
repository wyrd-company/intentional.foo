// Manifest examples copied from alternative 5 (via 9). `{v}` marks the version,
// which `apply` rewrites from `from` to `to`; every other byte stays.
// In this alternative they are the files of one apply commit, in a repository
// with three release units (see `units` below).
export type Eco = {
  id: string;
  label: string;
  file: string;
  lang: string;
  lines: string[];
  from: string;
  to: string;
  note: string;
  noFileChange?: boolean;
};

export const ecosystems: Eco[] = [
  {
    id: 'npm', label: 'npm', file: 'packages/library/package.json', lang: 'json', from: '1.4.0', to: '1.5.0',
    lines: [
      '{',
      '  "name": "@example/sample-library",',
      '  "version": "{v}",',
      '  "type": "module",',
      '  "exports": { ".": "./dist/index.js" }',
      '}',
    ],
    note: 'The "version" field changes. Key order, indentation and the exports map stay as you wrote them.',
  },
  {
    id: 'cargo', label: 'Cargo', file: 'crates/library/Cargo.toml', lang: 'toml', from: '1.4.0', to: '1.5.0',
    lines: [
      '[package]',
      'name = "sample-library"',
      'version = "{v}"  # bumped by intentional',
      'edition = "2021"',
      '',
      '[dependencies]',
      'serde = { version = "1", features = ["derive"] }',
    ],
    note: 'Only [package] version moves. The trailing comment and the dependency table are untouched.',
  },
  {
    id: 'pub', label: 'Pub', file: 'packages/library/pubspec.yaml', lang: 'yaml', from: '1.4.0', to: '1.5.0',
    lines: [
      'name: sample_library',
      'description: A sample Dart library.',
      'version: {v}',
      '',
      'environment:',
      "  sdk: '>=3.3.0 <4.0.0'",
    ],
    note: 'The top-level version key changes; the SDK constraint and blank lines stay.',
  },
  {
    id: 'python', label: 'Python', file: 'pyproject.toml', lang: 'toml', from: '1.4.0', to: '1.5.0',
    lines: [
      '[project]',
      'name = "sample-library"',
      'version = "{v}"',
      'requires-python = ">=3.9"',
      '',
      '[build-system]',
      'requires = ["hatchling"]',
      'build-backend = "hatchling.build"',
    ],
    note: 'PEP 621: the version in the [project] table. The build-system table is left alone.',
  },
  {
    id: 'msbuild', label: 'MSBuild', file: 'src/Library/Library.csproj', lang: 'xml', from: '1.4.0', to: '1.5.0',
    lines: [
      '<Project Sdk="Microsoft.NET.Sdk">',
      '  <PropertyGroup>',
      '    <TargetFramework>net8.0</TargetFramework>',
      '    <Version>{v}</Version>',
      '    <Nullable>enable</Nullable>',
      '  </PropertyGroup>',
      '</Project>',
    ],
    note: 'The <Version> property changes. Other properties and the element layout stay.',
  },
  {
    id: 'go', label: 'Go', file: 'go.mod', lang: 'go', from: 'v1.4.0', to: 'v1.5.0',
    lines: [
      'module github.com/example/sample-library',
      '',
      'go 1.22',
      '',
      'require golang.org/x/text v0.14.0',
    ],
    noFileChange: true,
    note: 'Go modules take their version from the Git tag, so apply writes nothing here. The tag v1.5.0 on this commit is the version.',
  },
  {
    id: 'devcontainer', label: 'Dev Container', file: 'src/toolbox/devcontainer-feature.json', lang: 'json', from: '1.4.0', to: '1.5.0',
    lines: [
      '{',
      '  "id": "toolbox",',
      '  "version": "{v}",',
      '  "name": "Toolbox",',
      '  "options": {}',
      '}',
    ],
    note: 'Features and Templates carry their version in their own JSON file; it is the only line that changes.',
  },
  {
    id: 'generic', label: 'JSON, TOML, YAML', file: 'deploy/service.yml', lang: 'yaml', from: '1.4.0', to: '1.5.0',
    lines: [
      '# Any file with a version field works.',
      'service:',
      '  name: sample-api',
      '  version: {v}   # keep in step with the library',
      '  port: 8080',
    ],
    note: 'Point a projection at any JSON, TOML or YAML field. Comments and spacing around it are kept.',
  },
];

// Which release unit each manifest belongs to.
export const unitOf: Record<string, string> = {
  npm: 'sample-library', cargo: 'sample-library', pub: 'sample-library', python: 'sample-library', msbuild: 'sample-library', generic: 'sample-library',
  go: 'sample-module',
  devcontainer: 'toolbox',
};

export const units = [
  { id: 'sample-library', kind: 'Several manifests', files: ['package.json', 'Cargo.toml', 'pubspec.yaml', 'pyproject.toml', 'Library.csproj', 'deploy/service.yml'], template: '{id}@{version}', tag: 'sample-library@1.5.0' },
  { id: 'toolbox', kind: 'One manifest', files: ['devcontainer-feature.json'], template: '{id}@{version}', tag: 'toolbox@1.5.0' },
  { id: 'sample-module', kind: 'None', files: [], template: 'v{version}', tag: 'v1.5.0' },
];

export const installs = [
  { id: 'brew', label: 'Homebrew', cmd: 'brew install wyrd-company/tools/intentional' },
  { id: 'cargo', label: 'Cargo', cmd: 'cargo install intentional-cli --locked' },
  { id: 'npm', label: 'npm', cmd: 'npm install --global @wyrd-company/intentional' },
  { id: 'npx', label: 'npx, without installing', cmd: 'npx --yes @wyrd-company/intentional --version' },
];
