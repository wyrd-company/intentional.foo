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
       - "blacksmith-4vcpu-ubuntu-2404"
   ```

4. Check the runner, as below.

The runner needs `bash`, `git`, `jq`, Python 3, `gh` and Docker, as GitHub's Ubuntu runners have.

## Check the runner

If you publish a GitHub Release and [rehearse its builds](release-chain.md#rehearsal), run **Release rehearsal** from the **Actions** tab. It uses the runner before a release needs it.

Without a rehearsal, for example when you publish only to npm or PyPI or deploy a site, no other run uses the runner before a release does. Try the answers first in a test repository that releases to a test destination, such as TestPyPI. If you have none, check the first release that uses the runner. A job that fails there stops the release before anything is public, because these jobs run before the publishers.

In either case, list where each job of the finished run ran:

```sh
gh api --paginate "repos/<owner>/<repository>/actions/runs/<run-id>/jobs" \
  --jq '.jobs[] | [.name, .runner_name, (.labels | join(","))] | @tsv'
```

**Prepare the staged files**, or **Read the version** in a rehearsal, shows your runner's name and label.

If a release's job does not run as it should, what to do depends on its state:

- **The job is queued.** Give the repository access to the runner, or fix the runner at the provider. The job starts by itself once a matching runner is free. GitHub fails a job that has waited for 24 hours.
- **The job failed or timed out.** Fix the cause at the provider, then [re-run the failed jobs](recover-standalone.md#retry-the-failed-jobs).
- **The label is wrong.** It is in the tagged commit, so a rerun asks for it again. Cancel the run if the job is still queued, then [ship the corrected answer in a newer version](recover-standalone.md#ship-a-fix-in-a-newer-version).

## What stays where it is

Some jobs do not move:

- The runners you name for each GitHub Release and PyPI build. To move a build, change its line in `github_release_builds` or `pypi_builds`.
- Windows and macOS jobs.
- The Homebrew test, when `linux_runner` is an ARM runner, a label the chain does not know as x86-64, or `ubuntu-slim`, which has no Homebrew. See [Homebrew runners](release-chain.md#homebrew-runners).
- The Linux package tests and, without a PyPI build action of your own, the wheel test.

## Move the jobs that hold credentials

Keep `control_plane_runner` at `ubuntu-latest` unless you have reviewed how the provider isolates one job from the next. This runner receives every credential of the release.

GitHub counts a third-party runner as self-hosted, and says so in the `runner_environment` claim of each OIDC token. Before you change this answer, check that every registry and cloud you publish to accepts such a token. npm does not: the job that publishes to npm stays on `ubuntu-latest` whatever you answer.
