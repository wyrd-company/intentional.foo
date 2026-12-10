---
title: The release chain template
description: The files the release chain template writes, the actions you provide, and the rules its branches and runners follow.
kind: reference
order: 1
---

The release chain template writes the plan Intentional Release follows for each release, and the workflows that cut, build, test, stage and publish each release. [Adopt a repository](adopt.md) runs it.

## Files

| File | What it does |
| --- | --- |
| `.github/intentional/plan.json` | The plan data: each publish target, the gates and the workflow of each step. |
| `.github/workflows/version.yml` | Runs when your CI workflow succeeds for a push to the default branch. It applies the pending intents and runs your after-apply command. Then it commits the version to the default branch, or to `intentional-release/next` for the release pull request. Once the version commit has landed, it tags it with `intentional tag --plan` and reports that the release has started, with the release plan. One cut runs at a time. |
| `.github/workflows/release.yml` | The first step of each release, which Intentional Release dispatches at the release's tag. It checks the release with `intentional verify`. It runs your build action once for each GitHub Release build, and writes `SHA256SUMS`. It packages the crates with the pinned Cargo, packs the npm packages and runs your formula action. Then it stages everything on the release's draft GitHub Release and reports the staged files with their SHA-256 digests. |
| `.github/workflows/smoke.yml` | Tests the staged files of one publish target for each dispatch, before the target is published. |
| `.github/workflows/publish-<target>.yml` | One for each publish target you chose: `publish-github-release.yml`, `publish-crates-io.yml`, `publish-npm.yml`, `publish-homebrew.yml` and `publish-github-action-major-tag.yml`. Each publishes the staged release to its target. |
| `.github/workflows/announce.yml` | When you chose to announce releases. Runs your announcement action last, once the service has seen the release at every publish target. |
| `.github/workflows/abandon.yml` | Run by hand with a release's version tag to abandon that release. Abandon on the release check does the same. |
| `.github/workflows/release-contents.yml` | When the release pull request waits until it is up to date. The check `Release contents` fails when merging the release pull request would leave a pending intent. Every other pull request passes it. |
| `.github/workflows/run-<hook>.yml` | One for each release hook. Intentional Release dispatches it at the version tag of the hook's release unit, and it calls your workflow from the tagged commit and reports the result. See [Run your workflows as release hooks](hooks.md). |
| `.github/actions/intentional-release/` | The actions the workflows share. They check each dispatch against the run ID and attempt Intentional Release recorded for it, and report each workflow's event to Intentional Release, signed with the run's OIDC token. They also install the pinned `intentional`, cut a release, describe a release from its tags and stage its files. |
| `.toha.json` | Toha's record of your answers, which `--update` replays. |

At the Tracked level, each job that does a step's work first checks its run ID and attempt with Intentional Release, which accepts only the run and attempt it recorded for the step. A refused attempt fails before it does any work, and its log points to the release check; Intentional Release ignores any report from that attempt. So a run you start by hand, or a re-run you start directly in GitHub, does none of the step's work. To run a failed step again, use Retry on the release check.

A release names only the publish targets and release hooks for the release units it carries. For example, an Intentional release carrying only `intentional-docs` records the tagged commit and an empty set of staged files, then runs any hook and announcement configured for that release. The Action's floating tag moves on stable releases of its release unit, including major version zero.

## Branches

The chain reserves branches under `intentional-release/`: the cut records under `intentional-release/cut/`, `intentional-release/next`, `intentional-release/candidate` and the branches under `intentional-release/anchor/`. On either route, the default branch or the release pull request, let GitHub Actions create, force-push and delete branches matching `intentional-release/**/*` in your branch protection rules and rulesets.

