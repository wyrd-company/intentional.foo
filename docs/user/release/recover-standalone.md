---
title: Recover a standalone release
description: Retry failed jobs in GitHub Actions or abandon a release to let queued changes ship.
kind: how-to
order: 3
---

When a [standalone release](adopt.md#standalone-chain) fails, it holds later releases. New change intents stay pending until the release succeeds or you abandon it. You need write access to the repository.

## Retry the failed jobs

If **Version** tagged the release and no **Release** run started, open that **Version** run, fix the issue shown in the failed job's log, and choose **Re-run jobs** → **Re-run failed jobs**. When **Release** starts, follow its progress. If a job fails in **Release**, use the steps below.

1. In the repository, open **Actions** → **Release**, then open the failed run for the version tag. Read the failed job's log and resolve the problem.
2. In the **Release** run, choose **Re-run jobs** → **Re-run failed jobs**, then confirm. GitHub reruns the failed jobs and the jobs that depend on them. The retry uses the successful jobs' outputs and artifacts so the publish jobs use the build that passed testing.
3. Check that the run finishes successfully and that each target and hook shows the expected result. The run clears the in-flight branch and starts **Version** to pick up pending intents.

A **Release** run that ends in `startup_failure` cannot be retried because no jobs started. For example, a hook can request a permission the chain did not grant. Go to [Abandon the release](#abandon-the-release).

GitHub allows up to 50 reruns within 30 days of the original run. A rerun can also fail if a required artifact has expired or the staged draft was changed. Keep [artifact and log retention](adopt.md#commit-and-set-up) at 30 days or more.

## Abandon the release

If a retry is unavailable or you decide to move on, open **Actions** → **Abandon release** → **Run workflow**. Select the default branch and enter any version tag of the release in the **release** input. If a release attempt is still running, abandonment waits for it to finish.

Check the workflow summary for confirmation that it abandoned the release. The workflow clears the in-flight branch for that release and starts **Version** to pick up pending intents. The version tags, any draft, and anything already published stay in place. Ship a correction with a newer version. Leave the old **Release** run alone after abandonment, since GitHub can reuse successful jobs and resume publication if you rerun it.
