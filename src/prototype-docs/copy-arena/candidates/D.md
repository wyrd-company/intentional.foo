# Candidate D

## Approach

Both pages follow the person deciding whether to take an upgrade. The CLI page starts with the warning a developer needs before upgrading and shows how the contributor can write it while the code is in review. The Release page follows the package that passed staging until the maintainer knows where people can install it.

## cli.meta

- cli.meta.title: intentional | Show users what an upgrade changes
- cli.meta.description: Record what a change means while the code is in review. The `intentional` CLI turns those decisions into versions and changelogs across the languages you release in.

Why: A maintainer wants the version and the release notes to tell users how an upgrade will affect them.

## cli.hero

- cli.hero.h1: Show users what an upgrade will change.
- cli.hero.lede: Removing an API matters to the developer who calls it. With `intentional`, contributors describe the impact and mark breaking changes while the code is in review. Those decisions set the next version and become its changelog.
- cli.hero.links: Install options / Read the docs / Source on GitHub

Why: Recording a breaking change before merge gives the reviewer a chance to catch an understated bump and the user a chance to prepare.

### Alternative: cli.hero

- cli.hero.h1: Skip the commit archaeology on release day.
- cli.hero.lede: The contributor who changed an API can tell you who needs to update their code. With `intentional`, they write that note and choose the bump in the same change. At release time, the version and changelog follow.
- cli.hero.links: Install options / Read the docs / Source on GitHub

Why it is as strong: It starts with a familiar cost to the maintainer and shows exactly whose knowledge would otherwise be lost.

## cli.eco

- cli.eco.h2: Give the same change one version across ecosystems.
- cli.eco.body: Someone installing your library from Cargo should see the same version as someone installing it from npm. Declare the impact once. `intentional apply` updates the version wherever the library declares it and preserves the formatting you review.
- cli.eco.legend: Choose a file to inspect its version.
- cli.eco.caption.npm: Only `version` changes. Your key order, indentation and exports map stay as written.
- cli.eco.caption.cargo: Only the version under `[package]` changes. The trailing comment and dependency table stay in place.
- cli.eco.caption.pub: The top-level `version` changes. The SDK constraint and blank lines stay in place.
- cli.eco.caption.python: For PEP 621 projects, the version lives under `[project]`. The build-system table stays as written.
- cli.eco.caption.msbuild: Only `<Version>` changes. The other properties keep their values and the elements keep their layout.
- cli.eco.caption.go: Go reads the version from the Git tag. Here the commit gets `v1.5.0`, so `apply` leaves `go.mod` alone.
- cli.eco.caption.devcontainer: Features and Templates each declare a version in their own JSON file. Only that line changes.
- cli.eco.caption.generic: Choose a version field in any JSON, TOML or YAML file. Its surrounding spacing and comments stay in place.

Why: A maintainer can give users the same version through different package managers and keep the release diff small enough to check.

## cli.units

- cli.units.h2: Version your CLI separately from your library.
- cli.units.body: If the CLI gets a fix, it can ship on its own. Define what ships together as a release unit in `.intentional/config.yml`. Each unit gets one version, one changelog and one primary tag, however many manifests carry its version.
- cli.units.card1.kind: One manifest
- cli.units.card1.text: A Rust crate keeps its version in `Cargo.toml`.
- cli.units.card2.kind: Several manifests
- cli.units.card2.text: One library carries the same version into every ecosystem it ships to.
- cli.units.card3.kind: Tag only
- cli.units.card3.text: A Go module takes its version directly from its Git tag.

Why: Maintainers can describe a release in terms of what users install, whether it ships independently or through several package managers.

## cli.run

- cli.run.h2: Know what will ship before you tag it.
- cli.run.body: Read the proposed version alongside the changes that justify it. You can correct either before release. The filled steps belong to `intentional`. At the open steps you commit and push with the tools you already use.
- cli.run.add: Tell the reviewer what users will notice and how much it matters. Commit the Markdown intent alongside the code so they can check one against the other.
- cli.run.status: See what is pending, which version it adds up to and where manifests disagree with tags.
- cli.run.apply: Preview with a dry run. Applying the plan updates the manifests and changelogs together, then consumes the intents.
- cli.run.commit: Review the release diff and commit it when you are ready.
- cli.run.tag: Give each version an annotated tag that ties it to this commit and the digest of the release plan.
- cli.run.push: Push when you are ready to hand the release to your existing build and publishing process.
- cli.run.around.h3: Checks and guidance
- cli.run.around.check: Catch an invalid intent or a version mismatch in CI, before it reaches users.
- cli.run.around.verify: Check a past release against its tag using Git history, even offline.
- cli.run.around.skill: Give your coding agent a `SKILL.md` that matches the version it runs.

Why: Checking each proposed bump against its description helps the reviewer spot mistakes while the maintainer can still correct them.

## cli.install

