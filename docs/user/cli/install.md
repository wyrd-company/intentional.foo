---
title: Install intentional
description: Install the intentional executable with Homebrew, Cargo or npm, from a GitHub Release, or from source.
kind: how-to
order: 1
---

`intentional` is one native executable. Homebrew installs the binary from Intentional's GitHub Releases, the npm package installs the same binary through a platform-specific optional dependency, and Cargo builds it from the published Rust crates. [Supported platforms](platforms.md) lists the operating systems and architectures each method covers.

## Homebrew

```console
brew install wyrd-company/tools/intentional
```

## Cargo

```console
cargo install intentional-cli --locked
```

`--locked` builds against the crate's published lockfile. The minimum supported Rust version is 1.88. Cargo builds on DragonFly BSD also require a C compiler for `walkdir`.

The Cargo workspace has two crates. Install `intentional-cli`, the binary package that installs the `intentional` executable, not `intentional-core`, the library with the release and versioning logic.

## npm, npx, and pnpm

Install the public scoped launcher globally:

```console
npm install --global @wyrd-company/intentional
```

Or run it without a global installation:

```console
npx --yes @wyrd-company/intentional --version
```

The npm package does not contain a second implementation and has no `postinstall` script. Each release builds its native archives once, writes their checksums to `SHA256SUMS`, checks each archive against it and packs the binary into a platform-specific npm package (`@wyrd-company/intentional-linux-x64`, `@wyrd-company/intentional-linux-arm64`, `@wyrd-company/intentional-darwin-arm64`, or `@wyrd-company/intentional-win32-x64`). The same archives and `SHA256SUMS` are then published in the GitHub Release. Your package manager (`npm`, `npx`, or `pnpm`) installs the matching binary via an optional dependency with no lifecycle scripts and no separate GitHub download at install time. The launcher then forwards arguments, standard streams, signals where the platform supports them, and the native process exit status. It covers Linux x64 and arm64 (glibc), macOS arm64, and Windows x64; on other platforms, use Cargo or build from source.

## GitHub Release binaries

Use a release archive when a package manager is unavailable, or when an installation harness needs the native release artifact directly. Each published GitHub Release is immutable and contains these archives and `SHA256SUMS`:

- `intentional-linux-x86_64.tar.gz`
- `intentional-linux-arm64.tar.gz`
- `intentional-macos-arm64.tar.gz`
- `intentional-windows-x86_64.zip`

Find current releases in [intentional-cli releases]. For releases through `0.6.1`, use the [original repository's releases], and replace `wyrd-company/intentional-cli` with `wyrd-company/intentional` in the commands below.

Download the archive and `SHA256SUMS` from the same bare-SemVer release, verify the attestation and the archive before you extract it, and place the `intentional` executable on your `PATH`. With GitHub CLI 2.96 or later, replace `<release-tag>` with the release tag, such as `{{intentional-version}}`, and `asset` with the archive for your platform:

```bash
release='<release-tag>'
asset=intentional-linux-x86_64.tar.gz
gh release verify "$release" --repo wyrd-company/intentional-cli
gh release download "$release" \
  --repo wyrd-company/intentional-cli \
  --pattern "$asset" \
  --pattern SHA256SUMS
gh release verify-asset "$release" "$asset" \
  --repo wyrd-company/intentional-cli
sha256sum --check --ignore-missing SHA256SUMS
```

GitHub's signed release attestation is the independent identity authority for the tag and every archive digest; `SHA256SUMS` provides portable verification inside that immutable record. `gh release verify` prints the stable per-asset digests from the attestation. `gh release verify-asset` binds the downloaded bytes to that specific release rather than trusting a checksum file as an independent authority. The commands above check the archives on the GitHub Release. The npm platform packages are packed from the same archives before that release is published, and npm serves its own signed provenance for each package.

## GitHub Actions

The `wyrd-company/intentional-cli` Action installs `intentional` on a Linux runner. [Run intentional in GitHub Actions](release-automation.md) covers it.

## From source

Clone the [CLI repository] and build with Task or Cargo from the checkout:

```console
git clone https://github.com/wyrd-company/intentional-cli.git
cd intentional-cli
task build
cargo run --bin intentional -- --help
```

To install the binary from a local checkout:

```console
cargo install --path crates/cli --locked
```

## Check the installation

```console
intentional --version
```

It prints the installed version, which confirms that `intentional` is on your `PATH`:

```text
intentional {{intentional-version}}
```

[CLI repository]: https://github.com/wyrd-company/intentional-cli
[intentional-cli releases]: https://github.com/wyrd-company/intentional-cli/releases
[original repository's releases]: https://github.com/wyrd-company/intentional/releases
