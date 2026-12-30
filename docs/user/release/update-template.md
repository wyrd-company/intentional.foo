---
title: Automate template updates
description: Keep the release chain workflows up to date automatically with rolling pull requests and an optional browser Interview UI on release.intentional.foo.
kind: how-to
order: 11
early-preview: true
---

The release chain can check for newer stable `release-chain` releases and open a single rolling pull request on `intentional-release/template-update` whenever an update needs no new interview answers and merges cleanly. When a new release adds interview questions, you can either answer them locally with Toha or opt into the browser Interview UI on `release.intentional.foo` to answer only the new questions in GitHub.

`update-template.yml` runs in its own concurrency group (`intentional-release-template-update`) with zero release, publish, or deploy secrets and zero repository build code.

## Choose a mode

| Mode | Interview answers | How updates start | External service required |
| --- | --- | --- | --- |
| **Standalone** | `template_updates: true`, `template_update_ui: false` | Weekly schedule (after a 24-hour release cooldown) and manual `workflow_dispatch` | None |
| **Service-driven Interview UI** | `template_updates: true`, `template_update_ui: true` | Push-based `workflow_dispatch` fan-out from `release.intentional.foo` (after a 24-hour cooldown) and manual `workflow_dispatch` | Intentional Release GitHub App (`intentional-release[bot]`) on an allowlisted account |

## Prerequisites

1. The repository has adopted `release-chain` with `.toha.json` committed at its root. See [Adopt a repository](adopt.md).
2. Configure a workflow-write credential so `update-template.yml` can push `.github/workflows/` changes and open pull requests (GitHub's built-in `GITHUB_TOKEN` cannot push workflow changes):
   - **Recommended — dedicated Template Updater GitHub App:** Create a GitHub App with **Contents** (Read and write), **Workflows** (Read and write), and **Pull requests** (Read and write) permissions installed on the repository. Under **Settings** → **Secrets and variables** → **Actions**, set the variable `TEMPLATE_UPDATE_APP_ID` to the App ID and the secret `TEMPLATE_UPDATE_APP_PRIVATE_KEY` to its private key.
   - **App-free alternative — repository-scoped fine-grained PAT:** Create a fine-grained personal access token restricted to this repository with **Contents** (Read and write), **Workflows** (Read and write), and **Pull requests** (Read and write) permissions, and save it as the Actions secret `TEMPLATE_UPDATE_TOKEN`. Rotate it before expiration.

## Turn automated updates on

1. [Run the interview](adopt.md#run-the-interview) or [update the template with `--reanswer`](adopt.md#update-the-template) and answer **Yes** to `template_updates`.
2. Answer **No** to `template_update_ui` for standalone scheduled updates, or **Yes** for push-based release fan-out and the browser Interview UI.
3. Commit and merge `.github/workflows/update-template.yml`, `.github/actions/intentional-release/template-update/update.mjs`, and `.toha.json`.

When `template_updates` is enabled, `update-template.yml` is reserved by the template and cannot be named by a release hook or `infra_workflow`. It consumes zero reusable-workflow slots.

## Standalone mode

In standalone mode (`template_update_ui: false`), `update-template.yml` runs on a weekly Monday schedule and via manual `workflow_dispatch` (accepting an optional `target_version` input that bypasses the 24-hour cooldown). It never contacts `release.intentional.foo` and does not require installing the Intentional Release GitHub App.

- **No new questions and clean merge:** `update-template.yml` peels the `release-chain@<version>` tag to its 40-character commit SHA, verifies the pinned Toha binary by SHA-256, applies the update on `intentional-release/template-update`, stages every file in `merge.changes` plus `.toha.json`, and opens or updates a pull request titled `chore(release-chain): update template to <version>`. Normal CI checks and branch protection govern merging.
- **New interview questions:** `update-template.yml` does not modify the repository. It opens or updates a single tracking issue labeled `template-update` (via `GITHUB_TOKEN` `issues: write`, or writes to the run's Job Summary when Issues are disabled) listing the new question prompts and the exact commit-resolved `toha apply ... --update` command to run locally.

## Service-driven Interview UI mode

In service-driven mode (`template_update_ui: true`), `update-template.yml` omits `on: schedule` so opted-in repositories run zero idle cron jobs.

1. Install the **Intentional Release** GitHub App (`intentional-release[bot]`, which holds only **Actions: write**, **Checks: write**, and **Metadata: read** — never code or workflow write access) on the repository. The repository's owner account ID must be in the service's allowlist.
2. When you merge `.github/workflows/update-template.yml` or `.toha.json` to the default branch, the lightweight `register-subscription` job (`id-token: write` alone, zero checkout, zero secrets) registers the repository for push-based release fan-out.
3. If `register-subscription` runs before the App is installed (or after an App reinstall or repository re-add, which resets the subscription), it writes instructions to the Job Summary. Install or restore the App and run **Update release-chain template** once via `workflow_dispatch` to activate fan-out.

When a new `release-chain` release adds interview questions:

1. `update-template.yml` creates an Interview UI session on `release.intentional.foo` and opens or updates the repository's `template-update` tracking issue (or Job Summary) with a link to `https://release.intentional.foo/updates/<session_id>`.
2. A maintainer with write or admin permission on the repository opens the link, signs in with GitHub OAuth, and answers only the newly added or changed questions.
3. Submitting the form dispatches `update-template.yml` with only `{ session_id, dispatch_nonce }` (raw answers never pass through `workflow_dispatch` inputs). The workflow fetches the accumulated answers over OIDC, re-probes Toha for any conditional follow-up questions (advancing to round 2 in the browser if needed), or applies the update and opens the pull request crediting the maintainer.

## Manage subscriptions and opt out

To check subscription status or inspect recent release fan-out dispatches directly, open:

```text
https://release.intentional.foo/updates/subscriptions/<repository_id>
```

After signing in with GitHub (requiring live write or admin collaborator permission), you can review recent fan-out dispatch outcomes and click **Unsubscribe from release fan-out**.

To switch a repository from `template_update_ui: true` back to standalone mode (`template_update_ui: false`) while keeping `intentional-release[bot]` installed for service approvals:

1. Run **Update release-chain template** via `workflow_dispatch` with `action` set to `unsubscribe` (which calls `DELETE /v1/template-updates/subscriptions` and skips registration and update probing), or unsubscribe from `https://release.intentional.foo/updates/subscriptions/<repository_id>`.
2. Update the template with `--reanswer` to set `template_update_ui: false` and merge the resulting standalone workflow.

## Recovery

- **Merge conflicts:** `update-template.yml` never commits or pushes conflict markers. When Toha reports merge conflicts, it discards the working tree and updates the `template-update` tracking issue (or Job Summary) with the conflicted file paths and the exact commit-resolved `toha apply ... --update` command to resolve locally.
- **Rolling pull request protection:** If an open updater-owned pull request on `intentional-release/template-update` already targets a newer version, or targets the same version against the current `.toha.json`, `update-template.yml` leaves it untouched. If another branch without the updater marker occupies `intentional-release/template-update`, remove or rename that branch before re-running.
- **Failed or unconfirmed interview dispatch:** If a browser submission's workflow dispatch fails or times out, inspect the repository's **Actions** tab (especially when marked unconfirmed), then click **Retry dispatch** on the session page (which preserves your answers) or run the local `toha apply ... --update` command shown on the page.
- **Failed or unconfirmed release fan-out:** Open `https://release.intentional.foo/updates/subscriptions/<repository_id>` to see the failed or unconfirmed version, check **Actions** first when unconfirmed, and trigger **Update release-chain template** manually via `workflow_dispatch` with `target_version` set to that version.
