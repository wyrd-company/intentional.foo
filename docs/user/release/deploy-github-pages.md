---
title: Deploy to GitHub Pages
description: Build a static site once from the tagged commit, optionally smoke test it locally and deploy it to GitHub Pages.
kind: how-to
order: 5
early-preview: true
---

Use the `github-pages` deploy target in `release-chain` to deploy a static site from a tagged release to GitHub Pages. Start with a repository that has a release unit for the site and meets the prerequisites in [Adopt a repository](adopt.md#before-you-start). GitHub Pages deployments run in the `github-pages` environment, which GitHub Actions requires for `actions/deploy-pages`.

## Answer the deployment questions

[Run the template interview](adopt.md#run-the-interview) and select `github-pages` for **Which deployment target does this release deploy?** The answer is separate from the list of publish targets. If you already use the chain, [update the template with `--reanswer`](adopt.md#update-the-template) to add GitHub Pages.

| Interview question | What to enter |
| --- | --- |
| Which release unit deploys to GitHub Pages? (`github_pages_unit`) | Choose the site's release unit when the repository has several units. The interview uses the only unit in a single-unit repository. |
| Which action builds the static site for GitHub Pages? (`github_pages_build`) | Enter a composite action, such as `./.github/actions/build-site`. The action is required and writes the built site into `output-directory`. |
| Which action smoke tests the staged GitHub Pages archive locally before deployment? (empty for none) (`github_pages_smoke`) | Enter a composite action, such as `./.github/actions/smoke-site`, to inspect the extracted site before approval and deployment. Leave empty to skip local smoke tests. |
| Which action verifies the live GitHub Pages site after the built-in HTTP 2xx check? (empty for none) (`github_pages_verify`) | Enter a composite action, such as `./.github/actions/verify-site`, to check specific routes or response bodies after deployment. Leave empty to use the built-in HTTP 2xx check alone. |

To hold production deployment for human acceptance, answer Yes to **Require human approval before production deployment or publishing?** Then choose the [approval path](adopt.md#set-up-approval) for your repository. With `github-environment` approval, `github-pages` is the approval environment.

If your site depends on repository-owned infrastructure changes (such as DNS records or custom-domain configuration in `infra/`), answer Yes to **Gate deployments behind infrastructure changes?** and follow [Gate deployments behind infrastructure changes](gate-infrastructure.md).

## Enable GitHub Pages and configure the environment

1. In the repository's **Settings** → **Pages**, set **Build and deployment** → **Source** to **GitHub Actions**.
2. In **Settings** → **Environments**, open or create the `github-pages` environment.
3. Under **Deployment branches and tags**, allow the release dispatch tags. In a repository with several release units, the dispatch tag can belong to another unit, so allow those tags as well.
4. With `github-environment` approval, add at least one **Required reviewer** on `github-pages` and clear **Allow administrators to bypass configured protection rules** (`can_admins_bypass: false`). With `service` approval or approval disabled, leave required reviewers unset on `github-pages`.

Commit the rendered workflows and your actions, retire competing GitHub Pages workflows, and keep [artifact and log retention](adopt.md#commit-and-set-up) at 30 days or more.

## Write the site actions

### Build action (required)

`build.yml` runs your build action in a checkout of the tagged commit with zero deployment credentials and passes `output-directory` and `tag`. Write the static files directly into `output-directory`:

```yaml
name: Build GitHub Pages site
description: Build the static site into output-directory for GitHub Pages.
inputs:
  output-directory:
    description: Empty directory for the built static site
    required: true
  tag:
    description: Release unit tag
    required: true
runs:
  using: composite
  steps:
    - shell: bash
      env:
        OUTPUT_DIR: ${{ inputs.output-directory }}
        TAG: ${{ inputs.tag }}
      run: |
        npm ci
        npm run build
        cp -R dist/. "$OUTPUT_DIR"/
        printf '%s\n' "$TAG" > "$OUTPUT_DIR/version.txt"
```

After your build action completes, the chain packs `output-directory` into a deterministic tar archive (`github-pages.tar.gz`) and stages it on the draft GitHub Release with its SHA-256 digest. Packing refuses an empty directory, symlinks, hardlinks, device or special files, and path-traversal entries, and extraction enforces the same checks before smoke testing and deployment. The chain strips the staged archive before the GitHub Release becomes public.

### Local smoke test action (optional)

When you name a smoke action, `smoke.yml` downloads and verifies the staged archive digest, extracts the site into a clean directory, and calls your action with `site-directory` and `tag` before approval and deployment:

```yaml
name: Smoke test GitHub Pages site
description: Verify expected files exist in the built static site.
inputs:
  site-directory:
    description: Directory holding the extracted static site
    required: true
  tag:
    description: Release unit tag
    required: true
runs:
  using: composite
  steps:
    - shell: bash
      env:
        SITE_DIR: ${{ inputs.site-directory }}
        TAG: ${{ inputs.tag }}
      run: |
        test -f "$SITE_DIR/index.html"
        grep -Fx "$TAG" "$SITE_DIR/version.txt"
```

### Live verification action (optional)

After `actions/deploy-pages` publishes the site, `deploy-github-pages.yml` runs a separate `verify` job with no deployment credentials. It first polls the published `page_url` until it returns HTTP 2xx (within a strict two-minute wall-clock deadline). If you named a live verification action (`github_pages_verify`), the job runs it next with `page-url` and `tag`:

```yaml
name: Verify GitHub Pages site
description: Check that the live GitHub Pages site serves the expected release tag.
inputs:
  page-url:
    description: Published GitHub Pages URL
    required: true
  tag:
    description: Release unit tag
    required: true
runs:
  using: composite
  steps:
    - shell: bash
      env:
        SITE_URL: ${{ inputs.page-url }}
        TAG: ${{ inputs.tag }}
      run: |
        body="$(curl --silent --show-error --fail --max-time 20 "${SITE_URL%/}/version.txt")"
        test "$body" = "$TAG"
```

## Accept and verify the release

When a release carries the site's release unit, open its **Release** run in GitHub Actions and check that the build and any local smoke tests passed. With approval enabled, [approve the release](release-chain.md#release-approval) in GitHub's **Review deployments** on `github-pages` or on the **Intentional Release** check, depending on your approval path. Confirm that `deploy-github-pages` finishes both deployment and live verification.

If deployment or verification fails, [recover the GitHub Pages deployment](recover-standalone.md#recover-a-github-pages-deployment).
