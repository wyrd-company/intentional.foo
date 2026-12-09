# The eight directions

Each alternative takes a different position on structure, on how the product page and the docs relate, on tone, and on how the CLI and Intentional Release are presented. Visual notes are a starting point, not a cage; make them distinct from each other.

**Round 2.** Keep each alternative's structure, tone and visual language. Replace its **CLI vs Release** line with the **Round 2 Release** line below it: Release is now a full product in early preview, with the "Join the early preview" form, and every alternative gains a Release docs page. Remove any "only for our own repositories", "not open", "designed, not offered" or "Tracked today" wording.

## 1. Docs are the product page
- **Structure:** no separate marketing page. `/1/` is the docs home: a persistent left sidebar (the full nav) on every page, and the landing is a docs-style overview: a one-paragraph definition, the install command, a "the release in five commands" block, ecosystem table, and cards into the guides. `/1/docs/` and `/1/docs/verify/` share the exact same shell.
- **Tone:** reference manual. Neutral, exact, second person, no persuasion.
- **CLI vs Release:** CLI only up front. Intentional Release appears only as a sidebar/reference entry "Release processes" explained as "the Release Model a release process template reads", and a one-line note that Wyrd's own release template exists and isn't offered to others yet (Q02: describe it only as a template).
- **Round 2 Release:** Release is the second half of the docs: the sidebar has two top-level products, `intentional` and Intentional Release (Early preview badge). The docs home introduces both side by side, each with its call to action, and the five-command block continues into "what Release does after `tag`". The Release docs page uses the same shell.
- **Visual:** light, quiet, system-ish sans (e.g. Inter) plus a mono; monochrome greys with one restrained accent; dense but calm, like good API docs.

## 2. The terminal session
- **Structure:** the landing page is one long, annotated terminal session that walks a release: `intentional add` → `status` → `apply` → `git commit` (yours) → `tag` → `verify`. Each step is a terminal block with a margin note on what Intentional did and what it left to you. Install command at top and bottom. Use `demo.gif` once. Docs: man-page styled pages (NAME, SYNOPSIS, DESCRIPTION-like headings around the Markdown), a compact top bar, no sidebar on mobile.
- **Tone:** terse, dry, command-line literate.
- **CLI vs Release:** all CLI. Release appears at the end as "How intentional releases itself": the same tags carried on by Wyrd's own release process (Q02: as how its own releases are made). No offer.
- **Round 2 Release:** The session keeps going after `intentional tag`: a second act, `# from here, Intentional Release`, streams the service's log as it follows the release (build once, stage, smoke test, wait for approval, publish to each destination, wait until each package is available), with margin notes on who did what. The early preview form is a terminal-styled prompt. Docs get an `intentional-release(7)` man page.
- **Visual:** dark, monospace throughout (e.g. JetBrains Mono / IBM Plex Mono), amber or paper-white text on near-black, hairline rules. Not neon green hacker cliché.

## 3. The essay
- **Structure:** an argued long-form landing, like a well-set magazine essay: headline thesis ("Decide what a change means when you make it"), sections that build the argument (intent at change time, one tool for every ecosystem, Git as the record, your process stays yours, agents), with pull quotes and small inline code. Install as a quiet, elegant block near the top and at the end. Docs are a separate "Handbook": reading-width serif column, chapter numbering, previous/next links at the bottom, table of contents page-top rather than a sidebar.
- **Tone:** thoughtful, opinionated, first-person plural ("we").
- **CLI vs Release:** CLI is the subject. A closing section "What comes after the tag" previews Intentional Release and the accountability ladder, clearly labelled as in use only for our own repositories and not open (Q02: as a preview of what is coming).
- **Round 2 Release:** The essay's argument now spans both: Part I is the CLI (decide at change time; Git is the record), Part II is Intentional Release ("What comes after the tag" becomes a full part: one build shipped everywhere, the ladder, the approver). The early preview invitation closes Part II. The Handbook gains Part II: Release.
- **Visual:** warm paper background, a serif display + text face (e.g. Fraunces / Newsreader / Source Serif), ink-black, one warm accent, generous whitespace.

