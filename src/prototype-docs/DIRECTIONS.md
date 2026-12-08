# The eight directions

Each alternative takes a different position on structure, on how the product page and the docs relate, on tone, on how the CLI and Intentional Release are presented, and on open question Q02. Visual notes are a starting point, not a cage; make them distinct from each other.

## 1. Docs are the product page
- **Structure:** no separate marketing page. `/1/` is the docs home: a persistent left sidebar (the full nav) on every page, and the landing is a docs-style overview: a one-paragraph definition, the install command, a "the release in five commands" block, ecosystem table, and cards into the guides. `/1/docs/` and `/1/docs/verify/` share the exact same shell.
- **Tone:** reference manual. Neutral, exact, second person, no persuasion.
- **CLI vs Release:** CLI only up front. Intentional Release appears only as a sidebar/reference entry "Release processes" explained as "the Release Model a release process template reads", and a one-line note that Wyrd's own release template exists and isn't offered to others yet (Q02: describe it only as a template).
- **Visual:** light, quiet, system-ish sans (e.g. Inter) plus a mono; monochrome greys with one restrained accent; dense but calm, like good API docs.

## 2. The terminal session
- **Structure:** the landing page is one long, annotated terminal session that walks a release: `intentional add` → `status` → `apply` → `git commit` (yours) → `tag` → `verify`. Each step is a terminal block with a margin note on what Intentional did and what it left to you. Install command at top and bottom. Use `demo.gif` once. Docs: man-page styled pages (NAME, SYNOPSIS, DESCRIPTION-like headings around the Markdown), a compact top bar, no sidebar on mobile.
- **Tone:** terse, dry, command-line literate.
- **CLI vs Release:** all CLI. Release appears at the end as "How intentional releases itself": the same tags carried on by Wyrd's own release process (Q02: as how its own releases are made). No offer.
- **Visual:** dark, monospace throughout (e.g. JetBrains Mono / IBM Plex Mono), amber or paper-white text on near-black, hairline rules. Not neon green hacker cliché.

## 3. The essay
- **Structure:** an argued long-form landing, like a well-set magazine essay: headline thesis ("Decide what a change means when you make it"), sections that build the argument (intent at change time, one tool for every ecosystem, Git as the record, your process stays yours, agents), with pull quotes and small inline code. Install as a quiet, elegant block near the top and at the end. Docs are a separate "Handbook": reading-width serif column, chapter numbering, previous/next links at the bottom, table of contents page-top rather than a sidebar.
- **Tone:** thoughtful, opinionated, first-person plural ("we").
- **CLI vs Release:** CLI is the subject. A closing section "What comes after the tag" previews Intentional Release and the accountability ladder, clearly labelled as in use only for our own repositories and not open (Q02: as a preview of what is coming).
- **Visual:** warm paper background, a serif display + text face (e.g. Fraunces / Newsreader / Source Serif), ink-black, one warm accent, generous whitespace.

## 4. Two layers, one diagram
- **Structure:** product page organised around a layered diagram: the CLI as the base layer (available now) and Intentional Release as an optional layer on top (in use for Wyrd's repositories). Status badges everywhere: "Available", "Our repositories only", "Designed". Includes the accountability ladder as a four-step graphic with Versioned and Tracked marked as what exists and Proven/Gated "designed, not offered". Docs have top-level tabs "CLI" and "Intentional Release"; the Release tab exists but holds a short "about this process" stub; the CLI tab has the sidebar and the two pages.
- **Tone:** clear product-company explanation, structured, confident but status-honest.
- **CLI vs Release:** both shown side by side, honestly labelled (Q02: describe both with explicit status).
- **Visual:** crisp modern SaaS: white and slate, one strong cool accent (indigo or teal), diagrams drawn in SVG/CSS, rounded cards, a sans like Geist or Inter Tight.

## 5. Every ecosystem, one version
- **Structure:** ecosystem-led. Hero: "One version. Every manifest." The centerpiece is an interactive ecosystem switcher (React island or small script): choose npm / Cargo / Pub / Python / MSBuild / Go / Dev Container / JSON-TOML-YAML, and see that manifest before and after `apply`, with only the version line changed (formatting and comments untouched). Then release units, then a short install section with OS/package-manager tabs. Docs: a sidebar, plus a "by ecosystem" group in the nav visual (not-yet-linked).
- **Tone:** practical, friendly, concrete.
- **CLI vs Release:** CLI only. Intentional Release isn't on the landing at all; one line in the docs footer (Q02: say as little as possible until it opens).
- **Visual:** light with lively but tasteful colour: each ecosystem gets a muted tint; a geometric sans (e.g. Space Grotesk or Manrope); diffs with green/red line markers.

## 6. Proof from Git alone
- **Structure:** trust-and-provenance led. Hero about verifiability ("Anyone can check what you released, from Git alone"). Centerpiece: an annotated tag object rendered as a document/certificate showing the tag record fields (version, commit, Intentional version, plan digest), next to `intentional verify` output with stable diagnostic codes. Then the accountability ladder as an ascending staircase: Versioned (the CLI), Tracked (offered by Wyrd's release template), Proven and Gated (designed, not offered). Docs: specification feel, numbered headings, right-rail "on this page", left nav.
- **Tone:** sober, precise, audit-minded; short declarative sentences.
- **CLI vs Release:** the CLI gives you Versioned; the ladder shows where Intentional Release takes it, framed as how Wyrd runs its own releases, not an offer.
- **Visual:** off-white with faint technical grid, deep ink blue or black, a mono for data, a precise grotesk; seal/stamp motif used sparingly.

## 7. Built for you and your agent
- **Structure:** dual-audience. A prominent toggle near the top, "For you / For your agent" (React island), that switches the hero and the how-it-works copy between a human-facing version and an agent-facing version (with `intentional skill` printing SKILL.md, plain-text instructions an agent can follow, a copyable prompt like "Install intentional and run `intentional skill`"). Show the SKILL.md output excerpt. Docs: each page has a "Copy page as Markdown" button and a "For agents: `intentional skill`" callout; clean sidebar.
- **Tone:** conversational, modern, direct.
- **CLI vs Release:** CLI front and center; a small "How we use it" section mentions Intentional Release runs Wyrd's own releases, with a note it's not open yet (Q02: as how our own releases are made).
- **Visual:** dark-mode-first with soft depth (subtle gradients, glass cards are OK in moderation), a humanist sans; accent in a warm violet or coral. Must still be crisp, not generic AI-startup purple soup.

## 8. The one-pager
- **Structure:** radically minimal single column. Big logo mark, one-sentence definition, the install command with tabs (Homebrew, Cargo, npm, npx), the demo gif, then exactly five short facts (from the benefits), then links: Docs, GitHub, Changelog. Nothing else on the landing. Docs: a minimal index-of-contents page at `/8/docs/` listing every nav entry in a typographic table (built ones linked), each guide page centered single column with no sidebar, a slim header with a back link.
- **Tone:** spare. Every sentence earns its place.
- **CLI vs Release:** the landing doesn't mention Intentional Release. The docs contents page lists "Release processes" with the note "Intentional Release: not open yet" (Q02: omit from the product page).
- **Visual:** Swiss: black on white (or white on black), very large type (e.g. a neo-grotesk like Inter Display or "Instrument Sans"), strict grid, no decoration, the logo doing the work.
