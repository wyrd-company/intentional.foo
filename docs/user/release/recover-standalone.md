---
title: Recover a standalone release
description: Retry failed jobs in GitHub Actions or abandon a release to let queued changes ship.
kind: how-to
order: 3
---

When a [standalone release](adopt.md#standalone-chain) fails or waits for approval, it holds later releases. New change intents stay pending until the release succeeds or you abandon it. You need write access to the repository.

## Retry the failed jobs

If **Version** failed before starting **Release**, open the failed **Version** run, fix the issue shown in the failed job's log, and choose **Re-run jobs** → **Re-run failed jobs**. When **Release** starts, follow its progress.

1. In **Actions**, open the failed run for the version tag. With service approval, **Release** runs through the approval request and **Promote release** publishes. On the other paths all jobs run in **Release**. Read the failed job's log and resolve the problem.
2. Choose **Re-run jobs** → **Re-run failed jobs**, then confirm. GitHub reruns the failed jobs and the jobs that depend on them. A publishing retry in **Promote release** uses the original staged digests and needs no new build or approval.
3. Check that the run finishes successfully. After a retry that requests or waits for approval, follow [Release approval](release-chain.md#release-approval). After the publishing run succeeds, check that each target and hook shows the expected result. The run clears the in-flight branch and starts **Version** to pick up pending intents.

A run that ends in `startup_failure` cannot be retried because no jobs started. For example, a hook can request a permission the chain did not grant. Go to [Abandon the release](#abandon-the-release).

GitHub allows up to 50 reruns within 30 days of the original run. A rerun can also fail if a required artifact has expired or the staged draft was changed. Keep [artifact and log retention](adopt.md#commit-and-set-up) at 30 days or more.

## Recover an approval

With GitHub environment approval, a rejection fails **Approve production**. Within 30 days of the original **Release** run, choose **Re-run failed jobs** on that run to ask reviewers again for the same staged build. If GitHub expires the wait after 30 days, the rerun window has already closed. [Abandon the release](#abandon-the-release) and ship a newer version.

With service approval, waiting for a decision has no 30-day expiry. If the **Intentional Release** check reports a failed or unconfirmed promotion dispatch, look for **Promote release** at the version tag in **Actions** before pressing **Retry dispatch**. GitHub may have started the run even if the service did not get a confirmation. If it exists, follow that run and [retry any failed jobs there](#retry-the-failed-jobs). If no run started, choose **Retry dispatch** on the check. The promotion claim `refs/intentional-release/promote/<sha>`, where `<sha>` is the tagged commit, lets only one promotion run proceed for the release in flight.

## Abandon the release

If you decide to move on while a release is waiting or a retry is unavailable, abandon the release so later intents can ship.

- With GitHub environment approval, end a waiting **Release** run first. A required reviewer can reject the deployment, or someone with write access can cancel the run. Then run **Abandon release** by hand.
- With service approval, choose **Abandon** on the **Intentional Release** check when offered. This dispatches **Abandon release**. If the check reports an unconfirmed dispatch, look for the cleanup run in **Actions**. If dispatch failed or no run started, choose **Retry abandon** or run **Abandon release** by hand.

To abandon by hand, open **Actions** → **Abandon release** → **Run workflow**. Select the default branch and enter any version tag of the release in the **release** input, including a secondary tag from a release that carries several units. On the service path the workflow notifies the service, which can match the approval by the tag's commit. If a release attempt is still running, abandonment waits for it to finish.

Check the **Abandon release** workflow summary for confirmation. The workflow clears the in-flight branch for that release and starts **Version** to pick up pending intents. If the service notification fails, the workflow logs a warning and a fresh promotion cannot claim the release after the branch is cleared. The version tags, any draft, and anything already published stay in place. Ship a correction with a newer version. Leave the old **Release** and **Promote release** runs alone after abandonment, since GitHub can reuse successful jobs and resume publication if you rerun them.