## 4. Two layers, one diagram
- **Structure:** product page organised around a layered diagram: the CLI as the base layer (available now) and Intentional Release as an optional layer on top (in use for Wyrd's repositories). Status badges everywhere: "Available", "Our repositories only", "Designed". Includes the accountability ladder as a four-step graphic with Versioned and Tracked marked as what exists and Proven/Gated "designed, not offered". Docs have top-level tabs "CLI" and "Intentional Release"; the Release tab exists but holds a short "about this process" stub; the CLI tab has the sidebar and the two pages.
- **Tone:** clear product-company explanation, structured, confident but status-honest.
- **CLI vs Release:** both shown side by side, honestly labelled (Q02: describe both with explicit status).
- **Round 2 Release:** Both layers are products now. Badges: CLI "Available", Release "Early preview". The ladder shows all four levels as what Release offers, the owner choosing per repository. Each layer has its own call to action. The docs' Intentional Release tab holds the real adopt-a-repository page.
- **Visual:** crisp modern SaaS: white and slate, one strong cool accent (indigo or teal), diagrams drawn in SVG/CSS, rounded cards, a sans like Geist or Inter Tight.

## 5. Every ecosystem, one version
- **Structure:** ecosystem-led. Hero: "One version. Every manifest." The centerpiece is an interactive ecosystem switcher (React island or small script): choose npm / Cargo / Pub / Python / MSBuild / Go / Dev Container / JSON-TOML-YAML, and see that manifest before and after `apply`, with only the version line changed (formatting and comments untouched). Then release units, then a short install section with OS/package-manager tabs. Docs: a sidebar, plus a "by ecosystem" group in the nav visual (not-yet-linked).
- **Tone:** practical, friendly, concrete.
- **CLI vs Release:** CLI only. Intentional Release isn't on the landing at all; one line in the docs footer (Q02: say as little as possible until it opens).
- **Round 2 Release:** "One version. Every manifest." extends to "…and every place it ships": after the manifest switcher, a second interactive or visual section maps one tag to each destination (GitHub Releases, crates.io, npm, Homebrew tap, Action major tag), which is what Release does. Release gets a section with its early preview form. Docs nav gains Release.
- **Visual:** light with lively but tasteful colour: each ecosystem gets a muted tint; a geometric sans (e.g. Space Grotesk or Manrope); diffs with green/red line markers.

## 6. Proof from Git alone
- **Structure:** trust-and-provenance led. Hero about verifiability ("Anyone can check what you released, from Git alone"). Centerpiece: an annotated tag object rendered as a document/certificate showing the tag record fields (version, commit, Intentional version, plan digest), next to `intentional verify` output with stable diagnostic codes. Then the accountability ladder as an ascending staircase: Versioned (the CLI), Tracked (offered by Wyrd's release template), Proven and Gated (designed, not offered). Docs: specification feel, numbered headings, right-rail "on this page", left nav.
- **Tone:** sober, precise, audit-minded; short declarative sentences.
- **CLI vs Release:** the CLI gives you Versioned; the ladder shows where Intentional Release takes it, framed as how Wyrd runs its own releases, not an offer.
- **Round 2 Release:** Proof runs the whole way: intent → tag record → one staged build → approval → publication, each link verifiable. The ladder staircase presents all four levels as what Release offers, with what each adds to the proof. Release has its own section and early preview form; spec-style Release docs.
- **Visual:** off-white with faint technical grid, deep ink blue or black, a mono for data, a precise grotesk; seal/stamp motif used sparingly.

## 7. Built for you and your agent
- **Structure:** dual-audience. A prominent toggle near the top, "For you / For your agent" (React island), that switches the hero and the how-it-works copy between a human-facing version and an agent-facing version (with `intentional skill` printing SKILL.md, plain-text instructions an agent can follow, a copyable prompt like "Install intentional and run `intentional skill`"). Show the SKILL.md output excerpt. Docs: each page has a "Copy page as Markdown" button and a "For agents: `intentional skill`" callout; clean sidebar.
- **Tone:** conversational, modern, direct.
- **CLI vs Release:** CLI front and center; a small "How we use it" section mentions Intentional Release runs Wyrd's own releases, with a note it's not open yet (Q02: as how our own releases are made).
- **Round 2 Release:** The toggle stays for the CLI, and Release brings in the third person: your agent prepares the release, Intentional Release carries it, and a person approves production with one press in GitHub. Release gets a full section with the early preview form. Docs gain the Release page with the same copy-as-Markdown affordances.
- **Visual:** dark-mode-first with soft depth (subtle gradients, glass cards are OK in moderation), a humanist sans; accent in a warm violet or coral. Must still be crisp, not generic AI-startup purple soup.

## 8. The one-pager
- **Structure:** radically minimal single column. Big logo mark, one-sentence definition, the install command with tabs (Homebrew, Cargo, npm, npx), the demo gif, then exactly five short facts (from the benefits), then links: Docs, GitHub, Changelog. Nothing else on the landing. Docs: a minimal index-of-contents page at `/8/docs/` listing every nav entry in a typographic table (built ones linked), each guide page centered single column with no sidebar, a slim header with a back link.
- **Tone:** spare. Every sentence earns its place.
- **CLI vs Release:** the landing doesn't mention Intentional Release. The docs contents page lists "Release processes" with the note "Intentional Release: not open yet" (Q02: omit from the product page).
- **Round 2 Release:** The one-pager now carries two products in the same spare style: the CLI block (install tabs, demo, facts), then an equally spare Intentional Release block (one sentence, the ladder as four words, early preview form). The contents page lists Release's docs as their own group.
- **Visual:** Swiss: black on white (or white on black), very large type (e.g. a neo-grotesk like Inter Display or "Instrument Sans"), strict grid, no decoration, the logo doing the work.

# Round 3

All three open with alternative 8's stark first screen and carry alternative 5's content, on two landing pages each (`/n/` CLI, `/n/release/` Release). They differ in how the page continues below the hero.

## 9. Statement and artifact
- **Below the hero:** the page keeps hero-scale type all the way down, alternating one large statement with one large, real artifact. The artifact is the thing itself at full width: the manifest file set big in mono, black on white, the version line the only thing that moves. The ecosystem picker is a row of ecosystem names set as large type (not small tabs); choosing one swaps the file. Release units appear as the actual configuration and resulting tags, not cards. On the Release page: the tag set huge, then the five destinations as a large typographic list where choosing one draws its route; the ladder as four statements that each say what the level adds, in the same scale.
- **Rhythm:** big statement, big artifact, repeat. Generous but never empty; no small print floating alone.

## 10. The page is the run
- **Below the hero:** the scroll is a release in progress. On the CLI page the reader scrolls through `intentional add`, `status`, `apply` and `tag` as one continuous session: at `apply` a wall of all eight manifests updates its version lines together, the rest of each file unchanged; at `tag` the tags appear. Use CSS scroll-driven animation or a small IntersectionObserver script, and respect `prefers-reduced-motion` (show the end state). On the Release page the scroll carries one tag through build once, stage and test, approve, and publish to each destination, with a failed step held and retried to show recovery; the ladder is shown as which of those steps each level adds.
- **Signal colour:** black and white plus one signal colour used only for what changed (the version lines, the current step).

## 11. One control
- **Below the hero:** each page is driven by a single, obvious control and shows the whole system answering it. CLI page: choose patch, minor or major (and optionally which release unit), and all eight manifests, shown together at once in a tight, stark grid, rewrite their version lines, the changelog entry appears, and the tags that `tag` would create are listed. Release page: choose a ladder level (Versioned, Tracked, Proven, Gated), and the release path drawn below gains or loses its steps (tracking, the provenance record, the approval gate) between the one tag and the five destinations.
- **Rhythm:** the control and its result are the centre of the page; short plain text around them explains what you are seeing. Install and the form sit directly after, in the same stark language.

# Round 4

Stark, and each look built from one piece of the product's own material. Same pages and content as round 3.

## 12. The branch line
- **Material:** the logo's own cut: one stroke with two round commit nodes, leaving the stem of the "i" at an angle.
- **How it shapes the page:** a single continuous line, drawn in the logo's stroke weight and angle, runs down the page and is its only divider and connector. Sections hang off it at nodes. It forks where the product forks: on the CLI page, at release units (one decision, several manifests, several tags); on the Release page, from one tag into the five destinations, with the approval gate as a node the line must pass. Nodes fill in as the reader reaches or acts on them. Everything else is type on white.

## 13. The history
- **Material:** Git's own record: the commit graph, short hashes, annotated tags pointing at commits, refs. What `git log --graph --decorate` shows, but never as a terminal screenshot.
- **How it shapes the page:** the page is a history read top to bottom. A narrow rail on the left carries the graph; each section is a commit, with its short hash and subject line as the section's label, and the content as its body. Tags hang off commits as labels set in the heavy type; they are the page's emphasis. On the CLI page the history is the change being made, versioned, committed and tagged. On the Release page, the tag is the root and the destinations, approval and recovery are recorded against it, each step a record that points back at the same tag and commit.

## 14. The version number
- **Material:** the semantic version itself: MAJOR.MINOR.PATCH, three numbers and two dots, and the rule that raising one resets those to its right.
- **How it shapes the page:** the grid has three columns that are the three parts of a version, and the page uses them as structure: what breaks (major), what's added (minor), what's fixed (patch). Numbers are the dominant typographic element, set very large and tabular, and change in place when the reader acts (1.4.0 to 1.5.0, the patch resetting to 0). The dot is the only ornament. On the Release page, the same three-part discipline orders the ladder and the path from one version to its destinations; the version stays fixed and huge while everything around it moves toward release.

# Round 6: copy

Alternative 15's design, unchanged, with new copy from a copy arena (`src/prototype-docs/copy-arena/`). Four models wrote competing copy from the jobs to be done and personas; a council of three scored it blind.

## 16. Releases that say what they change

The winning candidate (B), with the best lines of the others grafted in and every claim the council or the synthesis found unsupported corrected.

## 17. Show users what an upgrade will change

16 with an upgrade-first opening and the polyglot reason as the ecosystem heading, so the runner-up framing (D) can be seen whole.

## 18. The operator's picks

16's CLI hero with 17's ecosystem and release-unit headings; Release leads with "Stop writing release glue for every repository."; the interview shows the release template's own questions; the Approve button is raised, rounded and ringed so it reads as the thing to press.
