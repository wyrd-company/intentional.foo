// Copied from alternative 5 (src/pages/5/_components/data.ts and ReleaseMap.tsx),
// with the colours removed: alternative 10 is black and white plus one signal.
// `{v}` marks the version, which `apply` rewrites from `from` to `to`.
export type Eco = {
  id: string;
  label: string;
  file: string;
  lines: string[];
  from: string;
  to: string;
  noFileChange?: boolean;
};

export const ecosystems: Eco[] = [
  {
    id: 'npm', label: 'npm', file: 'packages/library/package.json', from: '1.4.0', to: '1.5.0',
    lines: ['{', '  "name": "@example/sample-library",', '  "version": "{v}",', '  "type": "module",', '  "exports": { ".": "./dist/index.js" }', '}'],
  },
  {
    id: 'cargo', label: 'Cargo', file: 'crates/library/Cargo.toml', from: '1.4.0', to: '1.5.0',
    lines: ['[package]', 'name = "sample-library"', 'version = "{v}"  # bumped by intentional', 'edition = "2021"', '', '[dependencies]', 'serde = { version = "1", features = ["derive"] }'],
  },
  {
    id: 'pub', label: 'Pub', file: 'packages/library/pubspec.yaml', from: '1.4.0', to: '1.5.0',
    lines: ['name: sample_library', 'description: A sample Dart library.', 'version: {v}', '', 'environment:', "  sdk: '>=3.3.0 <4.0.0'"],
  },
  {
    id: 'python', label: 'Python', file: 'pyproject.toml', from: '1.4.0', to: '1.5.0',
    lines: ['[project]', 'name = "sample-library"', 'version = "{v}"', 'requires-python = ">=3.9"', '', '[build-system]', 'requires = ["hatchling"]', 'build-backend = "hatchling.build"'],
  },
  {
    id: 'msbuild', label: 'MSBuild', file: 'src/Library/Library.csproj', from: '1.4.0', to: '1.5.0',
    lines: ['<Project Sdk="Microsoft.NET.Sdk">', '  <PropertyGroup>', '    <TargetFramework>net8.0</TargetFramework>', '    <Version>{v}</Version>', '    <Nullable>enable</Nullable>', '  </PropertyGroup>', '</Project>'],
  },
  {
    id: 'go', label: 'Go modules', file: 'go.mod', from: 'v1.4.0', to: 'v1.5.0', noFileChange: true,
    lines: ['module github.com/example/sample-library', '', 'go 1.22', '', 'require golang.org/x/text v0.14.0'],
  },
  {
    id: 'devcontainer', label: 'Dev Containers', file: 'src/toolbox/devcontainer-feature.json', from: '1.4.0', to: '1.5.0',
    lines: ['{', '  "id": "toolbox",', '  "version": "{v}",', '  "name": "Toolbox",', '  "options": {}', '}'],
  },
  {
    id: 'generic', label: 'Any JSON, TOML or YAML', file: 'deploy/service.yml', from: '1.4.0', to: '1.5.0',
    lines: ['# Any file with a version field works.', 'service:', '  name: sample-api', '  version: {v}   # keep in step with the library', '  port: 8080'],
  },
];

export const installTabs = [
  { id: 'brew', label: 'Homebrew', cmd: 'brew install wyrd-company/tools/intentional' },
  { id: 'cargo', label: 'Cargo', cmd: 'cargo install intentional-cli --locked' },
  { id: 'npm', label: 'npm', cmd: 'npm install --global @wyrd-company/intentional' },
  { id: 'npx', label: 'npx', cmd: 'npx --yes @wyrd-company/intentional --version' },
];

export const destinations = [
  { id: 'gh', label: 'GitHub Releases', note: 'The staged build is attached to the release for the tag.' },
  { id: 'crates', label: 'crates.io', note: 'Published from the very file staging tested.' },
  { id: 'npm', label: 'npm', note: 'Published from the very file staging tested.' },
  { id: 'brew', label: 'Homebrew tap', note: 'The tap gets the same build, so brew users install what staging tested.' },
  { id: 'action', label: 'Action major tag', note: 'The floating major version tag, v2, moves to the new release.' },
];
