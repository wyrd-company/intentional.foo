---
title: The release chain template
description: The files the release chain template writes, the actions you provide, and the rules its branches and runners follow.
kind: reference
order: 1
---

The release chain template writes the plan Intentional Release follows for each release, and the workflows that cut, build, test, stage and publish each release. [Adopt a repository](adopt.md) runs it.

## Standalone chain

The template uses the standalone chain for GitHub Releases, Homebrew taps and GitHub Actions floating major version tags. `version.yml` cuts the release and starts `release.yml` at the tag. That run calls `build.yml` to verify, build and stage the files, calls `smoke.yml` to test them, then calls the publish workflows and your hooks. The announcement, when configured, follows publication and hooks. On public repositories, `build.yml` adds a GitHub build attestation for each staged file. To verify an attestation after downloading a file, substitute the path and GitHub repository in this command:

```sh
gh attestation verify <file> --repo <owner>/<repository>
```

The chain keeps one release in flight using `intentional-release/in-flight`. Cut records and release claims live under `refs/intentional-release/`. See [Commit and set up](adopt.md#commit-and-set-up) for ruleset exemptions and [Recover a standalone release](recover-standalone.md) for failures.

## Files

### Standalone chain

| File | What it does |
| --- | --- |
| `.github/intentional/plan.json` | Records the configured publish targets, hooks and workflows. |
| `.github/workflows/version.yml` | Applies pending intents after successful CI on the default branch. It lands the version commit directly or through a release pull request, tags it, then starts the **Release** run at the tag. |
| `.github/workflows/release.yml` | Runs one release. It calls the build, smoke tests, publishers, hooks and optional announcement, then clears the in-flight branch. |
| `.github/workflows/build.yml` | Verifies the tagged release, builds its files and stages them with their digests. On public repositories it attests the staged files. |
| `.github/workflows/smoke.yml` | Tests the staged files of each target before publication. |
| `.github/workflows/publish-<target>.yml` | Publishes one configured target. The template writes the relevant workflows for GitHub Releases, Homebrew and the GitHub Action's floating major tag. |
| `.github/workflows/announce.yml` | Runs the announcement after publication and hooks, when enabled. |
| `.github/workflows/abandon.yml` | Lets a maintainer abandon a release from the default branch using a version tag. |
| `.github/workflows/rehearse.yml` | When enabled, exercises the build and smoke tests in a separate run on eligible pull requests, pushes to the default branch, a weekly schedule, or manual dispatch. See [Rehearsal](#rehearsal). |
| `.github/workflows/release-contents.yml` | Checks that the release pull request leaves no intent pending when the up-to-date requirement is enabled. |
| `.github/actions/intentional-release/` | Holds the reusable actions and scripts for cutting, building, staging, publishing and ending releases. |
| `.github/actions/intentional/action.yml` | Records the Intentional CLI version the workflows install. |
| `.github/intentional/renovate.json` | Keeps updates to that CLI pin within the template's compatibility line when you use the preset. |
| `.toha.json` | Records the answers Toha replays with `--update`. |

### Service chain

| File | What it does |
| --- | --- |
| `.github/intentional/plan.json` | The plan data: each publish target, the gates and the workflow of each step. |
| `.github/workflows/version.yml` | Runs when your CI workflow succeeds for a push to the default branch. It applies the pending intents and runs your after-apply command. Then it commits the version to the default branch, or to `intentional-release/next` for the release pull request. Once the version commit has landed, it tags it with `intentional tag --plan` and reports that the release has started, with the release plan. One cut runs at a time. |
| `.github/workflows/release.yml` | The first step of each release, which Intentional Release dispatches at the release's tag. It checks the release with `intentional verify`. It runs your build action once for each GitHub Release build, and writes `SHA256SUMS`. It packages the crates with the pinned Cargo, packs the npm packages and runs your formula action. Then it stages everything on the release's draft GitHub Release and reports the staged files with their SHA-256 digests. |
| `.github/workflows/smoke.yml` | Tests the staged files of one publish target for each dispatch, before the target is published. For the GitHub Release, it first extracts each build's archive you named. |
| `.github/workflows/rehearse.yml` | When you chose the rehearsal. Builds and smoke tests the GitHub Release's files, and with Homebrew writes the formula, and installs and tests it when it downloads from the GitHub Release, on pull requests, on pushes to the default branch, every week and by hand, before a release depends on them. See [Rehearsal](#rehearsal). |
| `.github/workflows/publish-<target>.yml` | One for each publish target you chose: `publish-github-release.yml`, `publish-crates-io.yml`, `publish-npm.yml`, `publish-homebrew.yml` and `publish-github-action-major-tag.yml`. Each publishes the staged release to its target. |
| `.github/workflows/announce.yml` | When you chose to announce releases. Runs your announcement action last, once the service has seen the release at every publish target. |
| `.github/workflows/abandon.yml` | Run by hand with a release's version tag to abandon that release. Abandon on the release check does the same. |
| `.github/workflows/release-contents.yml` | When the release pull request waits until it is up to date. The check `Release contents` fails when merging the release pull request would leave a pending intent. Every other pull request passes it. |
| `.github/workflows/run-<hook>.yml` | One for each release hook. Intentional Release dispatches it at the version tag of the hook's release unit, and it calls your workflow from the tagged commit and reports the result. See [Run your workflows as release hooks](hooks.md). |
| `.github/actions/intentional-release/` | The actions and scripts the workflows share. They check each dispatch against the run ID and attempt Intentional Release recorded for it, and report each workflow's event to Intentional Release, signed with the run's OIDC token. They also check and install the recorded `intentional`, cut a release, describe a release from its tags, collect the builds' files, extract an archive and stage the files. |
| `.github/actions/intentional/action.yml` | The Intentional CLI release the chain runs, recorded as the commit of the CLI's Action with the release tag after it. Renovate, or you, move it; `--update` keeps it. See [The Intentional CLI](adopt.md#the-intentional-cli). |
| `.github/intentional/renovate.json` | A Renovate preset that keeps the recorded CLI within the template's compatibility line, for your Renovate configuration to extend. |
| `.toha.json` | Toha's record of your answers, which `--update` replays. |

At the Tracked level, each job that does a step's work first checks its run ID and attempt with Intentional Release, which accepts only the run and attempt it recorded for the step. A refused attempt fails before it does any work; Intentional Release ignores any report from that attempt. So a run you start by hand, or a re-run you start directly in GitHub, does none of the step's work. To run a failed step again, use Retry on the release check.

Each failed run links the release check, with the sentence to press **Retry** at the top right of that check, which needs write access to the repository. When a run's attempt is refused, such as a run you start by hand from any branch, the link is in the refused job's log and the run's summary. When a step fails, it is in the log of the run's **Report** job, which reports the failure, and in the run's summary, even if Intentional Release refused the report. The link goes to the newest check run on the commit the release's tag names, at the time the run failed, since each Retry makes a new check run. To read it, each job that checks its attempt or reports its step has the permission `checks: read`. If it cannot read the checks, the link goes to that commit's checks, which list the Intentional Release check.

A release names only the publish targets and release hooks for the release units it carries. For example, an Intentional release carrying only `intentional-docs` records the tagged commit and an empty set of staged files, then runs any hook and announcement configured for that release. The Action's floating tag moves on stable releases of its release unit, including major version zero.

## Branches

These branches belong to the service chain. See [Standalone chain](#standalone-chain) for its branches and refs.

The chain reserves branches under `intentional-release/`: the cut records under `intentional-release/cut/`, `intentional-release/next`, `intentional-release/candidate` and the branches under `intentional-release/anchor/`. On either route, the default branch or the release pull request, let GitHub Actions create, force-push and delete branches matching `intentional-release/**/*` in your branch protection rules and rulesets.

- Each cut that tags a release pushes a record branch under `intentional-release/cut/` in one atomic push with its tags, so a rule that blocks the record branch also refuses the tags. The report job of `version.yml` deletes the record once Intentional Release accepts the release event. Leave a record that was not reported in place while its run can still be re-run. If the tags landed and the release never opened, re-run that `Version` run in GitHub: it reads its record, recovers the cut and sends the release event again. If you never re-run that run, the record stays until you delete it after GitHub's re-run window closes.
- The release pull request merges `intentional-release/next`.
- Its candidate marker, `intentional-release/candidate`, keeps the workflow files GitHub needs to authorize the tag push after the pull request merges. With the `Release contents` check, the merge preview must have that same workflow tree and leave no intent pending. You can delete the marker once no release pull request is open and the latest release on the default branch is tagged.
- If the release has an Action floating tag, an anchor branch keeps the tagged commit's workflow files available until the publisher moves the floating tag. You can delete an anchor once its release has ended and no major-tag publish run for it is queued or in progress.

## Actions you provide

Name each action as `./`, or `./` and a folder of this repository, or as `owner/repository@ref` or `owner/repository/folder@ref` for one in another repository, where `ref` is any tag, branch or commit Git accepts as a ref name. Every character must also be one YAML carries as it is in a quoted value: no control characters, U+FFFE, U+FFFF, U+0085, U+2028 or U+2029. Each is your code, used at the ref you choose, and is a composite action.

| Action | Default | Runs in | Inputs |
| --- | --- | --- | --- |
| Build | `./.github/actions/build-release` | `build.yml` on the standalone chain or `release.yml` on the service chain, in a checkout of the tagged commit, once for each GitHub Release build; and `rehearse.yml`, in a checkout of the commit it rehearses | `target`, the build's name, and `output-directory`, the folder to write that build's files to. `rehearse.yml` also passes `rehearsal` as `true`: the commit has no version tag, so skip any check that needs one. |
| Smoke test | `./.github/actions/smoke-release` | `smoke.yml` and `rehearse.yml`, on the build's smoke runner | `target`, the build's name, `version`, the version of its release unit, `files-directory`, the checked files of every build, and, when you named any build's archive, `archive-directory`, the folder the chain extracted this build's archive into, empty for a build with no archive named. It tests the files of that build. |
| Homebrew formula | `./.github/actions/homebrew-formula` | `build.yml` on the standalone chain or `release.yml` on the service chain, after the builds; and `rehearse.yml`, in a checkout of the commit it rehearses | `release`, the staging GitHub Release's tag, such as `package@1.2.3`, `version`, the release unit's bare version, such as `1.2.3`, `files-directory`, the folder that holds the GitHub Release's files, and `output`, the file to write the formula to. Use `release` in archive download URLs and `version` as the formula's version. |
| Announcement | `./.github/actions/announce-release` | `announce.yml`, after the release is complete | `release`, the release's tag, `release-url`, the public GitHub Release URL or empty when there is no GitHub Release target, and `notes`, the Markdown release notes |

The announcement's `release` tag can name a different release unit from the GitHub Release unit that supplies `release-url` and `notes`. If the announcement action needs a credential, set the Actions secret `INTENTIONAL_ANNOUNCEMENT_SECRET`; the action receives it as an environment variable of that name. If the destination needs several values, store them together in that secret, for example as JSON.

When the root Action installs its release's files from the GitHub Release, have the smoke test action add the installed files to `PATH` through `GITHUB_PATH`. The root Action must default to the files of its own commit's version, and use the installed files when their version matches.

## Archives

When you name a build's archive in the interview, the chain extracts it before your smoke test action runs, so your action tests the extracted files and does not depend on which extraction tools a runner image carries. Write `{version}` where the file name carries the release unit's version, as in `app-{version}-linux.tar.gz`. The chain uses only what the runner's operating system provides:

| Runner | `.tar.gz` or `.tgz` | `.zip` |
| --- | --- | --- |
| Windows | Windows' own `tar.exe`, in `%SystemRoot%\System32` | The same `tar.exe` |
| macOS | `/usr/bin/tar` | The same `tar` |
| Linux | `tar` | `unzip` or `bsdtar`, whichever the runner has; the step fails, naming both, when it has neither |

The folder holds what the archive holds: for an archive whose files are under `app/`, your action finds them under `archive-directory/app/`. A smoke test action that does not declare `archive-directory` keeps working; GitHub warns about the input it did not expect.

## Rehearsal

A release depends on your build and smoke test actions working on their runners, and either can break with no change to the release chain: a change to the repository, or a new runner image. `rehearse.yml` runs them as a release does, before a release depends on them:

1. It builds each build with your build action on its build runner, from the commit it rehearses, with `rehearsal` set to `true`.
2. It collects the files and writes `SHA256SUMS` as `release.yml` does, so a build that writes no files, two builds that write the same file, or a file whose name has a space, a backslash or a control character, fail here too.
3. It extracts each build's archive you named and runs your smoke test action on the build's smoke runner, with the version the commit's manifests carry for the GitHub Release's release unit. On a version commit that is not tagged yet, such as a release pull request's, that is the new version. `intentional status` reports it. If the release unit has injected projections, the rehearsal stops on any commit where status reports drift for that unit, released or not, so a weekly run or an ordinary pull request can stop before any build runs: status lists an injected placeholder as drift without saying which projection it belongs to, so the rehearsal cannot tell the placeholder from a version. It also stops when status reports the release model stale; run `intentional model` and commit `.intentional/release-model.json`. [intentional-cli#79](https://github.com/wyrd-company/intentional-cli/issues/79) tracks naming each entry's projection.
4. With the Homebrew target, it runs your formula action on `ubuntu-latest`, as `release.yml` does, from the files it collected, with `release` set to the tag a release of the commit's version would carry. An action that fails, or writes no file, fails the rehearsal. When the formula downloads its files from the GitHub Release, it then installs the formula with `brew install` from a local tap on the runners that test the staged formula, and runs `brew test`, serving the formula's download URLs from the files it collected. Those are the runners your release's own formula test uses, and no others: a product that ships only for Linux is rehearsed on Linux only, and is not asked for a macOS archive. A formula that fails to install, fails its test, or names a URL other than a collected archive of that tag fails the rehearsal. This needs no access to the tap and no secret. A formula that downloads its files from somewhere else is written but not installed or tested: nothing at its URLs exists for a commit with no release, and on a release pull request the new version's files are not published yet. The rehearsal checks that your formula action runs and writes the file it was asked to, and no more.

It runs:

- on every pull request from a branch of this repository, or, if you named path patterns, on those that change them, `rehearse.yml`, the chain's own actions, the Intentional CLI it records, or a build, smoke test or formula action in this repository. A pattern that starts with `!` leaves paths out, but never those last ones;
- on each push to the default branch you name in the interview, with the same path patterns, so a change merged from a fork's pull request is rehearsed once it lands;
- every Monday at 06:17 UTC, because a runner image changes without a pull request;
- by hand, from the Actions tab.

A pull request from a fork is not rehearsed: your build runners may be the hosts that build your releases, and a fork's build code must not run there. Its rehearsal jobs show as skipped. To rehearse a fork's change, push it to a branch of this repository after you have read it.

A newer run for the same pull request or branch cancels the one before. It reads the repository and nothing more, uses no secrets and reports nothing to Intentional Release. It never pushes to the tap.

To stop a pull request that breaks a build from merging, make the rehearsal's checks required in the default branch's rules, but only when every pull request is rehearsed. A pull request that your path patterns skip reports no rehearsal check, and GitHub holds a pull request whose required check never reports. A skipped job, such as a fork's, counts as passing.

On the release pull request route, `version.yml` opens and updates the release pull request with its `GITHUB_TOKEN`, so GitHub holds that pull request's rehearsal until someone with write access selects **Approve workflows to run** in its merge box. With the rehearsal's checks required, approve its runs each time the release pull request is opened or updated, or it waits for checks that have not started.

Each rehearsal costs the runner minutes of your release's builds and smoke tests. GitHub sends a scheduled run's failure to whoever last changed its schedule in `rehearse.yml`, and disables a scheduled workflow in a public repository after 60 days with no activity.

## crates.io

The GitHub Release, npm and Homebrew publish the staged files as they are. crates.io is the exception: `cargo publish` packages the crate again and uploads that package, not the staged `.crate` file.

Once crates.io serves the crate, Intentional Release compares the checksum in the crates.io index with the SHA-256 of the staged `.crate`. If they differ, the steps that wait on crates.io and the announcement are held. The different crate is already public by then, so yank it from crates.io and abandon the release.

`publish-crates-io.yml` refuses to publish when the tagged commit has `.cargo/config.toml` or `.cargo/config` at the repository's root. It runs Cargo there with the crates.io token, and a Cargo config can choose a credential provider, proxy or registry that receives the token. Its log names the file. To release, take the file out of the root of the commit you tag: move a build-only setting into `Cargo.toml` or a `CARGO_*` environment variable of your build where Cargo supports one, and otherwise remove the file, then cut a new release. Some settings have neither, such as source replacement for vendored dependencies, so a repository that needs one at the root cannot publish to crates.io through the chain. Within the repository, the publisher refuses only the root's `.cargo` folder, as Cargo reads no other there; a Cargo config the runner provides, above the checkout or in `CARGO_HOME`, gets a warning instead. A `.cargo` folder inside a package's folder, such as `crates/app/.cargo`, does not stop it, but if your crate's manifest is at the repository root, its `.cargo` is the root's.

## Homebrew tap

`publish-homebrew.yml` commits the staged formula to the tap's default branch with the SSH key in the Actions secret `FORMULAE_PUBLISH_KEY`. A tap is often shared by several products, so another product can commit between the step's checkout and its push. When the push fails because the tap has a newer commit, the step takes the tap's new tip, puts its one formula commit on top of it, and pushes again, for five pushes in all. The job handles that retry automatically.

The step stops in these cases. After investigating, [retry the failed jobs](recover-standalone.md#retry-the-failed-jobs) on the standalone chain or choose **Retry** on the release check on the service chain.

- The tap changed your formula's file after the step checked it out. Someone else changed your formula, so the step does not push over it. Read the tap's history for that file before retrying.
- The tap refused the push for another reason, such as a branch protection rule or a hook. Read the push's output in the step's log.
- All five pushes lost to newer commits.

If the tap's formula already matches the staged file, the step ends without a commit.

## Homebrew runners

When the Homebrew formula downloads its files from the GitHub Release, the interview requires at least one build with a macOS or native x86-64 Linux smoke runner. The x86-64 Linux labels it accepts are `ubuntu-latest`, `ubuntu-22.04`, `ubuntu-24.04`, `ubuntu-26.04`, `ubuntu-slim`, `linux-x64` and `linux-x86_64`, in any letter case. The formula is tested on `ubuntu-latest` when a build names one of these, and on the first macOS smoke runner when a build names one. If your x86-64 build uses a custom label, keep its build runner and set its separate smoke runner to `ubuntu-latest`.

## npm installers

If an npm package's installer normally downloads files from a GitHub Release, have it read them from the directory in `INTENTIONAL_RELEASE_FILES` when that variable is set. `smoke.yml` sets it to the directory holding the release's staged files before it installs the packed package. npm runs the installer in the package's directory, so resolve a relative `INTENTIONAL_RELEASE_FILES` from `INIT_CWD`, the directory npm was invoked from. When it is unset, the installer uses its normal download path.
