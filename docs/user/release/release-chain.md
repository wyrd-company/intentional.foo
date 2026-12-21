---
title: The release chain template
description: The files the release chain template writes, the actions you provide, and the rules its branches and runners follow.
kind: reference
order: 1
---

The release chain template writes the release plan and the workflows that cut, build, test, stage and publish each release. [Adopt a repository](adopt.md) runs it.

## Standalone chain

The standalone chain publishes to GitHub Releases, Homebrew taps, GitHub Actions floating major version tags, npm, crates.io and GitHub Container Registry (GHCR), or runs without publish targets when a repository only tags releases, deploys through release hooks or announces. `version.yml` cuts the release and starts `release.yml` at the tag. That run calls `build.yml` to verify, build and stage the release. Configuring a publish target generates `smoke.yml`, and `release.yml` calls it only for each configured target that participates in the current release: a release whose units have no publish target, such as a docs-only release, reaches its hooks with no smoke run even in a repository configured to publish binaries, and with no publish targets configured `smoke.yml` is neither generated nor called. If you enabled approval, the chain waits for it before publishing or running hooks. The announcement, when configured, follows publication and hooks. On public repositories, `build.yml` adds a GitHub build attestation for each staged file and pushes an OCI build provenance attestation for a staged GHCR container image. To verify an attestation after downloading a file, substitute the path and GitHub repository in this command:

```sh
gh attestation verify <file> --repo <owner>/<repository>
```

See [Recover a standalone release](recover-standalone.md) for failures.

## Release approval

The release holds `intentional-release/in-flight` while it waits for approval. Later intents stay pending and no runner is active during the wait. With approval off, **Release** proceeds directly from build (and any smoke tests for targets in the release) to publishers and hooks. For GHCR, `build.yml` pushes `candidate-<commit>` before approval so `smoke.yml` can pull it by digest; anyone who can read the package can pull that candidate while approval is pending, and approval gates promoting that digest to the version and floating release tags.

- **GitHub environment** (`github-environment`). In **Actions**, open the **Release** run that is waiting at **Approve production**. A required reviewer selects **Review deployments**, selects the configured environment and approves the deployment. The same run publishes the staged build. GitHub records the review on the run.
- **Intentional Release service** (`service`). In Phase 1, **Release** ends after `request-approval` submits the staged build for review. Open the **Intentional Release** check run on the tagged commit and review the linked build run and the staged files. A person with write, maintain or admin access selects **Approve production** or **Abandon**. Approval starts Phase 2, **Promote release**, at the same tag. It checks the staged digests as it publishes, runs hooks and announces if configured. The check run records who approved and when.

