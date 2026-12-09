# Candidate B

## Approach
A release is a statement to the people who depend on you: this is what changed, and this is what you are getting. The CLI page is about making that statement accurate: whoever makes a change says what it means while it is fresh, so a breaking change does not ship as a fix and nothing ships undescribed, in every ecosystem, without giving up your files or your process. The Release page finishes the same thought: the build you tested is the one that arrives, everywhere, with the accountability you chose. Each section opens on the top-ranked outcome it serves and leaves the mechanism to the notes beside its demonstration.

## cli.meta
- cli.meta.title: intentional: releases that say what they change
- cli.meta.description: Say what each change means for users when you make it. intentional turns that into the next version and changelog for everything your repository releases, in every ecosystem, recorded as Git tags anyone can verify.
Why: The maintainer's job is to tell dependents accurately what each release changes, so the search result leads with that and with the two things that make it believable (every ecosystem, verifiable tags).

## cli.hero
- cli.hero.h1: Releases that say what they change.
- cli.hero.lede: A breaking change shipped as a fix is found by your users. With the `intentional` command line tool, whoever makes a change says what it means for them, while it is fresh. The version and changelog follow, whatever the ecosystem.
- cli.hero.links: "Or Cargo, npm or npx", "Read the docs", "Source on GitHub"
Why: Leads with the maintainer job's first three outcomes (a release presented as less significant than it is, a change that reaches users undescribed, intent lost before release), in the words of the maintainer's own frustration, and it is also what the dependent wants to hear.

### Alternative: cli.hero
- cli.hero.h1: One way to release, whatever the language.
- cli.hero.lede: A release tool for one ecosystem cannot be used for the next, so each language gets its own practice. `intentional` is one command line tool for all of them. Say what a change means once; every version and changelog follows.
- cli.hero.links: "Or Cargo, npm or npx", "Read the docs", "Source on GitHub"
Why it is as strong: It leads with the maintainer persona's first goal and first frustration (one tool per ecosystem), which is the reason the CLI was built and the pain a reader arriving from a single-ecosystem tool already feels, where the main version leads with the harm to their users.

## cli.eco
- cli.eco.h2: One release practice, not one per language.
- cli.eco.body: A release tool built for one ecosystem leaves every other language with its own practice, and can leave one library with a different number in each. Here, one declared change and one `intentional apply` give every manifest the same version. The rest of each file stays as you wrote it.
- cli.eco.legend: One release commit. Choose a file to see its diff.
- cli.eco.caption.npm: A one-line diff: the "version" field. Key order, indentation and the exports map stay as you wrote them.
- cli.eco.caption.cargo: Only [package] version moves. Your trailing comment and the dependency table are untouched.
- cli.eco.caption.pub: The top-level version key changes. The SDK constraint and your blank lines stay.
- cli.eco.caption.python: PEP 621: the version in the [project] table changes. The build-system table is left alone.
- cli.eco.caption.msbuild: The <Version> property changes. Other properties and the element layout stay.
- cli.eco.caption.go: Go modules take their version from the Git tag, so apply writes nothing here. The same decision still releases it: the tag v1.5.0 on this commit is the version.
- cli.eco.caption.devcontainer: Dev Container Features and Templates carry their version in their own JSON file. It is the only line that changes.
- cli.eco.caption.generic: Anything else: point a projection at any JSON, TOML or YAML version field. The comments and spacing around it are kept.
Why: Serves the maintainer's outcomes on the number of release practices to keep up and on the same software being identified differently in each ecosystem, and answers the frustration with tools that rewrite your files, which is exactly what the one-line diff proves.

