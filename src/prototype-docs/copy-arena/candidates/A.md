# Candidate A

## Approach
A release is a promise to the people who depend on the software: the version is as significant as the change, and the build they install is the one that was tested. The CLI page keeps the first half of that promise by having the person, or the coding agent, who made the change say what it means and how big it is while the change is fresh, then computing the version, the changelog, and the tag from that statement, the same way in every ecosystem. The Release page keeps the second half: that tag is built once, staged, and published everywhere users get it, with the accountability the maintainer chose. The CLI leads with the maintainer's and the dependent's first outcomes (a break is visible as a break; taking it up is not a surprise). Release leads with its first two (users get what was checked, and a version does not arrive in some places and go missing in others).

## cli.meta
- cli.meta.title: intentional: the version matches the change
- cli.meta.description: Say what a change means for users, and whether it breaks, adds, or fixes, when you make it. intentional computes the next version from that, writes changelogs and manifests, and records Git tags.
Why: Maintainer outcome 1, with outcome 3 behind it: the version's size comes from the change's stated meaning, so a break is recorded as a break and the description is still there at release time.

## cli.hero
- cli.hero.h1: The version your users see matches the change.
- cli.hero.lede: When you make a change, say what it means for users and whether it breaks, adds, or fixes. `intentional` computes the next version from that, writes the changelog and manifests, and records Git tags. Commits and publishing stay yours.
- cli.hero.links: Cargo, npm or npx | Read the docs | Source on GitHub
Why: Dependent outcome 1 and maintainer outcome 1. The headline is what the people who install the software gain. The lede is the contributor's statement that makes the version true, which is what the terminal recording then shows.

### Alternative: cli.hero
- cli.hero.h1: The changelog is written with the change.
- cli.hero.lede: Commit messages say how a change was made, rarely what it means for users, so the notes get pieced together on release day. `intentional` keeps the description with the change, then computes the version, changelog, and tags from it.
- cli.hero.links: Cargo, npm or npx | Read the docs | Source on GitHub
Why it is as strong: It leads with maintainer outcomes 2 and 3, the missing description and the meaning lost before release day, which is the hour a maintainer actually feels. The main copy leads with outcome 1, the mis-sized version their dependents feel. Same job, two ends of it, both worth the headline.

## cli.eco
- cli.eco.h2: One practice for every ecosystem.
- cli.eco.body: Cargo, npm, and Go share one release practice. Declare a change once, as a minor. `intentional apply` writes that same next version into every manifest that carries it, and leaves comments, key order, and spacing as you wrote them.
- cli.eco.legend: This commit's files. Open one and check the version.
- cli.eco.caption.npm: Only the "version" field changes. Key order, indentation, and the exports map stay as you wrote them.
- cli.eco.caption.cargo: Only the [package] version moves. The trailing comment and the dependency table stay as you wrote them.
- cli.eco.caption.pub: Only the top-level version key changes. The SDK constraint and the blank lines stay.
- cli.eco.caption.python: PEP 621: only the version in the [project] table changes. The build-system table stays.
- cli.eco.caption.msbuild: Only the <Version> property changes. Other properties and the element layout stay.
- cli.eco.caption.go: Go modules take their version from the Git tag, so apply writes nothing in this file. The tag v1.5.0 on this commit is the version.
- cli.eco.caption.devcontainer: Features and Templates carry their version in their own JSON file. That version line is the only one that changes.
- cli.eco.caption.generic: Point a projection at any JSON, TOML, or YAML field. Comments and spacing around that field stay.
Why: Maintainer outcomes 4 and 5: one practice across ecosystems, and the same software identified the same way in each. The diff is the proof that the file you wrote survives, which is the maintainer's frustration with tools that rewrite their work.

## cli.units
- cli.units.h2: Each thing you ship gets one version.
- cli.units.body: A crate, a library on npm and Cargo, and a Go module share one release practice here. Each release unit has one version, one changelog, and one primary tag. Describe them once in `.intentional/config.yml`. One `apply` and one `tag`, and each unit gets its own tag.
- cli.units.card1.kind: One manifest.
- cli.units.card1.text: A Rust crate. One version, written into its Cargo.toml, from the change you described.
- cli.units.card2.kind: Several.
- cli.units.card2.text: A library on npm and Cargo. Every manifest gets the same version from one decision.
- cli.units.card3.kind: None.
- cli.units.card3.text: A Go module. Nothing is written to a file. The tag carries the version.
Why: Maintainer outcome 5 and the release-unit concept. Mixed repositories stop inventing a versioning scheme per shape, and a library that ships twice still has one number. The three cards are the shapes; the text says what the reader keeps.

