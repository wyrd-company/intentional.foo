---
title: Adopt a repository
description: Set a repository up for Intentional Release from a short interview.
kind: how-to
order: 1
early-preview: true
---

Adopt the release chain to build, test, publish and deploy from your repository. Answer the template's interview, commit the workflows it writes, and do the setup it lists.

## Before you start

- The repository versions its releases with `intentional`: see [Initialize a repository](../cli/initialization.md).
- The Release Model, `.intentional/release-model.json`, is committed. The interview reads the release units from it, and cannot continue without it. See [Commit the Release Model](#commit-the-release-model) to tell whether yours is missing.
- [Toha](https://wyrd.foo/docs/toha/) 0.6.0 or later is installed. The release chain template is a Toha template.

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

Choose each publish target: `github-release` for files attached to a GitHub Release, `crates-io` for crates on crates.io, `npm` for packages on npmjs.com, `pypi` for Python packages on PyPI (or TestPyPI), `nuget` for .NET packages on NuGet.org, `homebrew` for a formula in a Homebrew tap, `scoop` for a manifest in a Scoop bucket, `winget` for multi-file manifests submitted to Windows Package Manager (`microsoft/winget-pkgs`), `chocolatey` for embedded-binary packages on the Chocolatey Community Repository (`community.chocolatey.org`), `github-action-major-tag` for a floating major version tag of the Action at the repository's root, `ghcr` for a container image on GitHub Container Registry (`ghcr.io`), `devcontainer-feature` for a Dev Container Feature on that registry, and `linux-packages` for `.deb` and `.rpm` packages in APT and RPM repositories and packages in the Arch User Repository (AUR). Each target is smoke tested before it is published. You may choose none when the repository only tags releases, deploys, or announces without publishing to these targets. Every completed release has a GitHub Release with its notes.

For **Keep build-staged files on the published GitHub Release?** (`keep_staged_files`), the default is No. Answer Yes to keep staged publish files on releases that omit the `github-release` target. [GitHub Release behavior](release-chain.md#github-release)

For most targets, choose the release unit when the Release Model has more than one. For npm, choose a unit to supply the default package list. The interview also asks:

- GitHub Release: each build, as its name, its build runner and optionally a different smoke runner, such as `linux-x86_64 ubuntu-latest` or `linux-arm64 ubuntu-latest ubuntu-24.04-arm`; "Which action builds the GitHub Release's files for one build?"; "Which action installs and tests the GitHub Release's files for one build?"; each build's archive, as the build's name and the archive's file name, such as `windows-x86_64 app-windows-x86_64.zip`, for the chain to extract before the smoke test (see [Archives](release-chain.md#archives)); and "Rehearse the builds and their smoke tests on pull requests and every week?", and if so, the repository's default branch and the path patterns whose changes in a pull request rehearse them, or none to rehearse every pull request (see [Rehearsal](release-chain.md#rehearsal)).
- crates.io: each crate, listing a crate before any crate that depends on it, and "Do the crates download files from the GitHub Release when they build or install?"
- **npm.** Name each package to publish, including any packages from other release units. Each package with an npm projection uses the version of its own unit. A custom-built package without a projection uses the default npm unit. For "Which action builds and packs the npm packages? (empty to use npm pack)" (`npm_build_recipe`), enter a composite action if you need to assemble the packages before packing them. Leave it empty to pack the package folders from the Release Model. For "Which Node.js version builds, smoke tests and publishes the npm packages? (empty to use the template version)" (`npm_node_version`), leave the answer empty to follow the template's version, currently `24`. Entering `24` explicitly keeps that major version when the template's default changes. Other selectors include `26.x`, `26.14.0` and `lts/*`. Choose Node.js `22.14.0` or later to meet the requirements for [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/). The version must also support the npm CLI pinned by the template. When `github-release` is selected, the interview also asks "Do the npm packages download files from the GitHub Release when they install?" and, with a build action, "Do the npm packages carry programs the release builds?" (`npm_from_builds`). Answer yes to the first if an install script downloads the program. Answer yes to the second if your build action copies programs from the GitHub Release into the packages, to ship [a program for each platform](release-chain.md#a-program-for-each-platform). Answer no to both if the packages need no program, or your build action makes its own.
- **PyPI.** Name each PEP 508 distribution to publish (`pypi_packages`, defaulting from the chosen unit's `python` projections in the Release Model and refusing names that normalize to the same PEP 503 identifier). Choose the target registry (`pypi_registry`: `pypi` for `https://pypi.org` by default, or `testpypi` for `https://test.pypi.org` on testbed repositories). Optionally pin `pypi_python_version` (leave empty to follow the template's pinned Python version, currently `3.13`), supply `pypi_build_recipe` and `pypi_builds` legs (`<name> <build-runner> [smoke-runner] [smoke-pythons=<v1,v2,...>]`) for compiled extensions or custom packaging (leave `pypi_build_recipe` empty to run PEP 517 `python -m build --sdist --wheel` on `linux_runner`), supply an optional `pypi_smoke_recipe`, and answer `pypi_from_release` when `github-release` is also selected.
- **NuGet.** Name each NuGet package ID to publish in dependency order (`nuget_packages`, defaulting from the chosen unit's `msbuild` projections in the Release Model and refusing case-insensitive duplicates). Optionally supply `nuget_build_recipe` (leave empty to run `dotnet pack --configuration Release -p:ContinuousIntegrationBuild=true` on each projected `.csproj`), `nuget_dotnet_version` (leave empty to follow `global.json` when present or fall back to the template's pinned .NET SDK version, currently `10.0`), `nuget_smoke_tfm` (leave empty to infer the highest compatible modern TFM automatically), `nuget_smoke_recipe`, and `nuget_from_release` when `github-release` is also selected.
- Homebrew: "Which GitHub repository is the Homebrew tap?", "Does the tap take changes only through pull requests?" and, if so, the pull request's labels and who merges it (`homebrew_pull_request_labels` and `homebrew_pull_request_merge_mode`), "Where is the formula in the tap?", "Which action writes the Homebrew formula?", "Does the formula download its files from the GitHub Release?" and "Does the formula install an npm package this release publishes?"
- **Scoop.** Requires `github-release` with at least one Windows smoke runner. Answer "Which GitHub repository is the Scoop bucket?" (`scoop_bucket`), "Does the Scoop bucket take changes only through pull requests?" (`scoop_pull_request`, default No) and, if so, the pull request's labels and who merges it (`scoop_pull_request_labels` and `scoop_pull_request_merge_mode`), "Where is the Scoop manifest in the bucket?" (`scoop_manifest`, default `bucket/<github_release_unit>.json`), "Which action writes the Scoop manifest?" (`scoop_manifest_recipe`, default `./.github/actions/scoop-manifest`), and "Which command tests the Scoop package after installation on Windows?" (`scoop_smoke_command`, default `<github_release_unit> --version`). Scoop always follows `github-release` and skips prereleases.
- **WinGet.** Requires `github-release` with at least one Windows smoke runner. Answer "Which GitHub repository receives the WinGet manifests?" (`winget_repository`, default `microsoft/winget-pkgs`), "What is the WinGet PackageIdentifier?" (`winget_package_identifier`, two to eight dot-separated segments such as `WyrdCompany.Intentional`), "Which action writes the WinGet multi-file YAML manifests?" (`winget_manifest_recipe`, default `./.github/actions/winget-manifest`), and "Which command tests the WinGet package after installation on Windows?" (`winget_smoke_command`, default `<github_release_unit> --version`). WinGet always follows `github-release` and skips prereleases.
- **Chocolatey.** Requires `github-release` with at least one Windows build. Answer "Name a Chocolatey package ID and the command that tests it on Windows (empty to finish)" (`chocolatey_packages`, one line per package such as `intentional intentional --version`, rejecting case-insensitive duplicate IDs and IDs longer than 100 characters) and "Which action packs the embedded-binary Chocolatey packages?" (`chocolatey_build_recipe`, default `./.github/actions/chocolatey-package`). Chocolatey packages embed verified binaries directly inside the `.nupkg` (runtime remote download helpers are rejected), always follow `github-release`, and skip prereleases.
- The root Action's floating major tag: "Does the Action install its release's files from the GitHub Release?" If it does, also choose `github-release`, with the same release unit as the Action, and give one of its builds a Linux smoke runner, such as `ubuntu-latest` or `ubuntu-24.04-arm`, to supply the files the Action's smoke test installs; the interview stops otherwise. It then asks for the inputs its smoke test uses, as `name=value`, leaving the inputs that choose what the Action installs at their defaults.
- **GHCR container image.** "Which container image on ghcr.io does this release publish?" (lowercase `owner/name` without the `ghcr.io/` prefix), "Which action builds and pushes the candidate container image?", "Which action smoke tests the candidate container image by digest?" and "Also move floating tags (major.minor, major from 1.0, and latest) on stable releases?" (default Yes). When `github-release` is selected, it asks "Does the container image depend on the GitHub Release being public before its release tags publish?" (`ghcr_from_release`, default No). When `npm` is selected, it asks "Does the container image install the npm packages this release publishes?" (`ghcr_from_npm`, default No). See the workflow and tag rules for [GHCR container images](release-chain.md#ghcr-container-images).
- **Dev Container Feature.** If the Release Model has several release units, answer "Which release unit's version does the Dev Container Feature carry?" (`devcontainer_feature_unit`). Then answer:
  - "Which namespace on ghcr.io holds the Dev Container Feature?" (`devcontainer_feature_namespace`). Enter a lowercase path such as `owner/app-features` without the `ghcr.io/` prefix, up to 128 characters. The namespace is the package that holds the collection metadata.
  - "What is the Dev Container Feature's ID?" (`devcontainer_feature_id`). Use the lowercase `id` from `devcontainer-feature.json`, up to 64 characters. If you also chose `ghcr`, both the namespace and the full `<namespace>/<feature-id>` path must differ from `ghcr_image`. A namespace collision would replace the image's `latest` tag with the collection metadata. A full path collision would put the Feature and the image in the same package.
  - "Which action builds and pushes the candidate Dev Container Feature?" (`devcontainer_feature_build_recipe`, default `./.github/actions/build-devcontainer-feature`) and "Which action smoke tests the candidate Dev Container Feature by digest?" (`devcontainer_feature_smoke_recipe`, default `./.github/actions/smoke-devcontainer-feature`).
  - "Also move the Feature's floating tags and its collection metadata on stable releases?" (`devcontainer_feature_floating_tags`, default Yes). The chain always publishes the Feature's exact version tag. With this option enabled, it also moves the floating tags and the collection's `latest` on stable releases. See the tag rules for [Dev Container Features](release-chain.md#dev-container-features).
  - When `github-release` is selected, "Does the Dev Container Feature download files from the GitHub Release when it installs?" (`devcontainer_feature_from_release`, default No). When `npm` is selected, "Does the Dev Container Feature install the npm packages this release publishes?" (`devcontainer_feature_from_npm`, default No).
- **Linux packages.** Also choose `github-release`, whose builds make the `.deb` and `.rpm` files. The packages carry its release unit's version. See how the chain tests and publishes [Linux packages](release-chain.md#linux-packages). Answer:
  - "Name a Linux package and the command that tests it" (`linux_packages`). Enter one line per package, such as `app app --version`. Use the name in the package's own metadata. The command runs as root once the package is installed, with `PACKAGE` and `VERSION` set, and must succeed.
  - "Which architectures do the Linux packages support?" (`linux_packages_architectures`, default `amd64` and `arm64`). Every package must have a file for each one you choose, or one file for all architectures.
  - "What is the APT source for the .deb packages?" (`linux_packages_apt_source`). Enter its HTTPS URL, suite and component, such as `https://packages.example.com/apt stable main`, or leave it empty if you publish no `.deb`. Then give the HTTPS URL of the repository's public key (`linux_packages_apt_key`).
  - "What is the URL of the .repo file for the .rpm packages?" (`linux_packages_rpm_repository`). Enter an HTTPS URL. Leave it empty if you publish no `.rpm`. The file must define one repository. If your host's file has several sections, such as one for sources, publish one with the packages' section alone. You need an APT source, a `.repo` file or both.
  - "Name an AUR package and the command that tests it" (`linux_packages_aur`). Enter one line for each AUR package your submit action updates, such as `app-bin app --version`, or none. The chain builds AUR packages on x86-64, so `amd64` must be one of the architectures.
  - "Which action submits the Linux packages?" (`linux_packages_submit_recipe`). Name the action you write in [Set up Linux packages](#set-up-linux-packages).
  - "Which secrets does the Linux package submit action read?" (`linux_packages_secrets`). Enter the names of repository or organization secrets, separated by commas with no spaces, such as `PUBLISHER_ID,PUBLISHER_KEY`, or leave it empty. Name each once, in any case. GitHub reserves names that start with `GITHUB_`.

The template records these publication dependencies as `follows` in the release plan. For example, the Feature can follow both `github-release` and `npm`. It waits for the GitHub Release to go public and for npm to serve the staged tarballs when those targets participate. If the image or Feature follows npm, the chain packs the packages first and supplies them through the `npm-directory` action input. See how the workflows apply [publish target dependencies](release-chain.md#publish-target-dependencies).

The interview also asks **Which deployment target does this release deploy?** (`deploy_target`, default `none`): choose `cloudflare-worker` for a module or Rust/WebAssembly Cloudflare Worker, `cloudflare-static-assets` for a Cloudflare static site, `github-pages` for a GitHub Pages static site, or `none` when the repository does not deploy. See [Deploy a Cloudflare Worker](deploy-cloudflare-worker.md#answer-the-deployment-questions) or [Deploy to GitHub Pages](deploy-github-pages.md#answer-the-deployment-questions) for the remaining deployment questions.

When you select a deployment target, the interview also asks **Gate deployments behind infrastructure changes?** (`infra_gate`, default No). Answer Yes when the repository owns its cloud infrastructure beside its code (for example Terraform under `infra/`) and deployments must wait until each environment's infrastructure tree has been applied. See [Gate deployments behind infrastructure changes](gate-infrastructure.md#answer-the-infrastructure-gate-questions).

Then the interview asks:

- With a Windows build in the GitHub Release, "How are the Windows programs in the GitHub Release signed?" (`windows_signing`, default `none`). A private or internal repository needs GitHub Pro, Team or Enterprise to sign, whatever approval path it uses. See [Sign Windows programs](sign-windows.md).
- "Announce each release once every target serves it?", and if so, "Which action announces the release?"
- The workflows of your own to run in each release as release hooks. Enter one line per hook, up to 33 hooks with a deployment target or 34 otherwise, as described in [Run your workflows as release hooks](hooks.md).
- "Send a trace of each release to an OpenTelemetry collector?" (`otel_tracing`, default No). See [Trace releases](trace-releases.md).
- "Which workflow builds and tests each push to the default branch?" The chain cuts a release each time it succeeds for a push to the default branch.
- "Which command brings files that follow the versions, such as a lockfile, up to date?" After `intentional apply` writes a release's new versions, files that record them, such as `Cargo.lock`, can be out of date. `version.yml` runs this command next and commits what it changes with the version commit. Answer `cargo update --workspace` for a Rust workspace, or leave it empty.
- "Which Linux runner builds, packages and tests, with read-only access?" (`linux_runner`) and "Which Linux runner runs the jobs that hold write tokens, OIDC tokens or secrets?" (`control_plane_runner`), both `ubuntu-latest` by default. See [Choose the Linux runners](choose-runners.md).
- "Does the default branch require a pull request for every change?" If it does, each version commit lands through a release pull request, which you merge when you want to release. If it does not, the chain commits the version to the default branch itself.
- If it does, "Which labels does the release pull request get?" (`release_pr_labels`), for a [merge queue](merge-queues.md)'s rules to match. Leave it empty if you need none.
- If it does, "Should the release pull request wait until it is up to date before it merges?"
- "Require human approval before production deployment or publishing?" (`approval`, default No). Answer Yes to pause after building, smoke testing and any pre-production deployments and live checks. Approval gates production deployment, publishing, running hooks and announcing. GHCR images, Features and Feature collection metadata are pushed under `candidate-<commit>` before approval so the smoke tests can pull them by digest. Anyone with read access to a package can pull its candidate while approval is pending. Approval gates the GHCR release tags.
- "How should production approval be enforced?" (`approval_path`). Choose `github-environment` (the default) for a public repository or a private repository on GitHub Enterprise Cloud. Choose `service` for a private repository on GitHub Free, Pro or Team.
- "Which GitHub environment holds production approval?" (`approval_environment`, default `production`). This question appears when you choose `github-environment` with `deploy_target: none`. With a Cloudflare deploy target, the chain uses `production`; with `github-pages`, the chain uses `github-pages`.

[The release chain template](release-chain.md) describes the actions you name and what each answer writes.

## Commit and set up

Toha writes the workflows and records your answers in `.toha.json`, and the template lists the setup your answers call for. Commit what it wrote and `.toha.json`, then do the setup once:

- Retire the repository's previous release and publication workflows, and any scripts only they used, so they cannot publish alongside the chain. For PyPI, keep your previous PyPI publishing workflow available for rollback until a pilot release confirms the reusable-workflow Trusted Publishing setup below works live, but disable or gate it for the pilot version so it cannot upload before `publish-pypi.yml`. A workflow that still needs to run in each release becomes a release hook: see [Run your workflows as release hooks](hooks.md).
- If you chose a Cloudflare deploy target, [configure its Wrangler file, GitHub environments and verification action](deploy-cloudflare-worker.md#configure-the-worker). If you chose GitHub Pages, [enable GitHub Pages, configure the `github-pages` environment and write your site actions](deploy-github-pages.md#enable-github-pages-and-configure-the-environment).
- If you enabled the infrastructure stall gate, wire your infrastructure workflow to `.github/actions/intentional-release/infra/` as [Gate deployments behind infrastructure changes](gate-infrastructure.md#how-the-gate-coordinates-with-your-infrastructure-workflow) describes.
- If you use Renovate, [extend the preset](#renovate) the template writes.
- Let Renovate move the Intentional CLI the chain runs, or move it by hand, as [The Intentional CLI](#the-intentional-cli) describes.
- If your organization or repository allows only selected actions, add `wyrd-company/intentional-cli@*` to the allowed actions. Its Action installs Intentional in every workflow of the chain, and an entry for one commit would block each new pin.
- Add the actions your answers name, including any npm build recipe and the candidate build and digest smoke test actions for a container image or Feature. Use the inputs listed in [Actions you provide](release-chain.md#actions-you-provide).
- Name the archive for each Windows build so the chain can check its executables for Visual C++ Redistributable imports. Use `--update --reanswer` if you already adopted the template and left the archive unnamed.
- When you named a build's archive, have the smoke test action test the folder in its input `archive-directory`, where the chain extracted the archive, instead of extracting it again.
- When you chose the rehearsal, have the build action take the input `rehearsal`, `false` by default, and skip any check that needs a version tag when it is `true`.
- If you enabled approval, finish the [approval setup](#set-up-approval) before merging or enabling the release workflows.
- On crates.io, add a trusted publisher for this repository to each crate. Name the calling workflow `promote.yml` for service approval or `release.yml` for GitHub environment approval and releases without approval. With `github-environment` approval, also specify the approval environment (`production` with a Worker, otherwise `approval_environment`), and delete or replace any existing unscoped `release.yml` trusted publisher so unscoped runs cannot publish.
- On npmjs.com, add a Trusted Publisher to each package. For a brand-new package, follow [First-publish bootstrap for npm](#first-publish-bootstrap-for-npm) to create the package first. With `github-environment` approval, also specify the approval environment (`production` with a Worker, otherwise `approval_environment`), and delete or replace any existing unscoped `release.yml` trusted publisher so unscoped runs cannot publish.
- On PyPI (or TestPyPI when `pypi_registry` is `testpypi`), add a Trusted Publisher for this repository naming the workflow filename `publish-pypi.yml` and the approval environment when `approval_path` is `github-environment` (leave the environment blank otherwise). Both [PyPI's Trusted Publishers troubleshooting guide](https://docs.pypi.org/trusted-publishers/troubleshooting/#reusable-workflows-on-github) and `pypa/gh-action-pypi-publish` document reusable-workflow Trusted Publishing as unsupported; Intentional Release relies on Warehouse's current `job_workflow_ref` check with `attestations: false` and treats live acceptance as a pilot assumption. Keep your previous PyPI publishing workflow available for rollback, prevent it from publishing the pilot version (otherwise `publish-pypi.yml`'s pre-check sees matching bytes already listed and skips its upload step while still succeeding), and confirm that the `Upload the staged distributions with Trusted Publishing` step ran and succeeded against the registry being tested before retiring the old workflow. For a single brand-new project, register a Pending Trusted Publisher with no manual first upload. Because PyPI allows only one Pending Trusted Publisher per `(repository, workflow, environment)` tuple at a time, a target introducing multiple brand-new projects must either publish them sequentially first or pre-create the additional projects and attach Project Trusted Publishers before a combined release.
- On NuGet.org, add a Trusted Publishing policy for this repository following [NuGet.org's Trusted Publishing policy settings](https://learn.microsoft.com/en-us/nuget/nuget-org/trusted-publishing#select-scopes), naming the workflow filename `publish-nuget.yml` (NuGet.org checks `job_workflow_ref`, so use `publish-nuget.yml` on every approval path rather than `release.yml` or `promote.yml`) and the approval environment when `approval_path` is `github-environment` (leave the environment blank otherwise). Select the package owner (your personal account or organization) and the scopes and package IDs (including pushing new packages when introducing new package IDs) that this workflow publishes. Set the GitHub Actions variable `NUGET_USER` (on the approval environment or repository) to the NuGet.org profile username of the policy creator (not an organization name or email). Complete the first successful token exchange within seven days so NuGet.org permanently enables the policy. For projects shipping symbols, keep `<IncludeSymbols>true</IncludeSymbols>` and `<SymbolPackageFormat>snupkg</SymbolPackageFormat>` in the `.csproj`, and either commit `global.json` with `nuget_dotnet_version` left empty or keep `nuget_dotnet_version` compatible with `global.json` (a conflicting selector and `global.json` fails setup before build, smoke and publish).
- If you chose an npm build recipe, have it write one `npm pack` tarball per selected package of the release unit directly into `output-directory`, using the supplied `version`. Follow the filename convention in the [npm workflow reference](release-chain.md#npm).
- If your npm packages carry [a program for each platform](release-chain.md#a-program-for-each-platform), create each platform package on npmjs.com and give it a Trusted Publisher, as for any other package. If you answered that they carry programs the release builds, also have the build action take the input `files-directory`, which holds the GitHub Release's files when the action packs that release unit's packages. Copy each program from there into its platform package, extracting it first when the file is an archive.
- For crates.io, keep `.cargo/config.toml` and `.cargo/config` out of the repository's root. Wait for the `Cargo config` check to pass before merging a pull request. On the release pull request route, make it required in the default branch's rules after its first run. If `version.yml` commits versions straight to the default branch, leave the check optional so it can push those commits. The [crates.io publisher](release-chain.md#cratesio) checks again on the tagged commit.
- For Homebrew, save an SSH key with write access to the tap as the Actions secret `FORMULAE_PUBLISH_KEY`. It can be an organization secret shared by every product that publishes to the tap, so the tap needs no deploy key for each repository. If you answered that the tap takes changes only through pull requests, save a token that can write its contents and pull requests as `FORMULAE_PUBLISH_TOKEN` instead, as [Homebrew tap](release-chain.md#a-tap-that-takes-pull-requests-only) describes.
- For Scoop, configure `*.json -text` in the Scoop bucket's `.gitattributes` so Git preserves the staged manifest bytes without line-ending rewrites. Save an SSH deploy key with write access to the Scoop bucket as the Actions secret `SCOOP_PUBLISH_KEY`, or—if you answered that the bucket takes changes only through pull requests—save a token that can write the bucket's contents and pull requests as `SCOOP_PUBLISH_TOKEN`, allow the token holder to create and force-push branches under `intentional-release/`, and optionally enable **Allow auto-merge** on the bucket. See [Scoop bucket](release-chain.md#scoop-bucket).
- For WinGet, set up a dedicated zero-source-access GitHub publisher account that holds no write access to your source repository or organization, fork the configured WinGet repository (`microsoft/winget-pkgs` or a test repository) into that account, create a classic personal access token with `public_repo` and `workflow` scopes (fine-grained PATs cannot open cross-repository pull requests into `microsoft/winget-pkgs`), and save it as the Actions secret `WINGET_PUBLISH_TOKEN`. On the account's first pull request into `microsoft/winget-pkgs`, sign the one-time Microsoft Contributor License Agreement (CLA) when prompted by the CLA bot. See [WinGet](release-chain.md#winget).
- For Chocolatey, copy your Chocolatey Community Repository account's push API key from `community.chocolatey.org` (Chocolatey push keys belong to the account, and package ownership determines which packages it can push) and save it as the Actions secret `CHOCOLATEY_API_KEY` (on the approval environment when `approval_path` is `github-environment`, otherwise on the repository). Write `chocolatey_build_recipe` to pack embedded-binary `.nupkg` files containing `tools/LICENSE.txt`, `tools/VERIFICATION.txt` (citing the official GitHub Release URL and embedded binary SHA-256 digests), and binaries matching the verified staged GitHub Release archives, with no runtime remote download helpers. On a package's first submission (`V1`), complete any human moderation review feedback using the verified [Chocolatey V1 resubmission procedure](recover-standalone.md#recover-a-scoop-winget-or-chocolatey-publish) before cutting `V2`, because Chocolatey blocks `V2` while `V1` is awaiting moderation. See [Chocolatey](release-chain.md#chocolatey).
- For a container image, `build.yml` and `publish-ghcr.yml` push to `ghcr.io` with `GITHUB_TOKEN` (`packages: write`). If the package already exists in GitHub Packages, confirm the repository has **Write** access under the package's Actions access settings.
- For a Dev Container Feature, have the build action push both candidate manifests with `{}` as their OCI configs and have the smoke action install and test `feature-ref` in a container. Use `npm-directory` in the build and smoke actions if the Feature follows npm, and `files-directory` in the smoke action if it follows the GitHub Release. `build.yml` and `publish-devcontainer-feature.yml` push both packages with `GITHUB_TOKEN` (`packages: write`). If either package already exists in GitHub Packages, confirm the repository has **Write** access under that package's Actions access settings. See how the chain stages, tests and publishes [Dev Container Features](release-chain.md#dev-container-features).
- For Linux packages, prepare the package repositories, the packages and the submit action, as [Set up Linux packages](#set-up-linux-packages) describes.
- On the release pull request route, turn on Allow GitHub Actions to create and approve pull requests, under Actions, General, in the repository's settings. In an organization, the organization's setting of the same name, under Actions, General, in the organization's settings, must allow it first: while the organization turns it off, the repository cannot turn it on, and `version.yml` cannot open the release pull request.
- With the up-to-date wait, require branches to be up to date before they merge in the default branch's rules, and make the check `Release contents` required.
- Reserve the `intentional-release/` branch prefix. In branch protection rules and rulesets, let GitHub Actions create, force-push and delete `intentional-release/in-flight` and, on the release pull request route, `intentional-release/next` and `intentional-release/candidate`. A rule that blocks creation of the in-flight branch also blocks the tags in the same push. Cut records and claims are custom Git refs outside the branch rules. Once no release pull request is open and the latest release on the default branch has been tagged, you can delete the candidate branch.
- Go to **Settings** → **Actions** → **General** and set **Artifact and log retention** to at least 30 days. If an organization policy sets a lower limit, raise it first. A retry can need artifacts from earlier jobs.
- If a merge queue merges pull requests into the default branch, [leave the release pull request out of it](merge-queues.md).
- If you sign Windows programs, [set up Azure and the signing environment](sign-windows.md#set-up-azure).
- If you trace releases, [set your collector's address and credential](trace-releases.md#turn-tracing-on).
- For each release hook, change its workflow as [Run your workflows as release hooks](hooks.md#change-the-hooks-workflow) describes.

### First-publish bootstrap for npm

npmjs.com lets you add a Trusted Publisher only from an existing package's settings. If your package already exists, go straight to step 3. For a brand-new package, a maintainer with permission to publish under its name creates it once from their terminal.

1. In a temporary folder outside the repository, create a minimal `package.json` with the exact package name you gave the interview and version `0.0.0`. Add a README that identifies it as a placeholder. Use `0.0.1` if npm refuses `0.0.0`. The first release through the chain must use a different version.
2. Sign in to npm with your own account and publish the placeholder. Complete any two-factor prompt. npm points `latest` at the package's first version. An install without a version or tag gets the placeholder until the chain publishes the first stable release. Prereleases use `next`, so they leave `latest` pointing at the placeholder.

   ```sh
   npm login --registry=https://registry.npmjs.org/
   npm publish --access public --registry=https://registry.npmjs.org/
   ```

3. Open the package's **Settings** on npmjs.com and add a GitHub Actions **Trusted Publisher**. Enter the GitHub owner and repository, choose `promote.yml` for service approval or `release.yml` for GitHub environment approval and releases without approval, and allow `npm publish`. With `github-environment` approval, also enter the approval environment (`production` with a Worker, otherwise `approval_environment`), and delete or replace any existing unscoped `release.yml` trusted publisher so unscoped runs cannot publish. Use the workflow that calls `publish-npm.yml`. See the registry setup steps in [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/).

Add the Trusted Publisher shortly before the first automated release. npm expires it if unused for two days. If it expires, delete it and create it again, then [re-run any failed jobs](recover-standalone.md#retry-the-failed-jobs) within two days. The publisher uses GitHub Actions OIDC for releases, with no long-lived `NPM_TOKEN` in Actions.

### Set up approval

For `github-environment`, configure the environment in the repository's **Settings** → **Environments**. This path uses GitHub alone.

1. Create the environment you named in the interview, `production` by default. With a Cloudflare deploy target, use `production`; with GitHub Pages, use `github-pages`.
2. Add at least one **Required reviewer**. Clear **Allow administrators to bypass configured protection rules** (`can_admins_bypass: false`).
3. Under **Deployment branches and tags**, allow version tags. Select **No restriction**, or use **Selected branches and tags** with tag rules matching the release tags.

`version.yml` checks for the named environment and at least one required reviewer before it tags a release. `release.yml` checks again before building. Configure administrator bypass and the tag policy in GitHub as part of setup.

When a repository with `github-environment` approval publishes with `deploy_target: none`, `release.yml` pre-downloads and verifies the staged files before the approval gate and binds each first-wave publish job (including `github-release`, `npm`, `crates-io`, `pypi`, `nuget`, and other unsequenced targets) directly to the approval environment so there is no separate **Approve production** gate ahead of them. Because every first-wave job enters the waiting state on `<approval_environment>` at the same time after pre-download, a single reviewer click releases all first-wave publish jobs together while preserving environment-scoped OIDC claims for `npm`, `crates-io`, `pypi` and `nuget`. In a publish-only repository, the inline fallback **Approve production** job still runs alongside active environment-gated publishers when a release carries an included hook with no `follows`, when a hook or another non-environment-gated publisher has all of its configured `follows` prerequisites omitted from that release, or when no first-wave environment-gated publisher participates; because it enters `<approval_environment>` at the same time as those first-wave jobs, the same single click releases them together. In a deploy-configured repository (`cloudflare-worker`, `cloudflare-static-assets` or `github-pages`), when a release omits the deploy unit, the production deploy job skips and **Approve production** runs in `<approval_environment>` alongside any unsequenced environment-bound publishers (`npm`, `crates-io`, `pypi`, `nuget` or `chocolatey`) in the same wave so one click releases both together while non-environment-bound publishers and hooks wait on **Approve production**. If a target follows another target (`follows` is non-empty) and also carries the approval environment (for example `npm`, `crates-io`, `pypi`, `nuget` or `chocolatey` following `github-release`, or an environment-bound publisher waiting on a carried production deploy), GitHub enforces a reviewer check when that second-wave job enters the approval environment after its upstream finishes.

Service approval requires early preview access for the GitHub user or organization that owns the repository. If you see `account-not-allowed` in the release log, that account does not have access. [Sign up for early preview updates](/release/#s-join-h) to hear when your repositories can join.

Once you have access, install the [Intentional Release GitHub App](https://github.com/apps/intentional-release) on the repository. It needs repository permissions **Actions: write**, **Checks: write** and **Metadata: read**. When a release waits for review, the **Intentional Release** check run shows the Phase 1 build run link, the staged file digests, and—when supplied by the workflow—the draft GitHub Release link (falling back to the repository's GitHub Releases page when omitted) and an inline release-notes summary (when it fits within the check-run size limit); if the approval service is configured with `APPROVAL_NOTIFICATION_WEBHOOK_URL` (an HTTPS Discord- or Slack-compatible webhook), it also sends an approval-wait notification with the check-run and build-run links plus the draft release link and summary when supplied.

If you installed the App before your account had access, the service did not register the repository, and re-running the release alone fails with `unregistered-repository`. Register it:

1. On the [App's page](https://github.com/apps/intentional-release), select **Configure** and the user or organization that owns the repository.
2. If the App has access to several selected repositories, remove this one and save, then add it back and save. If it has access to all repositories, or to this one alone, uninstall the App and install it again with access to the same repositories. Uninstalling removes the registration of every repository the App had access to.
3. Re-run the failed `request-approval` job. GitHub allows a re-run within 30 days of the original run. After that, [abandon the release](recover-standalone.md#abandon-the-release) and ship a newer version.

### Set up Linux packages

1. **Make each package repository readable.** The chain reads your APT source, its key and your `.repo` file over HTTPS, without a credential, before it publishes the first release. If the repository is new, publish its index first, even with no packages in it. The chain stops the release when it cannot read a repository.
2. **Build the packages.** Have the GitHub Release's build action write to its `output-directory` a `.deb` for each package if you publish to an APT repository, and an `.rpm` for each if you publish to an RPM repository. Give each file the package's name, its architecture and the release's version in its metadata. Give every file a name that no other build of the release uses, such as `app_amd64.deb` and `app_arm64.deb`, because the chain collects all builds' files in one folder. See [how the chain matches files to packages](release-chain.md#how-files-match-packages).
3. **Keep each package installable by itself.** The chain installs each new file alone on a clean system, with the distribution's repositories for its dependencies. A package that needs another package of the same release fails that test.
4. **Write the submit action.** Create a composite action that takes [the submit action's inputs](release-chain.md#the-submit-action) and hands the files to your package repository's publisher:
   - Compare `dry-run` with the text `true`. An action's inputs are text, so `false` by itself counts as true in an `if:`.
   - When `dry-run` is `true`, apply your publisher's current rules to the files and to `consumer-path`, and fail with its reason if it would refuse them. If the publisher makes an AUR package, build and install it here, and upgrade to it from the published version when that one installs. Read pacman's output as well as its exit status, because pacman reports success when an install script fails. Use no credential, and do not use the GitHub Release's download URLs, which do not work yet.
   - Otherwise submit the files. Let the same files be submitted again, because a retry does that.
   - Authenticate with the secrets you named in the interview. The action gets no OIDC token, and its `GITHUB_TOKEN` can only read this repository.
5. **Save the secrets.** Add each one you named as an Actions secret of the repository or the organization.
6. **Remove the workflow that submitted these packages before.** If you keep the package names and the repositories, people who already have the packages change nothing.

### Renovate

The template writes a Renovate preset, `.github/intentional/renovate.json`. Extend it from your Renovate configuration, with your repository's owner and name:

```json
{
  "extends": ["local>OWNER/REPO//.github/intentional/renovate"]
}
```

The preset moves the Intentional CLI your repository records, as [The Intentional CLI](#the-intentional-cli) describes. It also keeps Renovate off the parts of the generated files that a template update moves:

- **Node.js version.** For npm packages and a Cloudflare Worker, the template sets the Node.js version in the workflows it generates. To choose the version for your npm packages, set `npm_node_version` when you apply the template. An empty answer uses the template's version.
- **Wrangler.** For a Cloudflare Worker, the template updates Wrangler, its configuration parsers and their lockfile in `.github/intentional/wrangler/` together.
- **Test images.** For [Linux packages](release-chain.md#linux-packages), the chain tests your packages on the Arch Linux, Debian and Fedora that people have today. A pinned image in `.github/actions/intentional-release/linux-packages/` stops following them.

The template writes only the rules your answers need, so your own workflows keep their updates. Each template update keeps the preset in step with the files it writes. If you copied the Node.js rule from an earlier version of this guide, remove your copy after you update to release-chain 0.6.1 or later.

### The Intentional CLI

The chain runs the Intentional CLI release your repository records in `.github/actions/intentional/action.yml`, as the commit of the CLI's Action with the release tag after it, such as `uses: wyrd-company/intentional-cli@79fd1a3a9eed9c38f1dce347f91c2f651b6f4316 # 0.6.3`.

The template writes it once, and `--update` keeps whatever that line says. Renovate moves it to each new CLI release within the template's compatibility line: before 1.0 a line is `0.<minor>`, such as `0.6`, and from 1.0 the major. The template's setup names the line and the oldest release in it that the template runs.

- Renovate: [extend the preset](#renovate). The template keeps it in step with its line. It holds only the recorded file to the line; your other workflows' uses of the CLI's Action update as before. Renovate then proposes only stable releases in the line, and waits until the date Renovate has for a release, which can be its commit's date rather than its publication, is a day old. The checks below refuse a release that is not published yet.
- Dependabot is not supported. With Dependabot, or with no bot, move the recorded release by hand.

Keep the rest of the file as the template wrote it: the chain refuses the file if anything but the `uses:` line differs, so the one step it checks is all that runs. Before any of the CLI runs, the chain checks the recorded release: its tag is a stable version in the line and not older than the oldest release in the line the template works with, the tag points at the recorded commit, the release is published and immutable, and GitHub's attestation of the release gives the SHA-256 of the archive for the runner. The CLI's Action then installs that archive only if its SHA-256 matches. When a check fails, the workflow stops with an error that says what is wrong and names the file to change.

When you chose the [rehearsal](release-chain.md#rehearsal), it runs on each pull request from a branch of this repository that changes `.github/actions/intentional/`, as Renovate's are, whatever path patterns you named, and installs the CLI through these checks, so a bad update fails on its pull request before you merge it. A fork's pull request is not rehearsed; the push that merges it is. Without the rehearsal, the first chain workflow after the merge that installs the CLI, normally `version.yml` once your CI succeeds on the default branch, refuses a bad pin before any of the CLI runs.

To move the recorded release by hand, pick the newest published release in the line, find its commit with `git ls-remote https://github.com/wyrd-company/intentional-cli 'refs/tags/<tag>^{}'`, write that commit and the tag into the `uses:` line, and open a pull request.

When Renovate proposes a tag whose release is never published, such as one the CLI abandoned, the rehearsal fails on its pull request, when you chose it. Close the pull request; Renovate does not propose that version again. If a newer release than the one you record is published, move to it by hand.

When a newer template changes the line, or runs only releases newer than the one you record, move the recorded release by hand to one the new template's setup allows, in the same pull request as the template update. The new template refuses the old release, and with a new line the old template refuses the new release.

## What happens on release

A successful CI run on the default branch with pending intents starts the **Version** workflow. It applies the intents and lands the version commit directly or through a release pull request. Once the version commit lands, the workflow tags it.

### Standalone chain

`version.yml` starts a **Release** run at the tag to build from the tagged commit, stage the files and smoke test each configured publish target that participates in the release. Public repositories get GitHub build attestations for staged files. For a release that carries the Worker unit, it deploys and verifies each pre-production environment in order. With approval enabled, [approve the release](release-chain.md#release-approval) before production or publishing. Production deployment, publication and hooks run in **Promote release** with service approval, or in **Release** otherwise.

The npm, crates.io, PyPI and NuGet publishers wait until their registries serve the staged contents. Hooks wait for the configured targets they follow, and the announcement runs last if enabled. Every completed release ends with a [published GitHub Release](release-chain.md#github-release). A release that carries only a unit without a GitHub Release target, such as a docs unit, publishes it with the release's notes once its hooks succeed.

Only one release runs at a time. Intents that arrive while a release is in flight wait for the next release. If a release fails, [retry or abandon it in GitHub Actions](recover-standalone.md).

## Update the template

To take a newer version of the template, run the same command with `--update`. Toha replays the answers recorded in `.toha.json` and checks the recorded `template_version`, refusing a lower declared template version unless you pass `--allow-downgrade`.

```console
toha apply gh:wyrd-company/intentional-release#templates/release-chain . --update
```

Add `--reanswer` to change your answers. Commit the changed files and `.toha.json` on your update branch. To open template update pull requests automatically (with an optional browser Interview UI for newly added questions), see [Automate template updates](update-template.md).

If your `.toha.json` still records a `level` answer from the retired service chain, update to `release-chain` 0.2.0 first (`ca079fa07849a5c239b3b8e464dc177451561c45`), complete the transition setup steps it lists, commit the result, and then run `--update` again to move to the newest template. `release-chain` 0.3.0 no longer emits those transition setup steps.

```console
toha apply gh:wyrd-company/intentional-release@ca079fa07849a5c239b3b8e464dc177451561c45#templates/release-chain . --update
```

To turn approval on or off or switch paths, use `--update --reanswer` and answer the approval questions again. Finish or [abandon any release in flight](recover-standalone.md#abandon-the-release) before switching. Follow the setup list for the new answers. When moving to service approval, change each npm and crates.io trusted publisher from `release.yml` to `promote.yml`; when leaving service approval, change each back to `release.yml`. PyPI (`publish-pypi.yml`) and NuGet.org (`publish-nuget.yml`) keep the same workflow filename on every approval path; add or remove the approval environment scope when entering or leaving `github-environment`.

If you already adopted `github-environment` approval with `npm` or `crates-io` before `release-chain` 0.5.11, update each package's trusted publisher on npmjs.com and each crate's trusted publisher on crates.io when you upgrade: delete any existing unscoped `release.yml` trusted publisher and create a replacement scoped to the approval environment (`production` with a Worker, otherwise `approval_environment`) so unscoped workflow runs cannot publish. From `release-chain` 0.8.0 onward, first-wave publish jobs on `github-environment` with `deploy_target: none` enter the approval environment directly without a preceding **Approve production** job, so a single approval click releases all first-wave publish jobs together (sequenced targets that wait on `github-release` or a production deploy still request review when their wave enters the approval environment).

If you already adopted `release-chain` 0.5.x with `cloudflare_worker: true`, running `toha apply gh:wyrd-company/intentional-release#templates/release-chain . --update` automatically migrates that answer to `deploy_target: cloudflare-worker` without re-interviewing. To switch a Cloudflare static site to `deploy_target: cloudflare-static-assets` or enable `infra_gate`, run `toha apply gh:wyrd-company/intentional-release#templates/release-chain . --update --reanswer`.

If you publish to `crates-io` and hand-edited the Cargo version pin in place on an earlier template before `crates_io_cargo_version` was added in `release-chain` 0.5.11, migrate non-destructively without `--force`:

1. Restore only the previously generated Cargo pin lines (`toolchain:`, `CARGO_VERSION:`, and any versioned `Set up Cargo` step name) in `.github/workflows/build.yml`, `.github/workflows/smoke.yml`, and `.github/workflows/publish-crates-io.yml`.
2. Commit those restored lines (`toha apply --update` refuses uncommitted changes).
3. Run `toha apply --update` (with `--reanswer` if needed) with `crates_io_cargo_version` set to your custom pin (or empty to follow the template's pinned Cargo version).
4. Verify that no conflict markers remain before committing the update.

### Add another npm package

To publish a package at its own version from a repository that already uses the chain, give it a release unit with an npm projection for its `package.json`. Keep each package's name unique in the Release Model. Run `intentional model` and commit the updated model with the package and its configuration.

Reapply the template. For “Which release unit supplies the default npm packages?”, choose the unit whose packages you want to see in the default list. In the package list, include every package the chain should publish, including the new one.

```sh
toha apply gh:wyrd-company/intentional-release#templates/release-chain . --update --reanswer
```

If you use a custom npm build recipe, add the `release-unit` input to the action. Use it to build the selected packages of that unit at the supplied version. Review the generated `.github/intentional/plan.json`. Each npm target should name one release unit and that unit's selected packages. Commit the regenerated files and `.toha.json`.

If the new release unit has no baseline tag, [establish its baseline](../cli/initialization.md#establish-a-missing-baseline) once the package configuration lands on the default branch. If CI requires the baseline before merge, create it at the commit that adds the configuration and fast-forward that commit to the default branch so it stays in the first-parent history. Push the exact baseline tag so CI can fetch it and `intentional check` can verify the starting version.

On npmjs.com, complete [First-publish bootstrap for npm](#first-publish-bootstrap-for-npm) and set up the new package's Trusted Publisher before merging a change intent that releases it. The existing package keeps its own Trusted Publisher. When a release carries just the new unit, the chain packs, tests and publishes just the new unit's packages. Check that npm serves each released package at its unit's version.
