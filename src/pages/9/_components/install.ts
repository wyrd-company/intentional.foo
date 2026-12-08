export const installs = [
  { id: 'brew', label: 'Homebrew', cmd: 'brew install wyrd-company/tools/intentional', hint: 'macOS and Linux' },
  { id: 'cargo', label: 'Cargo', cmd: 'cargo install intentional-cli --locked', hint: 'Any platform with Rust; also builds from source' },
  { id: 'npm', label: 'npm', cmd: 'npm install --global @wyrd-company/intentional', hint: 'The same native executable' },
  { id: 'npx', label: 'npx', cmd: 'npx --yes @wyrd-company/intentional --version', hint: 'Try it without installing' },
];
