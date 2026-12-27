---
title: Deploy a Cloudflare Worker
description: Build a Worker once per environment, verify it in staging and deploy it to production.
kind: how-to
order: 4
early-preview: true
---

Use the `cloudflare-worker` deploy target in `release-chain` to deploy a module or Rust/WebAssembly Cloudflare Worker, or `cloudflare-static-assets` to deploy a [static site](#deploy-a-static-site), such as one Astro builds. Start with a repository that has a release unit for the Worker and meets the prerequisites in [Adopt a repository](adopt.md#before-you-start). Your GitHub plan must support [environment secrets for your repository's visibility](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments).

## Answer the deployment questions

[Run the template interview](adopt.md#run-the-interview) and select `cloudflare-worker` or `cloudflare-static-assets` for **Which deployment target does this release deploy?** (`deploy_target`). The answer is separate from the list of publish targets. If you already use the chain, [update the template with `--reanswer`](adopt.md#update-the-template) to add or change the deploy target. Repositories upgrading from `release-chain` 0.5.x with `cloudflare_worker: true` migrate automatically to `deploy_target: cloudflare-worker` when you [update the template](adopt.md#update-the-template) with `toha apply gh:wyrd-company/intentional-release#templates/release-chain . --update`.

| Interview question | What to enter |
| --- | --- |
| Which release unit deploys the Worker? | Choose the Worker unit when the repository has several units. The interview uses the only unit in a single-unit repository. |
| Where is the Worker's Wrangler configuration, relative to the repository root? | Enter a path such as `apps/api/wrangler.jsonc`. The default is `wrangler.json`. The file can be `wrangler.json`, `wrangler.jsonc` or `wrangler.toml`. |
| Which environments should receive the Worker, in order, ending with production? | Enter space-separated names. The default is `staging production`. Name at least one environment before `production`. Use each name once, starting with a lowercase letter followed by up to 62 lowercase letters, digits or hyphens. |
| Which action prepares dependencies and assets before Wrangler bundles the Worker? (empty for none) | Enter a composite action if you need to install dependencies or prepare assets before bundling. The action receives `environment` and the Worker unit's release `tag`. Leave the answer empty if Wrangler can build from the checkout. |
| Which action verifies the live Worker after deployment? | Enter a composite action, such as `./.github/actions/verify-worker`. The action is required. |
| Which D1 bindings need migrations before upload, separated by spaces in migration order? (empty for none) | Enter each binding name once, in the order to migrate it. Leave this empty to skip D1 migrations. |

To hold production for human acceptance, answer Yes to **Require human approval before production deployment or publishing?** Then choose the [approval path](adopt.md#set-up-approval) for your repository.

## Configure the Worker

1. Commit the Wrangler file. Give every destination an `env.<name>` section with its own explicit, distinct Worker `name`. Define the bindings and settings each environment needs. Wrangler can manage routes and custom domains. Provision the resources the Worker uses separately, including any resources you manage with Terraform.
2. Create runtime secrets in [Cloudflare Secrets Store](https://developers.cloudflare.com/secrets-store/) and add the corresponding Secrets Store bindings to each environment in the Wrangler file. The deploy workflow leaves runtime secrets in Secrets Store.
3. If you named D1 bindings for migration, declare each in `d1_databases` in every destination and set its `database_id`. Commit its migration files in `migrations` or the binding's `migrations_dir`, relative to the Wrangler file. The chain applies pending migrations in the order you entered before uploading the Worker. Keep migrations compatible with the Worker that is still serving traffic.

Wrangler bundles the Worker for each environment using the original configuration, so a custom `build.command` runs at build time without the deploy token. The chain stages the bundle with a deployment copy of the config. It strips `build` from the top level and every environment in that copy, then deploys with `--no-bundle`. Keep dependency installation, code generation and asset preparation in the build.

If your Worker depends on repository-owned infrastructure (such as Terraform custom domains, D1 databases or R2 buckets under `infra/`), answer Yes to **Gate deployments behind infrastructure changes?** and follow [Gate deployments behind infrastructure changes](gate-infrastructure.md).

## Deploy a Rust or WebAssembly Worker

Workers built with Rust and `wasm-bindgen --target web` (such as `workers-rs` / `worker-build` projects) compile to a JavaScript entrypoint beside one or more `.wasm` sidecar modules. Select `cloudflare-worker` for `deploy_target`, run the Rust and WASM build inside your Worker preparation action (so compilation happens in `build.yml` with zero Cloudflare deploy credentials), and keep `find_additional_modules` enabled (`true`) in your Wrangler configuration so Wrangler discovers and packages every statically imported `.wasm` sidecar when bundling. The staged bundle carries the entrypoint and every `.wasm` sidecar together, and `deploy-cloudflare-worker.yml` uploads the complete bundle with `--no-bundle` without re-running Cargo or `worker-build`.

## Deploy a static site

Cloudflare serves a static site as a Worker that has only files. Select `cloudflare-static-assets` for **Which deployment target does this release deploy?** and give the site a Wrangler file that names the built files in `assets.directory` and has no `main`. For an Astro site:

```json
{
  "compatibility_date": "2026-12-01",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "404-page"
  },
  "env": {
    "staging": {
      "name": "example-site-staging",
      "routes": [{ "pattern": "staging.example.com", "custom_domain": true }]
    },
    "production": {
      "name": "example-site",
      "routes": [{ "pattern": "example.com", "custom_domain": true }]
    }
  }
}
```

`not_found_handling` serves the site's own `404.html` for a missing page. Files named `_headers` and `_redirects` in the built site work as they do on Cloudflare Pages.

Name an action that builds the site for **Which action prepares dependencies and assets before Wrangler bundles the Worker?** Have it write the `tag` input into a file the site serves, so that the verification action can tell which release is live:

```yaml
name: Build the site
description: Build the Astro site into dist/ with the release's tag in dist/version.txt.
inputs:
  environment:
    description: Deployment environment
    required: true
  tag:
    description: Release tag
    required: true
runs:
  using: composite
  steps:
    - shell: bash
      env:
        TAG: ${{ inputs.tag }}
      run: |
        npm ci
        npm run build
        printf '%s\n' "$TAG" > dist/version.txt
```

In the [verification action](#write-the-live-verification-action), request `/version.txt` and compare it with `tag`. Retry for about five minutes, because a new custom domain needs time for DNS and TLS.

A Worker's custom domain must be in a zone that Cloudflare manages, in the account the deploy token is for. Cloudflare Pages can serve a subdomain whose DNS is elsewhere, but a Worker cannot, so move that domain's DNS to Cloudflare first.

If Cloudflare Pages already serves a domain in such a zone, the first production deployment replaces the domain's DNS record and the Worker takes over. Keep the Pages project until you have checked the live site, so you can move the domain back. [Cloudflare's migration guide](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/) lists the differences between Pages and Workers.

## Set up GitHub environments

1. In the repository's **Settings** → **Environments**, create an environment with the same name as each destination in the interview.
2. Add `CLOUDFLARE_API_TOKEN` as an environment secret and `CLOUDFLARE_ACCOUNT_ID` as an environment variable in each. Scope the token to the account for that destination. Grant **Workers Scripts Write** and access to read deployment and version status, plus **Account › Secrets Store › Edit** if the Worker binds Secrets Store secrets, and the D1, route and custom domain permissions your configuration requires.
3. Under **Deployment branches and tags**, allow the release dispatch tags in every environment. In a repository with several release units, the dispatch tag can belong to another unit. Include those tags in your rules too.
4. Leave required reviewers unset for pre-production. With GitHub environment approval, [set up reviewers and disable administrator bypass](adopt.md#set-up-approval) on `production`. With the service path or approval disabled, leave required reviewers unset on `production` too.

Commit the rendered workflows and your actions, retire competing deploy workflows, and keep artifact and log retention at 30 days or more. If you use Renovate, [extend the generated preset](adopt.md#renovate) so the template manages the Wrangler toolchain and the Node.js version.

## Write the live verification action

The chain runs your verifier in a separate job without the deploy token. It supplies `environment`, the Worker unit's release `tag` and the active Cloudflare `version-id`. Choose the endpoint using `environment` and fail the action if the response is unexpected. The following `action.yml` checks for HTTP 200. Replace the URLs and add an assertion for the behavior your release needs to verify. Add a URL for every environment you named.

```yaml
name: Verify Worker
description: Check the live health endpoint for the deployment environment.
inputs:
  environment:
    description: Deployment environment
    required: true
  tag:
    description: Worker release unit tag
    required: true
  version-id:
    description: Active Cloudflare Worker version ID
    required: true
runs:
  using: composite
  steps:
    - shell: bash
      env:
        ENVIRONMENT: ${{ inputs.environment }}
        TAG: ${{ inputs.tag }}
        VERSION_ID: ${{ inputs.version-id }}
      run: |
        case "$ENVIRONMENT" in
          staging) url=https://staging.example.com/health ;;
          production) url=https://api.example.com/health ;;
          *) printf 'Unknown environment %s\n' "$ENVIRONMENT" >&2; exit 1 ;;
        esac
        printf 'Checking %s at %s (Cloudflare version %s)\n' "$TAG" "$url" "$VERSION_ID"
        status=$(curl --silent --show-error --max-time 20 --output /dev/null --write-out '%{http_code}' "$url")
        if [[ "$status" != 200 ]]; then
          printf 'Expected HTTP 200, got %s\n' "$status" >&2
          exit 1
        fi
```

## Accept the release before production

When a release includes the Worker unit, open its **Release** run in GitHub Actions. Check that each pre-production deploy and verification passed. The verification summary shows the environment, Worker tag and active Cloudflare version ID.

With approval enabled, use the pause to exercise the changes against the live staging endpoint. If the changes pass your checks, [approve production](release-chain.md#release-approval) in GitHub's **Review deployments** or on the **Intentional Release** check, depending on your approval path. Confirm that the production deploy and verification pass in **Release** or **Promote release**. With approval disabled, production follows the pre-production checks automatically.

If a deploy or live check fails, [retry or abandon the release](recover-standalone.md#recover-a-worker-deployment).
