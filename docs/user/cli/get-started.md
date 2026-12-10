---
title: Get started
description: Install intentional, declare your first change, and release it.
kind: tutorial
---

Intentional versions a repository from the changes you declare. You write a small intent file with each change; when you release, Intentional computes the next version of every release unit, writes it into your manifests and changelogs, and records the release as annotated Git tags.

It needs only Git. It never commits, pushes, publishes or calls a hosting platform: those stay with you and your release process.

## Install

```console
brew install wyrd-company/tools/intentional
```

Or with Cargo, npm or npx:

```console
cargo install intentional-cli --locked
npm install --global @wyrd-company/intentional
npx --yes @wyrd-company/intentional --version
```

Prebuilt binaries cover Linux (x64, arm64), macOS (arm64) and Windows (x64). On other platforms, build from source with Cargo.

## Initialize the repository

```console
intentional init
```

`init` discovers the manifests in the repository, proposes release units with the evidence for each, and asks you to resolve anything it cannot prove. It works on repositories that have released before, and can take over from Changesets.

## Declare a change

```console
intentional add \
  --release-unit sample-library:minor \
  --message "Add a user-visible capability."
```

Run `add` with no flags to be prompted instead. It writes a Markdown file under `.intentional/intents/`:

```markdown
---
sample-library: minor
---

Add a user-visible capability.
```

Commit it with the change it describes.

## Preview the release

```console
intentional status
```

`status` lists the pending intents, the current version of each release unit read from its tags, the next version the intents lead to, and any drift between manifests and tags. Run `intentional check` in continuous integration to fail on a release problem before it ships.

## Apply and tag

```console
intentional plan > release-plan.json
intentional apply
git add -A && git commit -m "chore: apply release"
intentional tag --plan release-plan.json
```

`apply` writes the versions and changelogs and consumes the intents. You commit. `tag` creates the annotated tags that establish the release. Pushing them is up to you.

## Next

- [Verify a release](verify.md) from its tags, using Git alone.
- Give your coding agent the workflow: `intentional skill` prints a ready-to-install `SKILL.md` that matches the installed version.
