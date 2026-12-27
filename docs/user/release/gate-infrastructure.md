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
| Which directory holds the infrastructure configuration, relative to the repository root? | Enter the repository-relative path whose Git tree SHA tracks infrastructure state. The default is `infra`. |
| Which workflow file applies infrastructure changes on the default branch? | Enter the workflow filename under `.github/workflows/`, such as `terraform.yml`. The chain dispatches this workflow after a release ends or is abandoned whenever newer infrastructure changes are waiting on the default branch. |

## How the gate coordinates with your infrastructure workflow

The gate tracks applied infrastructure per environment through two custom Git refs outside branch protection rules:

- `refs/intentional-release/infra/<environment>` records the JSON marker (`commit`, `infra_tree`, `applied_at`) for the last infrastructure tree applied to `<environment>`.
- `refs/intentional-release/infra-applying/<environment>` holds an active apply lease while an infrastructure run is mutating `<environment>`, or a `state: "failed"` marker if an apply failed or lost its runner mid-apply.

The template writes reusable helper scripts under `.github/actions/intentional-release/infra/` for your infrastructure workflow to call:

1. **Before acquiring cloud write credentials (`begin-apply.sh`):** Run `begin-apply.sh <environment> <infra_path> <commit> --ci` in a caller job with `contents: write` and `actions: write`. The helper acquires `refs/intentional-release/infra-applying/<environment>` atomically and checks whether a release is already in flight or an untagged release commit has landed on the default branch. If a conflicting release holds `<environment>`, it releases its lease and defers (`proceed=false`) so the release finishes first.
2. **Inside the apply job before mutating cloud resources (`check-in-flight.sh`):** Run `check-in-flight.sh <infra_path> <commit> --environment <environment> --lease-oid <oid> --ci` immediately before running `terraform apply`. If a conflicting release appeared while waiting for approval, the apply defers cleanly before mutating any resource.
3. **After apply or a zero-diff plan (`record-applied.sh` and `resume-stalled.sh`):** Run `record-applied.sh` in a separate caller job with `contents: write` and `actions: write` using `--mode=applied --lease-oid <oid>` (atomically advances `refs/intentional-release/infra/<environment>` and clears the lease), `--mode=zero-diff --expected-infra-oid <oid>` (advances the marker without a lease when `terraform plan` reports no changes), `--mode=release-lease --lease-oid <oid>` (clears the lease without moving the applied marker when an apply was cleanly skipped, rejected or deferred before mutating), or `--mode=mark-failed --lease-oid <oid>` (fails closed when apply errored or its outcome is uncertain). Follow every successful marker update or lease release with `resume-stalled.sh <environment>` to wake any stalled release automatically.

## What happens during a release

Before deploying to `<environment>`, **Release** (and **Promote release** for production on the service approval path) runs `infra-gate-<environment>`:

- If `refs/intentional-release/infra-applying/<environment>` is absent and `refs/intentional-release/infra/<environment>` already records the tagged commit's `<infra_path>` tree SHA (or the tagged commit has no `<infra_path>` directory), the gate passes and deployment proceeds.
- If an infrastructure apply is in flight, the applied marker is behind the tagged commit's `<infra_path>` tree, or the lease is marked `failed`, `infra-gate-<environment>` stalls cleanly by failing that job. Because the deploy workflow also re-checks `refs/intentional-release/infra/<environment>` after approval and before mutating cloud resources, a release cannot slip past an unapplied or failed infrastructure change while waiting for human approval.
- Once your infrastructure workflow applies the commit and runs `resume-stalled.sh <environment>`, the helper automatically re-runs the failed jobs of the stalled release run, which resumes from `infra-gate-<environment>` without rebuilding staged artifacts.
- When a release finishes (`end.sh`) or is abandoned (`abandon.yml`), the chain checks whether the default branch's `<infra_path>` tree differs from any environment's applied marker and dispatches `infra_workflow` automatically so deferred infrastructure pushes run without manual intervention.

If a release remains stalled or an infrastructure lease is marked `failed`, follow [Recover an infrastructure stall gate](recover-standalone.md#recover-an-infrastructure-stall-gate).
