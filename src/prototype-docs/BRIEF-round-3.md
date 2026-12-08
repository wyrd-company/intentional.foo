# Brief for the intentional.foo design alternatives (round 3)

Round 3 follows the operator's review of rounds 1 and 2. Read `BRIEF.md` (round 2) for the shared settings; this file changes them where it says so.

## What the operator said

- Alternative 1 looks too much like a raw docs site.
- The CLI (`intentional`) and Intentional Release (the service and its release-chain templates) need **two separate landing pages**.
- Overall the themes "are doing the usual: picking from standard tropes".
- Alternative 5's content is great: the ecosystem picker, "…and every place it ships", seeing the different manifest files and the result of `apply`.
- Alternative 8's front page is the best of the bunch "up until I start to scroll, then I hate it". Stark, brutal, it stands out. "Everything below the animated gif is clunky."

## What every round 3 alternative does

- **Two landing pages:** `src/pages/<n>/index.astro` is the CLI's landing; `src/pages/<n>/release/index.astro` is Intentional Release's landing. Each stands on its own with its own hero and call to action. The CLI page mentions Release once, as a link ("Take each version further: Intentional Release, in early preview" or similar); the Release page says it builds on the CLI and links back. A small shared top bar or mark may switch between the two products, but no generic nav bar with five links.
- **The top is alternative 8's:** white, black, Instrument Sans (plus JetBrains Mono for code), the logo large, a huge headline, a one-sentence definition. Read `src/pages/8/index.astro` and `src/pages/8/_components/Layout.astro` and keep that first screen's character on both pages. You may refine it; don't soften it. No gradients, no tinted cards, no rounded corners, no drop shadows.
- **The content is alternative 5's:** read `src/pages/5/index.astro`, `src/pages/5/_components/data.ts`, `EcosystemSwitcher.tsx` and `ReleaseMap.tsx`. The CLI page must show the different manifest files and the result of `apply` on them (all eight ecosystems in `data.ts`), release units, the four commands, install. The Release page must show one tag going to every place it ships (the five destinations), the accountability ladder (Versioned, Tracked, Proven, Gated), approval and recovery in GitHub, and the early preview form. Reuse 5's data by copying it into your own `_components/`; restyle everything into the stark language.
- **Below the hero is the point of this round.** Continue the first screen's intensity all the way down. Things that made 8 clunky, to avoid: a numbered "five facts" list; stacked sections each separated by the same thin rule; a ladder of giant words that explain nothing; a small form floating in white space; a footer of giant links; content that is either huge and empty or small and dense with nothing between. Things that are standard tropes, to avoid: feature-card grids, three-column icon rows, CTA cards, testimonials or logo walls, "how it works 1-2-3" step cards, gradient text, eyebrow labels over every heading.
- **Docs are not part of this round.** Link "Docs" to `/5/docs/` (CLI) and `/5/docs/release/` (Release); this is the one exception to links staying inside the alternative.
- Everything else in `BRIEF.md` still holds: install commands, the email form (no `action`, inline thank-you script), "Early preview" label, facts only from the concepts and docs, accessibility, responsive at 390px and 1440px, the AlternativeSwitcher at the end of each `<body>`, no packages added, don't commit, don't build.
