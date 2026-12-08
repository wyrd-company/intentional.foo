// Manifest examples for the ecosystem switcher. `{v}` marks the version, which
// `apply` rewrites from `from` to `to`. Every other byte of the file stays.
export type Eco = {
  id: string;
  label: string;
  file: string;
  lang: string;
  tint: string; // soft background
  accent: string; // strong colour for markers
  ink: string; // text on the tint
  lines: string[];
  from: string;
  to: string;
  note: string;
  noFileChange?: boolean;
};

export const ecosystems: Eco[] = [
  {
    id: 'npm', label: 'npm', file: 'packages/library/package.json', lang: 'json',
    tint: '#fde9e7', accent: '#c53030', ink: '#6b1d1d', from: '1.4.0', to: '1.5.0',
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
    id: 'cargo', label: 'Cargo', file: 'crates/library/Cargo.toml', lang: 'toml',
    tint: '#fdeedd', accent: '#b45309', ink: '#6b3305', from: '1.4.0', to: '1.5.0',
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
    id: 'pub', label: 'Pub', file: 'packages/library/pubspec.yaml', lang: 'yaml',
    tint: '#e3f1fb', accent: '#0b6aa8', ink: '#0b3a5c', from: '1.4.0', to: '1.5.0',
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
    id: 'python', label: 'Python', file: 'pyproject.toml', lang: 'toml',
    tint: '#fbf3d2', accent: '#8a6a00', ink: '#4d3b00', from: '1.4.0', to: '1.5.0',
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
    id: 'msbuild', label: 'MSBuild', file: 'src/Library/Library.csproj', lang: 'xml',
    tint: '#efe8fb', accent: '#6d3fc0', ink: '#3b1f78', from: '1.4.0', to: '1.5.0',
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
    id: 'go', label: 'Go', file: 'go.mod', lang: 'go',
    tint: '#dff4f4', accent: '#0e7490', ink: '#0b4350', from: 'v1.4.0', to: 'v1.5.0',
    lines: [
      'module github.com/example/sample-library',
      '',
      'go 1.22',
      '',
      'require golang.org/x/text v0.14.0',
    ],
    noFileChange: true,
    note: 'Go modules take their version from the Git tag, so no file changes. apply writes nothing here; tag creates the annotated tag.',
  },
  {
    id: 'devcontainer', label: 'Dev Container', file: 'src/toolbox/devcontainer-feature.json', lang: 'json',
    tint: '#e4eafc', accent: '#3949ab', ink: '#1f2a6b', from: '1.4.0', to: '1.5.0',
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
    id: 'generic', label: 'JSON, TOML, YAML', file: 'deploy/service.yml', lang: 'yaml',
    tint: '#e6f1e4', accent: '#2f6b2a', ink: '#1c4218', from: '1.4.0', to: '1.5.0',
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

export const installTabs = [
  { id: 'brew', label: 'Homebrew', cmd: 'brew install wyrd-company/tools/intentional', hint: 'macOS and Linux.' },
  { id: 'cargo', label: 'Cargo', cmd: 'cargo install intentional-cli --locked', hint: 'Any platform with a Rust toolchain; also how to build from source.' },
  { id: 'npm', label: 'npm', cmd: 'npm install --global @wyrd-company/intentional', hint: 'Installs the same native executable.' },
  { id: 'npx', label: 'npx', cmd: 'npx --yes @wyrd-company/intentional --version', hint: 'Try it without installing.' },
];
