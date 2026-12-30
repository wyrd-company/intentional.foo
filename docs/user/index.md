---
title: Documentation
description: Learn, use and look up intentional, the release command line tool, and Intentional Release, the release chain for GitHub Actions.
---

## intentional

`intentional` versions a repository from the changes you declare, writes the versions into your manifests and changelogs, and records each release as annotated Git tags you can verify.

- Start with [Get started](cli/get-started.md), a ten-minute tutorial from a new repository to a verified release.
- [Install intentional](cli/install.md) with Homebrew, Cargo or npm.
- [Initialize a repository](cli/initialization.md), including one that has released before, or [adopt a Changesets repository](cli/changesets-adoption.md).
- [Release changes](cli/usage.md), [verify a release](cli/release-verification.md), and [run intentional in GitHub Actions](cli/release-automation.md).
- Look up the [configuration](cli/config.md) and the [supported platforms](cli/platforms.md), or read [how Intentional works](cli/overview.md).

## Intentional Release

Intentional Release takes a tagged version from your repository to everywhere your users get it. It is in early preview.

- [Adopt a repository](release/adopt.md) from a short interview, and [run your own workflows as release hooks](release/hooks.md).
- [Sign your Windows programs](release/sign-windows.md), [choose your runners](release/choose-runners.md), [use a merge queue](release/merge-queues.md) and [trace your releases](release/trace-releases.md).
- Look up [the release chain template](release/release-chain.md): the files it writes and the actions you provide.
