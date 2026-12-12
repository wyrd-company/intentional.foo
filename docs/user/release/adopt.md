---
title: Adopt a repository
description: Set a repository up for Intentional Release from a short interview.
kind: how-to
order: 1
early-preview: true
---

Intentional Release takes a tagged version from your repository to everywhere your users get it: your workflows build it once, and the service starts each next step for you and waits until each package is available. You adopt it once per repository: answer the release chain template's interview, commit the workflows it writes, and do the setup it lists.

## Before you start

- The repository versions its releases with `intentional`, and has the Release Model it writes, `.intentional/release-model.json`, committed: see [Initialize a repository](../cli/initialization.md). The interview reads the release units from it.
- [Toha](https://wyrd.foo/docs/toha/) 0.5.1 or later is installed. The release chain template is a Toha template.

## Run the interview

From the repository's root, in a terminal:

```console
toha apply gh:wyrd-company/intentional-release#templates/release-chain .
```

It asks where people get what you release:

> Where do people get what this repository releases?

Choose each publish target: `github-release` for files attached to a GitHub Release, `crates-io` for crates on crates.io, `npm` for packages on npmjs.com, `homebrew` for a formula in a Homebrew tap, and `github-action-major-tag` for a floating major version tag of the Action at the repository's root. Each target is smoke tested before it is published.

For each target you choose, it asks which release unit the target publishes, when the Release Model has more than one, and then:

- GitHub Release: each build, as its name, its build runner and optionally a different smoke runner, such as `linux-x86_64 ubuntu-latest` or `linux-arm64 ubuntu-latest ubuntu-24.04-arm`; "Which action builds the GitHub Release's files for one build?"; "Which action installs and tests the GitHub Release's files for one build?"; each build's archive, as the build's name and the archive's file name, such as `windows-x86_64 app-windows-x86_64.zip`, for the chain to extract before the smoke test (see [Archives](release-chain.md#archives)); and "Rehearse the builds and their smoke tests on pull requests and every week?", and if so, the repository's default branch and the path patterns whose changes in a pull request rehearse them, or none to rehearse every pull request (see [Rehearsal](release-chain.md#rehearsal)).
- crates.io: each crate, listing a crate before any crate that depends on it, and "Do the crates download files from the GitHub Release when they build or install?"
- npm: each package; "Smoke test the npm packages through a stand-in registry?"; and "Do the npm packages download files from the GitHub Release when they install?"
- Homebrew: "Which GitHub repository is the Homebrew tap?", "Where is the formula in the tap?", "Which action writes the Homebrew formula?" and "Does the formula download its files from the GitHub Release?"
- The root Action's floating major tag: "Does the Action install its release's files from the GitHub Release?" If it does, also choose `github-release`, with the same release unit as the Action, and give one of its builds a Linux smoke runner, such as `ubuntu-latest` or `ubuntu-24.04-arm`, to supply the files the Action's smoke test installs; the interview stops otherwise. It then asks for the inputs its smoke test uses, as `name=value`, leaving the inputs that choose what the Action installs at their defaults.

A target that downloads files from the GitHub Release is published only once the GitHub Release is public. Then the interview asks:

- "Announce each release once every target serves it?", and if so, "Which action announces the release?"
- The workflows of your own to run in each release as release hooks, one line each, as [Run your workflows as release hooks](hooks.md) describes.
- "Which workflow builds and tests each push to the default branch?" The chain cuts a release each time it succeeds for a push to the default branch.
- "Which command brings files that follow the versions, such as a lockfile, up to date?", such as `cargo update --workspace` for a Rust workspace, or none.
- "Does the default branch require a pull request for every change?" If it does, each version commit lands through a release pull request, which you merge when you want to release. If it does not, the chain commits the version to the default branch itself.
- If it does, "Should the release pull request wait until it is up to date before it merges?"

[The release chain template](release-chain.md) describes the actions you name and what each answer writes.

## Choose a level

Last, the interview asks what a bad release could reach, and suggests a level on the accountability ladder from your answers:

- "Do people outside this repository's maintainers install or use what it releases?"
- "Does what this repository releases run inside other projects' builds, CI or release workflows?"
- "Do people sign in through what this repository releases, or trust it with their data, money or secrets?"

| Level | What your releases carry | Available |
| --- | --- | --- |
| Versioned | Versions, changelogs and verifiable tags from `intentional`. | Not yet |
| Tracked | Every step followed from tag to publication, held and retried when it fails. | Yes |
| Proven | A record of who released what, from which commit and workflow, and what was checked. | Not yet |
| Gated | Production waits for a person you trust to approve the staged build. | Not yet |

This version of the template offers Tracked only, whatever it suggests: every release runs through the chain, and each job that does a step's work checks its run and attempt with the service first. To run a failed step again, you use Retry on the release check. It asks for no deployment environments.

## Commit and set up

Toha writes the workflows and records your answers in `.toha.json`, and the template lists the setup your answers call for. Commit what it wrote and `.toha.json`, then do the setup once:

- Retire the repository's previous release and publication workflows, and any scripts only they used, so they cannot publish alongside the chain. A workflow that still needs to run in each release becomes a release hook: see [Run your workflows as release hooks](hooks.md).
- If you use Renovate, add the rule in [Renovate](#renovate) to your configuration.
- Install the Intentional Release GitHub App on the repository. Installing it registers the repository with Intentional Release.
- Add the actions your answers name: the build and smoke test actions for the GitHub Release, the formula action for Homebrew, and the announcement action, with the inputs [The release chain template](release-chain.md#actions-you-provide) lists.
- When you named a build's archive, have the smoke test action test the folder in its input `archive-directory`, where the chain extracted the archive, instead of extracting it again.
- When you chose the rehearsal, have the build action take the input `rehearsal`, `false` by default, and skip any check that needs a version tag when it is `true`.
- On crates.io and npmjs.com, add a trusted publisher for the repository and the workflow `publish-crates-io.yml` or `publish-npm.yml` to each crate and package.
- For crates.io, keep `.cargo/config.toml` and `.cargo/config` out of the repository's root: the crates.io publisher refuses to publish from a commit that has either (see [crates.io](release-chain.md#cratesio)).
- For Homebrew, add a deploy key with write access to the tap, and save its private key in the repository as the Actions secret `HOMEBREW_TAP_DEPLOY_KEY`.
- On the release pull request route, turn on Allow GitHub Actions to create and approve pull requests, under Actions, General, in the repository's settings.
- With the up-to-date wait, require branches to be up to date before they merge in the default branch's rules, and make the check `Release contents` required.
- On either route, let GitHub Actions create, force-push and delete branches matching `intentional-release/**/*` in your branch protection rules and rulesets. Each cut that tags a release pushes a record branch under `intentional-release/cut/` together with its tags, so a rule that blocks the record also refuses the tags. The chain deletes the record once Intentional Release accepts the release event. See [Branches](release-chain.md#branches).
- For each release hook, change its workflow as [Run your workflows as release hooks](hooks.md#change-the-hooks-workflow) describes.

### Renovate

The template owns the Node.js version in `publish-npm.yml`, `release.yml` and `smoke.yml`. To change it, take a newer template as [Update the template](#update-the-template) describes, not a Renovate update to those files. Add this object to the `packageRules` array of your Renovate configuration, creating the array if it has none:

```json
{
  "description": "The release-chain template owns the Node.js version in these generated workflows.",
  "matchManagers": ["github-actions"],
  "matchDepTypes": ["uses-with"],
  "matchPackageNames": ["actions/node-versions"],
  "matchFileNames": [
    ".github/workflows/publish-npm.yml",
    ".github/workflows/release.yml",
    ".github/workflows/smoke.yml"
  ],
  "enabled": false
}
```

## What happens on release

When your CI workflow succeeds for a push to the default branch with pending intents:

1. `version.yml` applies the intents, commits the version to the default branch or the release pull request, and once the version commit has landed, tags it with `intentional tag --plan` and tells Intentional Release the release has started.
2. Intentional Release starts `release.yml` at the release's tag. It checks the release with `intentional verify`, builds it once, and stages the files on the release's draft GitHub Release with their SHA-256 digests.
3. `smoke.yml` tests the staged files.
4. Intentional Release publishes the staged files to each target, except crates.io, where `cargo publish` packages the crate again (see [crates.io](release-chain.md#cratesio)). It starts each next step when the steps before it have finished, and waits until each target serves the release before it starts the steps that follow it. Your release hooks run as steps of the release, and the announcement runs last.

A check on the tagged commit shows each step's state. A failed step holds the release; its Retry button runs the step again without starting the release over. A run of the step that you start by hand, or re-run directly in GitHub, does none of the step's work; use Retry instead.

## Update the template

To take a newer version of the template, run the same command with `--update`, which replays your recorded answers:

```console
toha apply gh:wyrd-company/intentional-release#templates/release-chain . --update
```

Add `--reanswer` to change your answers. Commit the changed files and `.toha.json`.
