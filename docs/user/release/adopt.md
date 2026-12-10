---
title: Adopt a repository
description: Set a repository up for Intentional Release from a short interview.
kind: how-to
early-preview: true
---

Intentional Release takes a tagged version from your repository to everywhere your users get it. You adopt it once per repository: answer an interview, commit the small workflows it writes, and install the Intentional Release GitHub App.

Your repository needs to version its releases with `intentional` first: [Initialize a repository](../cli/initialization.md). Release reads the Release Model it writes, `.intentional/release-model.json`, so it knows your release units without rediscovering them.

## Run the interview

From the repository's root:

```console
toha apply gh:wyrd-company/intentional-release#templates/release-chain .
```

The interview asks:

- where people get what you release: GitHub Releases, crates.io, npm, a Homebrew tap, or a floating major version tag for a GitHub Action;
- how each file is built, and which of your own workflows run as release hooks;
- what a bad release could reach, which suggests a level on the accountability ladder, and the level you choose.

## Choose a level

Each level adds to the one below.

| Level | What your releases carry |
| --- | --- |
| Versioned | Versions, changelogs and verifiable tags from `intentional`. |
| Tracked | Every step followed from tag to publication, held and retried when it fails. |
| Proven | A record of who released what, from which commit and workflow, and what was checked. |
| Gated | Production waits for a person you trust to approve the staged build, with one press in GitHub. |

The interview suggests a level; you pick any level, above or below the suggestion.

## Commit and install

The template writes a short chain of workflows, one for each step, and lists the setup your answers call for. Commit the files, then install the Intentional Release GitHub App on the repository. Installing it registers the repository.

## What happens on release

When [`intentional tag`](../cli/usage.md#tag-the-release) creates a release's tags, Intentional Release follows it:

1. Your workflows build the release once.
2. The service stages that build and runs smoke tests against the very files that will ship.
3. At Gated, it waits for approval.
4. It publishes the same build everywhere, starting each next step for you, and waits until each package is really available.

A failed step or a slow registry holds the release where you can see it. Retry the step; the release continues without starting over.
