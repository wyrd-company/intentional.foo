---
title: Supported platforms
description: The operating systems and architectures each way of installing intentional covers, and the GNU/Linux contract of the Linux binaries.
kind: reference
order: 3
---

## Release binaries and the npm launcher

Each GitHub Release carries a native archive for these platform and architecture pairs, and `@wyrd-company/intentional` installs the matching binary through a platform-specific optional dependency:

| Operating system | Architecture | Archive | npm platform package |
| --- | --- | --- | --- |
| Linux (GNU) | x64 | `intentional-linux-x86_64.tar.gz` | `@wyrd-company/intentional-linux-x64` |
| Linux (GNU) | arm64 | `intentional-linux-arm64.tar.gz` | `@wyrd-company/intentional-linux-arm64` |
| macOS | arm64 | `intentional-macos-arm64.tar.gz` | `@wyrd-company/intentional-darwin-arm64` |
| Windows | x64 | `intentional-windows-x86_64.zip` | `@wyrd-company/intentional-win32-x64` |

On any other platform, install with Cargo or build from source. Cargo requires Rust 1.88 or later. The GitHub Action runs on Linux x64 and arm64 runners.

## Linux GNU compatibility

The `intentional-linux-x86_64.tar.gz` and `intentional-linux-arm64.tar.gz` archives are dynamically linked GNU/Linux position-independent executables. Each binary requires glibc with the symbol version `GLIBC_2.18` or later: release automation measures each binary's maximum required glibc symbol version and verifies that it is `GLIBC_2.18` or lower before packaging.

Supported GNU/Linux environments:

| Environment | Execution model |
| --- | --- |
| Ubuntu 22.04 LTS | native or containerized |
| Ubuntu 24.04 LTS | native or containerized |

Alpine Linux and other musl-only distributions are outside this GNU contract. Use a supported Ubuntu release, or build from source, when the published GNU archives do not match your environment.

### Build provenance

Intentional builds both Linux archives through pinned cross-rs 0.2.5 images whose annotated tag object `f8151ae777290430cf2108efacf3976d9528500b` resolves to source commit `88f49ff79e777bef6d3564531636ee4d3cc2f8d2`. Both image configs label `org.opencontainers.image.revision=88f49ff79e777bef6d3564531636ee4d3cc2f8d2`, version `v0.2.5`, and the cross repository source. The Dockerfiles are `docker/Dockerfile.x86_64-unknown-linux-gnu` and `docker/Dockerfile.aarch64-unknown-linux-gnu` at that commit.

The build containers use Ubuntu 16.04, which is end-of-life. Both registry images are amd64-hosted cross-compilation containers; the aarch64 image produces ARM64 targets and is not a native ARM64 build container. Their GNU sysroots ship glibc 2.23.

The build base is refreshed deliberately: when a Rust or compiler bump, image deletion or registry unavailability, measured glibc symbol-ceiling drift, or a security or toolchain concern requires it. A replacement image must keep the same or an older compatibility sysroot and pass the full linux-gnu evidence matrix; moving to the next cross tag alone is not enough. The frozen end-of-life build base carries toolchain-provenance and no-rebuild risk that each refresh addresses explicitly.