## cli.run
- cli.run.h2: You already described every change.
- cli.run.body: By release time, each change already says what it means and how significant it is. `intentional` versions and tags from that. Commits, pushes, publishing, and hosting calls stay yours. Filled nodes are its steps. Open nodes are yours.
- cli.run.add: Say what the change means for users while you, or your agent, still know. The Markdown intent is committed with the change, for the reviewer to check.
- cli.run.status: What is waiting, how significant the next release is, and any drift between manifests and tags. Nothing is written.
- cli.run.apply: The changelog and every manifest update from the intents, in one plan. Preview it with a dry run first.
- cli.run.commit: Yours. You commit the version bump. `intentional` leaves history to you.
- cli.run.tag: Annotated tags bind the version, the commit, and the plan digest. Anyone can check that record later from Git alone.
- cli.run.push: Yours. Building and publishing stay in the CI you already run.
- cli.run.around.h3: And around it
- cli.run.around.check: In CI, a release problem fails the build before the release ships.
- cli.run.around.verify: Anyone, later, can confirm this release is the one that was tagged, from Git history alone.
- cli.run.around.skill: Prints a SKILL.md matching this installed version, so a coding agent follows the tool it is actually running.
Why: Maintainer outcomes 3, 6, 7, and 8, plus the handover job's first outcome. Release day stops being a reconstruction, a reviewer can check the change against what was stated, and the tool leaves commits, pushes, and publishing in the process the maintainer already has. The agent line is why `intentional skill` exists: contributors include coding agents, and the guide has to match the binary.

## cli.install
- cli.install.h2: Install it with the tools you have.
- cli.install.body: One native executable. Git is its only dependency. Prebuilt for Linux (x64, arm64), macOS (arm64), and Windows (x64). Elsewhere, Cargo builds it from source.
- cli.install.next: Then run `intentional init`. It finds your manifests and proposes release units, with the evidence for each, for you to confirm. Get started in the docs.
Why: The maintainer's goal of adding a practice rather than adopting a platform. Install lands where the tools already come from, the executable needs only Git, and `init` proposes units from the manifests already in the repository.

## cli.onward
- cli.onward.h2: Get this tag to users with Intentional Release
- cli.onward.body: One tag goes to every place your users install it. Production waits for approval when you choose that.
Why: The bridge from the CLI's tag, which is the record of what the change meant, to Release outcomes 1 and 4: that same artifact reaches users, with the accountability the maintainer asked for. Early preview stays the label already on the section.

## rel.meta
- rel.meta.title: Intentional Release: users get the tested build
- rel.meta.description: Users get the staged, tested build in every place they install it. Intentional Release follows the tag and carries the accountability you choose. Early preview.
Why: Release outcomes 1 and 4, in that order. The title is the highest-ranked result. The description adds the choice of accountability and marks the early preview, with no date.

## rel.hero
- rel.hero.h1: Users get the build you tested.
- rel.hero.lede: Intentional Release follows one tag through build, staging, and publication, and ships that same build to every place users get it. You choose how much accountability it carries.
- rel.hero.links: Read how to adopt a repository | It starts from the intentional CLI
- rel.form.button: Join the early preview
- rel.form.thanks: Thank you. You are on the list, and we will write to you about the early preview.
Why: Release outcome 1, then outcome 4. The headline is what dependents are protected from (something other than what was checked). The lede says the path and that the amount of accountability is the maintainer's choice. The form is a list for an early preview, not a promise of a date.

### Alternative: rel.hero
- rel.hero.h1: Every place users look gets the release.
- rel.hero.lede: A release can land on npm and stall on crates.io. Intentional Release follows one tag to every place users get it, and waits until each package can be installed.
- rel.hero.links: Read how to adopt a repository | It starts from the intentional CLI
- rel.form.button: Join the early preview
- rel.form.thanks: Thank you. You are on the list, and we will write to you about the early preview.
Why it is as strong: It leads with Release outcome 2, a version reaching some places and not others without the maintainer knowing, which the route's parallel lanes exist to close. The main headline leads with outcome 1, the tested build. Both are in the top of the job, and both are reasons to care before reading a feature list.