See [Set up approval](adopt.md#set-up-approval) and [Recover an approval](recover-standalone.md#recover-an-approval).

## Files

| File | What it does |
| --- | --- |
| `.github/intentional/plan.json` | Records the configured publish targets, hooks and workflows. |
| `.github/workflows/version.yml` | Applies pending intents after successful CI on the default branch. It lands the version commit directly or through a release pull request, tags it, then starts the **Release** run at the tag. |
| `.github/workflows/release.yml` | Builds, stages and smoke tests each configured publish target that participates in the current release. With service approval, it ends after requesting approval. Otherwise it runs any publishers, hooks and the optional announcement, then clears the in-flight branch. With GitHub environment approval, it waits at **Approve production** before publishing or running hooks. |
| `.github/workflows/promote.yml` | With service approval, publishes the approved build, runs hooks and the optional announcement, then clears the in-flight branch. |
| `.github/workflows/build.yml` | Verifies the tagged release, builds its files and stages them with their digests. On public repositories it attests the staged files. |
| `.github/workflows/smoke.yml` | Tests the staged files of each configured publish target that participates in the current release before publication. Written only when at least one publish target is configured. |
| `.github/workflows/publish-<target>.yml` | Publishes one configured target. The template writes the relevant workflows for GitHub Releases, Homebrew, the GitHub Action's floating major tag, npm, crates.io and [GHCR](#ghcr-container-images). |
| `.github/workflows/announce.yml` | Runs the announcement after publication and hooks, when enabled. |
| `.github/workflows/abandon.yml` | Lets a maintainer abandon a release from the default branch using a version tag. |
| `.github/workflows/rehearse.yml` | When enabled, exercises the build and smoke tests in a separate run on eligible pull requests, pushes to the default branch, a weekly schedule, or manual dispatch. See [Rehearsal](#rehearsal). |
| `.github/workflows/release-contents.yml` | Checks that the release pull request leaves no intent pending when the up-to-date requirement is enabled. |
| `.github/actions/intentional-release/` | Holds the reusable actions and scripts for cutting, building, staging, publishing and ending releases. |
| `.github/actions/intentional/action.yml` | Records the Intentional CLI version the workflows install. |
| `.github/intentional/renovate.json` | Keeps updates to that CLI pin within the template's compatibility line when you use the preset. |
| `.toha.json` | Records the answers Toha replays with `--update` and the installed `template_version` that Toha checks on update to refuse a lower declared template version unless `--allow-downgrade` is passed. |

## Branches

The chain keeps one release in flight using `intentional-release/in-flight`. Cut records and release claims live under `refs/intentional-release/`. On the release pull request route, `intentional-release/next` is the head of the pull request and `intentional-release/candidate` keeps its workflow files available for the tag push after merge. See [Commit and set up](adopt.md#commit-and-set-up) for ruleset exemptions.

## Actions you provide

Name each action as `./`, or `./` and a folder of this repository, or as `owner/repository@ref` or `owner/repository/folder@ref` for one in another repository, where `ref` is any tag, branch or commit Git accepts as a ref name. Every character must also be one YAML carries as it is in a quoted value: no control characters, U+FFFE, U+FFFF, U+0085, U+2028 or U+2029. Each is your code, used at the ref you choose, and is a composite action.

| Action | Default | Runs in | Inputs |
| --- | --- | --- | --- |
| Build | `./.github/actions/build-release` | `build.yml`, in a checkout of the tagged commit, once for each GitHub Release build; and `rehearse.yml`, in a checkout of the commit it rehearses | `target`, the build's name, and `output-directory`, the folder to write that build's files to. `rehearse.yml` also passes `rehearsal` as `true`: the commit has no version tag, so skip any check that needs one. |
| Smoke test | `./.github/actions/smoke-release` | `smoke.yml` and `rehearse.yml`, on the build's smoke runner | `target`, the build's name, `version`, the version of its release unit, `files-directory`, the checked files of every build, and, when you named any build's archive, `archive-directory`, the folder the chain extracted this build's archive into, empty for a build with no archive named. It tests the files of that build. |
| Homebrew formula | `./.github/actions/homebrew-formula` | `build.yml`, after the builds; and `rehearse.yml`, in a checkout of the commit it rehearses | `release`, the staging GitHub Release's tag, such as `package@1.2.3`, `version`, the release unit's bare version, such as `1.2.3`, `files-directory`, the folder that holds the GitHub Release's files, and `output`, the file to write the formula to. Use `release` in archive download URLs and `version` as the formula's version. |
| GHCR image build | `./.github/actions/build-image` | `build.yml`, in a checkout of the tagged commit | `image` (`ghcr.io/<owner>/<name>`), `tag` (`candidate-<commit>`), `version` (the release unit's bare version), and `digest-file` (the file path to write the pushed manifest or index `sha256:<64-hex>` digest to). Push only `image:tag`, never a release tag or `latest`. |
| GHCR image smoke test | `./.github/actions/smoke-image` | `smoke.yml`, after the candidate digest is verified | `image` (`ghcr.io/<owner>/<name>`), `digest` (`sha256:<64-hex>`), `image-ref` (`ghcr.io/<owner>/<name>@sha256:<64-hex>`), and `version` (the release unit's bare version). Tests the candidate image by digest. |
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
2. It collects the files and writes `SHA256SUMS` as `build.yml` does, so a build that writes no files, two builds that write the same file, or a file whose name has a space, a backslash or a control character, fail here too.
3. It extracts each build's archive you named and runs your smoke test action on the build's smoke runner, with the version the commit's manifests carry for the GitHub Release's release unit. On a version commit that is not tagged yet, such as a release pull request's, that is the new version. `intentional status` reports it. If the release unit has injected projections, the rehearsal stops on any commit where status reports drift for that unit, released or not, so a weekly run or an ordinary pull request can stop before any build runs: status lists an injected placeholder as drift without saying which projection it belongs to, so the rehearsal cannot tell the placeholder from a version. It also stops when status reports the release model stale; run `intentional model` and commit `.intentional/release-model.json`. [intentional-cli#79](https://github.com/wyrd-company/intentional-cli/issues/79) tracks naming each entry's projection.
4. With the Homebrew target, it runs your formula action on `ubuntu-latest`, as `build.yml` does, from the files it collected, with `release` set to the tag a release of the commit's version would carry. An action that fails, or writes no file, fails the rehearsal. When the formula downloads its files from the GitHub Release, it then installs the formula with `brew install` from a local tap on the runners that test the staged formula, and runs `brew test`, serving the formula's download URLs from the files it collected. Those are the runners your release's own formula test uses, and no others: a product that ships only for Linux is rehearsed on Linux only, and is not asked for a macOS archive. A formula that fails to install, fails its test, or names a URL other than a collected archive of that tag fails the rehearsal. This needs no access to the tap and no secret. A formula that downloads its files from somewhere else is written but not installed or tested: nothing at its URLs exists for a commit with no release, and on a release pull request the new version's files are not published yet. The rehearsal checks that your formula action runs and writes the file it was asked to, and no more.

It runs:

- on every pull request from a branch of this repository, or, if you named path patterns, on those that change them, `rehearse.yml`, the chain's own actions, the Intentional CLI it records, or a build, smoke test or formula action in this repository. A pattern that starts with `!` leaves paths out, but never those last ones;
- on each push to the default branch you name in the interview, with the same path patterns, so a change merged from a fork's pull request is rehearsed once it lands;
- every Monday at 06:17 UTC, because a runner image changes without a pull request;
- by hand, from the Actions tab.

A pull request from a fork is not rehearsed: your build runners may be the hosts that build your releases, and a fork's build code must not run there. Its rehearsal jobs show as skipped. To rehearse a fork's change, push it to a branch of this repository after you have read it.

A newer run for the same pull request or branch cancels the one before. It reads the repository and uses no secrets. It never pushes to the tap.

To stop a pull request that breaks a build from merging, make the rehearsal's checks required in the default branch's rules, but only when every pull request is rehearsed. A pull request that your path patterns skip reports no rehearsal check, and GitHub holds a pull request whose required check never reports. A skipped job, such as a fork's, counts as passing.

On the release pull request route, `version.yml` opens and updates the release pull request with its `GITHUB_TOKEN`, so GitHub holds that pull request's rehearsal until someone with write access selects **Approve workflows to run** in its merge box. With the rehearsal's checks required, approve its runs each time the release pull request is opened or updated, or it waits for checks that have not started.

Each rehearsal costs the runner minutes of your release's builds and smoke tests. GitHub sends a scheduled run's failure to whoever last changed its schedule in `rehearse.yml`, and disables a scheduled workflow in a public repository after 60 days with no activity.

## Package registries

The publishing run calls `publish-npm.yml` and `publish-crates-io.yml` for the configured registry targets. Trusted publisher settings use that run's workflow name, `promote.yml` with service approval or `release.yml` otherwise. Each publisher's `served` job checks the registry every five seconds, for up to ten minutes, until installers can download the version and its bytes match what the build staged. Hooks that follow the target, the announcement and release completion wait for that check.

If only the `served` job fails, [re-run the failed jobs](recover-standalone.md#retry-the-failed-jobs) to wait again. GitHub reuses the successful publish job. A publish job that does run again leaves a version already listed with the staged checksum in place. If the registry accepted an earlier upload and still has to list it, the job treats a duplicate-version refusal as an accepted upload and checks the version once it is listed.

### npm

`publish-npm.yml` publishes each staged tarball with the `latest` tag for a stable version and `next` for a prerelease. Its `served` job waits for both the version listing and the tarball download. It checks the downloaded tarball's SHA-256 against the staged digest and its SHA-512 against the listing's `dist.integrity`.

If npm serves different bytes for a version this release published, deprecate that version, [abandon the release](recover-standalone.md#abandon-the-release) and ship a newer version.

### crates.io

When at least one crate's version is missing from the index, `publish-crates-io.yml` packages the crates again and checks each unlisted crate against its staged digest before signing in. A mismatch stops publication. The job publishes in the dependency order you gave in the interview and waits for the index to list each published crate with the staged checksum before moving on to the next.

The `served` job checks the index checksum and the SHA-256 of the `.crate` downloaded from the URL Cargo uses. If crates.io serves different bytes for a version this release published, yank that version, [abandon the release](recover-standalone.md#abandon-the-release) and ship a newer version.

`publish-crates-io.yml` refuses to publish when the tagged commit has `.cargo/config.toml` or `.cargo/config` at the repository's root. It runs Cargo there with the crates.io token, and a Cargo config can choose a credential provider, proxy or registry that receives the token. Its log names the file. To release, take the file out of the root of the commit you tag: move a build-only setting into `Cargo.toml` or a `CARGO_*` environment variable of your build where Cargo supports one, and otherwise remove the file, then cut a new release. Some settings have neither, such as source replacement for vendored dependencies, so a repository that needs one at the root cannot publish to crates.io through the chain. Within the repository, the publisher refuses only the root's `.cargo` folder, as Cargo reads no other there; a Cargo config the runner provides, above the checkout or in `CARGO_HOME`, gets a warning instead. A `.cargo` folder inside a package's folder, such as `crates/app/.cargo`, does not stop it, but if your crate's manifest is at the repository root, its `.cargo` is the root's.

## Homebrew tap

`publish-homebrew.yml` commits the staged formula to the tap's default branch with the SSH key in the Actions secret `FORMULAE_PUBLISH_KEY`. A tap is often shared by several products, so another product can commit between the step's checkout and its push. When the push fails because the tap has a newer commit, the step takes the tap's new tip, puts its one formula commit on top of it, and pushes again, for five pushes in all. The job handles that retry automatically.

The step stops in these cases. After investigating, [retry the failed jobs](recover-standalone.md#retry-the-failed-jobs).

- The tap changed your formula's file after the step checked it out. Someone else changed your formula, so the step does not push over it. Read the tap's history for that file before retrying.
- The tap refused the push for another reason, such as a branch protection rule or a hook. Read the push's output in the step's log.
- All five pushes lost to newer commits.

If the tap's formula already matches the staged file, the step ends without a commit.

## Homebrew runners

When the Homebrew formula downloads its files from the GitHub Release, the interview requires at least one build with a macOS or native x86-64 Linux smoke runner. The x86-64 Linux labels it accepts are `ubuntu-latest`, `ubuntu-22.04`, `ubuntu-24.04`, `ubuntu-26.04`, `ubuntu-slim`, `linux-x64` and `linux-x86_64`, in any letter case. The formula is tested on `ubuntu-latest` when a build names one of these, and on the first macOS smoke runner when a build names one. If your x86-64 build uses a custom label, keep its build runner and set its separate smoke runner to `ubuntu-latest`.

## npm installers

If an npm package's installer normally downloads files from a GitHub Release, have it read them from the directory in `INTENTIONAL_RELEASE_FILES` when that variable is set. `smoke.yml` sets it to the directory holding the release's staged files before it installs the packed package. npm runs the installer in the package's directory, so resolve a relative `INTENTIONAL_RELEASE_FILES` from `INIT_CWD`, the directory npm was invoked from. When it is unset, the installer uses its normal download path.

## GHCR container images

`build.yml` pushes a candidate image to `ghcr.io/<image>:candidate-<commit>`, verifies that the candidate tag resolves to the digest your build action wrote to `digest-file`, stages that verified descriptor, and on public repositories logs in to `ghcr.io` in `stage` to push an OCI build provenance attestation for that digest. Because `candidate-<commit>` is pushed before approval so `smoke.yml` can pull and test it by digest, anyone who can read the package can pull that candidate while approval is pending; approval gates promoting that digest to the release version and floating tags.

`publish-ghcr.yml` promotes the smoke-tested digest without rebuilding, preserving the exact manifest or multi-arch image index digest. Every release gets its exact version tag (omitting any SemVer build metadata). Floating tags (`ghcr_floating_tags`) are enabled by default: stable `0.x` releases also move `major.minor` and `latest`, while stable releases from `1.0.0` also move `major`. Prereleases and releases with floating tags disabled get only the exact version tag. The publisher refuses to overwrite an existing exact version tag pointing at a different digest, skips tags that already resolve to the staged digest on retry, fails closed if registry lookups do not confirm tag status, and waits until GHCR serves every published tag at the staged digest.

When `github-release` is also selected in the interview, the template asks whether the container image's release tags wait for the GitHub Release (`ghcr_from_release`, default No). With Yes, both `release.yml` and `promote.yml` wait for `publish-github-release.yml` when `github-release` participates in the release. In a repository with separate release units, an image-only release still publishes when the GitHub Release target is skipped.
