---
version: alpha
name: intentional.foo
description: The visual language of intentional.foo, the site for the intentional release CLI and Intentional Release. Black on white, or its dark counterpart, with the logo's cut as the page's only line.
colors:
  primary: "#000000"
  ink: "#000000"
  canvas: "#ffffff"
  mute: "#5f5f5f"
  subdued: "#6b6b6b"
  on-ink-mute: "#b8b8b8"
  rule: "#dcdcdc"
  wash: "#f3f3f3"
  edge: "#4a4a4a"
  shade-press: "rgb(0 0 0 / .2)"
  shade-rest: "rgb(0 0 0 / .28)"
  shade-lift: "rgb(0 0 0 / .32)"
  scrim: "rgb(0 0 0 / .45)"
  logo: "#1b1c1f"
  block: "#000000"
  on-block: "#ffffff"
  ink-dark: "#ececea"
  canvas-dark: "#131416"
  mute-dark: "#a6a7a9"
  subdued-dark: "#8d8f92"
  on-ink-mute-dark: "#5c5d60"
  rule-dark: "#34363b"
  wash-dark: "#26282c"
  edge-dark: "#8a8b8e"
  shade-press-dark: "rgb(0 0 0 / .5)"
  shade-rest-dark: "rgb(0 0 0 / .6)"
  shade-lift-dark: "rgb(0 0 0 / .7)"
  scrim-dark: "rgb(0 0 0 / .65)"
  logo-dark: "#ececea"
  block-dark: "#212327"
  on-block-dark: "#ececea"
typography:
  display:
    fontFamily: Instrument Sans
    fontSize: 120px
    fontWeight: 700
    lineHeight: 0.93
    letterSpacing: -0.05em
  headline:
    fontFamily: Instrument Sans
    fontSize: 100px
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: -0.047em
  lede:
    fontFamily: Instrument Sans
    fontSize: 33px
    fontWeight: 400
    lineHeight: 1.24
    letterSpacing: -0.018em
  body:
    fontFamily: Instrument Sans
    fontSize: 23px
    fontWeight: 400
    lineHeight: 1.42
  button:
    fontFamily: Instrument Sans
    fontSize: 20px
    fontWeight: 700
    lineHeight: 1.2
  label-caps:
    fontFamily: Instrument Sans
    fontSize: 15px
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: 0.04em
  code:
    fontFamily: JetBrains Mono
    fontSize: 22px
    fontWeight: 400
    lineHeight: 1.45
  state-label:
    fontFamily: JetBrains Mono
    fontSize: 15px
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: 0.03em
  docs-display:
    fontFamily: Instrument Sans
    fontSize: 54px
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: -0.04em
  docs-body:
    fontFamily: Instrument Sans
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.65
  docs-code:
    fontFamily: JetBrains Mono
    fontSize: 14.5px
    fontWeight: 400
    lineHeight: 1.6
rounded:
  none: 0px
  full: 9999px
spacing:
  stroke: 10px
  stroke-docs: 5px
  node: 23.6px
  node-strokes: 2.36
  product-box: 1200px
  docs-box: 1440px
  docs-sidebar: 236px
  docs-toc: 208px
motion:
  node-fill:
    duration: 380ms
    delay: 0ms
    timingFunction: cubic-bezier(.2, .8, .2, 1)
  branch-draw:
    duration: 450ms
    delay: 0ms
    timingFunction: cubic-bezier(.2, .8, .2, 1)
  lane-draw:
    duration: 550ms
    delay: 0ms
    timingFunction: cubic-bezier(.3, .7, .2, 1)
  diff-wipe:
    duration: 500ms
    delay: 250ms
    timingFunction: cubic-bezier(.3, .7, .2, 1)
  press:
    duration: 120ms
    delay: 0ms
    timingFunction: ease
  example-pulse:
    duration: 1800ms
    delay: 0ms
    timingFunction: ease-out
components:
  button:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.canvas}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: 14px
  button-example:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.canvas}"
    typography: "{typography.button}"
    rounded: "{rounded.full}"
    padding: 14px
  button-preview-submit:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: 12px
  field-email:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.canvas}"
    rounded: "{rounded.none}"
    padding: 22px
  code-block:
    backgroundColor: "{colors.block}"
    textColor: "{colors.on-block}"
    typography: "{typography.docs-code}"
    rounded: "{rounded.none}"
    padding: 16px
  diff-added:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.canvas}"
    rounded: "{rounded.none}"
  chosen-mark:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.canvas}"
    typography: "{typography.state-label}"
    rounded: "{rounded.none}"
    padding: 6px
  text-secondary:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.mute}"
  step-queued:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.subdued}"
  field-placeholder:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink-mute}"
  docs-inline-code:
    backgroundColor: "{colors.wash}"
    textColor: "{colors.ink}"
    typography: "{typography.docs-code}"
  docs-divider:
    backgroundColor: "{colors.rule}"
    height: 1px
  example-edge:
    backgroundColor: "{colors.edge}"
    height: 6px
---

# Design

The visual language of intentional.foo. It came out of six rounds of design alternatives, archived in `s3://workspace-archives/intentional/intentional.foo/prototypes-1-18-2026-12-09/` (its `README.md` says how to view them). The tokens above are the source of the colour roles: `src/styles/base.css` defines the same roles as CSS custom properties (`--ink`, `--canvas` and so on), each with its light and its dark value (`ink` and `ink-dark` here), and the two change together. The other values are the largest size a fluid measure reaches, which the styles clamp between a phone and a wide desktop.

## Overview

