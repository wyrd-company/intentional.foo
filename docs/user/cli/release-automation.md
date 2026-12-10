---
title: Run intentional in GitHub Actions
description: Install intentional on a GitHub Actions runner, run one of its commands, and read the release plan it produces.
kind: how-to
order: 7
---

The `wyrd-company/intentional-cli` Action installs `intentional` on a Linux x64 or arm64 runner, reusing a matching binary on `PATH` or downloading one, and runs one command. It does not publish packages or orchestrate the rest of your release.

## Run a command

Pin the Action to a release tag from [intentional-cli releases], a plain SemVer version without a `v` prefix. For a version published before the CLI moved to `intentional-cli`, keep the original `wyrd-company/intentional` Action reference.

```yaml
- uses: wyrd-company/intentional-cli@<release-tag>
  with:
    command: check
```

Omitting `command` runs `check`. The Action accepts `init`, `check`, `status`, `plan`, `stamp`, `apply` and `tag`, and `none` to install only.

`intentional check` reads the release commit's first parent, so check out the full history before it runs, such as with `fetch-depth: 0` on `actions/checkout`.

## Choose the version

| `intentional-version` | Binary version |
| --- | --- |
| Omitted | The Intentional version of the Action ref you use. |
| A release tag without a `v` prefix | The specified release in `wyrd-company/intentional-cli`. |
| `latest` | The latest GitHub Release. The Action always downloads it. |

For the default or a pinned version, the Action runs `intentional --version` from `PATH`, and on an exact match reuses that binary without downloading.

## Pin the archive digest

`archive-sha256` is optional. Get the selected version's SHA-256 digest of the archive for each runner, in 64 hexadecimal characters of either case:

| Runner | Archive |
| --- | --- |
| Linux x64 | `intentional-linux-x86_64.tar.gz` |
| Linux arm64 | `intentional-linux-arm64.tar.gz` |

Pass the digest for the runner's architecture:

```yaml
- uses: wyrd-company/intentional-cli@<release-tag>
  with:
    command: check
    archive-sha256: ${{ runner.arch == 'ARM64' && '<arm64>' || '<x64>' }}
```

- With a digest, the Action always downloads the archive and checks it. A mismatch stops the Action before installation or command execution.
- Without a digest, the default or a pinned version reuses an exact version match on `PATH`, and a download is checked against the release's `SHA256SUMS`.
- Up to 5 retries can start within 2 minutes of the first download attempt.
- Each download attempt stops after 5 minutes.

Use the digest with a fixed version: the default or a pin. With `latest`, the Action fails once a newer release ships.

## Install without running a command

Set `command` to `none` to put `intentional` on `PATH` for later steps:

```yaml
- uses: wyrd-company/intentional-cli@<release-tag>
  with:
    command: none
- run: intentional --version
```

Install-only mode reads `intentional-version` and `archive-sha256`, ignores the command inputs and `working-directory`, and leaves the `plan` and `changed` outputs empty. An explicit empty `command` is an error.

## Inputs

Each command input passes the matching `intentional` option, and is an error with any other command.

| Input | Commands | Passes |
| --- | --- | --- |
| `command` | | The command to run, or `none`. Default `check`. |
| `working-directory` | all | `--directory`. Default `.`. |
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
| `changed` | With `plan`, `true` when the plan changes at least one release unit, else `false`. `false` for any other command. |

[intentional-cli releases]: https://github.com/wyrd-company/intentional-cli/releases
