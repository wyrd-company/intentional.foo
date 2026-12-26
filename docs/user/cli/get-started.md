---
title: Get started
description: Version a small npm package with intentional, from its first change to a tagged release you can verify.
kind: tutorial
order: 1
---

In this tutorial we take a one-package repository, set it up for `intentional`, declare a change, and release it as version `0.1.1`, with a changelog and an annotated tag that `intentional` can verify. It takes about ten minutes.

You need `intentional` [installed](install.md) and Git. Check the installation:

```console
intentional --version
```

```text
intentional {{intentional-version}}
```

## Create a repository

We start from an npm package at version `0.1.0`, committed to a new Git repository:

```console
mkdir sample-library
cd sample-library
git init
printf '{\n  "name": "sample-library",\n  "version": "0.1.0"\n}\n' > package.json
git add package.json
git commit -m "chore: start sample-library"
```

## Initialize

Now we ask `intentional` to find what it can version:

```console
intentional init
```

```text
initialization state: needs-input
write .intentional/init-plan.yml
plan: .intentional/init-plan.yml
```

`init` found `package.json` and wrote its finding to `.intentional/init-plan.yml` as a discovery candidate. It does not guess what the candidate is: we decide. Open the file and add a `resolution` to the candidate, after its `tag`, at the same indentation. It makes the package a release unit named `sample-library`. Leave the rest of the candidate as `init` wrote it:

```yaml
discovery-candidates:
  - id: candidate:e19d95a24a23a0d1a0df5335b1aeaab61e91412e7e665a68fe518a38b3d4c164
    detector: npm-package
    path: package.json
    # evidence, native-identity, raw-version and projection as written
    tag:
      id: primary
      role: primary
      template: '{id}@{version}'
    resolution:
      kind: independent
      release-unit: sample-library
```

Run `init` again:

```console
intentional init
```

```text
initialization state: ready
write .intentional/config.yml
write .intentional/release-model.json
write .gitattributes
create .intentional/intents
delete .intentional/init-plan.yml
next: apply a release process template
```

`.intentional/config.yml` now lists `sample-library`, which writes its version into `package.json` and is tagged `sample-library@<version>`. Commit the configuration:

```console
git add -A
git commit -m "chore: initialize intentional"
```

The last line of the output names the step after this tutorial, a release process; we come back to it at the end.

## Record the current version

`intentional` reads a release unit's current version from its Git tags, and this repository has none yet:

```console
intentional status
```

```text
Pending intents: none
[missing-baseline] Missing baseline tags: sample-library; run intentional tag --baseline
sample-library: 0.0.0 -> 0.0.0 (none)
Drift:
  sample-library package.json: manifest 0.1.0 != tag 0.0.0
```

We follow its advice. A baseline tag records the version `package.json` already holds:

```console
intentional tag --baseline
```

```text
create annotated tag sample-library@0.1.0
```

Run `intentional status` again, and the current version is `0.1.0` with no drift.

## Declare a change

Each change carries an intent: which release units it changes, how significantly, and the line for the changelog. We declare a new capability, a `minor` change:

```console
intentional add --release-unit sample-library:minor --message "Add a user-visible capability."
```

```text
write .intentional/intents/brisk-panda-a6d5.md
```

The file name is generated, so yours differs. The intent is a small Markdown file:

```markdown
---
sample-library: minor
---

Add a user-visible capability.
```

Now `status` shows the release it leads to:

```console
intentional status
```

```text
Pending intents: brisk-panda-a6d5
sample-library: 0.1.0 -> 0.1.1 (minor)
Drift: none
```

Before 1.0.0, a `minor` change advances the patch version, so the next version is `0.1.1`. [How Intentional works](overview.md) explains why. Commit the intent, as you would with the change it describes:

```console
git add -A
git commit -m "feat: add a user-visible capability"
```

## Release

A release takes three commands and a commit. First we save the release plan, which seals what the release contains:

```console
intentional plan > release-plan.json
```

Then we write the release into the working tree:

```console
intentional apply
```

```text
write CHANGELOG.md
write package.json
delete .intentional/intents/brisk-panda-a6d5.md
```

`package.json` now holds `0.1.1`, and `CHANGELOG.md` has its first section:

```markdown
# Changelog

## 0.1.1

### Features

- Add a user-visible capability.
```

`intentional` never commits, so we do:

```console
git add -A
git commit -m "chore: release sample-library 0.1.1"
```

Last, we tag the release commit. `tag` checks the commit against the saved plan before it creates the tag:

```console
intentional tag --plan release-plan.json
```

```text
create annotated tag sample-library@0.1.1
```

## Verify the release

Anyone with the repository can check the release from its tag:

```console
intentional verify sample-library@0.1.1
```

```text
verified sample-library@0.1.1 at 0fa718419f6887abe6db0e38cd0feb253562d0e3
guarantee: tag-record
guarantee: plan-reconstruction
guarantee: materialized-source
guarantee: identity-tags
identity tag: sample-library@0.1.1
```

The commit differs in your repository. `verify` recomputed the plan from Git history, and found that the tag, the plan and the files in the release commit agree.

## What we built

We set up a repository for `intentional`, recorded its current version, declared a change, and released it as `0.1.1` with a changelog and a verifiable tag. Pushing the commit and the tag, and publishing the package, stay with you.

Next:

- [Release changes](usage.md) covers the rest of the release workflow: prereleases, graduating to 1.0.0, and build versions.
- [Initialize a repository](initialization.md) covers repositories with several packages, or that have released before.
- [Adopt a repository](../release/adopt.md) for Intentional Release, which takes the tagged release to everywhere your users get it.
- Give your coding agent the workflow: `intentional skill` prints a `SKILL.md` that matches the installed version.
