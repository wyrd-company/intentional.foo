# Brief for the intentional.foo design alternatives

Read `docs/concepts/intentional-foo.yml` (the product concept) and `docs/personas/polyglot-maintainer.yml` (a draft persona) first. Design from them. Don't promise anything the concept doesn't say.

## The site

A product page plus a docs site for `intentional`, a release and versioning CLI, and Intentional Release, an optional release process that today serves only its makers' own repositories (Wyrd).

## Shared settings for every alternative

- **Audience:** the persona above: maintainers of repositories that release in several package ecosystems, who keep their own CI and increasingly use coding agents.
- **Call to action:** install the CLI. The default command is `brew install wyrd-company/tools/intentional`; others are `cargo install intentional-cli --locked`, `npm install --global @wyrd-company/intentional`, `npx --yes @wyrd-company/intentional --version`. Secondary: read the docs, and the source at https://github.com/wyrd-company/intentional. No email signup: the CLI is available now.
- **Intentional Release is not open to others** (open question Q02). Every alternative must be honest: never offer signup, pricing, or a date. Each alternative is assigned its own stance on how much to say.
- **The accountability ladder** (Versioned, Tracked, Proven, Gated): the release template offers Tracked today; Proven and Gated are designed, not offered.
- **Brand:** the logo is a monochrome "i" whose stem carries a small branch line. Files in `public/brand/`: `logo.svg` (dark mark, for light backgrounds), `logo-dark.svg` (light mark, for dark backgrounds), `favicon.svg`, `demo.gif` (terminal recording of `add` then `status`), `social-image.png`. Use the logo as given; colours and type around it are free.
- **Company:** made by Wyrd (https://wyrd.company). The footer may say so.
- **Docs content:** `src/prototype-docs/get-started.md` and `verify.md`, rendered with `import { Content, frontmatter } from '…/prototype-docs/get-started.md'` and `<Content />`. Style the rendered Markdown your own way (scoped `:global()` rules under a wrapper class, or a `<style is:global>` block scoped by a wrapper class). Navigation data is `src/prototype-docs/nav.ts`: show the full navigation, but only `''` (get started) and `verify` are built; render the others as not-yet-linked (muted, no href).
- **Sample sizes and facts:** use only facts from the concept, the docs Markdown, and the ecosystems list: npm, Cargo, Pub, PEP 621 Python, MSBuild, Go modules, Dev Container Features and Templates, and any JSON, TOML or YAML version field. No invented stats, testimonials, users or logos of customers.

## Files and rules

- Alternative `n` lives only in `src/pages/<n>/`: `index.astro` (landing), `docs/index.astro` (get started), `docs/verify.astro` (verify a release). Shared layout or components for alternative `n` go in `src/pages/<n>/_components/` (the underscore stops Astro routing them) or `src/alternatives/<n>/`. Don't touch other alternatives' files or shared files.
- Every page: `<html lang="en">`, a `<title>`, `<link rel="icon" href="/brand/favicon.svg" type="image/svg+xml">`, meta viewport `width=device-width, initial-scale=1`, and ends its `<body>` with `<AlternativeSwitcher />` from `src/components/AlternativeSwitcher.astro`.
- Styling: Tailwind CSS v4, by importing `src/styles/tailwind.css` in your layout's frontmatter. Fonts: Google Fonts `<link>` tags are fine for prototypes. Interactive parts: a small React island (`client:load`, React is installed) or a short inline `<script>`; keep them few. Do not install packages.
- Links inside an alternative stay inside it: `/n/`, `/n/docs/`, `/n/docs/verify/`. Markdown in get-started.md links to `verify/` relatively; that works at `/n/docs/`.
- Responsive: it must look right at 390px and 1440px wide. Accessible: real headings in order, alt text, visible focus, contrast that passes WCAG AA.
- Write the copy afresh for your alternative, in its tone, from the concept. Plain, precise English; no hype words ("blazing", "revolutionary", "seamless").
- Don't commit, don't run `pnpm add`, don't run `pnpm build` (it shares `dist/` with the other builders). Check your pages against the running dev server at http://localhost:4321/n/ with `curl` (status 200, no error overlay text) and screenshots with `agent-browser` (run `agent-browser skills` for usage) at both widths, and look at them.
