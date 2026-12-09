# intentional.foo

The website for `intentional`, the release CLI, and Intentional Release, the release service: the product pages (`/` and `/release/`), the docs (`/docs/`) and the early preview signup for Intentional Release. `DESIGN.md` describes its visual language, and `docs/` holds the product concept, jobs and personas the copy is written from.

The early preview form posts to Static Forms, which emails each address and sends the reader to `/waitlist-confirmed/`.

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
