---
title: Use a merge queue
description: Let Mergify or GitHub's merge queue merge your feature pull requests without getting in the way of releases.
kind: how-to
order: 9
early-preview: true
---

A merge queue can merge your feature pull requests while the release chain keeps its own release pull request. Let the queue manage the pull requests that change your product, and keep `intentional-release/next` out of it. `version.yml` rebuilds that branch on each push to the default branch, so a queue that also updates it would race the release chain. When you want to release, merge that pull request yourself.

This page applies when your default branch [takes changes only through pull requests](adopt.md#run-the-interview).

## Mergify

Add the condition `head != intentional-release/next` wherever your `.mergify.yml` queues, merges or updates pull requests. For example, in a configuration that queues each approved pull request:

```yaml
merge_protections_settings:
  auto_merge_conditions:
    - "#approved-reviews-by >= 1"
    - head != intentional-release/next

queue_rules:
  - name: default
    queue_conditions:
      - head != intentional-release/next
      - check-success = CI
```

If you answered Yes to "Should the release pull request wait until it is up to date before it merges?", GitHub requires every pull request to be up to date with the default branch. Mergify then has to check each pull request on its own branch, one at a time:

```yaml
merge_queue:
  max_parallel_checks: 1

queue_rules:
  - name: default
    batch_size: 1
    queue_conditions:
      - head != intentional-release/next
      - check-success = CI
```

To keep batches with that answer, set `merge_method: fast-forward` instead, and let Mergify, and the account in `merge_bot_account` if you use one, bypass the rule that requires a pull request. See [Mergify's guide to GitHub rulesets](https://docs.mergify.com/merge-queue/github-rulesets/).

## GitHub's merge queue

1. Put the rule **Require merge queue** in a ruleset of its own for the default branch, because a bypass applies to every rule in its ruleset.
2. In that ruleset's **Bypass list**, add the role or team that releases, and choose **For pull requests only**. They can then merge the release pull request directly.
3. Add `merge_group` to your own workflows whose checks are required. The chain's required checks, `Release contents` and `Cargo config`, already report on it.
4. Do not require the [rehearsal](release-chain.md#rehearsal)'s checks. It does not run for the queue, so the queue would wait for them.

## Match the release pull request by label

To match the release pull request by label as well as by branch, create the label in the repository, then enter it for "Which labels does the release pull request get?" (`release_pr_labels`). Separate several with commas. `version.yml` adds them each time it updates the pull request, and fails its run if a label does not exist.

## Tap and bucket pull requests

When your Homebrew tap or Scoop bucket [takes pull requests only](release-chain.md#a-tap-that-takes-pull-requests-only), choose for each one who merges the release's pull request:

| The tap or bucket uses | Merge mode | Also |
| --- | --- | --- |
| No queue, or GitHub's merge queue | `github-auto-merge` (default) | Turn on **Allow auto-merge** in its settings. The release then asks GitHub to merge the pull request, which puts it in the queue. A label alone does not. |
| Mergify | `none` | Have Mergify match the branch or a label, as below. |
| A person | `none` | Nothing. |

The answers are `homebrew_pull_request_merge_mode` and `homebrew_pull_request_labels`, and `scoop_pull_request_merge_mode` and `scoop_pull_request_labels`. In a tap that Mergify manages:

```yaml
merge_protections_settings:
  auto_merge_conditions:
    - head ~= ^intentional-release/
```

A label the tap does not have is a warning in the release's run. The pull request is still open: create the label and add it by hand.
