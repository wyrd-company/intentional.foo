# Brief for the intentional.foo design (round 5)

Round 5 converges on one design, alternative 15. Everything in `BRIEF-round-4.md`, `BRIEF-round-3.md` and `BRIEF.md` still holds unless this file changes it.

## What the operator said after round 4

- **12 is the favourite.** The logo cut and the heavy line are remarkable. Its look is the site's look.
- **Width:** on a 4k screen 12 is left-justified. It should be centered and boxed to 1200px wide, like 8 (`max-width:1200px; margin:0 auto`). The line and everything hanging off it sit inside that box.
- **12's manifest demonstrator is weak:** the ecosystem names set as a wrapped row of large words, and a small note under the file. **13's is the strongest:** a list of the files in the commit (name, path, how many lines changed, Go "unchanged"), each with a round node to choose it, beside a diff of the chosen file with the old version line struck through and the new one inverted, and the file's note under it. Use 13's demonstrator, drawn in 12's language (12's nodes and stroke weight).
- **Release: 13's page is the best,** but "it needs some work" and "the copy is a bit bad in places". Use 13's Release structure (the tag as the root, every step recorded against it, the approval, the fork into five destinations that rejoin, the ladder) in 12's look, and rewrite its copy.
- **The ladder starts with Versioned selected,** not Gated.
- **Docs:** the operator wants to see them. Base them on alternative 1's docs (`src/pages/1/docs/`), in 12's style, with the docs broken into **sections at the top**: a row of section tabs across the top of every docs page (as on docs sites that split Users, Administration, Developers, References), each section with its own left sidebar of groups and pages, and an "On this page" list on the right.

## Copy

Plain, precise English, as `BRIEF.md` asks. The sentences in 13's Release page that need work include headings that describe a state rather than say something ("Approved for production" before anything is approved), repeated phrases ("sample-cli@2.0.3 at 4f2a9c1" on every row), and explanations that stack clauses ("Who released it, from which commit and workflow, and what was checked along the way, is recorded against the tag."). Each section says one thing; its heading says it; the text under it is one or two short sentences. Keep facts to the concepts and docs.
