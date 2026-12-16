---
title: Run your workflows as release hooks
description: Make a workflow that starts on a version tag or a published GitHub Release, such as one that publishes your documentation, run as a step of each release.
kind: how-to
order: 2
---

GitHub starts no workflow for a tag a workflow pushes with its `GITHUB_TOKEN`, or for a GitHub Release it publishes with it. The release chain pushes the release's tags that way, and its publish workflow publishes the GitHub Release that way. So a workflow of your own that starts on a push of a version tag, or when a GitHub Release is published, such as one that publishes your documentation, does not start for the chain's releases.

Make it a release hook so it runs in each release that carries its release unit, once smoke tests pass and the targets it follows serve the release. A failed hook holds the release and the announcement. On the standalone chain, the hook is a job in the **Release** run. On the service chain, it has a step on the release check.

## Name the hook in the interview

The interview asks for each hook on one line:

> Name a workflow of this repository's own to run in each release as a release hook (empty to finish)

Write the hook's name, the workflow file under `.github/workflows/`, and the release unit whose releases it runs in. Then add, in this order and only if you need them:

- `follows=` and the publish targets the hook waits for, separated by commas. It waits for none when you name none.
- On the standalone chain, `tag-input=` and the name of the optional string input that receives the hook's own release unit tag. Use it when a repository has several units and the workflow needs its unit's tag.
- `permissions=` and the `GITHUB_TOKEN` permissions its workflow needs, as `scope:level` separated by commas. `id-token` takes `write` or `none`, and `models` `read` or `none`. It gets `contents:read` when you name none.
- `secrets=` and the repository and organization secrets its workflow reads, separated by commas. A secret's name cannot start with `GITHUB_`, which GitHub reserves. It gets none when you name none.

Name each target, each scope and each secret once.

The workflow can be any of yours except a workflow of the release chain or a `run-<hook>.yml` the template writes for a hook. For example, Intentional's docs workflow serves two release units, and passes two secrets on to the docs publisher it calls, so it is the workflow of two hooks:

```text
docs publish-docs.yml intentional-docs follows=github-release secrets=WYRD_TOOLS_DOCS_PUBLISHER_APP_ID,WYRD_TOOLS_DOCS_PUBLISHER_PRIVATE_KEY
product-page publish-docs.yml intentional follows=github-release secrets=WYRD_TOOLS_DOCS_PUBLISHER_APP_ID,WYRD_TOOLS_DOCS_PUBLISHER_PRIVATE_KEY
```

The template names each hook in the plan and lists the changes to make in its workflow. On the standalone chain, `release.yml` calls the workflow directly. The service chain generates a `run-<hook>.yml` for each hook and dispatches it at the hook's unit tag. A hook waits for each target it follows that is in the release: in a release that carries only `intentional-docs`, there is no GitHub Release, and `docs` starts once publishing may start. A hook whose workflow needs a target that a release can leave out does its work without it in such a release.

## Change the hook's workflow

Change each hook's workflow in five ways:

