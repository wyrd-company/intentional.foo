# intentional.foo

The website for `intentional`, the release command line tool, and Intentional Release, the release service: the product pages (`/` and `/release/`), the user documentation (`/docs/`) and the early preview signup for Intentional Release. It is an Astro static site, released through Intentional Release to Cloudflare at `https://intentional.foo`.

## Why this exists

- People who release software by hand, or through glue they wrote themselves, need to see what Intentional does for them and trust it enough to try it. This site is where they learn what the two products are and how to use them.
- A user of one Intentional product should find the other, and the documentation for both, in one place that reads as one product, instead of in separate repositories with separate voices.

## Outcomes

- A visitor can say what `intentional` and Intentional Release each do, and which one they need, after reading the product pages.
- A reader can install `intentional`, declare a change, release it and verify the release from the documentation alone.
- All user documentation for the Intentional products lives in this repository: the `intentional` command line tool, Intentional Release, and possibly a third product repository. It is not published from the product repositories, so that it reads as one cohesive set.
- The documentation in `docs/user/` is CC-BY-4.0. The schemas in `public/schemas/` and their test documents in `tests/schema-documents/` are Apache-2.0. Everything else in the repository is all rights reserved, and nothing under another licence is added to it without a file in `LICENSES/`.
- `https://intentional.foo/schemas/` serves every schema address a released `intentional` or Intentional Release version wrote into a user's file, at that exact address, forever. `docs/schemas.md` records which addresses and why.

## Glossary

- [Intentional](https://github.com/wyrd-company/intentional/blob/main/concepts/intentional-cli.yml): the release and versioning command line tool, `intentional`. Its terms (change intent, release unit, release, tag record, Release Model) are defined in the product repository's [terms](https://github.com/wyrd-company/intentional/tree/main/terms).
- [Intentional Release](https://github.com/wyrd-company/intentional/blob/main/concepts/intentional-release.yml): the release service that takes a tagged version to everywhere its users get it.

## Orient

```tree
.
├── docs/user/    # The user documentation, as Markdown processed by Astro. CC-BY-4.0
├── docs/developer/publish-release.md  # How a component release publishes its files here
├── scripts/publish_release.py        # What the publish-release workflow runs; tested in tests/
├── DESIGN.md     # The visual language. Read it before changing how anything looks
├── src/pages/    # The pages
├── LICENSES/     # Apache-2.0 for the schemas, and the fonts' licences
└── .agents/skills/design-prototyping/  # Redesigning the site by building alternatives
```

- Machine-readable: every page has a Markdown copy beside it (`.md`), `/llms.txt` lists them, `/releases.xml` is the release feed, and `scripts/check-built.mjs` (in `task check`) checks them. Release notes and changelogs in `docs/user/releases/` and `docs/user/changelogs/` render at `/releases/`.
- Checks: `task check`. [CONTRIBUTING.md](CONTRIBUTING.md) has the rest.
- A change a visitor can see or use records an intent with `pnpm exec intentional add --release-unit intentional-foo:<major|minor|patch> --message "..."`, committed with the change. The site's version and `CHANGELOG.md` are written by the tool, never by hand. See "Recording a change" in [CONTRIBUTING.md](CONTRIBUTING.md).
- Write copy from the [concepts](https://github.com/wyrd-company/intentional/tree/main/concepts), [jobs](https://github.com/wyrd-company/intentional/tree/main/jobs) and [personas](https://github.com/wyrd-company/intentional/tree/main/personas) in the product repository, wyrd-company/intentional, and write how it looks from `DESIGN.md`. A change to either starts there, not in the pages.
- The user documentation is written here, not in the product repositories: `docs/user/cli/` for `intentional`, `docs/user/release/` for Intentional Release. A page is a Markdown file whose folder is its section and whose front matter (`kind`, `order`) places it in the navigation; link between pages by their `.md` files. Follow the user documentation standard, and check CLI facts against the CLI's `--help` and specification.

## Thar be Dragons

- The licence differs by folder. Text or files copied into `docs/user/` must be compatible with CC-BY-4.0, and anything copied elsewhere in the repository is covered by [LICENSE](LICENSE), so check where a source comes from first.
- A published schema under `public/schemas/` never changes and is never deleted: its URL is written into users' files for good. A new version is a new path. CI fails a pull request that edits one.
