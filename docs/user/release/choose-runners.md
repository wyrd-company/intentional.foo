---
title: Choose the Linux runners
description: Run the release chain's Linux jobs on a third-party runner such as Blacksmith, and keep your credentials on GitHub's.
kind: how-to
order: 8
early-preview: true
---

The release chain's Linux jobs run on GitHub's `ubuntu-latest` by default. You can move them to other runners, such as [Blacksmith](https://www.blacksmith.sh/)'s, with two answers. They are separate so that a faster runner for building and testing never receives a credential unless you decide it should.

| Question | What runs there |
| --- | --- |
| `linux_runner` | Jobs that only read the repository: preparing the staged files, packing npm packages, building the Worker or site, testing what was staged, and rehearsals. |
| `control_plane_runner` | Jobs that hold a token that can write, an OIDC token or a secret: cutting, staging and attesting the release, building the container image and Dev Container Feature, deploying, publishing and announcing. |

## Move the build and test jobs

1. Give the repository access to the runner, as its provider describes.
2. [Run the interview](adopt.md#run-the-interview), or [update the template with `--reanswer`](adopt.md#update-the-template). Enter the runner's label for "Which Linux runner builds, packages and tests, with read-only access?", such as `blacksmith-4vcpu-ubuntu-2404`.
3. If you lint your workflows with actionlint, list the label in `.github/actionlint.yml`:

   ```yaml
   self-hosted-runner:
     labels:
       - blacksmith-4vcpu-ubuntu-2404
   ```

4. Run [the rehearsal](release-chain.md#rehearsal) from the **Actions** tab to try the runner before a release needs it.

The runner needs `bash`, `git`, `jq`, Python 3, `gh` and Docker, as GitHub's Ubuntu runners have.

Some jobs stay where they are:

- The runners you name for each GitHub Release and PyPI build. To move a build, change its line in `github_release_builds` or `pypi_builds`.
- Windows and macOS jobs.
- The Homebrew test, when `linux_runner` is an ARM runner, a label the chain does not know as x86-64, or `ubuntu-slim`, which has no Homebrew. See [Homebrew runners](release-chain.md#homebrew-runners).
- The Linux package tests and, without a PyPI build action of your own, the wheel test.

## Move the jobs that hold credentials

Keep `control_plane_runner` at `ubuntu-latest` unless you have reviewed how the provider isolates one job from the next. This runner receives every credential of the release.

GitHub counts a third-party runner as self-hosted, and says so in the `runner_environment` claim of each OIDC token. Before you change this answer, check that every registry and cloud you publish to accepts such a token. npm does not: the job that publishes to npm stays on `ubuntu-latest` whatever you answer.