1. Add `workflow_call` to its `on:` key, with no required input.
2. Remove every trigger that starts it on a tag push, a tag's creation or a GitHub Release: a `push` without a filter, one with `tags` or `tags-ignore`, or one with no `branches` filter, `create`, and `release`. A `push` that also serves branches keeps them with a `branches` filter. Its other triggers, such as a `workflow_dispatch` for a run by hand, stay.
3. Make every check of the event accept the hook's run, whose `github.event_name` is `workflow_dispatch`. A check of `github.event_name == 'push'`, `github.event_name == 'release'` or `github.event.action == 'published'` would skip its job, and the hook's step would succeed with no work done. An event guard that checks for a tag with `startsWith(github.ref, 'refs/tags/')` still works.
4. Read the commit from `github.sha` and the tag from `github.ref_name` or the [standalone hook's tag input](#pass-a-unit-tag-to-a-standalone-hook). A hook that reads the GitHub Release follows `github-release`, so the release is public when it runs. Look it up by the tag of the GitHub Release target's unit, using `gh release view` with that tag.
5. Declare under `workflow_call`'s `secrets:` key each repository or organization secret it reads, and name the same secrets in the hook's `secrets=`. `release.yml` on the standalone chain or `run-<hook>.yml` on the service chain passes your workflow those secrets by name, so a secret it reads that the hook does not name is empty. GitHub documents a call that passes a secret the workflow does not declare as an error, and actionlint reports one. A job that names an environment still reads that environment's secrets, and a reusable workflow your workflow calls in turn still receives only the secrets you pass it.

Intentional's `publish-docs.yml` changes like this:

```diff
 on:
-  workflow_run: # zizmor: ignore[dangerous-triggers]
-    workflows: [ Release ]
-    types: [ completed ]
-  push:
-    tags:
-      - "intentional-docs@*"
+  workflow_call:
+    secrets:
+      WYRD_TOOLS_DOCS_PUBLISHER_APP_ID:
+        required: true
+      WYRD_TOOLS_DOCS_PUBLISHER_PRIVATE_KEY:
+        required: true
   workflow_dispatch:
     inputs:
       ref:
@@
   publish:
     name: Publish to wyrd.foo
-    if: >-
-      github.event_name != 'workflow_run' ||
-      (github.event.workflow_run.conclusion == 'success' &&
-      github.event.workflow_run.event == 'push' &&
-      github.event.workflow_run.head_repository.full_name == github.repository)
     permissions:
       contents: read
     uses: wyrd-company/wyrd.foo/.github/workflows/publish-docs.yml@v2
     with:
-      ref: ${{ inputs.ref || github.event.workflow_run.head_branch || github.ref_name }}
+      ref: ${{ inputs.ref || github.ref_name }}
```

A workflow that starts when a GitHub Release is published, and reads it from the event, changes the same way, and its hook runs in the GitHub Release's release unit, follows `github-release` and names `permissions=contents:write`:

```diff
 on:
-  release:
-    types: [published]
+  workflow_call:
 jobs:
   attach:
-    if: github.event.action == 'published'
     runs-on: ubuntu-latest
     permissions:
       contents: write
     steps:
       - env:
           GH_TOKEN: ${{ github.token }}
-          TAG: ${{ github.event.release.tag_name }}
+          TAG: ${{ github.ref_name }}
         run: gh release download "$TAG" --repo "$GITHUB_REPOSITORY" --pattern '*.tar.gz'
```

On the standalone chain, all hooks run under `release.yml`. In each hook, `github.workflow` is `Release`, `github.event.inputs` holds the dispatch's `release` and `plan`, and `inputs` holds the values passed to your workflow's `workflow_call` inputs, such as the hook's tag input. A concurrency group keyed only on `github.workflow` is shared by every hook that uses that key. Include a hook-specific value if you want the hooks to run independently. [GitHub's reusable workflow context](https://docs.github.com/en/actions/reference/workflows-and-actions/reusing-workflow-configurations#limitations-of-reusable-workflows)

If a standalone hook requests a permission that its `permissions=` answer does not grant, GitHub ends the entire **Release** run with the conclusion `startup_failure`. No jobs start, so nothing builds or publishes. GitHub cannot retry the run. Fix the hook configuration, then [abandon the release](recover-standalone.md#abandon-the-release) and ship a newer version.

On the service chain, `github.workflow` is the name declared in `run-<hook>.yml`. Both `inputs` and `github.event.inputs` hold the chain's `release` and `step`, so an input named `release` or `step` reads the chain's value. If the hook asks for a permission its line does not grant, GitHub ends the run as `startup_failure` and shows the cause on the run's page.

## When the chain refuses a hook

Before it tags a release, `version.yml` checks each hook's workflow at the commit it tags. It refuses a hook that omits `workflow_call`, declares a required input, or starts on a tag push, a tag's creation or a GitHub Release.

On the standalone chain, the cut also refuses these calls:

- A hook names `tag-input=` but the called workflow lacks a matching string input under `workflow_call.inputs`.
- A hook passes an undeclared secret or omits a required one.
- The release calls more than 50 distinct reusable workflows, or a chain of calls exceeds ten workflow levels including `release.yml`.

The cut's log tells you what to change.

- On the default branch route, it checks the version commit before it pushes the commit and its tags together, so a refused hook lands nothing. Fix the workflow on the default branch, and the next cut releases.
- On the release pull request route, each rebuild of `intentional-release/next` checks the release pull request. A refused hook puts the problem at the top of the pull request's description and fails the run, but does not block the merge. Once the pull request has merged, `version.yml` refuses to tag a landed commit whose hook is refused, every time it runs. Land the fix with an intent for a release unit the release carries, so the next run folds it into the waiting release, then merge the release pull request again:

```console
intentional add --release-unit app:patch --message "Run the docs workflow in each release."
```

For every other workflow that starts on a tag push, a tag's creation or a GitHub Release, `version.yml` writes a warning to its job summary, and continues the cut.

## Pass a unit tag to a standalone hook

On the standalone chain, `github.ref_name` is the **Release** run's tag. A release that carries several units can have a different tag for each unit. Add `tag-input=ref` to the hook answer, after `follows=` if present, and declare `ref` as an optional string in the called workflow:

```yaml
on:
  workflow_call:
    inputs:
      ref:
        type: string
        required: false
```

Read `inputs.ref` for the hook's tag. For a workflow that also supports manual runs, `${{ inputs.ref || github.ref_name }}` can fall back to the run's tag when no ref was passed. Use `github.sha` for the release commit. Before tagging, the cut checks that each secret named by the hook is declared under `workflow_call.secrets` and that the hook supplies every required secret.

## Run hooks side by side

The hooks of one release can run at the same time. The standalone chain holds the next release until the current one ends. On the service chain, hooks for different units can overlap across releases, and releases of one unit stay in order. When two hooks reach one destination through one concurrency group, as Intentional's two hooks do through the docs publisher, set `queue: max` on that group: by default GitHub keeps one run waiting in a group and cancels it when another arrives, which fails that hook's step until Retry runs it again.

## Retry a hook

On the standalone chain, [retry failed jobs in the **Release** run](recover-standalone.md#retry-the-failed-jobs).

On the service chain, press **Retry** on the release check. When Retry reuses the hook's `run-<hook>.yml` run, it re-runs every job of it, so its `verify` job asks Intentional Release again in the same attempt as the hook's work. When that run never started or can no longer be re-run, Retry starts a new one. Don't start `run-<hook>.yml` by hand or re-run it directly in GitHub: that run does not do the hook's work. A run whose `verify` job asks Intentional Release again is refused and points you to the release check. When `verify` passed and the hook failed, a re-run of only the failed jobs keeps the earlier `verify` result and skips the hook job without saying why.
