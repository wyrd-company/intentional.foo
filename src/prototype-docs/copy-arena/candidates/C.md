# Candidate C

## Approach
Both pages lead with the failure modes maintainers and reviewers actually suffer—guessing version bumps from commit logs, juggling a different release tool per language, and maintaining brittle release workflows that lose track of what shipped—before showing how the tools remove them. On the CLI page, the arc opens with accurate versioning and preserved intent (maintainer outcomes 1–3 and contributor outcomes 1–3), moves into polyglot consistency without mangled manifests (outcomes 4–5), and closes on keeping Git and CI under your control plus offline proof and coding-agent support (outcomes 6–8). On the Release page, the arc opens with shipping the exact tested build to every destination (deliver-changes outcomes 1–2), proves visibility and partial-failure recovery through the interactive route (outcomes 5–6), highlights zero-friction GitHub approvals on any plan (approver goals and outcome 4), and closes on replacing custom release glue with proportionate accountability (outcomes 7–8).

## cli.meta
- cli.meta.title: intentional: accurate versions and changelogs across every language
- cli.meta.description: Stop guessing version bumps from commit logs. Record what each change means when you make it, so every release gets the right version and changelog across all your languages.
Why: Serves maintainer outcomes 1, 2, 3 and 4 by pairing accurate versioning and user-facing changelogs with cross-ecosystem consistency.

## cli.hero
- cli.hero.h1: Stop guessing versions at release time.
- cli.hero.lede: Commit logs say how code changed, not what it means for users. With `intentional`, whoever makes a change records its impact while it is fresh, so every release gets the right version and changelog in any language.
- cli.hero.links: "Cargo, npm or npx", "Read the docs", "Source on GitHub"
Why: Opens with maintainer outcomes 1, 2 and 3 (avoiding misjudged bumps and lost intent) while including both human contributors and coding agents ("whoever makes a change") and framing the terminal demo right below.

### Alternative: cli.hero
- cli.hero.h1: One way to version every language you ship.
- cli.hero.lede: Stop learning a different release tool for each ecosystem and reconstructing changelogs from commits. `intentional` captures what each change means when you make it, so every release gets the right bump and changelog from one CLI.
- cli.hero.links: "Cargo, npm or npx", "Read the docs", "Source on GitHub"
Why it is as strong: Leads with maintainer outcome 4 (eliminating per-language release practices, the exact gap that led the author to build the tool) while immediately grounding why declaring intent at change time fixes version bumps and changelogs.

## cli.eco
- cli.eco.h2: Stop maintaining a release tool per language.
- cli.eco.body: You should not need a separate release tool for every language, or tools that mangle your manifests. Record a change once, and `intentional apply` writes the next version into every manifest with comments, key order and spacing untouched. Pick a file to inspect the diff.
- cli.eco.legend: One release commit. Pick a file to see the diff.
- cli.eco.caption.npm: Only the "version" field changes; key order, indentation and the exports map stay as you wrote them.
- cli.eco.caption.cargo: Only [package] version moves; your inline comment and dependency table stay untouched.
- cli.eco.caption.pub: Only the top-level version changes; your SDK constraint and blank lines stay.
- cli.eco.caption.python: Only the PEP 621 version in [project] moves; your build-system table stays untouched.
- cli.eco.caption.msbuild: Only <Version> changes; surrounding properties and XML layout stay intact.
- cli.eco.caption.go: Go reads versions from Git tags, so go.mod stays clean; tag v1.5.0 on this commit carries the version.
- cli.eco.caption.devcontainer: Only the version in the Feature or Template JSON changes; every other option stays untouched.
- cli.eco.caption.generic: Target any JSON, TOML or YAML version field without disturbing comments or spacing around it.
Why: Serves maintainer outcome 4 and the maintainer frustration with tools that reformat files, framing the diff picker as proof of both cross-ecosystem reach and surgical edits.

## cli.units
- cli.units.h2: Keep everything that ships together on one version.
- cli.units.body: Bumping manifests by hand across languages invites version drift and split changelogs. Define each shippable unit once in `.intentional/config.yml`—with one manifest, several, or none—so one `apply` and `tag` keeps every version, changelog and tag aligned.
- cli.units.card1.kind: One manifest.
- cli.units.card1.text: A standalone Rust crate: its version stays in sync with Cargo.toml and its tag.
- cli.units.card2.kind: Several.
- cli.units.card2.text: One library across multiple ecosystems: every manifest gets the same version, never drifting apart.
- cli.units.card3.kind: None.
- cli.units.card3.text: A Go module: no manifest to maintain, and the Git tag carries the version.
Why: Serves maintainer outcome 5 (preventing the same software released across ecosystems from drifting in identity or description) by framing release units as the safeguard against mismatched versions.