The line is the identity. The logo's cut is the page's only divider and connector. The hero carries it out of the logo's stem at the logo's 2:3 angle, and the whole page hangs from it: one vertical line down the left, with round commit nodes where sections start.

- Every measure is a multiple of that stroke, `--sw` (5 to 10 px, with the viewport). A node, `--nd`, is 2.36 strokes across. Content starts at `--cl`, one node and a gap right of the line. A branch, such as the file picker's list or the release route's five destinations, steps off the line by `--lane`.
- Nodes are hollow until the reader reaches them, then fill (`data-reach`). Without script they are drawn filled.

## Colors

Black on white. The only dark surfaces are code, the terminal demo and the email field. There is no accent colour, so `primary` is the ink: text, the line, nodes, and every dark surface.

The dark scheme swaps the roles rather than the design. Its ink is the light of the dark logo, on a near-black canvas of the logo's own hue, so the line, buttons, the email field and the added line of a diff turn light with the text on them dark. A docs code block is the exception: as a large surface it would glare, so it is a step lighter than the canvas instead.

The site follows the system's scheme. The toggle, a half-filled node at the end of the header, switches to the other one and back. The choice is kept only while it differs from the system's, so switching back follows the system again. Printing is always light.

- **Ink (`ink`, also `primary`):** text, the line, nodes, buttons, and field and mark surfaces.
- **Block (`block`, `on-block`):** the docs' code blocks and the code on them.
- **Logo (`logo`):** the logo's own two inks, drawn by `src/components/Logo.astro`.
- **Canvas (`canvas`):** the page, and text set on ink.
- **Mute and subdued (`mute`, `subdued`):** two greys for text that has stepped back: 6.4:1 on the canvas (7.7:1 in dark) for secondary text in the docs, and 5.3:1 (5.7:1) for steps not yet reached and placeholders.
- **On-ink mute (`on-ink-mute`):** placeholder text on the ink email field.
- **Rule and wash (`rule`, `wash`):** the docs' thin dividers and inline-code background.
- **Edge and shades (`edge`, `shade-*`):** the Run the example button's raised edge and its three shadows.
- **Scrim (`scrim`):** behind the search dialog.

## Typography

Instrument Sans for text, very heavy and tight for headings. JetBrains Mono for code, commands and state labels. Both are self-hosted and loaded only at the weights used: 400, 500, 600 and 700 for Instrument Sans, and 400, 500 and 700 for JetBrains Mono.

- Headings are weight 700 with negative tracking that grows with size, from -0.04em to -0.055em.
- Product-page sizes are fluid (`clamp`) between a phone and a wide desktop; docs sizes are calmer and fixed. No text is below 14px.
- Links are underlined.

## Layout

- The product pages sit in a centred box up to 1200 px wide; the docs, which need three columns, up to 1440 px. The docs are a calmer reading version of the same look: the heavy line sits under the section tabs, and thin lines with nodes mark the current page in the sidebar and the current heading in "On this page".
- The footer names Wyrd Company.

## Elevation & Depth

The page is flat. Hierarchy comes from size, weight and the line, not from surfaces. The one raised element is the Run the example button on the Release page (see Components), which carries a drop shadow and a raised edge, its depth declared once.

## Shapes

No radius anywhere, except the Run the example pill and the round nodes (`rounded.none`, `rounded.full`). Buttons, fields, code blocks and diffs are flat rectangles.

## Motion

Motion shows the line being drawn and the release moving along it, and nothing else moves. Nodes fill as the reader reaches them, branches and lanes draw in, a changed line in the file picker is struck and its replacement wiped in, and the example draws the publish lanes and shows a registry wait timing out and being retried. The Run the example button's ring pulses slowly and holds still while the button is off screen or the tab is hidden. The demo video loops with a pause control. Moving between pages crossfades.

Under `prefers-reduced-motion: reduce`, spatial motion and looping stop: nodes are drawn filled, the demo shows its finished frame until played, the pulse holds still, and page transitions are plain navigation.

## Components

- **Buttons (`button`):** flat ink rectangles with no radius, bold canvas text.
- **Run the example button (`button-example`):** the one exception, and the page's call to act on the Release page: a raised pill with a drop shadow and a slow pulsing ring, which presses down on click and holds still under reduced motion.
- **Early preview submit on the product pages (`button-preview-submit`):** deliberately not an ink rectangle. It is an underlined text button with a hollow node before it, in the line's own language, that fills on hover or focus, set beside the ink email field (`field-email`). It comes from the chosen design.
- **Early preview in the docs:** the calmer docs form keeps a bordered field and an ink rectangular button.
- **Code, diffs and state marks (`code-block`, `diff-added`, `chosen-mark`):** light on dark, with the diff and state marks reversed in the dark scheme; the removed line is struck through instead.

## Where it lives

- `src/styles/base.css`: the colour roles, the colour scheme and the page transition, shared by both layouts. `src/components/ThemeToggle.astro` is the toggle, and `Head.astro` applies the reader's choice before the first paint.
- `src/components/site/`: the product pages' frame (`Layout.astro`, with the shared styles), the hero, the file picker and its manifests (`data.ts`), and the early preview form.
- `src/components/docs/`: the docs frame, sidebar, section list and their early preview form.
- `docs/user/`: the docs pages' Markdown (CC-BY-4.0), rendered by `src/pages/docs/[...slug].astro`. A page's folder is its section and its front matter (`kind`, `order`) its place in the navigation, which `src/components/docs/sections.ts` builds.
- Class names: the product pages scope their styles under `.site` and prefix classes `s-`; the docs scope under `.docs` and prefix `d-`. Data attributes follow the same prefixes (`data-s-…`, `data-d-…`).
