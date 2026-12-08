# intentional.foo

An Astro website.

## Develop

```sh
pnpm install
pnpm dev
pnpm build
pnpm preview
```

## Deploy

Deployment runs from `.github/workflows/cd.yml` on pushes to `main`. See
the template documentation or workflow for target-specific setup. Set the
`DEPLOY_TARGET` repository variable to `cf_pages` or `gh_pages`.

Cloudflare Pages requires the `CLOUDFLARE_ACCOUNT_ID`,
`CLOUDFLARE_PROJECT_ID`, and `CLOUDFLARE_PAGES_API_TOKEN` repository
secrets.