## cli.run
- cli.run.h2: Keep your release process. Drop the guesswork.
- cli.run.body: You should not have to replace your Git habits or CI just to fix versioning. Intentional never commits, pushes, publishes or touches a hosting platform; it only versions and tags. Filled nodes are Intentional; open nodes stay yours.
- cli.run.add: Capture what a change means while it is fresh, so reviewers can check the code against its stated purpose. Saved as a small Markdown file under .intentional/intents/.
- cli.run.status: See at any moment what is waiting to release, what the next version will be, and whether any manifest has drifted from its tag. Nothing is written.
- cli.run.apply: Turn pending intents into the right versions and changelogs across every manifest in one planned step, consuming the intents. Run with --dry-run to inspect changes first.
- cli.run.commit: Your commit, your message, your branch rules. Intentional never writes commits.
- cli.run.tag: Record what shipped in annotated Git tags that bind each version, its commit and the plan digest, giving you an auditable history in Git.
- cli.run.push: Your push, your CI, your publishing pipeline. Keep whatever already delivers your builds.
- cli.run.around.h3: Checks, proofs and agents
- cli.run.around.check: Run in CI to catch missing baselines, bad intents or manifest drift before a release goes out.
- cli.run.around.verify: Prove later that a release matches its plan and has not been altered, offline from Git history alone.
- cli.run.around.skill: Give coding agents a SKILL.md matched to the installed binary, so they declare changes and run releases right.
Why: Serves the maintainer goal of keeping their own release process while delivering contributor outcomes 1, 2 and 4 (reviewing code against stated intent and equipping coding agents) and maintainer outcomes 6, 7 and 8 (visibility, CI checks and offline verification).

## cli.install
- cli.install.h2: Drop it into any repo. Only Git required.
- cli.install.body: No Node runtime required for a Rust repo, and no credentials to wire up. Prebuilt native binaries cover Linux (x64, arm64), macOS (arm64) and Windows (x64); Cargo builds from source anywhere else.
- cli.install.next: Adopt an existing repository without hand-writing config: `intentional init` scans your manifests and proposes release units with the evidence for each, for you to confirm. Get started in the docs.
Why: Removes the adoption barrier from maintainer outcome 4 (no foreign runtime or platform lock-in to version a repository, and guided setup for existing repos).

## cli.onward
- cli.onward.h2: Ship the tested build everywhere: Intentional Release
- cli.onward.body: Skip writing custom release orchestration for every repo. Stage, test, approve and deliver the same build to every destination, with retryable steps.
Why: Bridges from versioning to deliver-changes outcomes 1, 2 and 8 by showing how the tagged version reaches users without hand-built release glue.

## rel.meta
- rel.meta.title: Intentional Release: ship the tested build to every destination
- rel.meta.description: Stop maintaining fragile release workflows per repo. Intentional Release stages and tests your build once, holds for GitHub approval when needed, and confirms it reaches every destination. Early preview.
Why: Leads with deliver-changes outcomes 1, 2 and 8 so search and shared links immediately communicate the problem solved and the core guarantee.

## rel.hero
- rel.hero.h1: Ship the build you tested, everywhere.
- rel.hero.lede: Stop maintaining fragile release workflows in every repo. Build once, stage and test that artifact, require approval when needed, and confirm it reaches everywhere users get it.
- rel.hero.links: "Read how to adopt a repository", "Starts with the intentional CLI"
- rel.form.button: Join the early preview
- rel.form.thanks: You are on the list. We will write to you about the early preview.
Why: Leads with deliver-changes outcomes 1 and 2 (users get the exact build that was checked, everywhere) and outcome 8 (no hand-built release workflows per repo).

### Alternative: rel.hero
- rel.hero.h1: Stop babysitting releases across every registry.
- rel.hero.lede: Cut a tag and let Intentional Release stage, test, gate and publish the same build everywhere—holding on slow or failed steps so you never wonder what reached users.
- rel.hero.links: "Read how to adopt a repository", "Starts with the intentional CLI"
- rel.form.button: Join the early preview
- rel.form.thanks: You are on the list. We will write to you about the early preview.
Why it is as strong: Opens directly on the daily operational pain of deliver-changes outcomes 2, 5, 6 and 8 (watching slow registries, partial failures and manual retries) while still promising one tested build everywhere.

