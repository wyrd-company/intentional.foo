---
title: Adopt a repository
description: Set a repository up for Intentional Release from a short interview.
kind: how-to
order: 1
early-preview: true
---

Adopt the release chain to build, test and publish from your repository. Answer the template's interview, commit the workflows it writes, and do the setup it lists.

## Before you start

- The repository versions its releases with `intentional`: see [Initialize a repository](../cli/initialization.md).
- The Release Model, `.intentional/release-model.json`, is committed. The interview reads the release units from it, and cannot continue without it. See [Commit the Release Model](#commit-the-release-model) to tell whether yours is missing.
- [Toha](https://wyrd.foo/docs/toha/) 0.5.1 or later is installed. The release chain template is a Toha template.

## Commit the Release Model

A repository that already uses `intentional` may never have written its Release Model. Check from the repository's root:

```console
git ls-tree HEAD .intentional/release-model.json
```

If it prints nothing, the model is not committed. Applying the template without it reports `release_model` as required. Write it, and commit it with the root `.gitattributes` that `intentional model` also writes:

```console
intentional model
git add .intentional/release-model.json .gitattributes
git commit -m "chore: add the Release Model"
```

If the file is committed, check that it is current with `intentional check`. It reports `release-model-stale` when the model differs from the repository's configuration and manifests: run `intentional model` and commit the result again. See [Write the Release Model](../cli/usage.md#write-the-release-model).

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
- "Which command brings files that follow the versions, such as a lockfile, up to date?" After `intentional apply` writes a release's new versions, files that record them, such as `Cargo.lock`, can be out of date. `version.yml` runs this command next and commits what it changes with the version commit. Answer `cargo update --workspace` for a Rust workspace, or leave it empty.
- "Does the default branch require a pull request for every change?" If it does, each version commit lands through a release pull request, which you merge when you want to release. If it does not, the chain commits the version to the default branch itself.
- If it does, "Should the release pull request wait until it is up to date before it merges?"

[The release chain template](release-chain.md) describes the actions you name and what each answer writes.

## Commit and set up

Toha writes the workflows and records your answers in `.toha.json`, and the template lists the setup your answers call for. Commit what it wrote and `.toha.json`, then do the setup once:

- Retire the repository's previous release and publication workflows, and any scripts only they used, so they cannot publish alongside the chain. A workflow that still needs to run in each release becomes a release hook: see [Run your workflows as release hooks](hooks.md).
- If you use Renovate, add the rule in [Renovate](#renovate) to your configuration.
- Let Renovate move the Intentional CLI the chain runs, or move it by hand, as [The Intentional CLI](#the-intentional-cli) describes.
- If your organization or repository allows only selected actions, add `wyrd-company/intentional-cli@*` to the allowed actions. Its Action installs Intentional in every workflow of the chain, and an entry for one commit would block each new pin.
- Add the actions your answers name: the build and smoke test actions for the GitHub Release, the formula action for Homebrew, and the announcement action, with the inputs [The release chain template](release-chain.md#actions-you-provide) lists.
- When you named a build's archive, have the smoke test action test the folder in its input `archive-directory`, where the chain extracted the archive, instead of extracting it again.
- When you chose the rehearsal, have the build action take the input `rehearsal`, `false` by default, and skip any check that needs a version tag when it is `true`.
- On crates.io, add a trusted publisher for this repository and the workflow `release.yml` to each crate.
- On npmjs.com, add a trusted publisher for this repository and the workflow `release.yml` to each package and allow it to publish with `npm publish`. Do this shortly before the first release. npm expires a trusted publisher if no publish uses it within two days. If it expires, delete it, create it again, and [re-run the failed jobs](recover-standalone.md#retry-the-failed-jobs) within two days.
- For crates.io, keep `.cargo/config.toml` and `.cargo/config` out of the repository's root: the crates.io publisher refuses to publish from a commit that has either (see [crates.io](release-chain.md#cratesio)).
- For Homebrew, save an SSH key with write access to the tap as the Actions secret `FORMULAE_PUBLISH_KEY`. It can be an organization secret shared by every product that publishes to the tap, so the tap needs no deploy key for each repository.
- On the release pull request route, turn on Allow GitHub Actions to create and approve pull requests, under Actions, General, in the repository's settings. In an organization, the organization's setting of the same name, under Actions, General, in the organization's settings, must allow it first: while the organization turns it off, the repository cannot turn it on, and `version.yml` cannot open the release pull request.
- With the up-to-date wait, require branches to be up to date before they merge in the default branch's rules, and make the check `Release contents` required.
- Reserve the `intentional-release/` branch prefix. In branch protection rules and rulesets, let GitHub Actions create, force-push and delete `intentional-release/in-flight` and, on the release pull request route, `intentional-release/next` and `intentional-release/candidate`. A rule that blocks creation of the in-flight branch also blocks the tags in the same push. Cut records and claims are custom Git refs outside the branch rules. Once no release pull request is open and the latest release on the default branch has been tagged, you can delete the candidate branch.
- Go to **Settings** → **Actions** → **General** and set **Artifact and log retention** to at least 30 days. If an organization policy sets a lower limit, raise it first. A retry can need artifacts from earlier jobs.
- For each release hook, change its workflow as [Run your workflows as release hooks](hooks.md#change-the-hooks-workflow) describes.

### Renovate

The template owns the Node.js version in `build.yml`, `publish-npm.yml` and `smoke.yml`. To change it, take a newer template as [Update the template](#update-the-template) describes, not a Renovate update to those files. Add this object to the `packageRules` array of your Renovate configuration, creating the array if it has none:

```json
{
  "description": "The release-chain template owns the Node.js version in these generated workflows.",
  "matchManagers": ["github-actions"],
  "matchDepTypes": ["uses-with"],
  "matchPackageNames": ["actions/node-versions"],
  "matchFileNames": [
    ".github/workflows/build.yml",
    ".github/workflows/publish-npm.yml",
    ".github/workflows/smoke.yml"
  ],
  "enabled": false
}
```

### The Intentional CLI

The chain runs the Intentional CLI release your repository records in `.github/actions/intentional/action.yml`, as the commit of the CLI's Action with the release tag after it, such as `uses: wyrd-company/intentional-cli@79fd1a3a9eed9c38f1dce347f91c2f651b6f4316 # 0.6.3`.

The template writes it once, and `--update` keeps whatever that line says. Renovate moves it to each new CLI release within the template's compatibility line: before 1.0 a line is `0.<minor>`, such as `0.6`, and from 1.0 the major. The template's setup names the line and the oldest release in it that the template runs.

- Renovate: add `local>OWNER/REPO//.github/intentional/renovate`, with your repository's owner and name, to `extends` in your Renovate configuration. The template writes that preset and keeps it in step with its line. It holds only the recorded file to the line; your other workflows' uses of the CLI's Action update as before. Renovate then proposes only stable releases in the line, and waits until the date Renovate has for a release, which can be its commit's date rather than its publication, is a day old. The checks below refuse a release that is not published yet.
- Dependabot is not supported yet ([wyrd-company/intentional-release#93](https://github.com/wyrd-company/intentional-release/issues/93)). With Dependabot, or with no bot, move the recorded release by hand.

Keep the rest of the file as the template wrote it: the chain refuses the file if anything but the `uses:` line differs, so the one step it checks is all that runs. Before any of the CLI runs, the chain checks the recorded release: its tag is a stable version in the line and not older than the oldest release in the line the template works with, the tag points at the recorded commit, the release is published and immutable, and GitHub's attestation of the release gives the SHA-256 of the archive for the runner. The CLI's Action then installs that archive only if its SHA-256 matches. When a check fails, the workflow stops with an error that says what is wrong and names the file to change.

When you chose the [rehearsal](release-chain.md#rehearsal), it runs on each pull request from a branch of this repository that changes `.github/actions/intentional/`, as Renovate's are, whatever path patterns you named, and installs the CLI through these checks, so a bad update fails on its pull request before you merge it. A fork's pull request is not rehearsed; the push that merges it is. Without the rehearsal, the first chain workflow after the merge that installs the CLI, normally `version.yml` once your CI succeeds on the default branch, refuses a bad pin before any of the CLI runs.

To move the recorded release by hand, pick the newest published release in the line, find its commit with `git ls-remote https://github.com/wyrd-company/intentional-cli 'refs/tags/<tag>^{}'`, write that commit and the tag into the `uses:` line, and open a pull request.

When Renovate proposes a tag whose release is never published, such as one the CLI abandoned, the rehearsal fails on its pull request, when you chose it. Close the pull request; Renovate does not propose that version again. If a newer release than the one you record is published, move to it by hand.

When a newer template changes the line, or runs only releases newer than the one you record, move the recorded release by hand to one the new template's setup allows, in the same pull request as the template update. The new template refuses the old release, and with a new line the old template refuses the new release.

## What happens on release

A successful CI run on the default branch with pending intents starts the **Version** workflow. It applies the intents and lands the version commit directly or through a release pull request. Once the version commit lands, the workflow tags it.

### Standalone chain

`version.yml` starts one **Release** run at the tag. The run builds from the tagged commit, stages and smoke-tests the files, then publishes to the configured targets for the release units that changed. Public repositories get GitHub build attestations for staged files. Hooks run once smoke tests and their required publishers succeed, and the announcement runs last if enabled. The npm and crates.io publishers wait in the same run until their registries serve the staged bytes. A release that carries only a unit without a GitHub Release target, such as a docs unit, runs its hooks without publishing a GitHub Release.

Only one release runs at a time. Intents that arrive while a release is in flight wait for the next release. If a release fails, [retry or abandon it in GitHub Actions](recover-standalone.md).

## Update the template

To take a newer version of the template, run the same command with `--update`, which replays your recorded answers. If the release-chain application in `.toha.json` records a `level` answer, prepare the update on a separate branch and follow [Move from the service chain](#move-from-the-service-chain).

```console
toha apply gh:wyrd-company/intentional-release#templates/release-chain . --update
```

Add `--reanswer` to change your answers. Commit the changed files and `.toha.json` on your update branch. When moving from the service chain, land that branch only at the merge step below.

### Move from the service chain

The template prints the move steps when the release-chain application in your old `.toha.json` records a `level` answer, such as `"tracked"`. The two chains must not both publish. Keep the update off the default branch until the step that says to merge it, after you disable `version.yml` and confirm the old releases have ended.

Use the interactive command above or stage the update and apply it when the interview completes. In Toha 0.5.1, a scripted update with `--answers` omits the setup list. [Toha issue](https://github.com/wyrd-company/toha/issues/115)

```console
toha stage gh:wyrd-company/intentional-release#templates/release-chain . --update
toha apply .
```

Follow the printed list in order. It includes only the registry steps for the targets you chose, so its numbers can differ from the full list below.

1. If you publish to crates.io, add a trusted publisher naming `release.yml` to each crate alongside the one naming `publish-crates-io.yml`.
2. Disable `version.yml` in the **Actions** tab or run `gh workflow disable version.yml`. Wait until none of its runs are queued or in progress.
3. Check that every old release has ended using its Intentional Release check. Retry or abandon any release held at a failed step. In **Actions**, confirm there are no queued or active runs of `release.yml`, `smoke.yml`, `announce.yml`, `abandon.yml`, or any of the old `publish-<target>.yml` or `run-<hook>.yml` workflows. Include targets and hooks you dropped in the update.
4. Merge the update. Remove any files it left from the old chain: `.github/workflows/run-<hook>.yml`, `.github/workflows/publish-<target>.yml` for dropped targets, and `report/`, `verify/` and `publish/older-anchors.mjs` under `.github/actions/intentional-release/`.
5. Let GitHub Actions create, force-push and delete `intentional-release/in-flight` and, if you use release pull requests, `intentional-release/next` and `intentional-release/candidate`. Set artifact and log retention to at least 30 days.
6. If you publish to npm, add a trusted publisher for each package naming `release.yml` alongside the one naming `publish-npm.yml` and allow it to publish with `npm publish`. Do this just before the first release so it reaches npm within two days. If the publisher expires, delete it, create it again, and [re-run the failed jobs](recover-standalone.md#retry-the-failed-jobs) within two days.
7. Enable `version.yml`. Make sure your CI workflow succeeds for a push to the current tip of the default branch while `version.yml` is enabled. Re-run that CI run if it finished while `version.yml` was disabled.
8. Once the first release has published, uninstall the Intentional Release GitHub App from this repository, delete branches under `intentional-release/cut/` and `intentional-release/anchor/`, and remove every trusted publisher naming `publish-npm.yml` or `publish-crates-io.yml`, including for packages or crates you dropped in the update.

Check the rest of the setup list for any steps your repository still needs. If you already use the Renovate rule, replace `.github/workflows/release.yml` with `.github/workflows/build.yml` in its file list to match the [template’s rule](#renovate).
