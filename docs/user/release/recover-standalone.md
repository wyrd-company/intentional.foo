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
3. Check that the run finishes successfully. After a retry that requests or waits for approval, follow [Release approval](release-chain.md#release-approval). After the publishing run succeeds, check that each target and hook shows the expected result and that the [GitHub Release](release-chain.md#github-release) is published. The run clears the in-flight branch and starts **Version** to pick up pending intents.

A run that ends in `startup_failure` cannot be retried because no jobs started. For example, a hook can request a permission the chain did not grant. Go to [Abandon the release](#abandon-the-release).

GitHub allows up to 50 reruns within 30 days of the original run. A rerun can also fail if a required artifact has expired or the staged draft was changed. Keep [artifact and log retention](adopt.md#commit-and-set-up) at 30 days or more.

## Ship a fix in a newer version

A rerun uses the tagged commit, with the workflows, interview answers and actions it holds. A change you merge later does not reach it, so a retry repeats the failure. Retry only when the fix is outside the repository, such as a role, a registry setting or a secret.

When the fix is in the repository:

1. Merge the fix into the default branch, with a change intent for a release unit that the failed release carries. To change an interview answer, [update the template with `--reanswer`](adopt.md#update-the-template).
2. [Abandon the release](#abandon-the-release). That starts **Version**, which cuts a newer version from the pending intents. On the release pull request route, it updates the release pull request, and you merge it.

The failed version's tag, and anything it already published, stay in place.

## Recover a PyPI or NuGet publish

- **PyPI (`publish-pypi.yml`).** If `publish` failed because the Trusted Publisher was missing or named the wrong workflow/environment, update the Trusted Publisher on PyPI (or TestPyPI) to name `publish-pypi.yml` (and the approval environment on `github-environment`), then choose **Re-run failed jobs**. Files PyPI already serves with the staged SHA-256 are skipped automatically. If `served` timed out waiting for PEP 691 propagation, **Re-run failed jobs** retries `served` alone without uploading again. If PyPI lists a staged file with different bytes or as yanked, yank the release on PyPI, [abandon the release](#abandon-the-release) and ship a newer version.
- **NuGet (`publish-nuget.yml`).** If `publish` failed because `vars.NUGET_USER` was unset, the NuGet.org policy creator changed, or the seven-day temporary policy window expired, update `NUGET_USER` in GitHub Settings or renew the Trusted Publishing policy on NuGet.org (`publish-nuget.yml`), then choose **Re-run failed jobs** without burning a tag. If a `.snupkg` symbol push failed closed after five minutes of HTTP 409 Conflict (pending symbol validation on NuGet.org), wait for NuGet.org validation to complete and choose **Re-run failed jobs** (already-served `.nupkg` packages are skipped while the `.snupkg` is re-submitted). If `served` timed out past fifteen minutes, **Re-run failed jobs** waits again without re-pushing. If `dotnet nuget verify --all` or the ZIP entry comparison (excluding `.signature.p7s`) reports a mismatch, unlist the version on NuGet.org, [abandon the release](#abandon-the-release) and ship a newer version.

## Recover a Scoop, WinGet or Chocolatey publish

- **Scoop (`publish-scoop.yml`).** When the bucket already holds a strictly newer manifest version, `publish-scoop.yml` emits a notice and exits `0` cleanly (skipping without overwriting). In direct-push mode, if the bucket refused the push (branch protection, SSH key error, or another commit modified the same manifest mid-push), inspect the bucket history and `SCOOP_PUBLISH_KEY`, then choose **Re-run failed jobs**. In pull-request mode, check `SCOOP_PUBLISH_TOKEN` permissions (`Contents: write` and `Pull requests: write`) and branch rules for `intentional-release/`, then choose **Re-run failed jobs**; an open pull request for the same manifest branch is updated in place.
- **WinGet (`publish-winget.yml`).** If `publish` failed because fork creation or `merge-upstream` sync failed, or `WINGET_PUBLISH_TOKEN` lacked `public_repo`/`workflow` scopes, fix the fork or token on the dedicated publisher account and choose **Re-run failed jobs**. If upstream already holds identical manifests or a strictly newer version, or if an open pull request already holds the exact staged manifests, retries exit cleanly without duplicating the pull request. If upstream already holds different manifests for the same version (same-version conflict), rerunning with the same staged artifacts repeats the conflict: inspect the upstream version, [abandon the release](#abandon-the-release) and ship a newer version. If an open pull request waits on the one-time Microsoft CLA check, sign the CLA on the pull request as the publisher account; the release itself does not wait for upstream merge.
- **Chocolatey (`publish-chocolatey.yml`).**
  - **Confirmed first-package (`V1`) moderation lock (HTTP 403 while `V1` is awaiting moderation):** wait for `V1` moderation to finish, or—if moderators requested packaging changes to `V1`—follow the verified `V1` resubmission procedure before pushing manually: (1) commit the packaging fix on the default branch, (2) download the published `V1` GitHub Release archives and `SHA256SUMS` and verify every archive's SHA-256 against `V1`'s published `SHA256SUMS`, (3) repack `V1` at the same version from those verified archives, run `builds/chocolatey.py` and `windows-imports` against `V1`'s published `SHA256SUMS`, and repeat the offline local-feed `choco install`, smoke command and `choco uninstall` checks in rehearsal mode (`SKIP_ODATA_PRECHECK=true`, because default `smoke-chocolatey.ps1` exits `1` on the active `V1` moderation check before installing) by running in PowerShell on Windows: `$env:SKIP_ODATA_PRECHECK="true"; $env:CHOCOLATEY_STAGED_DIR="<repacked-nupkg-dir>"; $env:VERSION="<v1-version>"; $env:COMMANDS='["<package-id> <smoke-command>"]'; & .github/actions/intentional-release/download/smoke-chocolatey.ps1`, and (4) push the verified `V1` `.nupkg` manually with `choco push`. Note that retrying `V1`'s original `publish-chocolatey.yml` run after different bytes were manually accepted fails closed on the whole-archive SHA-256 check; if `V2` was blocked by `V1`'s moderation lock and `V2` already carries the fix, once `V1` clears moderation you can choose **Re-run failed jobs** on `V2` without burning a tag.
  - **Ambiguous HTTP 403:** verify `CHOCOLATEY_API_KEY` (copied from your account's push API key and configured on `<approval_environment>` when using `github-environment` approval), package ownership on `community.chocolatey.org`, any hidden pending version on the package moderation page, and Chocolatey's limit on concurrent pending versions, then choose **Re-run failed jobs**.
  - **HTTP 409 Conflict or terminal `PackageStatus` (`Rejected` or `Deleted`):** inspect the package version's moderation page on `community.chocolatey.org`. If an earlier upload of the exact staged `.nupkg` is still in moderation and OData has not yet exposed a matching SHA-512 `PackageHash` or downloadable bytes, wait for moderation/OData indexing to advance and choose **Re-run failed jobs**. Chocolatey never allows overwriting an approved or rejected version with different bytes, so if the version is in a terminal state or serves different bytes than the staged `.nupkg`, [abandon the release](#abandon-the-release) and ship a newer version.

## Recover a Worker deployment

Open the failed `deploy-<environment>` call and read the **download**, **deploy** or **verify** job that failed. Retry pre-production jobs in **Release**. Retry production in **Promote release** with service approval, or in **Release** otherwise. Fix the problem and choose **Re-run failed jobs** in that run. If only **verify** failed, it reuses the successful deploy's version ID. If **deploy** runs again, it checks the active Worker tag. A match skips migrations and upload, then the live check runs. Otherwise the deploy applies only pending migrations before uploading. Retrying the protected production deploy job can require GitHub review again.

If the fix requires changing code or configuration in the tagged commit, or you cannot recover the original staged bundle and digest, [abandon the release](#abandon-the-release) and ship a newer version. Check which Worker versions are live and which migrations applied before deciding how to recover the application.

## Recover a GitHub Pages deployment

Open the failed `deploy-github-pages` call and read the **download**, **deploy** or **verify** job that failed. Retry the run in **Promote release** with service approval, or in **Release** otherwise, using **Re-run failed jobs**.

- If only **verify** failed, GitHub reuses the successful deployment and re-runs the HTTP 2xx and optional `github_pages_verify` checks against `page_url`.
- If **deploy** failed, **Re-run failed jobs** reuses the `github-pages` artifact that the separate successful **download** job already verified and uploaded (which is why [artifact and log retention](adopt.md#commit-and-set-up) must be at least 30 days). Retrying a protected `github-pages` deployment can require GitHub environment review again.
- If the uploaded `github-pages` artifact has already expired, recovery depends on which workflow ran (GitHub permits reruns within 30 days of the original run, up to 50 reruns):
  - In **Promote release** (service approval path), there is no `build` job. Within GitHub's 30-day rerun window while the draft GitHub Release and its `github-pages.tar.gz` asset are intact, choose **Re-run all jobs** so **download** re-verifies the existing draft archive and regenerates the `github-pages` artifact without rebuilding the site.
  - In **Release** (GitHub environment approval or approval disabled), **Re-run all jobs** executes **build** again (rebuilding the site, replacing the draft release asset if the new build's digest differs, and re-running smoke tests and any approval wait). To avoid rebuilding an already-staged release, or once the 30-day rerun window has closed, [abandon the release](#abandon-the-release) and ship a newer version.

If the site itself has a defect in the tagged commit, or the staged archive is no longer available, [abandon the release](#abandon-the-release) and ship a newer version.

## Recover an infrastructure stall gate

When `infra-gate-<environment>` (or the post-approval `Re-check applied infrastructure before deploying` step inside a deploy workflow) fails because infrastructure has not yet been applied for the tagged commit:

1. Check the repository's infrastructure workflow runs on the default branch (for example **Terraform**). If a run is waiting for production approval, review and approve it; once it applies and runs `resume-stalled.sh <environment>`, it automatically re-runs the failed jobs of the stalled release run.
2. If the stall log reports `refs/intentional-release/infra-applying/<environment>` in `state: failed`, an earlier infrastructure apply failed or lost its runner mid-apply. A normal Terraform workflow retry returns `proceed=false` while a failed lease is held and will not supersede it automatically. Repair the environment through the fenced `--allow-supersede` path from a clean checkout of the intended commit `<commit>`:
   1. Confirm the original failing apply job has completely stopped in GitHub Actions and inspect live cloud state and Terraform state so no apply is still mutating `<environment>`.
   2. Acquire a repair lease superseding the failed lease and capture its new `lease-oid`:

      ```bash
      out="$(mktemp)"
      GITHUB_OUTPUT="$out" DEFAULT_BRANCH="<default-branch>" \
        bash .github/actions/intentional-release/infra/begin-apply.sh "<environment>" "<infra_path>" "<commit>" --allow-supersede
      repair_lease_oid="$(awk -F= '$1 == "lease-oid" { print $2 }' "$out")"
      ```

   3. Run `terraform apply` for `<environment>` at `<commit>` so live infrastructure matches `<commit>:<infra_path>`.
   4. Atomically record the applied marker and clear the repair lease with the new `repair_lease_oid`:

      ```bash
      DEFAULT_BRANCH="<default-branch>" \
        bash .github/actions/intentional-release/infra/record-applied.sh "<environment>" "<infra_path>" "<commit>" \
        --mode=applied --lease-oid "$repair_lease_oid"
      ```

   5. Trigger automatic resume of the stalled release (requires an authenticated `gh` session—confirm with `gh auth status` or set `GH_TOKEN`—and `GITHUB_REPOSITORY` set to `<owner>/<repo>`), or open the stalled **Release** / **Promote release** run in GitHub Actions and choose **Re-run failed jobs**:

      ```bash
      GITHUB_REPOSITORY="<owner>/<repo>" \
        bash .github/actions/intentional-release/infra/resume-stalled.sh "<environment>"
      ```

3. If a manual recovery confirms `terraform plan` has zero changes (and no lease is held), capture the current marker OID before planning (`expected_oid="$(git ls-remote origin "refs/intentional-release/infra/<environment>" | awk '{print $1}')"`) and record it with `--mode=zero-diff --expected-infra-oid="$expected_oid"` (passing an empty string if no marker existed), then trigger resume with `GITHUB_REPOSITORY="<owner>/<repo>" bash .github/actions/intentional-release/infra/resume-stalled.sh "<environment>"` (using an authenticated `gh` session) or click **Re-run failed jobs** on the stalled release run.
4. If automatic resume did not trigger after `refs/intentional-release/infra/<environment>` caught up (or if `<infra_path>` was missing from the tagged commit), open the stalled **Release** (or **Promote release**) run and choose **Re-run failed jobs**, or [abandon the release](#abandon-the-release) if the tagged commit itself must change.

## Recover an approval

With GitHub environment approval, a rejection fails the production deploy job for a deploy release, the rejected first-wave publish job (or fallback **Approve production** job) for a publish-only release, or a second-wave environment-gated publish job if rejected there. Within 30 days of the original **Release** run, choose **Re-run failed jobs** on that run to ask reviewers again for the same staged build. If GitHub expires the wait after 30 days, the rerun window has already closed. [Abandon the release](#abandon-the-release) and ship a newer version.

With service approval, waiting for a decision has no 30-day expiry. If the **Intentional Release** check reports a failed or unconfirmed promotion dispatch, look for **Promote release** at the version tag in **Actions** before pressing **Retry dispatch**. GitHub may have started the run even if the service did not get a confirmation. If it exists, follow that run and [retry any failed jobs there](#retry-the-failed-jobs). If no run started, choose **Retry dispatch** on the check. The promotion claim `refs/intentional-release/promote/<sha>`, where `<sha>` is the tagged commit, lets only one promotion run proceed for the release in flight.

## Abandon the release

If you decide to move on while a release is waiting or a retry is unavailable, abandon the release so later intents can ship.

- With GitHub environment approval, end a waiting **Release** run first. A required reviewer can reject the deployment, or someone with write access can cancel the run. Then run **Abandon release** by hand.
- With service approval, choose **Abandon** on the **Intentional Release** check when offered. This dispatches **Abandon release**. If the check reports an unconfirmed dispatch, look for the cleanup run in **Actions**. If dispatch failed or no run started, choose **Retry abandon** or run **Abandon release** by hand.

To abandon by hand, open **Actions** → **Abandon release** → **Run workflow**. Select the default branch and enter any version tag of the release in the **release** input, including a secondary tag from a release that carries several units. On the service path the workflow notifies the service, which can match the approval by the tag's commit. If a release attempt is still running, abandonment waits for it to finish.

Check the **Abandon release** workflow summary for confirmation. The workflow clears the in-flight branch for that release and starts **Version** to pick up pending intents. If the service notification fails, the workflow logs a warning and a fresh promotion cannot claim the release after the branch is cleared. The version tags, any draft, and anything already published stay in place. Deployed Workers keep serving and applied D1 migrations remain in place after abandonment. Ship a correction with a newer version. Leave the old **Release** and **Promote release** runs alone after abandonment, since GitHub can reuse successful jobs and resume publication if you rerun them.
