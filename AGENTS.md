# intentional.foo

The website for `intentional`, the release command line tool, and Intentional Release, the release service: the product pages (`/` and `/release/`), the user documentation (`/docs/`) and the early preview signup for Intentional Release. It is an Astro static site, deployed to Cloudflare Pages from `main` at `https://intentional.foo`.

## Why this exists

- People who release software by hand, or through glue they wrote themselves, need to see what Intentional does for them and trust it enough to try it. This site is where they learn what the two products are and how to use them.
- A user of one Intentional product should find the other, and the documentation for both, in one place that reads as one product, instead of in separate repositories with separate voices.

## Outcomes

- A visitor can say what `intentional` and Intentional Release each do, and which one they need, after reading the product pages.
- A reader can install `intentional`, declare a change, release it and verify the release from the documentation alone.
- All user documentation for the Intentional products lives in this repository: the `intentional` command line tool, Intentional Release, and possibly a third product repository. It is not published from the product repositories, so that it reads as one cohesive set.
- The documentation in `src/docs/` is CC-BY-4.0. Everything else in the repository is all rights reserved, and nothing under another licence is added to it without a file in `LICENSES/`.
- `https://intentional.foo/schemas/` serves the schema files whose URLs the `intentional` CLI hard-codes. The site does not serve them yet. Once they are added, they stay at those URLs.

## Glossary

- [Intentional](docs/concepts/intentional-cli.yml): the release and versioning command line tool, `intentional`. Its terms (change intent, release unit, release plan, tag record, Release Model) are defined in the [domain model](https://github.com/wyrd-company/intentional/blob/main/docs/domain-models/intentional.yml) in its repository.
- [Intentional Release](docs/concepts/intentional-release.yml): the release service that takes a tagged version to everywhere its users get it.

## Orient

```tree
.
├── docs/         # What the copy is written from: concepts, jobs and personas, as YAML
├── DESIGN.md     # The visual language. Read it before changing how anything looks
├── src/pages/    # The pages
├── src/docs/     # The user documentation, as Markdown, with its navigation in nav.ts. CC-BY-4.0
├── LICENSES/     # Third-party licences for the fonts
└── .agents/skills/design-prototyping/  # Redesigning the site by building alternatives
```

- Checks: `task check`. [CONTRIBUTING.md](CONTRIBUTING.md) has the rest.
- Write copy from the jobs and personas in `docs/`, and write how it looks from `DESIGN.md`. A change to either starts there, not in the pages.
- The `intentional` repository still holds user documentation for the CLI in `docs/user/`. It moves here, and is not published from there.

## Thar be Dragons

- The licence differs by folder. Text or files copied into `src/docs/` must be compatible with CC-BY-4.0, and anything copied elsewhere in the repository is covered by [LICENSE](LICENSE), so check where a source comes from first.
