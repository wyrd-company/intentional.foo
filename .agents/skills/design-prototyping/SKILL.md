---
name: design-prototyping
description: Use when designing or redesigning this site's look and copy by building alternatives for the judges to choose from. Covers what is specific to this template, the brief, the routes and the switcher, and finishing the site once one is chosen. The method itself is in the `designing` skill.
---

# Design prototyping

The method is the `designing` skill's interface reference, "Alternatives to choose from" (in [wyrd-company/skills](https://github.com/wyrd-company/skills)). Read it first. This skill adds what is specific to a site made from this template.

## Before you start

- **The template is set up.** Astro, Tailwind CSS and the dev server's host are already configured. If `init.sh` is still in the root, the repository has not been initialized: run `./init.sh` first.
- **Read the concept** in `docs/concepts/`, or the product's own concept if it has one elsewhere, such as its product repository. On a site that already exists, read `src/pages/index.astro` as well: its copy is a source for the concept.
- **Read `DESIGN.md`** if the site has one. Its visual language constrains the alternatives, unless the brief is to replace it.

## The brief

Settle these with the operator before building, unless the task already does:

1. **Who the site is for.** Design for the product's personas. If it has none, write one with the operator before building: a `persona` document with a `description`, `goals` and `frustrations`, as the `designing` skill describes. It goes in the product repository if there is one, and otherwise in `docs/personas/<slug>.yml` here. A site for more than one audience has a persona for each.
2. **The call to action.** Usually an email signup, to gauge interest before building. Others: a scheduler (built with shadcn/ui), a Discord invitation, a link to follow on Bluesky or X.
3. **Brand constraints:** colours, a logo, a tone of voice. With none, the alternatives have full freedom.
4. **The company the site names,** if any. The default is Wyrd ([wyrd.company](https://wyrd.company)); others are Dark Futures Interactive ([darkfutures.com](https://darkfutures.com)) and Scratching Monkey Software ([scratchingmonkey.com](https://scratchingmonkey.com)). The site may name none.
5. **Other pages:** sign-in, about, privacy policy, terms of use.

## Build the alternatives

- **Routes.** Alternative `n` is `src/pages/<n>/index.astro`, at `/<n>/`.
- **The switcher.** End each alternative's `<body>` with the `AlternativeSwitcher` component from `src/components/`. It finds every numbered alternative itself.
- **Each is a complete single page,** with the agreed call to action.
- **Styling** is Tailwind CSS. Interactive parts are React islands with shadcn/ui components; add the Astro React integration when the first one is needed.
- **Check them:** run `pnpm dev`, then load each alternative at a phone width and a desktop width, and use the switcher to reach every one.

## When one is chosen

1. **The winner becomes the home page,** `src/pages/index.astro`. Its visual language goes into `DESIGN.md` at the repository root.
2. **Delete the alternatives,** `src/pages/<n>/`. Keep the switcher component for the next redesign.
3. **The favicon.** If the design is new or its mark changed, make one with the favicon skill, and convert the SVG to PNG with `rsvg-convert` so it is not blurry.
4. **An email form** posts to staticforms with the key `sf_3ha45db65ai25lcglfme20fj`, then shows a confirmation page, `signup-confirmed` or `waitlist-confirmed`, with a button back to the home page:

   ```html
   <form action="https://api.staticforms.dev/submit" method="POST">
     <input type="hidden" name="apiKey" value="sf_3ha45db65ai25lcglfme20fj">
   ```

5. **Deployment.** Ask the operator where the site is hosted. It deploys from `.github/workflows/cd.yml` once the repository variable `DEPLOY_TARGET` is `cf_pages` or `gh_pages`; Cloudflare Pages also needs the secrets listed in the README. The operator sets these.
6. **Update the README** for what the site now is.
