# intentional.foo

The Intentional website

The website for `intentional`, the release command line tool, and Intentional Release, the release chain for GitHub Actions. It has the product pages (`/` and `/release/`), the [documentation](https://intentional.foo/docs/) and the early preview signup for Intentional Release. `DESIGN.md` describes its visual language, and the copy is written from the product concepts, jobs and personas in the [product repository](https://github.com/wyrd-company/intentional).

The early preview form posts to Static Forms, which emails each address and sends the reader to `/waitlist-confirmed/`.

## Develop

The tasks are in `Taskfile.yml`: `task` lists them, `task install` sets up, `task dev` runs the site locally, `task build` builds it into `dist/` and `task check` runs every check before you push. [CONTRIBUTING.md](CONTRIBUTING.md) has the rest.

## Deploy

The site deploys through [Intentional Release](https://intentional.foo/docs/release/), the release chain it documents. Merging a pull request that carries a change intent makes a release: the chain builds the site once for each environment, deploys it to `staging.intentional.foo`, checks it there with [`verify-site`](.github/actions/verify-site/action.yml), then deploys and checks `intentional.foo`. A merge with no intent deploys nothing. The chain's workflows come from a template, so change them by applying it again, as [Adopt a repository](https://intentional.foo/docs/release/adopt/#update-the-template) says.

Cloudflare serves the site as a Worker that has only files, configured in [`wrangler.json`](wrangler.json). The GitHub environments `staging` and `production` each hold the secret `CLOUDFLARE_API_TOKEN` and the variable `CLOUDFLARE_ACCOUNT_ID`.

## Credits

Built with [Astro](https://astro.build) and [Tailwind CSS](https://tailwindcss.com), set in [Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans) and [JetBrains Mono](https://www.jetbrains.com/lp/mono/).
