---
title: Run intentional in GitHub Actions
description: Install intentional on a GitHub Actions runner, run a command, and verify the download against a checksum you supply.
kind: how-to
order: 7
---

The `wyrd-company/intentional-cli` Action makes `intentional` available on a Linux x64 or arm64 runner. It can run an Intentional command or install the CLI for later steps.

## Run a command

Pin the Action to a release tag from [intentional-cli releases], such as `0.6.3`. These tags use a plain version without a `v` prefix. For a version published before the CLI moved to `intentional-cli`, keep the original `wyrd-company/intentional` Action reference.

```yaml
- uses: actions/checkout@v6
  with:
    fetch-depth: 0
- uses: wyrd-company/intentional-cli@0.6.3
  with:
    command: check
```

Omitting `command` runs `check`. The Action accepts `init`, `check`, `status`, `plan`, `stamp`, `apply` and `tag`, and `none` to install only.

Use `fetch-depth: 0` to make Git history and tags available to `intentional check`.

## Choose the version

| `intentional-version` | Binary version |
| --- | --- |
| Omitted | The Intentional version of the Action ref you use. |
| A plain `X.Y.Z` version, such as `0.6.3` | The specified release in `wyrd-company/intentional-cli`. |
| `latest` | The latest GitHub Release. The Action always downloads it. |

An explicit version uses three dot-separated numbers. Leave out the `v` prefix, prerelease suffix, and build metadata.

For the default or a pinned version, the Action reuses an exact version match on `PATH` when you omit `archive-sha256`.

## Pin the archive digest

`archive-sha256` is optional. To verify the download against a digest you trust, supply the expected SHA-256 digest for the selected version and runner architecture. Use 64 hexadecimal characters in either case.

| Runner | Archive |
| --- | --- |
| Linux x64 | `intentional-linux-x86_64.tar.gz` |
| Linux arm64 | `intentional-linux-arm64.tar.gz` |

Replace `<arm64-sha256>` and `<x64-sha256>` with the expected digests for the version you pinned. The example selects the digest for the current runner. If your workflow or job sets explicit token permissions, grant `contents: read` for the checkout.

```yaml
- uses: actions/checkout@v6
  with:
    fetch-depth: 0
- uses: wyrd-company/intentional-cli@0.6.3
  with:
    command: check
    archive-sha256: ${{ runner.arch == 'ARM64' && '<arm64-sha256>' || '<x64-sha256>' }}
```

- With a digest, the Action always downloads the archive and checks it. A mismatch stops the Action before installation or command execution.
- Without a digest, any download is checked against the selected release's `SHA256SUMS`.
- Up to 5 retries can start within 2 minutes of the first download attempt.
- Each download attempt stops after 5 minutes.

Use the digest with a fixed version. If `intentional-version` is `latest`, the supplied digest must match the archive that GitHub serves when the workflow runs.

## Install without running a command

Set `command` to `none` to put `intentional` on `PATH` for later steps:

```yaml
- uses: wyrd-company/intentional-cli@0.6.3
  with:
    command: none
- run: intentional --version
```

Install-only mode reads `intentional-version` and `archive-sha256`, ignores the command inputs and `working-directory`, and leaves the `plan` and `changed` outputs empty. An explicit empty `command` is an error.

## Inputs

Use command-specific inputs only with the commands shown. The Action ignores them when `command` is `none`.

| Input | Commands | Passes |
| --- | --- | --- |
| `command` | | The command to run, or `none`. Default `check`. |
| `working-directory` | all except `none` | `--directory`. Default `.`. |
| `channel` | `plan`, `apply`, `tag` | `--channel` |
| `prerelease` | `stamp` | `--prerelease` |
| `phase` | `tag` | `--phase`, `before-publication` or `after-publication` |
| `release-plan` | `tag` | `--plan`, the path of a sealed release plan |
| `baseline` | `tag` | `--baseline` when `true`. Default `false`. |
| `baseline-versions` | `tag` with `baseline: true` | `--version` for each line, as `id=X.Y.Z` |
| `take-over` | `init` | `--take-over` when `true`. Default `false`. |
| `json` | `init` | `--json` when `true`. Default `false`. |
| `dry-run` | `init`, `stamp`, `apply`, `tag` | `--dry-run` when `true`. Default `false`. |
| `intentional-version` | | The binary version; see [Choose the version](#choose-the-version). |
| `archive-sha256` | | The expected archive digest; see [Pin the archive digest](#pin-the-archive-digest). |

Boolean inputs are `true` or `false`.

## Outputs

| Output | Value |
| --- | --- |
| `plan` | With `plan`, the canonical release plan JSON. Empty for any other command. |
| `changed` | With `plan`, `true` when the plan changes at least one release unit, else `false`. Empty for `none`. `false` for other commands. |

[intentional-cli releases]: https://github.com/wyrd-company/intentional-cli/releases