- Each cut that tags a release pushes a record branch under `intentional-release/cut/` in one atomic push with its tags, so a rule that blocks the record branch also refuses the tags. The report job of `version.yml` deletes the record once Intentional Release accepts the release event. Leave a record that was not reported in place while its run can still be re-run. If the tags landed and the release never opened, re-run that `Version` run in GitHub: it reads its record, recovers the cut and sends the release event again. If you never re-run that run, the record stays until you delete it after GitHub's re-run window closes.
- The release pull request merges `intentional-release/next`.
- Its candidate marker, `intentional-release/candidate`, keeps the workflow files GitHub needs to authorize the tag push after the pull request merges. With the `Release contents` check, the merge preview must have that same workflow tree and leave no intent pending. You can delete the marker once no release pull request is open and the latest release on the default branch is tagged.
- If the release has an Action floating tag, an anchor branch keeps the tagged commit's workflow files available until the publisher moves the floating tag. You can delete an anchor once its release has ended and no major-tag publish run for it is queued or in progress.

## Actions you provide

Name each action as `./`, or `./` and a folder of this repository, or as `owner/repository@ref` or `owner/repository/folder@ref` for one in another repository, where `ref` is any tag, branch or commit Git accepts as a ref name. Every character must also be one YAML carries as it is in a quoted value: no control characters, U+FFFE, U+FFFF, U+0085, U+2028 or U+2029. Each is your code, used at the ref you choose, and is a composite action.

| Action | Default | Runs in | Inputs |
| --- | --- | --- | --- |
| Build | `./.github/actions/build-release` | `release.yml`, in a checkout of the tagged commit, once for each GitHub Release build | `target`, the build's name, and `output-directory`, the folder to write that build's files to |
| Smoke test | `./.github/actions/smoke-release` | `smoke.yml`, on the build's smoke runner | `target`, the build's name, `version`, the version of its release unit, and `files-directory`, the checked files downloaded from the draft. It installs and tests the files of that build. |
| Homebrew formula | `./.github/actions/homebrew-formula` | `release.yml`, after the builds | `release`, the staging GitHub Release's tag, such as `package@1.2.3`, `version`, the release unit's bare version, such as `1.2.3`, `files-directory`, the folder that holds the GitHub Release's files, and `output`, the file to write the formula to. Use `release` in archive download URLs and `version` as the formula's version. |
| Announcement | `./.github/actions/announce-release` | `announce.yml`, after the release is complete | `release`, the release's tag, `release-url`, the public GitHub Release URL or empty when there is no GitHub Release target, and `notes`, the Markdown release notes |

The announcement's `release` tag can name a different release unit from the GitHub Release unit that supplies `release-url` and `notes`. If the announcement action needs a credential, set the Actions secret `INTENTIONAL_ANNOUNCEMENT_SECRET`; the action receives it as an environment variable of that name. If the destination needs several values, store them together in that secret, for example as JSON.

When the root Action installs its release's files from the GitHub Release, have the smoke test action add the installed files to `PATH` through `GITHUB_PATH`. The root Action must default to the files of its own commit's version, and use the installed files when their version matches.

## crates.io

The GitHub Release, npm and Homebrew publish the staged files as they are. crates.io is the exception: `cargo publish` packages the crate again and uploads that package, not the staged `.crate` file.

Once crates.io serves the crate, Intentional Release compares the checksum in the crates.io index with the SHA-256 of the staged `.crate`. If they differ, the steps that wait on crates.io and the announcement are held. The different crate is already public by then, so yank it from crates.io and abandon the release.

## Homebrew runners

When the Homebrew formula downloads its files from the GitHub Release, the interview requires at least one build with a macOS or native x86-64 Linux smoke runner. The x86-64 Linux labels it accepts are `ubuntu-latest`, `ubuntu-22.04`, `ubuntu-24.04`, `ubuntu-26.04`, `ubuntu-slim`, `linux-x64` and `linux-x86_64`, in any letter case. The formula is tested on `ubuntu-latest` when a build names one of these, and on the first macOS smoke runner when a build names one. If your x86-64 build uses a custom label, keep its build runner and set its separate smoke runner to `ubuntu-latest`.

## npm installers

If an npm package's installer normally downloads files from a GitHub Release, have it read them from the directory in `INTENTIONAL_RELEASE_FILES` when that variable is set. `smoke.yml` sets it to the directory holding the release's staged files before it installs the packed package. npm runs the installer in the package's directory, so resolve a relative `INTENTIONAL_RELEASE_FILES` from `INIT_CWD`, the directory npm was invoked from. When it is unset, the installer uses its normal download path.
