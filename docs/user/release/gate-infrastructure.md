---
title: Gate deployments behind infrastructure changes
description: Stall release deployments until repository-owned infrastructure changes apply for each environment, then resume automatically.
kind: how-to
order: 6
early-preview: true
---

Use the pre-deploy infrastructure stall gate in `release-chain` when your repository owns its cloud infrastructure beside its application code (for example, Terraform configuration under `infra/`) and an application or site deployment must not run until the tagged commit's infrastructure tree has been applied for each target environment.

The gate is available whenever your repository configures a deploy target (`cloudflare-worker`, `cloudflare-static-assets` or `github-pages`).

## Answer the infrastructure gate questions

[Run the template interview](adopt.md#run-the-interview) (or [update the template with `--reanswer`](adopt.md#update-the-template)) and answer Yes to **Gate deployments behind infrastructure changes?**

| Interview question | What to enter |
| --- | --- |
| Which directory holds the infrastructure configuration, relative to the repository root? (`infra_path`) | Enter the repository-relative path whose Git tree SHA tracks infrastructure state. The default is `infra`. |
| Which workflow file applies infrastructure changes on the default branch? (`infra_workflow`) | Enter the workflow filename under `.github/workflows/`, such as `terraform.yml`. The chain dispatches this workflow after a release ends or is abandoned whenever newer infrastructure changes are waiting on the default branch. |

## Configure the wakeup workflow's dispatch inputs

When `end.sh` or `abandon.yml` wakes `infra_workflow` on the default branch, it sends a GitHub `workflow_dispatch` request with two inputs: `environment=all` and `action=apply`. Declare both inputs under `on.workflow_dispatch.inputs` in your infrastructure workflow so GitHub accepts the dispatch:

```yaml
on:
  workflow_dispatch:
    inputs:
      environment:
        description: Target environment (all, or one configured environment)
        required: false
        type: string
        default: all
      action:
        description: Plan only or apply changes
        required: false
        type: choice
        default: plan
        options:
          - plan
          - apply
```

If your workflow omits either input, GitHub rejects the dispatch and leaves the deferred infrastructure change pending.

## How the gate coordinates with your infrastructure workflow

The gate tracks applied infrastructure per environment through two custom Git refs outside branch protection rules:

- `refs/intentional-release/infra/<environment>` stores an orphan commit recording `commit`, `infra_path`, `tree`, `mode`, `recorded_at`, `run_id` and `run_url` for the last infrastructure tree applied to `<environment>`.
- `refs/intentional-release/infra-applying/<environment>` holds an active apply lease (`state: applying`) while an infrastructure run is mutating `<environment>`, or a `state: failed` marker if an apply failed or lost its runner mid-apply.

The template writes reusable helper scripts under `.github/actions/intentional-release/infra/` for your infrastructure workflow to call. Observe these workflow prerequisites in every job that invokes them:

- **Full checkout history (`fetch-depth: 0`):** Every job calling `begin-apply.sh`, `check-in-flight.sh` or `record-applied.sh` must check out with `actions/checkout` `fetch-depth: 0` (and must not truncate history with a `--depth=1` fetch) so `infra_detect_release` has the first-parent history needed to detect a landed, untagged release commit behind a newer infrastructure push.
- **GitHub token (`GH_TOKEN: ${{ github.token }}`):** Pass `GH_TOKEN: ${{ github.token }}` in the environment of every job calling `begin-apply.sh`, `check-in-flight.sh`, `record-applied.sh` or `resume-stalled.sh` so Git remote operations and `gh api` resume calls authenticate cleanly.
- **Default branch (`DEFAULT_BRANCH`):** Always pass `DEFAULT_BRANCH` set to your repository's default branch name (for example `main`) when invoking `begin-apply.sh`, `check-in-flight.sh` and `record-applied.sh`.
- **Always-run recorder job (`if: always()`):** Configure your dedicated recorder job with `needs: [plan, begin-apply, apply]` and `if: always() && (needs.plan.outputs.exit-code == '0' || needs.begin-apply.outputs.lease-oid != '')` so it still executes after a failed, skipped, or drifted apply and records `--mode=applied`, `--mode=release-lease`, or fail-closed `--mode=mark-failed`.

1. **Before planning (capture the pre-plan marker for zero-diff fencing):** Read the current marker OID before running `terraform plan`:

   ```bash
   expected_infra_oid="$(git ls-remote origin "refs/intentional-release/infra/${ENVIRONMENT}" | awk '{print $1}')"
   ```

   Keep `expected_infra_oid` (empty string when no marker exists yet) in job outputs so a zero-diff plan passes it to `record-applied.sh --mode=zero-diff --expected-infra-oid="$EXPECTED_INFRA_OID"`.
2. **Before acquiring cloud write credentials (`begin-apply.sh`):** Run `DEFAULT_BRANCH="<default-branch>" bash .github/actions/intentional-release/infra/begin-apply.sh "$ENVIRONMENT" "$INFRA_PATH" "$COMMIT" --ci` in a caller job with `contents: write` and `actions: write`. Under `--ci`, the helper acquires `refs/intentional-release/infra-applying/<environment>` atomically and checks for a conflicting in-flight or untagged landed release; if it defers, it releases its lease, writes `proceed=false` and `lease-oid=` to `$GITHUB_OUTPUT`, and exits `0`. Gate the downstream apply job on `needs.<begin-job>.outputs.proceed == 'true'` so it never runs when `begin-apply.sh` deferred.
3. **Inside the apply job immediately before mutating cloud resources (`check-in-flight.sh`):** Run `check-in-flight.sh` with `--ci` and inspect its `conflict` output before running `terraform apply` (under `--ci`, the helper writes `conflict=true` and exits `0` when a conflicting release appeared while waiting for approval):

   ```bash
   check_out="$RUNNER_TEMP/check-in-flight.out"
   : >"$check_out"
   GITHUB_OUTPUT="$check_out" DEFAULT_BRANCH="$DEFAULT_BRANCH" \
     bash .github/actions/intentional-release/infra/check-in-flight.sh \
     "$INFRA_PATH" "$COMMIT" --environment "$ENVIRONMENT" --lease-oid "$LEASE_OID" --ci
   if grep -qx 'conflict=true' "$check_out"; then
     echo "apply-started=false" >>"$GITHUB_OUTPUT"
     echo "applied=false" >>"$GITHUB_OUTPUT"
     echo "outcome=deferred" >>"$GITHUB_OUTPUT"
     exit 0
   fi
   ```

4. **After apply or a zero-diff plan (`record-applied.sh` and `resume-stalled.sh`):** Run `record-applied.sh` in a separate caller job with `contents: write` and `actions: write` and `DEFAULT_BRANCH` set:
   - `--mode=applied --lease-oid "$LEASE_OID"` atomically advances `refs/intentional-release/infra/<environment>` and deletes the lease.
   - `--mode=zero-diff --expected-infra-oid="$EXPECTED_INFRA_OID"` advances the marker without a lease when `terraform plan` reports no changes; `--expected-infra-oid` is required (pass an empty string when no marker existed before planning) so a stale zero-diff plan cannot overwrite a newer apply.
   - `--mode=release-lease --lease-oid "$LEASE_OID"` clears the lease without moving the applied marker when an apply was cleanly skipped, rejected or deferred before mutating.
   - `--mode=mark-failed --lease-oid "$LEASE_OID"` marks the lease `state: failed` and fails closed when apply errored or its outcome is uncertain.

   Follow every successful marker update or lease release with `bash .github/actions/intentional-release/infra/resume-stalled.sh "$ENVIRONMENT"` to wake any release stalled on `<environment>`'s infrastructure gate.

## What happens during a release

Before deploying to `<environment>`, **Release** (and **Promote release** for production on the service approval path) runs `infra-gate-<environment>`:

- The gate resolves `<infra_path>` as a Git tree inside the tagged commit. If `<infra_path>` is missing from the tagged commit, the gate fails closed before checking the marker; to recover, [abandon the release](recover-standalone.md#abandon-the-release), restore `<infra_path>` (or [update the template with `--reanswer`](adopt.md#update-the-template) via `toha apply gh:wyrd-company/intentional-release#templates/release-chain . --update --reanswer` to change `infra_gate` or `infra_path`), and cut a new release.
- If `refs/intentional-release/infra-applying/<environment>` is absent and `refs/intentional-release/infra/<environment>` already records the tagged commit's `<infra_path>` tree SHA, the gate passes and deployment proceeds.
- If an infrastructure apply is in flight, the applied marker is behind the tagged commit's `<infra_path>` tree, or the lease is marked `failed`, `infra-gate-<environment>` stalls cleanly by failing that job. Because the deploy workflow also re-checks `refs/intentional-release/infra/<environment>` after approval and before mutating cloud resources, a release cannot slip past an unapplied or failed infrastructure change while waiting for human approval.
- Once your infrastructure workflow applies the commit and runs `resume-stalled.sh <environment>`, the helper verifies that the owning release run failed on `<environment>`'s infrastructure check (never retrying ordinary deployment failures or another environment's failure) and triggers **Re-run failed jobs** automatically without rebuilding staged artifacts.
- When a release finishes (`end.sh`) or is abandoned (`abandon.yml`), the chain checks whether the default branch's `<infra_path>` tree differs from any environment's applied marker and dispatches `infra_workflow` (`environment=all`, `action=apply`) automatically so deferred infrastructure pushes run without manual intervention.

If a release remains stalled or an infrastructure lease is marked `failed`, follow [Recover an infrastructure stall gate](recover-standalone.md#recover-an-infrastructure-stall-gate).
