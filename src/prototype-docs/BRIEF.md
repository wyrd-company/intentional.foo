# Brief for the intentional.foo design alternatives (round 2)

Round 2 presents the site **as it will be in the future**: two products, both described fully. We dial it back later; don't do that now.

Read first, and design from them:

- `docs/concepts/intentional-cli.yml`: the `intentional` CLI.
- `docs/concepts/intentional-release.yml`: Intentional Release, the release service and workflow chain that takes a tagged version to everywhere users get it.
- Personas: `docs/personas/polyglot-maintainer.yml` (here), and Release's own `/workspace/intentional/intentional-release/main/docs/personas/maintainer.yml` and `approver.yml` (read only).

Concepts are aspirational. Present every property and feature in them as what the product does. Don't promise anything they don't say, and invent no facts beyond them and the sample docs.

## The site

A marketing site with docs for a product family: **`intentional`**, the CLI that versions and tags, and **Intentional Release**, which carries each tagged version through build, staging, approval and publication. The CLI stands alone and works with any release process; Release builds on it.

## Shared settings for every alternative

- **Audience:** maintainers of repositories that release to several ecosystems and destinations, who keep their own CI and increasingly use coding agents; and, for Release, the approver who signs off production.
- **Calls to action:**
  - **CLI: install it.** Default `brew install wyrd-company/tools/intentional`; others `cargo install intentional-cli --locked`, `npm install --global @wyrd-company/intentional`, `npx --yes @wyrd-company/intentional --version`. Secondary: the docs, and the source at https://github.com/wyrd-company/intentional.
  - **Intentional Release: join the early preview.** An email form ("Join the early preview" or close to it) with one email field and a submit button. In the prototypes it must not submit anywhere: give the `<form>` no `action`, and prevent submission with a short inline script that shows an inline thank-you message. Label Release "Early preview" wherever it's introduced. No pricing, no dates, no "only for us" framing.
- **The accountability ladder** (Versioned, Tracked, Proven, Gated), each level adding to the one below, is a Release feature. Present all four as what Release offers; the owner chooses a level per repository.
- **Brand:** the logo is a monochrome "i" whose stem carries a small branch line. Files in `public/brand/`: `logo.svg` (dark mark, for light backgrounds), `logo-dark.svg` (light mark, for dark backgrounds), `favicon.svg`, `demo.gif` (terminal recording of `add` then `status`; its first frame is an empty prompt), `social-image.png`. Use the logo as given; colours and type around it are free.
- **Company:** made by Wyrd (https://wyrd.company). The footer may say so.
- **Docs content:** `src/prototype-docs/get-started.md`, `verify.md` and `release-adopt.md`, rendered with `import { Content, frontmatter } from '…/prototype-docs/get-started.md'` and `<Content />`. Style the rendered Markdown your own way, scoped under a wrapper class. Navigation data is `src/prototype-docs/nav.ts`: `docsNav` (the CLI) and `releaseNav` (Release). Show both; only `''` (get started), `verify` and `release` (adopt a repository) are built; render the rest as not-yet-linked (muted, no href).
- **Facts:** only from the two concepts, the personas and the docs Markdown. CLI ecosystems: npm, Cargo, Pub, Python, MSBuild, Go modules, Dev Containers, and any JSON, TOML or YAML version field. Release destinations named in its docs: GitHub Releases, crates.io, npm, Homebrew taps, a GitHub Action's major version tag. No invented stats, testimonials, customers or dates.

## Files and rules

- Alternative `n` lives only in `src/pages/<n>/`: `index.astro` (landing), `docs/index.astro` (CLI get started), `docs/verify.astro` (verify a release), and **new: `docs/release/index.astro`** (Release: adopt a repository; alternative 8 already has its own docs layout, keep its pattern). Shared parts go in `src/pages/<n>/_components/`. Don't touch other alternatives' files or shared files.
- Every page: `<html lang="en">`, a `<title>`, `<link rel="icon" href="/brand/favicon.svg" type="image/svg+xml">`, meta viewport `width=device-width, initial-scale=1`, and ends its `<body>` with `<AlternativeSwitcher />` from `src/components/AlternativeSwitcher.astro`.
- Styling: Tailwind CSS v4 via `src/styles/tailwind.css`, plus your own scoped CSS. Put global rules under a wrapper class for your alternative. Google Fonts `<link>` tags are fine. Interactive parts: a small React island (`client:load`) or a short inline `<script>`. Do not install packages.
- Links stay inside the alternative: `/n/`, `/n/docs/`, `/n/docs/verify/`, `/n/docs/release/`.
- Responsive at 390px and 1440px. Accessible: headings in order, alt text, visible focus, AA contrast, labelled form fields.
- Copy in the alternative's own tone. Plain, precise English; no hype words.
- Don't commit, don't run `pnpm add` or `pnpm build`. The dev server runs at http://localhost:4321. Check every page returns 200 with no error text, screenshot each at both widths with `agent-browser` (your own `--session`), look at them, and fix what's wrong.