## cli.units
- cli.units.h2: Version the thing you ship, not its files.
- cli.units.body: Your users see one library, even when its version lives in several manifests, or in none. So you version it as one: a release unit, with one version and one changelog. Describe your units once in `.intentional/config.yml`; one `apply` and one `tag` then give each its own tag.
- cli.units.card1.kind: One manifest.
- cli.units.card1.text: A Rust crate. The simple case: its version goes into its Cargo.toml.
- cli.units.card2.kind: Several.
- cli.units.card2.text: A library published to several ecosystems. One decision, so the number never differs between them.
- cli.units.card3.kind: None.
- cli.units.card3.text: A Go module. No file carries the version, so the tag does. Same commands.
Why: Frames release units as the way the same software keeps one identity and one description wherever it is released (the maintainer's fifth outcome), seen from the dependent's side, instead of as a definition to learn.

## cli.run
- cli.run.h2: Keep your release process. Add four commands.
- cli.run.body: A release tool should not take over steps you want to own. Intentional only versions and tags. It never commits, pushes, publishes or calls a hosting platform, so it fits the process you have. The filled nodes are its steps; the open ones stay yours.
- cli.run.add: Run it with the change, while you know what it means for users. The intent is a small Markdown file under .intentional/intents/, committed and reviewed with the code.
- cli.run.status: See at any moment what is waiting and how significant the next release will be: pending intents, current versions from tags, next versions, any drift. Nothing is written.
- cli.run.apply: Release time has nothing left to work out. One planned operation writes every manifest and changelog and consumes the intents. Preview it first with a dry run.
- cli.run.commit: Yours, made the way you make every commit. Intentional never commits.
- cli.run.tag: The record of what was released. Each annotated tag binds the version, its commit and the plan digest, so anyone can check it later.
- cli.run.push: Yours too. So are building and publishing, with the CI you already have.
- cli.run.around.h3: And for everyone else
- cli.run.around.check: In CI: catches a release problem, such as a manifest that has drifted from its tag, before it ships.
- cli.run.around.verify: For anyone who depends on you: confirms a release is what its tags record, offline, from Git history alone.
- cli.run.around.skill: For your coding agent: prints a SKILL.md that matches the installed version, so the convention is written where an agent can read and follow it.
Why: The heading serves the maintainer's goal to keep their own process and add to it; the row notes carry the contributor's job (say it while it is fresh, have it reviewed with the change) and the outcome on time spent at release working out what changed; the last three lines name who each command is for: the reviewer in CI, the dependent, and the coding agent.

## cli.install
- cli.install.h2: Install one executable. It needs only Git.
- cli.install.body: No service to sign up for and no credentials to hand over. Prebuilt for Linux (x64, arm64), macOS (arm64) and Windows (x64); anywhere else, Cargo builds it from source.
- cli.install.next: Then run `intentional init`. It finds your manifests and proposes release units for you to confirm, with its evidence, even in a repository that already releases or uses Changesets. Get started in the docs.
Why: Lowers the cost of trying it for a maintainer who is wary of tools that take over, and tells the reader with an existing release history, or coming from Changesets, that they are not starting over.

## cli.onward
- cli.onward.h2: Intentional Release: from the tag to your users
- cli.onward.body: A tag is not yet in your users' hands. Release takes the build you tested everywhere they get it, with the accountability you choose.
Why: Names the gap the CLI deliberately leaves, in the terms of the Release job (get my changes to the people who use my software, in a form they can trust), so the second page reads as the next step of the same thought.

## rel.meta
- rel.meta.title: Intentional Release: the tested build, everywhere your users get it
- rel.meta.description: Intentional Release follows each tagged version until the build that staging tested is available everywhere your users get it, with the approval and record you choose. It holds, visibly, when a step fails. Early preview.
Why: States the Release job's first two outcomes (users get what was checked, and no destination is missed without the maintainer knowing) and keeps the early-preview status in plain sight.

## rel.hero
- rel.hero.h1: The tested build, everywhere your users get it.
- rel.hero.lede: A release can ship what nobody tested, or stop halfway without telling you. Intentional Release follows each tag until one tested build is everywhere, with the accountability you choose.
- rel.hero.links: "Read how to adopt a repository", "Start today with the intentional CLI"
- rel.form.button: Join the early preview
- rel.form.thanks: Thank you. You are on the list. We will write to you about the early preview. Until then, the intentional CLI is ready to use.
Why: Leads with the two highest-ranked outcomes of the Release job, and it is also the approver's third frustration (what they approved is not always what ships); the thanks message gives the reader something they can do now without promising a date.

### Alternative: rel.hero
- rel.hero.h1: Stop writing release glue for every repository.
- rel.hero.lede: The waiting, checking, approving and handing off between release steps gets rewritten in every repository. Intentional Release does it for you, from tag to everywhere your users get it.
- rel.hero.links: "Read how to adopt a repository", "Start today with the intentional CLI"
- rel.form.button: Join the early preview
- rel.form.thanks: Thank you. You are on the list. We will write to you about the early preview. Until then, the intentional CLI is ready to use.
Why it is as strong: It leads with the work the maintainer does today (most of that persona's frustrations are about building and maintaining the release process alone) where the main version leads with the risk to their users, and it is the concept's own closing claim.

## rel.route
- rel.route.h2: Know where a release stands, at every step.
- rel.route.body: Nothing is rebuilt, and nothing stalls unseen. This repository chose the Gated level, so production waits. Approve it to send the build on.
- rel.route.tag: Created by `intentional tag`. From here the service does the waiting and handing off between steps, and records each one against this tag.
- rel.route.build.h3: Your workflows build it, once.
- rel.route.build.p: Building, signing and uploading stay yours. Every later step uses this one build.
- rel.route.stage.h3: Staging tests the file your users will get.
- rel.route.stage.p: Not a rebuild of it. A build that fails here goes no further.
- rel.route.approve.h3: Someone you trust vouches for it.
- rel.route.approve.p: They approve the staged build itself, on the commit in GitHub. Until then, production waits.
- rel.route.dest.gh: The build that staging tested is attached to the release.
- rel.route.dest.crates: Published, then watched until people can really install it, however long the registry takes.
- rel.route.dest.npm: Published, then confirmed available to install.
- rel.route.dest.brew: Your tap gets the build that staging tested.
- rel.route.dest.action: The floating major tag, v2, moves to this release.
- rel.route.fail.static: A failed step does not leave you working out what already shipped. The release holds here, in view. Re-run this step alone; the destinations that succeeded are not redone.
- rel.route.fail.live: crates.io failed. Nothing is lost: the release holds here until you re-run this step.
- rel.route.done.h3: What you tested is what everyone has.
- rel.route.done.p: Every registry, package index and environment the repository releases to has the build that staging tested. None was skipped without you knowing.
Why: The route already shows the steps, so the words say what each step guarantees: one build throughout (outcome 1), no destination missed unseen (outcome 2), always knowing what a release waits on (outcome 5), and putting a failure right without redoing the rest (outcome 6).

## rel.gh
- rel.gh.h2: Approving takes one press, in GitHub.
- rel.gh.lede: An approver signs off the staged build that ships, not a rebuild. Progress, approval and recovery show on the commit.
- rel.gh.body: On GitHub Free, a private repository has no approval gate before production. These gates work on any plan, and can use GitHub's own environment reviewers where yours has them.
Why: Written for the approver: it answers their goal (approve the very build that will ship, with one press in GitHub) and two frustrations (what was approved is not what ships; a gate on a private repository depends on the GitHub plan).

## rel.adopt
- rel.adopt.h2: Answer questions instead of writing release glue.
- rel.adopt.body: Set up once, and every repository releases the same way. A repository versions with `intentional` first, and Release reads the release model the CLI writes.
- rel.adopt.step1.h3: Run the interview.
- rel.adopt.step1.body: You get a chain of workflows, one for each step, each small enough to follow, change and re-run alone, and the list of setup your answers call for. It asks:
- rel.adopt.step1.q1: Where do people get what you release?
- rel.adopt.step1.q2: How is each file built, and which of your own workflows run as release hooks?
- rel.adopt.step1.q3: What could a bad release reach, and which level of accountability do you want?
- rel.adopt.step2.h3: Choose how much accountability.
- rel.adopt.step2.body: Match it to what a bad release could reach. Each level adds to the last. The interview suggests; you decide.
- rel.level.versioned: Releases that say what they change: versions, changelogs and verifiable tags from intentional.
- rel.level.tracked: Every step followed from tag to publication. A failed one holds in view until re-run.
- rel.level.proven: Proof for later: who released what, from which commit and workflow, and what was checked.
- rel.level.gated: Production waits until someone you trust approves the staged build, with one press in GitHub.
- rel.adopt.step3.h3: Commit the workflows and install the GitHub App.
- rel.adopt.step3.body: Installing the Intentional Release GitHub App registers the repository. The next `intentional tag` starts its first release, and every one after it. / You choose who makes release commits and tags: Intentional Release, or your own GitHub App, with its key kept where you keep it.
Why: Serves the Release maintainer's first two goals (release every repository the same way without designing the process from scratch, and choose how much accountability each one carries) and the frustration with one large workflow that cannot be followed or re-run in parts; the first level repeats the CLI page's headline so the ladder visibly starts where that page ends.

## rel.join
- rel.join.h2: Join the early preview.
- rel.join.lede: If your releases run on glue you maintain alone, leave your email. We will write about the early preview.
- rel.join.back: No need to wait: Release builds on `intentional`, the CLI that versions and tags. Install that today.
Why: Closes on the maintainer's last frustration (building accountability means designing and maintaining it alone), promises only a message, and sends the reader to the part of the family they can use now.
