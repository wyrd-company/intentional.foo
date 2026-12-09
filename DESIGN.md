# Design

The visual language of intentional.foo. It came out of six rounds of design alternatives, archived in `s3://workspace-archives/intentional/intentional.foo/prototypes-1-18-2026-12-09/` (its `README.md` says how to view them).

## The line

- The logo's cut is the page's only divider and connector. The hero carries it out of the logo's stem at the logo's 2:3 angle, and the whole page hangs from it: one vertical line down the left, with round commit nodes where sections start.
- Every measure is a multiple of that stroke, `--sw` (5 to 10 px, with the viewport). A node, `--nd`, is 2.36 strokes across. Content starts at `--cl`, one node and a gap right of the line. A branch, such as the file picker's list or the release route's five destinations, steps off the line by `--lane`.
- Nodes are hollow until the reader reaches them, then fill (`data-reach`). Without script they are drawn filled.

## Colour and type

- Black on white. The only dark surfaces are code, the terminal demo and the email field. There is no accent colour.
- Instrument Sans for text, very heavy and tight for headings. JetBrains Mono for code, commands and state labels.
- Links are underlined. Buttons are flat black rectangles with no radius. The one exception is the Approve button on the Release page, the page's call to act: a raised pill with a drop shadow and a slow pulsing ring, which presses down on click and holds still under reduced motion.

## Layout

- The product pages sit in a centred box up to 1200 px wide; the docs, which need three columns, up to 1440 px. The docs are a calmer reading version of the same look: the heavy line sits under the section tabs, and thin lines with nodes mark the current page in the sidebar and the current heading in "On this page".
- The footer names Wyrd Company.

## Where it lives

- `src/components/site/`: the product pages' frame (`Layout.astro`, with the shared styles), the hero, the file picker and its manifests (`data.ts`), and the early preview form.
- `src/components/docs/`: the docs frame, sidebar, section list and their early preview form.
- `src/docs/`: the docs pages' Markdown and the docs navigation.
- Class names: the product pages scope their styles under `.site` and prefix classes `s-`; the docs scope under `.docs` and prefix `d-`. Data attributes follow the same prefixes (`data-s-…`, `data-d-…`).
