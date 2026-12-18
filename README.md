# intentional.foo

The Intentional website

The website for `intentional`, the release command line tool, and Intentional Release, the release chain for GitHub Actions. It has the product pages (`/` and `/release/`), the [documentation](https://intentional.foo/docs/) and the early preview signup for Intentional Release. `DESIGN.md` describes its visual language, and the copy is written from the product concepts, jobs and personas in the [product repository](https://github.com/wyrd-company/intentional).

The early preview form posts to Static Forms, which emails each address and sends the reader to `/waitlist-confirmed/`.

## Develop

The tasks are in `Taskfile.yml`: `task` lists them, `task install` sets up, `task dev` runs the site locally, `task build` builds it into `dist/` and `task check` runs every check before you push. [CONTRIBUTING.md](CONTRIBUTING.md) has the rest.

## Deploy

Deployment runs from `.github/workflows/cd.yml` on pushes to `main`, to the target the `DEPLOY_TARGET` repository variable names. It is `cf_pages` for Cloudflare Pages, which needs the `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_PROJECT_ID` and `CLOUDFLARE_PAGES_API_TOKEN` repository secrets. The other target the workflow supports is `gh_pages`.

## Credits

Built with [Astro](https://astro.build) and [Tailwind CSS](https://tailwindcss.com), set in [Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans) and [JetBrains Mono](https://www.jetbrains.com/lp/mono/).
