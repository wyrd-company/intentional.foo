---
title: The release chain template
description: The files the release chain template writes, the actions you provide, and the rules its branches and runners follow.
kind: reference
order: 1
---

The release chain template writes the release plan and the workflows that cut, build, test, stage, deploy and publish each release. [Adopt a repository](adopt.md) runs it.

## Standalone chain

The standalone chain publishes to GitHub Releases, Homebrew taps, Scoop buckets, Windows Package Manager (WinGet), Chocolatey Community Repository, Linux packages (APT, RPM and AUR), GitHub Actions floating major version tags, npm, crates.io, PyPI (or TestPyPI), NuGet.org and GitHub Container Registry (GHCR). The GHCR targets publish container images and Dev Container Features. The chain can also deploy a Cloudflare Worker, a Cloudflare static site or a GitHub Pages site, and can gate deployments behind repository-owned infrastructure changes. Publish targets are optional. `version.yml` cuts the release and starts `release.yml` at the tag. That run calls `build.yml` to verify, build and stage the release. Configuring a publish target or a GitHub Pages local smoke action generates `smoke.yml`. The release calls it for each target that participates, so a release whose units have no publish target and no Pages smoke action, such as a docs-only release, reaches its hooks without running smoke tests. If you enabled approval, the chain waits for it before deploying to production, publishing or running hooks. Every completed release ends with a [published GitHub Release](#github-release). The announcement, when configured, comes last. The interview accepts up to 33 release hooks with a deploy target or 34 otherwise.

On public repositories, `build.yml` adds a GitHub build attestation for each staged file and pushes OCI build provenance attestations for staged container images, Features and Feature collection metadata. Verify a downloaded file's attestation with the file path and GitHub repository:

```sh
gh attestation verify <file> --repo <owner>/<repository>
```

See [Recover a standalone release](recover-standalone.md) for failures.

## Release approval

The release holds `intentional-release/in-flight` while it waits for approval. Later intents stay pending and no runner is active during the wait. With approval off, **Release** proceeds from build and any smoke tests through any configured deployments to publishers and hooks. For both GHCR targets, `build.yml` pushes `candidate-<commit>` before approval so `smoke.yml` can pull it by digest. Anyone who can read the package can pull its candidate while approval is pending. Approval gates promoting the verified digests to the release tags.

- **GitHub environment** (`github-environment`). In **Actions**, open the waiting **Release** run. For a release that carries a deploy target, the production deploy job is the gate; when a deploy-configured repository cuts a release that omits its deploy unit, the production deploy job skips and the inline **Approve production** job enters `<approval_environment>` alongside any unsequenced environment-bound publishers (`npm`, `crates-io`, `pypi`, `nuget` or `chocolatey`) in the same wave so a single reviewer click releases both together while non-environment-bound publishers and hooks wait on **Approve production**. For publish-only releases (`deploy_target: none`), `release.yml` pre-downloads and verifies the staged files before approval and gates the first-wave publish jobs directly on `<approval_environment>` instead of running a separate **Approve production** job ahead of them; all first-wave publish jobs enter the waiting state together so a single review releases them in one click while keeping environment-scoped OIDC claims on `npm`, `crates-io`, `pypi` and `nuget` (and keeping `contents: write` out of OIDC and secret publish jobs). In a publish-only repository, the inline fallback **Approve production** job runs alongside active environment-gated publishers whenever a release includes a hook with no `follows`, whenever a hook or another non-environment-gated publisher has all of its configured `follows` prerequisites absent from that release, or whenever no first-wave environment-gated publish job participates—entering `<approval_environment>` in the same wave so the same single review releases them together. When a sequenced target (`follows` is non-empty) also runs in `<approval_environment>` (such as `npm`, `crates-io`, `pypi`, `nuget` or `chocolatey` following `github-release`, or an environment-bound publisher waiting on a carried production deploy), GitHub prompts for review when that second-wave job enters the environment after its upstream completes. GitHub records every review on the run.
- **Intentional Release service** (`service`). In Phase 1, **Release** ends after `request-approval` submits the staged build for review. Open the **Intentional Release** check run on the tagged commit to review the linked Phase 1 build run, the staged files with digests, and—when supplied by the workflow—the draft GitHub Release link (falling back to the repository's GitHub Releases page when omitted) and an inline release-notes summary (included when space remains within the check-run size limit, and truncated with a link to the draft release when long). A person with write, maintain or admin access selects **Approve production** or **Abandon**. Approval starts Phase 2, **Promote release**, at the same tag. It checks the staged digests before deploying or publishing, runs hooks and announces if configured. The check run records who approved and when. When the approval service is configured with `APPROVAL_NOTIFICATION_WEBHOOK_URL` (an HTTPS Discord- or Slack-compatible webhook), it also posts an `approval.waiting` notification with the check-run URL and build-run URL, plus the draft release link and release-notes summary when supplied by the workflow.

For a Worker release, the chain opens either gate after the pre-production deployments and their live checks pass. Use the wait to [accept the release in staging](deploy-cloudflare-worker.md#accept-the-release-before-production). See [Set up approval](adopt.md#set-up-approval) and [Recover an approval](recover-standalone.md#recover-an-approval).

## GitHub Release

`build.yml` stages each release's files on a draft GitHub Release, and every completed release ends with that GitHub Release published. What it holds depends on whether the release carries the `github-release` target.

| | With `github-release` | Without it |
| --- | --- | --- |
| Which releases | Those that carry the release unit you chose for the target | All others: releases with only other targets, or with none |
| Published | By that target's publisher, so targets and hooks that follow it can read it | After every publish target and release hook succeeds |
| Notes | The changelog entry of each release unit in the release, under a heading for each when there are several | The changelog entry of each release unit in the release, under a heading for each when there are several |
| Tag | The version tag of the target's release unit | The version tag the **Release** run started at |
| Files | The files the build staged, except internal chain descriptors (`intentional-release-ghcr-image.json` and `intentional-release-devcontainer-feature.json`) and Cloudflare Worker bundles | The files the build staged when you opt in, except internal chain descriptors and Cloudflare Worker bundles. Removed by default |
| GitHub's Latest label | Goes to this release, unless it is a prerelease | Stays with the release unit that has it, so a docs release does not take it from your product. A stable release takes it only when its tag belongs to that unit, or when no release has the label |

For releases without the `github-release` target, answer Yes to **Keep build-staged files on the published GitHub Release?** to retain build-staged package files such as npm tarballs. Toha saves the answer in `.toha.json`. To change it for an existing repository, [update the template with `--reanswer`](adopt.md#update-the-template). The default is No, so people get those files from their usual publish destinations. Files that a hook or a person attaches under other names stay either way.

The chain checks retained staged files against the build's recorded digests before it publishes a draft. A missing or changed file fails that job and leaves the draft in place. In either mode, the chain excludes internal chain descriptors (`intentional-release-ghcr-image.json` and `intentional-release-devcontainer-feature.json`) and Cloudflare Worker deployment bundles from the published GitHub Release; downstream GHCR and Dev Container Feature publishers read their descriptors from build outputs instead.

In a repository without the `github-release` target, you can move the Latest label to another release unit: set it on one of that unit's releases in GitHub, and the chain keeps it with that unit. A hook that publishes the GitHub Release itself decides whether that release takes the label.

If a release fails, or you abandon it, its GitHub Release is still a draft unless the run had already published it:

- With `github-release`, it is public once that target's publisher succeeds, even if a later target or hook fails.
- Without it, it is public only after every target and hook succeeds. Only a failed announcement or a failure to end the release can follow.
- If one of your hooks publishes the draft itself, the hook owns the checks and any cleanup before publication. Once every target and hook succeeds, the chain applies the same retention choice and leaves the release notes in place.

## Files

| File | What it does |
| --- | --- |
| `.github/intentional/plan.json` | Records the configured publish targets, deploy target and environment order, hooks and workflows. |
| `.github/workflows/version.yml` | Applies pending intents after successful CI on the default branch. It lands the version commit directly or through a release pull request, tags it, then starts the **Release** run at the tag. |
| `.github/workflows/release.yml` | Builds, stages and smoke tests the targets in the release, then deploys and verifies any pre-production Workers. With service approval, it ends after requesting approval. With GitHub environment approval, it waits for review. The rest of the run deploys and verifies production if the Worker participates, runs any publishers and hooks, makes the [GitHub Release](#github-release) public if no publisher did, sends any announcement, then clears the in-flight branch. |
| `.github/workflows/promote.yml` | With service approval, deploys and verifies the approved Worker in production if it participates, publishes the approved build, runs hooks, makes the [GitHub Release](#github-release) public if no publisher did, sends the optional announcement, then clears the in-flight branch. |
| `.github/workflows/build.yml` | Verifies the tagged release, builds and stages each participating target's files with their digests, and packs npm tarballs before the builds that consume them. When enabled, it [signs the Windows programs](sign-windows.md) before any other job reads them. On public repositories it attests the staged files and OCI digests. |
| `.github/workflows/smoke.yml` | Tests each participating publish target or GitHub Pages site before publication or deployment. For a Dev Container Feature, it calls the repository's smoke action with the staged OCI digest references. Written when at least one publish target or `github_pages_smoke` is configured. |
| `.github/workflows/publish-<target>.yml` | Publishes one configured target. The template writes the relevant workflows for GitHub Releases, Homebrew, [Scoop](#scoop-bucket), [WinGet](#winget), [Chocolatey](#chocolatey), the GitHub Action's floating major tag, npm, crates.io, [PyPI](#pypi), [NuGet](#nuget), [GHCR container images](#ghcr-container-images), [Dev Container Features](#dev-container-features) and [Linux packages](#linux-packages). |
| `.github/workflows/deploy-cloudflare-worker.yml` | Downloads and checks the staged Worker bundle for one environment, deploys it and runs the live verification action. Written when `deploy_target` is `cloudflare-worker` or `cloudflare-static-assets`. |
| `.github/workflows/deploy-github-pages.yml` | Downloads and checks the staged GitHub Pages archive, uploads it via `actions/upload-pages-artifact`, deploys via `actions/deploy-pages` in the `github-pages` environment and runs HTTP 2xx plus optional custom live verification. Written when `deploy_target` is `github-pages`. |
| `.github/workflows/announce.yml` | Runs the announcement after publication and hooks, when enabled. |
| `.github/workflows/abandon.yml` | Lets a maintainer abandon a release from the default branch using a version tag. |
| `.github/workflows/rehearse.yml` | When enabled, exercises the build and smoke tests in a separate run on eligible pull requests, pushes to the default branch, a weekly schedule, or manual dispatch. See [Rehearsal](#rehearsal). |
| `.github/workflows/otel-trace.yml` | When enabled, sends each completed release, promotion and abandonment to an OpenTelemetry collector. See [Trace releases](trace-releases.md). |
| `.github/workflows/cargo-config.yml` | For crates.io, checks pull requests, and merge groups on the release pull request route, for Cargo config files that would block publishing. |
| `.github/workflows/release-contents.yml` | Checks that the release pull request leaves no intent pending when the up-to-date requirement is enabled. It passes every other pull request and every [merge queue](merge-queues.md) group. |
| `.github/actions/intentional-release/` | Holds the reusable actions and scripts for cutting, building, staging, publishing, infrastructure gating (when `infra_gate` is enabled) and ending releases. |
| `.github/actions/intentional/action.yml` | Records the Intentional CLI version the workflows install. |
| `.github/intentional/renovate.json` | A Renovate preset to [extend](adopt.md#renovate). Keeps updates to that CLI pin within the template's compatibility line, and leaves the generated Node.js version, the Wrangler toolchain and the Linux packages' test images to the template. |
| `.toha.json` | Records the answers Toha replays with `--update` and the installed `template_version` that Toha checks on update to refuse a lower declared template version unless `--allow-downgrade` is passed. |

## Branches

The chain keeps one release in flight using `intentional-release/in-flight`. Cut records, release claims and (when `infra_gate` is enabled) infrastructure applied markers (`refs/intentional-release/infra/<environment>`) and apply leases (`refs/intentional-release/infra-applying/<environment>`) live under `refs/intentional-release/`. On the release pull request route, `intentional-release/next` is the head of the pull request and `intentional-release/candidate` keeps its workflow files available for the tag push after merge. See [Commit and set up](adopt.md#commit-and-set-up) for ruleset exemptions.

## Actions you provide

Name each action as `./`, or `./` and a folder of this repository, or as `owner/repository@ref` or `owner/repository/folder@ref` for one in another repository, where `ref` is any tag, branch or commit Git accepts as a ref name. Every character must also be one YAML carries as it is in a quoted value: no control characters, U+FFFE, U+FFFF, U+0085, U+2028 or U+2029. Each is your code, used at the ref you choose, and is a composite action.

| Action | Default | Runs in | Inputs |
| --- | --- | --- | --- |
| Build | `./.github/actions/build-release` | `build.yml`, in a checkout of the tagged commit, once for each GitHub Release build; and `rehearse.yml`, in a checkout of the commit it rehearses | `target`, the build's name, and `output-directory`, the folder to write that build's files to. `rehearse.yml` also passes `rehearsal` as `true`: the commit has no version tag, so skip any check that needs one. |
| Smoke test | `./.github/actions/smoke-release` | `smoke.yml` and `rehearse.yml`, on the build's smoke runner | `target`, the build's name, `version`, the version of its release unit, `files-directory`, the checked files of every build, and, when you named any build's archive, `archive-directory`, the folder the chain extracted this build's archive into, empty for a build with no archive named. It tests the files of that build. |
| Homebrew formula | `./.github/actions/homebrew-formula` | `build.yml`, after the builds; and `rehearse.yml`, in a checkout of the commit it rehearses, unless the formula [installs an npm package](#formula-of-an-npm-package) | `release`, the staging GitHub Release's tag, such as `package@1.2.3`, `version`, the release unit's bare version, such as `1.2.3`, `files-directory`, the folder that holds the GitHub Release's files, and `output`, the file to write the formula to. Use `release` in archive download URLs and `version` as the formula's version. A formula that installs an npm package also gets `npm-directory`, as [Formula of an npm package](#formula-of-an-npm-package) describes. |
| Scoop manifest | `./.github/actions/scoop-manifest` | `build.yml`, after collecting GitHub Release archives; and `rehearse.yml`, in a checkout of the commit it rehearses | `release` (staging GitHub Release tag), `version` (bare SemVer version), `files-directory` (collected GitHub Release files and `SHA256SUMS`), and `output` (JSON manifest path to write). |
| WinGet manifests | `./.github/actions/winget-manifest` | `build.yml`, after collecting GitHub Release archives; and `rehearse.yml`, in a checkout of the commit it rehearses | `release` (staging GitHub Release tag), `version` (bare SemVer version), `package-identifier`, `files-directory`, and `output-directory` (empty directory for LF-only multi-file YAML manifests). |
| Chocolatey package | `./.github/actions/chocolatey-package` | `build.yml` (`build-chocolatey` on `windows-latest`, after `collect-archives`); and `rehearse.yml`, on `windows-latest` | `release` (staging GitHub Release tag), `version` (bare SemVer version), `files-directory` (verified collected GitHub Release files and `SHA256SUMS`), and `output-directory` (empty directory for `<PackageId>.<Version>.nupkg` files). |
| npm build | Empty (use `npm pack`) | `build.yml`, in a checkout of the tagged commit, once for each participating npm release unit when `npm_build_recipe` names an action | `version` (the release unit's bare version) and `output-directory` (an empty directory for the recipe's tarballs). When the template has selected packages from more than one unit, the action also receives `release-unit` (the unit's ID). When the npm packages [carry programs the release builds](#a-program-for-each-platform), it also receives `files-directory`, the folder that holds the GitHub Release's files and `SHA256SUMS`, which is empty for an npm target of another release unit. |
| PyPI build | Empty (use `python -m build`) | `build.yml`, in a checkout of the tagged commit, once per leg in `pypi_builds` when `pypi_build_recipe` names an action | `target` (the leg name), `version` (SemVer version), `pep440-version` (canonical PEP 440 version) and `output-directory` (empty directory for wheels and sdists). |
| PyPI smoke test | Empty | `smoke.yml`, after `pip install` and `pip check` in an isolated virtual environment when `pypi_smoke_recipe` names an action | `version`, `pep440-version`, `venv-directory` and `files-directory`. When `pypi_from_release` is true and the current release carries `github-release`, `INTENTIONAL_RELEASE_FILES` points to the staged GitHub Release files directory (otherwise it is empty). |
| NuGet build | Empty (use `dotnet pack`) | `build.yml`, in a checkout of the tagged commit when `nuget_build_recipe` names an action | `version` and `output-directory` (empty directory for `.nupkg` and companion `.snupkg` files). |
| NuGet smoke test | Empty | `smoke.yml`, after isolated `dotnet restore` and `dotnet build` when `nuget_smoke_recipe` names an action | `version` and `files-directory`. When `nuget_from_release` is true and the current release carries `github-release`, `INTENTIONAL_RELEASE_FILES` points to the staged GitHub Release files directory (otherwise it is empty). |
| GHCR image build | `./.github/actions/build-image` | `build.yml`, in a checkout of the tagged commit | `image` (`ghcr.io/<owner>/<name>`), `tag` (`candidate-<commit>`), `version` (the release unit's bare version), and `digest-file` (the file path to write the pushed manifest or index `sha256:<64-hex>` digest to). Push only `image:tag`. When the image follows npm, the action also gets `npm-directory`. |
| GHCR image smoke test | `./.github/actions/smoke-image` | `smoke.yml`, after the candidate digest is verified | `image` (`ghcr.io/<owner>/<name>`), `digest` (`sha256:<64-hex>`), `image-ref` (`ghcr.io/<owner>/<name>@sha256:<64-hex>`), and `version` (the release unit's bare version). Tests the candidate image by digest. |
| Dev Container Feature build | `./.github/actions/build-devcontainer-feature` | `build.yml`, in a checkout of the tagged commit | `feature` (`ghcr.io/<namespace>/<feature-id>`), `collection` (`ghcr.io/<namespace>`), `tag` (`candidate-<commit>`), `version` (the release unit's bare version), `digest-file` and `collection-digest-file` (paths for the respective pushed manifest digests). When the Feature follows npm, the action also gets `npm-directory`. |
| Dev Container Feature smoke test | `./.github/actions/smoke-devcontainer-feature` | `smoke.yml`, after the candidate digests are verified | `feature` (the Feature's registry path), `digest` (the Feature's manifest digest), `feature-ref` and `collection-ref` (the registry paths qualified by their staged digests), and `version` (the release unit's bare version). The action also gets `npm-directory` when the Feature follows npm and `files-directory` when it follows the GitHub Release. |
| Linux package submission | Required when publishing Linux packages | `smoke.yml`, with `dry-run` set to `true`, and `publish-linux-packages.yml`, with `dry-run` set to `false`, each in a checkout of the tagged commit | `version`, `release`, `files-directory`, `consumer-path` and `dry-run`. See [The submit action](#the-submit-action). |
| Worker preparation | Empty | `build.yml`, in a checkout of the tagged commit before Wrangler bundles the Worker | `environment` and `tag`, the Worker release unit's tag. |
| Worker verification | Required when deploying a Worker | `deploy-cloudflare-worker.yml`, after deployment in a separate job without the deploy token | `environment`, `tag` and `version-id`, the active Cloudflare Worker version ID. See [Write the live verification action](deploy-cloudflare-worker.md#write-the-live-verification-action). |
| GitHub Pages build | `./.github/actions/build-site` (when `deploy_target` is `github-pages`) | `build.yml`, in a checkout of the tagged commit without Pages deployment credentials | `output-directory` (empty directory for the built site) and `tag` (the site release unit's tag). See [Deploy to GitHub Pages](deploy-github-pages.md#build-action-required). |
| GitHub Pages smoke test | Empty (`github_pages_smoke`) | `smoke.yml`, after verifying and extracting the staged Pages archive | `site-directory` (extracted built site) and `tag`. See [Local smoke test action](deploy-github-pages.md#local-smoke-test-action-optional). |
| GitHub Pages verification | Empty (`github_pages_verify`) | `deploy-github-pages.yml`, after the built-in two-minute HTTP 2xx check in a separate job without deploy permissions | `page-url` (the published `page_url`) and `tag`. See [Live verification action](deploy-github-pages.md#live-verification-action-optional). |
| Announcement | `./.github/actions/announce-release` | `announce.yml`, after the release is complete | `release`, the release's tag, `release-url`, the [GitHub Release](#github-release)'s URL, and `notes`, the Markdown release notes |

`release-url` and `notes` describe the release's [GitHub Release](#github-release). When the release carries the `github-release` target, `release-url` comes from that target's release unit, which can differ from the unit that the `release` tag names; otherwise it is the URL for the `release` tag. In both cases, `notes` covers every release unit in the release. If the announcement action needs a credential, set the Actions secret `INTENTIONAL_ANNOUNCEMENT_SECRET`; the action receives it as an environment variable of that name. If the destination needs several values, store them together in that secret, for example as JSON.

When the root Action installs its release's files from the GitHub Release, have the smoke test action add the installed files to `PATH` through `GITHUB_PATH`. The root Action must default to the files of its own commit's version, and use the installed files when their version matches.

## Archives

When you name a build's archive in the interview, the chain extracts it before your smoke test action runs, so your action tests the extracted files and does not depend on which extraction tools a runner image carries. Write `{version}` where the file name carries the release unit's version, as in `app-{version}-linux.tar.gz`. The chain uses only what the runner's operating system provides:

| Runner | `.tar.gz` or `.tgz` | `.zip` |
| --- | --- | --- |
| Windows | Windows' own `tar.exe`, in `%SystemRoot%\System32` | The same `tar.exe` |
| macOS | `/usr/bin/tar` | The same `tar` |
| Linux | `tar` | `unzip` or `bsdtar`, whichever the runner has; the step fails, naming both, when it has neither |

The folder holds what the archive holds: for an archive whose files are under `app/`, your action finds them under `archive-directory/app/`. A smoke test action that does not declare `archive-directory` keeps working; GitHub warns about the input it did not expect.

Before the smoke action, the release and its rehearsal check the `.exe` files in each named archive. If an executable imports a Visual C++ v14 Redistributable DLL, the log names the executable and the DLL and the job fails. Rebuild with the runtime linked statically. For an x86-64 Rust build targeting Windows MSVC, set `CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_RUSTFLAGS` to `-C target-feature=+crt-static` in the build action. If your build sets `RUSTFLAGS` or `CARGO_ENCODED_RUSTFLAGS`, add the flag to the setting it already uses. A build with no named archive skips this check.

If a tagged release fails this check, a retry tests the same staged archive. [Abandon the release](recover-standalone.md#abandon-the-release) and ship a newer version with the fix.

## Rehearsal

A release depends on your build and smoke test actions working on their runners, and either can break with no change to the release chain: a change to the repository, or a new runner image. `rehearse.yml` runs them as a release does, before a release depends on them:

1. It builds each build with your build action on its build runner, from the commit it rehearses, with `rehearsal` set to `true`.
2. It collects the files and writes `SHA256SUMS` as `build.yml` does, so a build that writes no files, two builds that write the same file, or a file whose name has a space, a backslash or a control character, fail here too.
3. It extracts each build's archive you named and runs your smoke test action on the build's smoke runner, with the version the commit's manifests carry for the GitHub Release's release unit. On a version commit that is not tagged yet, such as a release pull request's, that is the new version. `intentional status` reports it. If the release unit has injected projections, the rehearsal stops on any commit where status reports drift for that unit, released or not, so a weekly run or an ordinary pull request can stop before any build runs: status lists an injected placeholder as drift without saying which projection it belongs to, so the rehearsal cannot tell the placeholder from a version. It also stops when status reports the release model stale; run `intentional model` and commit `.intentional/release-model.json`. [intentional-cli#79](https://github.com/wyrd-company/intentional-cli/issues/79) tracks naming each entry's projection.
4. With the Homebrew target, unless the formula [installs an npm package of the release](#formula-of-an-npm-package), it runs your formula action on `linux_runner`, as `build.yml` does, from the files it collected, with `release` set to the tag a release of the commit's version would carry. An action that fails, or writes no file, fails the rehearsal. When the formula downloads its files from the GitHub Release, it then installs the formula with `brew install` from a local tap on the runners that test the staged formula, and runs `brew test`, serving the formula's download URLs from the files it collected. Those are the runners your release's own formula test uses, and no others: a product that ships only for Linux is rehearsed on Linux only, and is not asked for a macOS archive. A formula that fails to install, fails its test, or names a URL other than a collected archive of that tag fails the rehearsal. This needs no access to the tap and no secret. A formula that downloads its files from somewhere else is written but not installed or tested: nothing at its URLs exists for a commit with no release, and on a release pull request the new version's files are not published yet. The rehearsal checks that your formula action runs and writes the file it was asked to, and no more.

It runs:

- on every pull request from a branch of this repository, or, if you named path patterns, on those that change them, `rehearse.yml`, the chain's own actions, the Intentional CLI it records, or a build, smoke test or formula action in this repository. A pattern that starts with `!` leaves paths out, but never those last ones;
- on each push to the default branch you name in the interview, with the same path patterns, so a change merged from a fork's pull request is rehearsed once it lands;
- every Monday at 06:17 UTC, because a runner image changes without a pull request;
- by hand, from the Actions tab.

A pull request from a fork is not rehearsed: your build runners may be the hosts that build your releases, and a fork's build code must not run there. Its rehearsal jobs show as skipped. To rehearse a fork's change, push it to a branch of this repository after you have read it.

A newer run for the same pull request or branch cancels the one before. It reads the repository and uses no secrets. It never pushes to the tap.

To stop a pull request that breaks a build from merging, make the rehearsal's checks required in the default branch's rules, but only when every pull request is rehearsed and the default branch takes version commits through the release pull request. When `version.yml` commits versions directly to the default branch, do not require any check in that branch's rules, because GitHub would refuse the version commit. A pull request that your path patterns skip reports no rehearsal check, and GitHub holds a pull request whose required check never reports. A skipped job, such as a fork's, counts as passing. The rehearsal does not run for GitHub's [merge queue](merge-queues.md#githubs-merge-queue), so do not require its checks on a branch that uses one.

On the release pull request route, `version.yml` opens and updates the release pull request with its `GITHUB_TOKEN`, so GitHub holds that pull request's rehearsal until someone with write access selects **Approve workflows to run** in its merge box. With the rehearsal's checks required, approve its runs each time the release pull request is opened or updated, or it waits for checks that have not started.

Each rehearsal costs the runner minutes of your release's builds and smoke tests. GitHub sends a scheduled run's failure to whoever last changed its schedule in `rehearse.yml`, and disables a scheduled workflow in a public repository after 60 days with no activity.

## Publish target dependencies

The release plan records publication dependencies in each target's `follows` list. Both `release.yml` and `promote.yml` wait for each followed publisher that participates in the current release. Linux packages, Scoop, WinGet and Chocolatey always follow `github-release` (and are skipped on prereleases). The interview can make crates.io, npm, PyPI, NuGet, Homebrew or the root Action's major tag follow `github-release`, can make Homebrew follow `npm` instead, and can make `ghcr` and `devcontainer-feature` follow `github-release`, `npm` or both. Following `github-release` waits for it to be public. Following `npm` waits for npm to serve the verified tarballs. A release carrying only the image or Feature unit can publish it with either upstream target skipped.

When an image or Feature follows npm and both participate, `build.yml` packs the npm tarballs first and passes their directory to the downstream build action as `npm-directory`. The directory holds the exact tarballs that `build.yml` stages for npm and `intentional-release-npm.json`. The JSON's `packages` array lists each package's `name`, `version`, `file`, `sha256` and `integrity` (`sha512-<base64>`). An image build can install the tarballs directly. A Feature build can pin the package versions and integrity values, and the Feature smoke action can serve the same tarballs through a local registry. `npm-directory` is empty when the release carries no npm target.

## Cloudflare Worker deployments

A release deploys the Worker when it carries the Worker release unit. `build.yml` builds one bundle per environment from the tagged commit, without Cloudflare credentials, and stages each bundle with its SHA-256 digest. After any publish target smoke tests pass, `release.yml` deploys and verifies the pre-production environments in interview order. Each environment waits for the live verification in the preceding one. If you enabled approval, production waits at the [approval gate](#release-approval). Publishers, hooks and the announcement wait for production to pass live verification.

For each environment, the deploy workflow checks the staged digest and reads the active Cloudflare version. If one version serves 100 percent of traffic and its tag matches the Worker unit's release tag, the workflow reuses that version. Otherwise it applies any configured D1 migrations, uploads the staged bundle and checks the active tag again. The live verification action runs in both cases. An environment with traffic split across versions fails the active-version check.

See [Deploy a Cloudflare Worker](deploy-cloudflare-worker.md) for setup and [Recover a Worker deployment](recover-standalone.md#recover-a-worker-deployment) if the release stops.

## GitHub Pages deployments

When `deploy_target` is `github-pages` and a release carries the site release unit, `build.yml` runs `github_pages_build` from the tagged commit with zero deployment credentials, packs the output into `github-pages.tar.gz` (refusing empty directories, symlinks, hardlinks, device or special files, and path traversal), and stages the archive with its SHA-256 digest on the draft GitHub Release. When `github_pages_smoke` is configured, `smoke.yml` verifies and extracts the staged archive and runs the local smoke check before approval. `deploy-github-pages.yml` runs a `download` job that verifies the digest again, extracts the archive cleanly, and uploads it with `actions/upload-pages-artifact` (30-day retention), then a `deploy` job that deploys via `actions/deploy-pages` in the `github-pages` environment, and finally a separate unprivileged `verify` job that polls `page_url` for HTTP 2xx within a strict two-minute wall-clock deadline and runs any optional `github_pages_verify` action with `page-url` and `tag`. The staged `github-pages.tar.gz` archive is removed before the GitHub Release becomes public.

See [Deploy to GitHub Pages](deploy-github-pages.md) for setup and [Recover a GitHub Pages deployment](recover-standalone.md#recover-a-github-pages-deployment) if the release stops.

## Infrastructure stall gate

When `infra_gate` is enabled alongside a deploy target, `release.yml` (and `promote.yml` on the `service` approval path) runs an `infra-gate-<environment>` job before each environment's deployment and re-checks the gate inside the deploy workflow after approval and before mutating cloud resources. The gate verifies that `refs/intentional-release/infra-applying/<environment>` is absent and `refs/intentional-release/infra/<environment>` matches the tagged commit's `<infra_path>` tree SHA. When infrastructure is behind, applying, or marked `failed`, the gate stalls cleanly until your infrastructure workflow applies the commit and runs `.github/actions/intentional-release/infra/resume-stalled.sh <environment>`. When a release finishes or is abandoned, `end.sh` and `abandon.yml` dispatch `infra_workflow` automatically if the default branch's `<infra_path>` tree is ahead of any environment's applied marker.

See [Gate deployments behind infrastructure changes](gate-infrastructure.md) for setup and [Recover an infrastructure stall gate](recover-standalone.md#recover-an-infrastructure-stall-gate) if a release stays stalled.

## Package registries

The publishing run calls `publish-npm.yml`, `publish-crates-io.yml`, `publish-pypi.yml` and `publish-nuget.yml` for the configured registry targets. Each registry's Trusted Publisher workflow name matches the OIDC claim that registry verifies: npm and crates.io verify `workflow_ref` and name the calling workflow (`promote.yml` with service approval or `release.yml` otherwise), whereas PyPI (`publish-pypi.yml`) and NuGet.org (`publish-nuget.yml`) verify `job_workflow_ref` and name their local reusable workflow on every approval path. With `github-environment` approval, all four registry publish jobs also enter the approval environment (`production` with a Worker, `github-pages` with GitHub Pages, otherwise `approval_environment`), so bind each trusted publisher to that environment and remove any unscoped trusted publisher (see [Set up approval](adopt.md#set-up-approval) and [Update the template](adopt.md#update-the-template)). Each publisher's `served` job polls the registry until installers can download the version and its contents match what the build staged (up to ten minutes every five seconds for npm, crates.io and PyPI; up to fifteen minutes every ten seconds for NuGet.org signed `.nupkg` packages). For NuGet.org, companion `.snupkg` uploads are gated on HTTP 201 Created from the upload endpoint, and `symbols.nuget.org` symbol-server indexing can finish after the release completes. Publishers and hooks that follow the target, the announcement and release completion wait for that check.

If only the `served` job fails, [re-run the failed jobs](recover-standalone.md#retry-the-failed-jobs) to wait again. GitHub reuses the successful publish job. A publish job that does run again leaves a version already listed with the staged checksum in place. If the registry accepted an earlier upload and still has to list it, npm, crates.io and NuGet.org `.nupkg` pushes treat a duplicate-version refusal as an accepted upload and verify the version once it is listed; PyPI instead returns HTTP 200 for an identical re-upload and HTTP 400 when a filename's bytes conflict, which fails the workflow immediately because `skip-existing` is `false`.

### npm

The release chain uses the Release Model to find each selected package's release unit. It packs, smoke tests and publishes the packages of the units that the release carries, each at its own unit's version. A custom-built package without an npm projection uses the default npm release unit from the interview.

`build.yml` runs `npm pack` on the package folders named by the Release Model by default. When `npm_build_recipe` names a composite action, the chain calls it for each participating npm release unit. Write one tarball per selected package of that unit directly into `output-directory` using the supplied `version`. When selected packages belong to several units, use `release-unit` to choose which packages to build. Use npm's filename convention, for example `scope-package-1.2.3.tgz` for `@scope/package` at `1.2.3`. The build refuses missing or unexpected tarballs, then stages the validated set with its digests. `npm_node_version` selects the same Node.js version for the build, smoke test and publisher. An empty answer follows the template's Node.js version, currently `24`. The selector must resolve to Node.js `22.14.0` or later and support the pinned npm CLI. See the runtime requirements for [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/).

`smoke.yml` publishes the tarballs to a local registry on the smoke runner. It installs each package from there twice, once with npm and once with pnpm at its default settings, and runs each of the package's commands with `--help`, which must succeed. It does not install a [platform package](#a-program-for-each-platform) by itself: npm and pnpm add the one that fits the runner when they install its launcher, as they do for a person. One upload to the local registry can be up to 256 MB, including npm's encoded tarball and metadata.

pnpm does not run a package's install scripts until the person installing it approves them. When pnpm refuses to install a package because of its scripts or those of its dependencies (`ERR_PNPM_IGNORED_BUILDS`), the smoke test installs it again with the scripts pnpm named approved, tests it, and shows a warning that people who use pnpm have to approve them too. To avoid that, ship [a program for each platform](#a-program-for-each-platform) instead of downloading one in an install script. The launcher of such a package gets no approval: if pnpm blocks a script when it installs the launcher, the smoke test fails. So does any other install error, for every package.

`publish-npm.yml` publishes each staged tarball with the `latest` tag for a stable version and `next` for a prerelease. Its `served` job waits for both the version listing and the tarball download. It checks the downloaded tarball's SHA-256 against the staged digest and its SHA-512 against the listing's `dist.integrity`.

It authenticates through npm Trusted Publishing with GitHub Actions OIDC. For a package that does not exist yet, follow [First-publish bootstrap for npm](adopt.md#first-publish-bootstrap-for-npm) before attaching a Trusted Publisher.

If npm serves different bytes for a version this release published, deprecate that version, [abandon the release](recover-standalone.md#abandon-the-release) and ship a newer version.

### A program for each platform

To ship a compiled program through npm without an install script, publish a small launcher package and one package for each platform that holds the program. npm and pnpm install the launcher and the one platform package that fits the computer.

1. Give each platform package one `os` (`linux`, `darwin` or `win32`), one `cpu` (`x64` or `arm64`) and the program for that platform, with its executable bit set:

   ```json
   {
     "name": "@scope/tool-linux-x64",
     "version": "1.2.3",
     "os": ["linux"],
     "cpu": ["x64"]
   }
   ```

2. In the launcher, name each platform package in `optionalDependencies` at exactly the version being released:

   ```json
   {
     "name": "@scope/tool",
     "version": "1.2.3",
     "bin": { "tool": "cli.cjs" },
     "optionalDependencies": {
       "@scope/tool-darwin-arm64": "1.2.3",
       "@scope/tool-linux-x64": "1.2.3"
     }
   }
   ```

3. Have the launcher's command start the program and pass its arguments on, such as in `cli.cjs`:

   ```js
   #!/usr/bin/env node
   const { spawnSync } = require("node:child_process");

   const file = process.platform === "win32" ? "tool.exe" : "tool";
   const program = require.resolve(
     `@scope/tool-${process.platform}-${process.arch}/${file}`,
   );
   const { status } = spawnSync(program, process.argv.slice(2), {
     stdio: "inherit",
   });
   process.exit(status ?? 1);
   ```

4. In the interview, name the launcher and every platform package, all from one release unit, and choose a build action for the npm packages. When the programs are the ones on the GitHub Release, answer yes to "Do the npm packages carry programs the release builds?". Your action then gets the release's files in `files-directory` and copies each program into its package, extracting it first when the file is an archive. When your action makes the programs itself, answer no.

With a yes, the packages have to belong to the GitHub Release's release unit, and a Homebrew formula in the same release cannot install an npm package. The formula can [download the program from the GitHub Release](#homebrew-runners) instead.

The build stops before anything is staged unless all of these hold:

- The launcher names each platform package in `optionalDependencies` alone, at exactly the version being released.
- Each platform package holds at least one Linux (ELF), macOS (Mach-O) or Windows (PE) program, and the header of every program in it matches the package's `os` and `cpu`.
- Every Linux and macOS program has its executable bit set.
- With a yes, every program is byte for byte a file of the GitHub Release, or a file inside one of its `.zip`, `.tar.gz` or `.tgz` archives.

The build does not run the programs. The smoke test does, on the platforms it has a runner for. After the launcher's commands pass, it takes the platform package away and runs them again, and the release stops if one still succeeds, because the launcher did not start the program.

With a yes, the npm smoke test of the GitHub Release's release unit runs on each smoke runner of the GitHub Release's builds. When you answered that the npm packages download files from the GitHub Release as they install, the smoke test of every npm package does. Otherwise it runs on `linux_runner` alone.

A platform package is tested when a runner installed it with its launcher and the launcher's commands succeeded with it and failed without it, under npm and under pnpm. The run shows a warning that names each platform package no runner tested, and still publishes it when the smoke tests pass. If the npm smoke test uses the GitHub Release's smoke runners, add a build with a smoke runner of that platform to test it. A Linux package for musl alone (`"libc": ["musl"]`) always keeps its warning, because the smoke test expects a Linux runner to use glibc.

`publish-npm.yml` publishes the platform packages first and the launcher once npm serves all of them, because npm and pnpm report no error when they install a launcher whose platform package is missing. It waits up to ten minutes. If npm takes longer, the job fails and the launcher is not published: [re-run the failed jobs](recover-standalone.md#retry-the-failed-jobs) to go on from there.

### crates.io

`build.yml`, `smoke.yml` and `publish-crates-io.yml` use the Rust toolchain version named by `crates_io_cargo_version` (or the template's pinned Cargo version, currently `1.101.0`, when left empty; Cargo `1.90.0` or later is required to package dependent workspace crates together). When at least one crate's version is missing from the index, `publish-crates-io.yml` packages the crates again and checks each unlisted crate against its staged digest before signing in. A mismatch stops publication. The job publishes in the dependency order you gave in the interview and waits for the index to list each published crate with the staged checksum before moving on to the next.

The `served` job checks the index checksum and the SHA-256 of the `.crate` downloaded from the URL Cargo uses. If crates.io serves different bytes for a version this release published, yank that version, [abandon the release](recover-standalone.md#abandon-the-release) and ship a newer version.

The `Cargo config` pull request check runs the publisher's guard on the proposed merge and fails if the repository root holds `.cargo/config.toml` or `.cargo/config`. [Set up the check for your release route](adopt.md#commit-and-set-up) and wait for it to pass before merging. If GitHub holds the check on a release pull request opened or updated by `GITHUB_TOKEN`, select **Approve workflows to run** in the pull request's merge box.

`publish-crates-io.yml` refuses to publish when the tagged commit has `.cargo/config.toml` or `.cargo/config` at the repository's root. It runs Cargo there with the crates.io token, and a Cargo config can choose a credential provider, proxy or registry that receives the token. Its log names the file. To release, take the file out of the root of the commit you tag: move a build-only setting into `Cargo.toml` or a `CARGO_*` environment variable of your build where Cargo supports one, and otherwise remove the file, then cut a new release. Some settings have neither, such as source replacement for vendored dependencies, so a repository that needs one at the root cannot publish to crates.io through the chain. Within the repository, the publisher refuses only the root's `.cargo` folder, as Cargo reads no other there; a Cargo config the runner provides, above the checkout or in `CARGO_HOME`, gets a warning instead. A `.cargo` folder inside a package's folder, such as `crates/app/.cargo`, does not stop it, but if your crate's manifest is at the repository root, its `.cargo` is the root's.

### PyPI

`build.yml` converts the release unit's SemVer version to canonical PEP 440 (`-alpha.N` → `aN`, `-beta.N` → `bN`, `-rc.N` → `rcN`, `-dev.N` → `.devN`, refusing channels without a PEP 440 representation). When `pypi_build_recipe` is empty, `build.yml` runs `python -m build --sdist --wheel` on `linux_runner` for each declared package's `pyproject.toml` directory from the Release Model's `python` projections and requires both a wheel and an sdist per package. When `pypi_build_recipe` is set, a `build-pypi` matrix runs the recipe for each leg in `pypi_builds`. Before staging under `pypi/`, `build.yml` verifies every `.whl` (PEP 427) and `.tar.gz` (PEP 625) filename and internal `METADATA` / `PKG-INFO` against `pypi_packages` (PEP 503 normalized) and the canonical PEP 440 version, rejects symlinks, duplicates and stray files, and runs `twine check --strict`.

`smoke.yml` tests staged source distributions and wheels locally in fresh isolated virtual environments with zero credentials and zero TestPyPI uploads:

- `pypi-sdist` (when at least one `.tar.gz` is staged) installs each sdist from source with `pip install --no-binary <pkg> --find-links <staged> <sdist>`, asserts `importlib.metadata.version` and `pip check`, and runs optional `pypi_smoke_recipe`.
- `pypi-wheel` (when at least one `.whl` is staged) runs across the unique `(smoke-runner, python-version)` legs expanded from `pypi_builds` (or `(ubuntu-latest, <pypi_python_version or 3.13>)` on the default path), selects wheels compatible with both `packaging.tags.sys_tags()` and each wheel's `Requires-Python` metadata (matching pip's numeric `major.minor.micro` comparison so prerelease Python legs agree with pip), installs each compatible wheel in its own isolated virtual environment, checks version and `pip check`, and runs optional `pypi_smoke_recipe` in isolated environments holding one compatible wheel per package (exercising any additional compatible variants for the same package through `pypi-wheel-recipe`).
- `pypi-coverage` joins `pypi-wheel`, requires a valid report from every configured smoke leg, and fails closed if any report is missing or if any untested staged wheel matches a configured smoke runner's platform tags (including `any`), warning only for unconfigured cross-compiled platforms.

`publish-pypi.yml` runs three jobs (`download`, `publish`, `served`). Before signing in, `publish` sparse-checks out only `.github/actions/intentional-release` and `.github/intentional` and queries the PEP 691 JSON Simple API (`https://pypi.org` when `pypi_registry` is `pypi`, or `https://test.pypi.org` when `testpypi`). Files already listed unyanked with the staged SHA-256 are skipped; differing digests or yanked files fail immediately before upload. Remaining files upload through SHA-pinned `pypa/gh-action-pypi-publish` with `attestations: false` (keeping `publish-pypi.yml` uniform as a reusable publisher and avoiding public Sigstore disclosure for private repositories, while public repositories retain GitHub build provenance from `build.yml`'s `Stage` job), `verify-metadata: true` and `skip-existing: false` (relying on PyPI's native HTTP 200 on identical re-uploads during propagation and failing immediately on HTTP 400 byte conflicts). Both PyPI and `pypa/gh-action-pypi-publish` document reusable-workflow Trusted Publishing as unsupported; confirm live acceptance with a pilot release before retiring an existing PyPI publisher. `served` polls PEP 691 every five seconds for up to ten minutes until every staged file is listed unyanked and its download URL serves the exact staged SHA-256. If PyPI serves different bytes or a yanked file, yank the release on PyPI, [abandon the release](recover-standalone.md#abandon-the-release) and ship a newer version.

### NuGet

`build.yml` checks out full Git history (`fetch-depth: 0` for SourceLink), sets up the .NET SDK from `nuget_dotnet_version`, `global.json`, or the template's pinned version (`10.0`)—failing setup before build or smoke if an explicit `nuget_dotnet_version` conflicts with a committed `global.json`—and runs `dotnet pack --configuration Release -p:ContinuousIntegrationBuild=true` on each declared `.csproj` from the Release Model's `msbuild` projections (or invokes `nuget_build_recipe`). Before staging under `nuget/`, it requires `<PackageId>.<Version>.nupkg` for every declared package in `nuget_packages`, verifies each `.nuspec` `<id>` and normalized `<version>`, validates every companion `.snupkg` contains Portable PDBs (`BSJB` header, rejecting native Windows PDBs), and rejects `.symbols.nupkg` and stray files.

`smoke.yml` downloads and checks the staged `.nupkg` and `.snupkg` digests, selects a consumer `<TargetFramework>` deterministically from `nuget_smoke_tfm` or the staged packages and installed SDK (defaulting to `net<SDK_MAJOR>.0` for framework-agnostic packages and compatible TFMs, or failing clearly if no compatible TFM exists on the runner), generates an isolated `nuget.config` whose `<packageSources>` starts with `<clear />` (keeping `local-staged`, `nuget.org` and any additional HTTPS sources from the repository's root `nuget.config` while rejecting non-HTTPS/local sources) and whose `<packageSourceMapping>` maps staged package IDs exclusively to `local-staged`, restores into a fresh cache with exact `[<version>]` pins, builds with `--no-restore --configuration Release`, verifies every `.snupkg` PDB matches a `.nupkg` assembly (matching package IDs case-insensitively), and runs optional `nuget_smoke_recipe`.

`publish-nuget.yml` runs three jobs (`download`, `publish`, `served`). `publish` sparse-checks out only `.github/actions/intentional-release` and `.github/intentional`, pre-checks `v3-flatcontainer` discovered from `https://api.nuget.org/v3/index.json` (skipping `.nupkg` versions already served with identical ZIP entries excluding `.signature.p7s`, and failing closed before sign-in on any content mismatch), verifies `vars.NUGET_USER` is set, exchanges a single-use OIDC token via SHA-pinned `NuGet/login` for a temporary one-hour `NUGET_API_KEY`, pushes each unlisted `.nupkg` in dependency order with `--source https://api.nuget.org/v3/index.json --no-symbols --skip-duplicate`, and pushes each companion `.snupkg` via HTTP `PUT` to the `SymbolPackagePublish/4.9.0` endpoint discovered from the same V3 service index (requiring HTTP 201 Created, rejecting HTTP 202 Accepted, and retrying HTTP 409 pending-validation conflicts every 15 seconds while enforcing a strict five-minute deadline across each in-flight request, or failing closed). `served` polls `v3-flatcontainer` every ten seconds for up to fifteen minutes, runs `dotnet nuget verify --all`, and compares every uncompressed ZIP entry path and SHA-256 excluding `.signature.p7s` against the staged `.nupkg`. If NuGet.org serves differing package entries or fails verification, unlist that version on NuGet.org, [abandon the release](recover-standalone.md#abandon-the-release) and ship a newer version.

## Floating major tags

Floating major tags track a Semantic Versioning 2.0.0 compatibility guarantee, not the leading digit of a version. Because `0.y.z` releases carry no major stability guarantee, targets configured to maintain floating major tags (`github-action-major-tag`, `ghcr` and `devcontainer-feature`) move a floating major tag only for stable releases from `1.0.0` onward, never for `0.y.z` releases or prereleases.

- For `github-action-major-tag`, `0.y.z` releases and prereleases skip moving any floating major tag (no `v0` tag is created or moved). Stable releases from `1.0.0` onward move `v<major>`.
- For `ghcr` and `devcontainer-feature` with floating tags enabled, stable `0.y.z` releases move `major.minor` and `latest`, and stable releases from `1.0.0` onward also move `major`.
- npm dist-tags follow npm's own convention rather than the floating major-tag rule: prereleases still publish with `next`, and stable releases publish with `latest`.

## Homebrew tap

`publish-homebrew.yml` publishes the staged formula to your tap, which can be a shared repository or the repository you release from. It pushes to the tap's default branch, or opens a pull request when [the tap takes pull requests only](#a-tap-that-takes-pull-requests-only). Either way, if the tap's formula already matches the staged file, the step ends without a commit.

### A tap that takes direct pushes

The step commits the formula to the tap's default branch with the SSH key in the Actions secret `FORMULAE_PUBLISH_KEY`. A tap is often shared by several products, so another product can commit between the step's checkout and its push. When the push fails because the tap has a newer commit, the step takes the tap's new tip, puts its one formula commit on top of it, and pushes again, for five pushes in all. The job handles that retry automatically.

The step stops in these cases. After investigating, [retry the failed jobs](recover-standalone.md#retry-the-failed-jobs).

- The tap changed your formula's file after the step checked it out. Someone else changed your formula, so the step does not push over it. Read the tap's history for that file before retrying.
- The tap refused the push for another reason, such as a branch protection rule or a hook. Read the push's output in the step's log.
- All five pushes lost to newer commits.

### A tap that takes pull requests only

If the tap's rules refuse direct pushes to its default branch, for example because a status check or a review is required, answer Yes to "Does the tap take changes only through pull requests?". `publish-homebrew.yml` then pushes the formula to the branch `intentional-release/<formula path without .rb>` in the tap and opens a pull request from it.

To set it up:

1. Create a token that can write the tap's contents and pull requests, such as a fine-grained personal access token limited to the tap, and save it as the Actions secret `FORMULAE_PUBLISH_TOKEN`. The repository's own `GITHUB_TOKEN` does not work, even when the repository is its own tap: GitHub holds the workflows of a pull request it opens until someone approves them, so required checks would not run.
2. In the tap's settings, turn on **Allow auto-merge** if each pull request should merge itself once the tap's requirements are met. Otherwise, someone merges each one. If the tap's own automation merges pull requests, choose `none` for "Who merges the formula's pull request?" instead, and give the pull request a label if the automation needs one. See [Tap and bucket pull requests](merge-queues.md#tap-and-bucket-pull-requests).
3. If the tap restricts branch names, let the token's owner create and force-push branches under `intentional-release/`.

The release does not wait for the merge. Hooks that follow `homebrew`, and the announcement, can run before the tap serves the new formula. If a pull request is still open when the next release publishes, that release updates it instead of opening a second one.

### Formula of an npm package

If your formula installs an npm package that the same release publishes, choose `npm` and `homebrew` and answer Yes to "Does the formula install an npm package this release publishes?". The question appears when the formula does not download its files from the GitHub Release. The formula and the package must belong to the same release unit.

Your formula action then also gets `npm-directory`, a folder with the packed tarballs and `intentional-release-npm.json`, which lists each package's `name`, `version`, `file`, `sha256` and `integrity`. Write the package's npm URL and its listed `sha256` into the formula:

```ruby
url "https://registry.npmjs.org/@scope/package/-/package-1.2.3.tgz"
sha256 "<sha256 from intentional-release-npm.json>"
```

npm does not have the version yet at that point. The smoke test installs the formula from the staged tarball on the [x86-64 Linux runner](#homebrew-runners) and `macos-latest`, and fails if the formula's URL is not the tarball URL of a package in this release. Once npm serves the package, the chain publishes the formula: it pushes to the tap, or opens a pull request, and then the tap serves the formula [once that merges](#a-tap-that-takes-pull-requests-only). `rehearse.yml` does not write or test this formula.

## Homebrew runners

When the Homebrew formula downloads its files from the GitHub Release, the interview requires at least one build with a macOS or native x86-64 Linux smoke runner. The x86-64 Linux labels it accepts are `ubuntu-latest`, `ubuntu-22.04`, `ubuntu-24.04`, `ubuntu-26.04`, `ubuntu-slim`, `linux-x64`, `linux-x86_64` and Blacksmith's Ubuntu labels without `-arm`, such as `blacksmith-4vcpu-ubuntu-2404`, in any letter case. When a build names one of these, the formula is tested on your [`linux_runner`](choose-runners.md) if that is one of them other than `ubuntu-slim`, and otherwise on `ubuntu-latest`. It is also tested on the first macOS smoke runner when a build names one. If your x86-64 build uses a custom label, keep its build runner and set its separate smoke runner to `ubuntu-latest`.

## Scoop bucket

`build.yml` runs `scoop_manifest_recipe` after collecting the GitHub Release archives, validates the JSON manifest against Scoop's schema rules (matching `version`, requiring 64-hex SHA-256 hashes, requiring every download URL to point to the staging GitHub Release tag and match `SHA256SUMS`, supporting `#/<rename>` fragments), and stages the manifest under `scoop/`. `smoke.yml` (and `rehearse.yml` on stable versions) bootstraps Scoop pinned to the template's `ScoopInstaller/Scoop` commit on the Windows smoke runner, pre-populates `SCOOP_CACHE` with the verified staged archive, installs the manifest offline with `scoop install --no-update-scoop`, runs `scoop_smoke_command` in PowerShell with `VERSION` set, and uninstalls cleanly.

`publish-scoop.yml` follows `github-release` and skips prereleases. In direct-push mode (`scoop_pull_request: false`), it commits the manifest to the bucket's default branch using `SCOOP_PUBLISH_KEY` with up to five rebase-and-retry attempts when another product updates the shared bucket, and stops before overwriting if the bucket already carries a strictly newer version (`scoop-newer`). In pull-request mode (`scoop_pull_request: true`), it pushes to `intentional-release/<manifest path without .json>` (falling back to `intentional-release/scoop-path-<sha256[:16]>` if the stripped path is not a valid Git branch name), opens or updates a pull request using `SCOOP_PUBLISH_TOKEN`, and enables auto-merge when the bucket allows it, unless `scoop_pull_request_merge_mode` is `none`. It adds the labels in `scoop_pull_request_labels`. See [Tap and bucket pull requests](merge-queues.md#tap-and-bucket-pull-requests). The release does not wait for pull request merge.

## WinGet

`build.yml` runs `winget_manifest_recipe` after collecting the GitHub Release archives, validates the LF-only multi-file YAML manifests (`<PackageIdentifier>.yaml`, `.installer.yaml`, `.locale.<DefaultLocale>.yaml`, and any additional locales) so every `PackageIdentifier`, `PackageVersion`, `InstallerUrl`, and `InstallerSha256` matches the staging GitHub Release and `SHA256SUMS`, and stages them under `winget/`. `smoke.yml` (and `rehearse.yml` on stable versions) runs on `windows-latest` (even when another Windows smoke runner is configured for GitHub Release assets): it runs `winget validate --manifest` on the exact staged manifests, rewrites only every parsed `Installers[].InstallerUrl` in a temporary copy to a loopback HTTP server serving the staged archives, installs with `winget install --manifest` (`--disable-interactivity --accept-package-agreements --accept-source-agreements`), verifies the package-specific local portable ARP registration and exact version, refreshes `PATH` and runs `winget_smoke_command`, and uninstalls cleanly while checking that the ARP entry and registered executable and shim are removed.

`publish-winget.yml` runs entirely on `control_plane_runner` using pure Git and the GitHub REST API (no `wingetcreate`, no Windows runner for publishing) with `WINGET_PUBLISH_TOKEN` from a dedicated zero-source-access GitHub publisher account (`public_repo` and `workflow` classic PAT scopes). After verifying every public `InstallerUrl` returns HTTP 200, it syncs the publisher fork via `POST /repos/{owner}/{repo}/merge-upstream`, checks out the exact manifest tree path (`manifests/<lower-first-letter>/<segments>/<version>/`), pushes a per-version branch `intentional-release/<PackageIdentifier>-<version>` when needed, and opens or reuses an upstream pull request (passing `holds_checked` when the fork branch already holds the exact staged blobs on retry). The release succeeds once the pull request is opened or confirmed and does not wait for upstream moderation merge.

## Chocolatey

`build.yml` inserts an explicit `collect-archives` -> `build-chocolatey` (`windows-latest`) -> `prepare` handoff using named `release-files-<build>` artifact downloads and runtime `env.TARGETS` gating. `build-chocolatey` runs `chocolatey_build_recipe` against the verified collected GitHub Release files and validates every `<PackageId>.<Version>.nupkg`: exact `.nuspec` `<id>`, `<version>`, `<authors>`, `<description>`, `<projectUrl>`, `<licenseUrl>`, non-empty `tools/LICENSE.txt`, `tools/VERIFICATION.txt` citing the official GitHub Release URL and embedded SHA-256 digests, zero forbidden runtime remote download helpers (`Install-ChocolateyZipPackage`, `Install-ChocolateyPackage`, `Get-ChocolateyWebFile`), byte-for-byte SHA-256 match between embedded `.exe`/`.msi`/`.zip`/`.7z` files and the verified staged archives, and static CRT verification via `windows-imports`.

`smoke.yml` queries Chocolatey's public OData v2 API before installing—refusing early when a package has zero released versions (counting nonterminal `IsApproved=true` or `PackageStatus=Exempted` as released) and an actively pending submission (`Submitted`, `Waiting`, or `Pending`), and probing prior stable Git tags via exact-version lookup when the listing feed is inconclusive—then installs each `.nupkg` offline from the staged directory with `choco install --source <local-dir> --yes --no-progress`, runs each package's smoke command in PowerShell with `PACKAGE` and `VERSION` set, and uninstalls cleanly. `rehearse.yml` packs and runs the same offline install check on `windows-latest` for stable versions.

`publish-chocolatey.yml` runs `download` on `control_plane_runner` (`contents: read`) and `publish` on `windows-latest` (`contents: read`, bound to `<approval_environment>` when `approval_path` is `github-environment`), using `CHOCOLATEY_API_KEY`. Before pushing each package, it checks exact-version OData v2 state in strict precedence: (1) HTTP 404 proceeds to push; (2) terminal `PackageStatus` (`Rejected` or `Deleted`) fails immediately even if `IsApproved=true`; (3) `IsApproved=true` downloads and verifies exact whole-archive staged `.nupkg` SHA-256 bytes (skipping on match, failing closed on any byte mismatch); (4) `IsApproved=false` with any nonterminal `PackageStatus` (`Submitted`, `Waiting`, `Pending`, `Exempted`, or `Unknown`) skips only when `PackageHash` (SHA-512) or exact downloaded `.nupkg` bytes match the staged archive (failing closed on mismatch). On HTTP 409 Conflict, the publisher re-queries OData and fails closed unless exact staged `.nupkg` bytes or matching SHA-512 `PackageHash` are confirmed. On HTTP 403 Forbidden, it runs a separate OData classifier to distinguish a confirmed first-package (`V1`) moderation lock from an ambiguous failure (such as an API-key, ownership, hidden pending version, or concurrent-pending-limit rejection). The release does not wait for human moderation approval after `choco push` succeeds.

## npm installers

If an npm package's installer normally downloads files from a GitHub Release, have it read them from the directory in `INTENTIONAL_RELEASE_FILES` when that variable is set. `smoke.yml` sets it to the directory holding the release's staged files before it installs the packed package. npm runs the installer in the package's directory, so resolve a relative `INTENTIONAL_RELEASE_FILES` from `INIT_CWD`, the directory npm was invoked from. When it is unset, the installer uses its normal download path.

## GHCR container images

`build.yml` pushes a candidate image to `ghcr.io/<image>:candidate-<commit>`, verifies that the candidate tag resolves to the digest your build action wrote to `digest-file`, stages that verified descriptor, and on public repositories logs in to `ghcr.io` in `stage` to push an OCI build provenance attestation for that digest. Because `candidate-<commit>` is pushed before approval so `smoke.yml` can pull and test it by digest, anyone who can read the package can pull that candidate while approval is pending; approval gates promoting that digest to the release version and floating tags.

`publish-ghcr.yml` promotes the smoke-tested digest without rebuilding, preserving the exact manifest or multi-arch image index digest. Every release gets its exact version tag (omitting any SemVer build metadata). Floating tags (`ghcr_floating_tags`) are enabled by default: stable `0.x` releases also move `major.minor` and `latest`, while stable releases from `1.0.0` also move `major`. Prereleases and releases with floating tags disabled get only the exact version tag. The publisher refuses to overwrite an existing exact version tag pointing at a different digest, skips tags that already resolve to the staged digest on retry, fails closed if registry lookups do not confirm tag status, and waits until GHCR serves every published tag at the staged digest.

The interview can make the image follow the GitHub Release (`ghcr_from_release`) and npm (`ghcr_from_npm`). When the image follows npm, its build action receives `npm-directory` so it can install the staged packages before they are published. See the job ordering and package metadata in [Publish target dependencies](#publish-target-dependencies).

## Dev Container Features

A Feature uses two GHCR packages. Its install path is `ghcr.io/<namespace>/<feature-id>`, and tools that list the collection's Features read `ghcr.io/<namespace>:latest`. If the repository also publishes an image, both `<namespace>` and `<namespace>/<feature-id>` must differ from the path in `ghcr_image`.

In `build.yml`, the build action pushes the packaged Feature to `feature:tag` and `devcontainer-collection.json` to `collection:tag`, using the supplied candidate tag for both. It writes each pushed manifest's `sha256:<64-hex>` digest to the corresponding file. Both OCI configs must contain `{}`. The build checks each reported digest against GHCR and refuses a zero-byte config during staging because it cannot be tagged at publication. On public repositories, the staging job pushes an OCI build provenance attestation to GHCR for each verified digest.

In `smoke.yml`, the smoke action installs `feature-ref` in a container and tests it. `collection-ref` points to the verified collection metadata. Both references use their staged digests. When the Feature follows the GitHub Release, `files-directory` contains the draft release's staged files and `SHA256SUMS`, or is empty if the release leaves out that target. Use the staged files for the Feature's downloads during the smoke test. When the Feature follows npm, the action can install from the tarballs in `npm-directory`, as described in [Publish target dependencies](#publish-target-dependencies).

`publish-devcontainer-feature.yml` promotes the staged digests without rebuilding. Every release publishes the Feature's exact version tag, omitting SemVer build metadata. With `devcontainer_feature_floating_tags` enabled (the default), stable releases also move the Feature's `major.minor` and `latest` tags, its `major` tag from `1.0.0` onward, and the collection's `latest` tag. Prereleases and releases with floating tags disabled publish only the Feature's exact version tag. The publisher refuses an exact version tag pointing to a different digest, skips tags already at the staged digest on retry, and checks that GHCR serves the expected digest for every tag it publishes.

## Linux packages

The `linux-packages` target publishes the GitHub Release's `.deb` and `.rpm` files to your APT and RPM repositories, and can include AUR packages made from the same release. The chain installs, orders and checks the packages. Every package repository takes packages its own way, so an action you name submits them. [Set up Linux packages](adopt.md#set-up-linux-packages) has the steps.

A prerelease publishes no Linux packages, because a package repository serves everyone who installed the stable version.

### How files match packages

The chain reads the metadata inside each `.deb` and `.rpm`. For each package, format and architecture you chose, exactly one file must match, or the release stops:

- **Name:** the package's name, as you gave it in the interview.
- **Architecture:** `amd64` or `arm64` in a `.deb`, `x86_64` or `aarch64` in an `.rpm`. A file for all architectures, `all` in a `.deb` or `noarch` in an `.rpm`, counts for both.
- **Version:** the upstream version is the release's version. The file can add an epoch and a packaging revision, so `2:1.2.3-4` matches release `1.2.3`.

### Before anything is public

`smoke.yml` tests the packages you named in the interview, on each architecture you chose: the `.deb` files on Debian if you publish to an APT repository, and the `.rpm` files on Fedora if you publish to an RPM repository. It does not test other `.deb` and `.rpm` files of the GitHub Release. The test systems run systemd and hold the packages an ordinary system has, so a package can start its service when it installs, and a file that clashes with the base system is found. Each package is tested by itself:

1. On a clean system, the chain installs the new file, with its dependencies from the distribution's repositories, and runs your command.
2. On a second system, it installs the version your repository serves today, upgrades it to the new file and runs your command again.

If the version you serve today does not install on an ordinary system, the chain tries the upgrade on a smaller one, so you can release a fix for such a package. The upgrade is skipped, and the log says why, when your repository does not list the package or its version installs on neither system. The test fails when the repository cannot be read, or when it already lists a newer version than the release, whether or not that version installs.

`smoke.yml` also calls your submit action with `dry-run` set to `true`, so your publisher can refuse the release while nothing is public.

[Rehearsal](#rehearsal), when enabled, installs the packages on clean systems as step 1 does, unless the commit's version is a prerelease.

### Once the GitHub Release is public

`publish-linux-packages.yml` submits the packages, then checks them. Steps 3 and 4 can run at the same time:

1. It calls your submit action.
2. It waits up to ten minutes until every package downloads at the new version, from every repository and for every architecture. For each AUR package, the public recipe's `pkgver` must be the release's version, and the recipe's sources for every architecture must download and match their checksums.
3. It adds your repository to new systems, as your users do, and installs each package by name. On a second system it installs the newest earlier version your repository lists and upgrades it by name. It skips the upgrade as the first test does, for example when your repository keeps only the current version. It fails if the package manager picks another version, or a package of the same name from another source.
4. It builds each AUR package from its public recipe on x86-64, installs it, checks its name and version, and runs its command. The check also fails when the package's install script fails, which pacman itself reports as a success. Arch Linux has no arm64 image, so only the sources are checked for arm64.

Once all of this passes, the Linux packages are published. The release then finishes anything else it has left, such as other publishers, hooks and the announcement.

If the submission or the wait fails, [re-run the failed jobs](recover-standalone.md#retry-the-failed-jobs). The chain submits the same files again. If only an install test fails, a re-run repeats the test and submits nothing.

### The submit action

Every input is text:

| Input | Value |
| --- | --- |
| `version` | The release unit's version, such as `1.2.3` |
| `release` | The GitHub Release's tag, which is part of its files' download URLs |
| `files-directory` | The folder that holds the files the build staged for the GitHub Release, and `SHA256SUMS`, which lists them. Files added to the GitHub Release another way are not there. |
| `consumer-path` | The packages, architectures and repositories of the release: the JSON itself, not a path to a file |
| `dry-run` | `true` before the release is public, `false` when it publishes |

`consumer-path` has this form. `apt`, `rpm` and `aur` are there only if you publish to them:

```json
{
  "packages": ["app"],
  "architectures": ["amd64", "arm64"],
  "apt": {
    "url": "https://packages.example.com/apt",
    "suite": "stable",
    "component": "main",
    "key": "https://packages.example.com/key.asc"
  },
  "rpm": { "repository_file": "https://packages.example.com/app.repo" },
  "aur": { "packages": ["app-bin"] }
}
```

Both calls have `contents: read` and no OIDC token. The dry run gets no secrets. When the release publishes, the action receives the secrets you named as environment variables of the same names, in capitals. The job stops before it submits if one of them is empty.

The chain relies on the action for two things:

- **A dry run gives the answer a submission would.** It also fails when `consumer-path` does not match what the publisher would publish, so the chain checks everything you make public. It leaves to the submission only what depends on the credential, on the GitHub Release being public, and on the publisher being available.
- **A submission can be repeated.** Submitting the same files again succeeds and publishes them again. Submitting other files under a version you already published fails.