## rel.route
- rel.route.h2: See every step. Recover without starting over.
- rel.route.body: This repo uses Gated releases, so nothing ships unchecked. Press Approve to watch one tested build move through every destination.
- rel.route.tag: Cut by `intentional tag`. You get one place to see where the release stands, with every check, approval and publication tied back to this tag.
- rel.route.build.h3: Built once, in your own workflows.
- rel.route.build.p: Keep your own build, signing and upload steps, and never rebuild per registry.
- rel.route.stage.h3: Tested from the file users will get.
- rel.route.stage.p: Catch packaging bugs before anyone can install them, by testing the exact artifact that publishes.
- rel.route.approve.h3: Nothing ships until a reviewer vouches.
- rel.route.approve.p: Production holds here until someone you trust approves the staged build on the GitHub commit.
- rel.route.dest.gh: Attaches the exact build staging tested, not a fresh rebuild.
- rel.route.dest.crates: Publishes and waits until crates.io serves it, so slow registries never go unnoticed.
- rel.route.dest.npm: Publishes and confirms users can actually install the new version.
- rel.route.dest.brew: Updates your tap with the same staged build, so Homebrew users never drift.
- rel.route.dest.action: Moves the floating v2 tag to this tested release.
- rel.route.fail.static: A failed publish never leaves you guessing what already shipped. The release holds right here, and re-running retries only this step without redoing the rest.
- rel.route.fail.live: crates.io failed. Retry just this step; the other destinations do not start over.
- rel.route.done.h3: Every user gets the tested build.
- rel.route.done.p: No partial releases and no mystery drift: every registry, package index and environment now serves the exact build staging checked.
Why: Frames the interactive route around deliver-changes outcomes 1, 2, 5 and 6 so every node proves artifact integrity, registry arrival confirmation and isolated recovery on failure.

## rel.gh
- rel.gh.h2: No new tool for approvers.
- rel.gh.lede: Progress, approvals and retries live on the GitHub commit, so reviewers never hunt through logs or learn another tool.
- rel.gh.body: Protect private repositories without upgrading your GitHub plan: approval gates work on any plan, and integrate with GitHub's own environment reviewers where your plan includes them.
Why: Directly addresses the approver persona's frustrations (contextless requests buried in workflow runs, Enterprise-only gates on private repos) and deliver-changes outcome 4.

## rel.adopt
- rel.adopt.h2: Stop designing release pipelines from scratch.
- rel.adopt.body: Start with `intentional` for versioning; Intentional Release reads its release model directly, so you never duplicate your package inventory across CI files.
- rel.adopt.step1.h3: Describe what you ship.
- rel.adopt.step1.body: Instead of one overgrown workflow you cannot follow or retry in parts, the interview generates a small workflow per step and lists what to configure. It asks:
- rel.adopt.step1.q1: Where do people get what you release?
- rel.adopt.step1.q2: How is each file built, and which of your own workflows run as release hooks?
- rel.adopt.step1.q3: What could a bad release reach, and which accountability level do you choose?
- rel.adopt.step2.h3: Pick the accountability you need.
- rel.adopt.step2.body: Match ceremony to risk without building it yourself. Each level adds to the last; pick any level per repo.
- rel.level.versioned: Accurate versions, changelogs and offline-verifiable tags from intentional.
- rel.level.tracked: Visibility from tag to every destination, with failed steps held and retried in place.
- rel.level.proven: Audit proof of who released what, from which commit and workflow, and what passed.
- rel.level.gated: A production hold until someone you trust approves the staged build in GitHub.
- rel.adopt.step3.h3: Commit the workflows and install the GitHub App.
- rel.adopt.step3.body: Install the Intentional Release GitHub App to register the repo. Your next `intentional tag` starts its first release. / Choose who signs: Intentional Release, or your own GitHub App making release commits and tags with its key kept where you keep it.
Why: Serves deliver-changes outcomes 4, 7 and 8 and the maintainer frustrations with monolithic workflows and hand-built accountability, while respecting signing ownership.

## rel.join
- rel.join.h2: Join the early preview.
- rel.join.lede: Stop maintaining custom release workflows per repo. Leave your email and we will write about the early preview.
- rel.join.back: Start today with `intentional`, the CLI that versions and tags every repo; Intentional Release builds directly on it.
Why: Closes on deliver-changes outcome 8 while giving readers an immediate path to start gaining value today with the CLI.