- cli.install.h2: Try it in a repository you already release.
- cli.install.body: Run it locally with Git. Prebuilt binaries cover Linux (x64 and arm64), macOS (arm64) and Windows (x64). You can also build from source with Cargo.
- cli.install.next: Run `intentional init` to find your manifests. It proposes what should version together and shows you the evidence for each choice. Follow the setup guide.

Why: Discovery lets the maintainer check how an existing repository will be versioned before adopting the tool.

## cli.onward

- cli.onward.h2: Ship the tested build with Intentional Release.
- cli.onward.body: Follow a tag through staging and publication, and see when users can install the build that passed.

Why: Once the version is settled, the maintainer needs to know that the tested build reached users.

## rel.meta

- rel.meta.title: Intentional Release | Ship the build that passed staging
- rel.meta.description: Follow a tagged build until users can get it at every destination. See what passed staging, what is waiting for approval and where to retry. Early preview.

Why: A maintainer needs to know both what reached users and where it is available.

## rel.hero

- rel.hero.h1: Ship the build that passed staging.
- rel.hero.lede: Wherever users install your software, they should get the files you tested. Intentional Release follows one build from its tag and checks when each published package is available.
- rel.hero.links: Set up a repository / Explore the `intentional` CLI
- rel.form.button: Join the early preview
- rel.form.thanks: You’re on the list. We’ll email you about the Intentional Release preview.

Why: The maintainer’s first priority is keeping the tested package and the one people install identical.

## rel.route

- rel.route.h2: See where the release has landed.
- rel.route.body: This repository requires approval before publication. Approve the staged build to see which destinations finish and what happens when one falls behind.
- rel.route.tag: The tag from `intentional tag` identifies this release. Every step records its result against it.
- rel.route.build.h3: Build once in your own workflows.
- rel.route.build.p: Your workflows build, sign and upload the files for this tag.
- rel.route.stage.h3: Test the files users will install.
- rel.route.stage.p: Staging checks each package from the file that will go to the registry.
- rel.route.approve.h3: Hold production until someone approves.
- rel.route.approve.p: A trusted reviewer checks the staging results and approves this build on the GitHub commit.
- rel.route.dest.gh: Users can download the staged build from this release.
- rel.route.dest.crates: Release waits for the published crate to become available to install.
- rel.route.dest.npm: Release checks that users can install the published package.
- rel.route.dest.brew: The tap delivers the build that passed staging.
- rel.route.dest.action: Workflows using `v2` pick up this release when the major tag moves.
- rel.route.fail.static: If a destination fails, you can see where publication stopped. Retry that step and keep the work that already finished.
- rel.route.fail.live: Publication to crates.io failed. Retry this step to finish the release.
- rel.route.done.h3: Users can get this version everywhere.
- rel.route.done.p: Every destination now offers the build that passed staging and received approval for this tag.

Why: A maintainer can distinguish a partial release from a finished one and recover the missing destination without repeating successful steps.

## rel.gh

- rel.gh.h2: Know what you’re approving.
- rel.gh.lede: See the changes and staging results together on the GitHub commit, then approve the build that will ship.
- rel.gh.body: Private repositories can require approval on any GitHub plan. If your plan includes environment reviewers, you can keep using them.

Why: An approver can make a decision from the evidence on the commit without piecing it together from workflow runs.

## rel.adopt

- rel.adopt.h2: Match the checks to the risk.
- rel.adopt.body: Choose what each repository needs before a release reaches users. Start with the release model the `intentional` CLI already records.
- rel.adopt.step1.h3: Describe how you ship.
- rel.adopt.step1.body: The interview turns your answers into small workflows, one per release step. It also lists what you need to configure.
- rel.adopt.step1.q1: Where do users install or run your software?
- rel.adopt.step1.q2: How do you build each file, and which of your workflows should run as release hooks?
- rel.adopt.step1.q3: What could a bad release affect, and what checks should it pass?
- rel.adopt.step2.h3: Choose the checks you need.
- rel.adopt.step2.body: The interview suggests a level. Pick the one that fits this repository. Each includes the levels below it.
- rel.level.versioned: A version, a changelog and a tag anyone can verify from Git.
- rel.level.tracked: Progress through publication and a way to retry just the step that failed.
- rel.level.proven: A record of who released what, the source commit, the workflow and its checks.
- rel.level.gated: A trusted person’s approval in GitHub before the staged build reaches production.
- rel.adopt.step3.h3: Connect the repository to Release.
- rel.adopt.step3.body: Commit the workflows and install the Intentional Release GitHub App to register the repository. The next `intentional tag` starts a release. / Choose who makes release commits and tags. Use Intentional Release or your own GitHub App with its key in your custody.

Why: The maintainer can choose just enough oversight for each repository and adopt the workflows to carry it out.

## rel.join

- rel.join.h2: Follow the early preview.
- rel.join.lede: Leave your email for news about releasing your own software with Intentional Release.
- rel.join.back: Get your repository ready with `intentional`, the CLI that versions and tags each release.

Why: A maintainer interested in the preview can hear about it by email and start versioning a repository today.