## rel.route
- rel.route.h2: See the build your users will get.
- rel.route.body: This repository is Gated, so production waits until someone you trust approves the staged build. Approve it to send that build on.
- rel.route.tag: Created by `intentional tag`. This is the version users are meant to get. The service follows it from here and records every step against the tag.
- rel.route.build.h3: One build, for every destination.
- rel.route.build.p: Your workflows build, sign, and upload it. That work stays yours.
- rel.route.stage.h3: Tested before anyone can install it.
- rel.route.stage.p: Each package is tested from the file that will be published, so users get what was checked.
- rel.route.approve.h3: Someone you trust approves production.
- rel.route.approve.p: They approve this staged build with one press in GitHub. That is the build that ships.
- rel.route.dest.gh: The GitHub Release carries the staged build.
- rel.route.dest.crates: Published, then confirmed installable, however long crates.io takes.
- rel.route.dest.npm: Published, then confirmed installable on npm.
- rel.route.dest.brew: The tap gets the build staging tested.
- rel.route.dest.action: The floating major tag v2 moves to this tested release.
- rel.route.fail.static: A failed step holds the release here, where you can see it. Re-run that step. Steps that already succeeded stay done.
- rel.route.fail.live: crates.io failed. The release holds here until you re-run this step.
- rel.route.done.h3: The tested build, everywhere.
- rel.route.done.p: Every place this repository releases to has the build staging tested, and you can see that it got there.
Why: Release outcomes 1, 2, 5, and 6, and the approver's goal of approving the build that will ship. The route already shows the steps, so the lines say what each step protects: one build, a test of the file users will get, a hold until approval, a wait until the registry will actually install it, and a failure that does not restart the rest.

## rel.gh
- rel.gh.h2: Approvers stay in GitHub.
- rel.gh.lede: Progress, approval, and recovery are on the commit, so approvers have nothing new to learn.
- rel.gh.body: A private repository can require approval on any GitHub plan. Where your plan has environment reviewers, the gate can use them.
Why: The approver's frustrations: an approval with no home they already work in, and a private repository with no production gate on every plan. Outcome 5 sits under it: what the release is waiting on is visible on the commit.

## rel.adopt
- rel.adopt.h2: Adopt it without designing the chain.
- rel.adopt.body: Version with `intentional` first, so the tag already carries what changed. Release reads the release model that `intentional` writes.
- rel.adopt.step1.h3: Answer three questions.
- rel.adopt.step1.body: Your answers write a chain of small workflows, one step each, so a failed step can be re-run alone. They list the setup those answers need. It asks:
- rel.adopt.step1.q1: Where do people get what you release?
- rel.adopt.step1.q2: How is each file built, and which of your own workflows run as release hooks?
- rel.adopt.step1.q3: What could a bad release reach, and which level do you choose?
- rel.adopt.step2.h3: Choose a level of accountability.
- rel.adopt.step2.body: Each level adds to the one before. The suggested level follows the risk of a bad release. You pick any.
- rel.level.versioned: Versions, changelogs, and tags anyone can verify, written from what the change means.
- rel.level.tracked: Every step from tag to publication, held where you can see it and retried alone on failure.
- rel.level.proven: A record of what users got, what was checked, and who released it, from which commit and workflow.
- rel.level.gated: A hold on production until someone you trust approves the staged build, with one press in GitHub.
- rel.adopt.step3.h3: Commit the workflows and install the app.
- rel.adopt.step3.body: "Install the Intentional Release GitHub App to register the repository. The next `intentional tag` starts the first release from these workflows." "Release commits and tags are made by Intentional Release, or by your own GitHub App with its key kept where you keep it."
Why: The maintainer's goal of releasing every repository the same way, choosing accountability to match what a bad version could reach, and rerunning a step without a workflow too large to follow. The interview questions stay the real questions. Versioned has no "Adds:" prefix; the three above it are written to follow that prefix. The signer choice is the maintainer keeping the key where they already keep keys.

## rel.join
- rel.join.h2: Join the early preview.
- rel.join.lede: Leave your email. We will write to you about running Intentional Release on a repository you version with `intentional`.
- rel.join.back: Install `intentional` first. It sets the version from what the change means.
Why: The page is an early preview, so the close asks for an email and names no date. The return link sends the reader to the CLI that has to be in place first, in the same terms as the CLI page: the version comes from what the change means.
