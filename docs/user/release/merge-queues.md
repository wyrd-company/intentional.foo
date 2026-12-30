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

Match the release pull request by its branch. Add the condition `head != intentional-release/next` wherever your `.mergify.yml` queues, merges or updates pull requests. For example, in a configuration that queues each approved pull request, which needs [Merge Protections](https://docs.mergify.com/merge-protections/setup/) turned on for the repository:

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

To keep batches with that answer, set `merge_method: fast-forward` instead. Mergify then moves the default branch itself, so the rule that requires a pull request must let it:

1. Open each ruleset that requires a pull request on the default branch.
2. Under **Bypass list**, add Mergify's GitHub App with the mode **Exempt**. **For pull requests only** is not enough, because it still blocks an update that comes without a pull request.
3. If you set `merge_bot_account`, add that account too, also as **Exempt**. A ruleset of an organization or enterprise does not offer single accounts, so add a team there whose only member is that account, and do not make the team secret, because GitHub does not offer secret teams. Do not add a role instead, because everyone who holds it could then skip the rule.

See [Mergify's guide to GitHub rulesets](https://docs.mergify.com/merge-queue/github-rulesets/).

With classic branch protection, an organization's repository can let the app and the account bypass required pull requests in the branch protection rule. A personal repository cannot, because GitHub offers that list only to organizations. There, check pull requests one at a time as shown above.

## GitHub's merge queue

1. Put the rule **Require merge queue** in a ruleset of its own for the default branch, because a bypass applies to every rule in its ruleset.
2. In that ruleset's **Bypass list**, add the role or team that releases, and choose **For pull requests only**. They can then merge the release pull request directly.
3. Add `merge_group` to your own workflows whose checks are required. The chain's required checks, `Release contents` and `Cargo config`, already report on it.
4. Do not require the [rehearsal](release-chain.md#rehearsal)'s checks. It does not run for the queue, so the queue would wait for them.

## Label the release pull request

To mark the release pull request for people or for other rules, create the label in the repository, then enter it for "Which labels does the release pull request get?" (`release_pr_labels`). Separate several with commas. `version.yml` adds them each time it updates the pull request, and fails its run if a label does not exist.

Do not rely on a label to keep the release pull request out of a queue. `version.yml` can add it only once the pull request is open, so a queue could take the pull request first. A rule can match the label in addition to the branch, never in place of it.

## Tap and bucket pull requests

When your Homebrew tap or Scoop bucket [takes pull requests only](release-chain.md#a-tap-that-takes-pull-requests-only), choose for each one who merges the release's pull request:

| The tap or bucket uses | Merge mode | Also |
| --- | --- | --- |
| No queue, or GitHub's merge queue | `github-auto-merge` (default) | Turn on **Allow auto-merge** in its settings. The release then asks GitHub to merge the pull request, which puts it in the queue. A label alone does not. |
| Mergify | `none` | [Set Mergify up in the tap or bucket](#set-mergify-up-in-a-tap-or-bucket). |
| A person | `none` | Nothing. |

The answers are `homebrew_pull_request_merge_mode` and `homebrew_pull_request_labels`, and `scoop_pull_request_merge_mode` and `scoop_pull_request_labels`.

### Set Mergify up in a tap or bucket

With `none`, the release opens the pull request and asks nobody to merge it. Mergify merges it only when all of this is set up in the tap or bucket itself:

1. Install [Mergify's GitHub App](https://docs.mergify.com/integrations/github/) on the repository.
2. In [Mergify's dashboard](https://dashboard.mergify.com), open **Merge Protections** and turn it on for the repository.
3. Add a protection rule that covers the pull request, and say which pull requests merge themselves. Without Mergify's queue, a pull request that no rule of yours covers never merges. In `.mergify.yml`:

   ```yaml
   merge_protections:
     - name: Checks pass
       if:
         - base = main
       success_conditions:
         - check-success = test

   merge_protections_settings:
     auto_merge_conditions:
       - head ~= ^intentional-release/
   ```

   Replace `main` with the default branch and `test` with a check the repository runs on pull requests, with one line for each check you rely on. The rule takes effect once it is on the default branch.
4. Keep the repository's own required checks and reviews in its branch rules. Mergify then merges only what they allow, as long as you do not let it bypass them. If a review is required, someone must still approve each pull request.
5. Require the check `Mergify Merge Protections` in the same rules, with Mergify's GitHub App as its source. Nobody can then merge past your rule by hand.

If the repository uses Mergify's queue, the same `auto_merge_conditions` puts the pull request in the queue. It must also meet the `queue_conditions` of one of your `queue_rules`.

To match a label instead of the branch, enter it for the tap's or bucket's labels and use `label = <name>` in `auto_merge_conditions`.

A label the tap does not have is a warning in the release's run. The pull request is still open: create the label and add it by hand.
