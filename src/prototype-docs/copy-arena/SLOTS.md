# Copy slots: alternative 15

Every piece of copy on alternative 15's two landing pages, in page order, with its slot id and the current text. The design, the sections, their order and the interactive demonstrations stay exactly as they are. Only the words in these slots change.

A slot's length is a constraint of the design: stay within roughly the length given (in words) unless the slot says otherwise. Code, commands, file names, tags and version numbers inside the demonstrations are not copy and do not change.

Live pages: https://prototypes.intentional.wyrd.internal/15/ and https://prototypes.intentional.wyrd.internal/15/release/ (source: `src/pages/15/index.astro` and `src/pages/15/release/index.astro` in this worktree).

## Page 1: the CLI, `/15/`

### cli.meta: browser title and description
- `cli.meta.title` (≤ 9 words): "intentional: versions, decided when the change is made"
- `cli.meta.description` (≤ 35 words): "intentional computes the next version of everything your repository releases, writes it into your manifests and changelogs, and records the release as Git tags."

### cli.hero: the first screen
Logo, then the headline, a lede, the install command with a Copy button, three links, then a terminal recording (the gif shows `intentional add` declaring a change, then `intentional status` showing the next version).
- `cli.hero.h1` (≤ 8 words, set very large): "Versions, decided when the change is made."
- `cli.hero.lede` (≤ 40 words): "`intentional` is a command line tool that computes the next version of everything your repository releases, writes it into your manifests and changelogs, and records the release as Git tags."
- `cli.hero.links` (three short link labels): "Cargo, npm or npx" (to the install section), "Read the docs", "Source on GitHub"

### cli.eco: the ecosystem diff picker
A file list (npm, Cargo, Pub, Python, MSBuild, Go, Dev Container, generic JSON/TOML/YAML) and a diff showing only the version line changing from 1.4.0 to 1.5.0 in the chosen file. Each file has a one-line caption under the diff (`cli.eco.caption.*`, keep their facts; you may reword).
- `cli.eco.h2` (≤ 8 words): "One decision. Eight ecosystems."
- `cli.eco.body` (≤ 50 words): "Declare a change once, as a minor. `intentional apply` writes the next version into every manifest that carries it, and you commit the result. Choose a file to see what changed: only its version, with comments, order and spacing as you wrote them."
- `cli.eco.legend` (≤ 10 words): "Files in this commit. Choose one to see what changed in it."
- `cli.eco.caption.npm`: "The "version" field changes. Key order, indentation and the exports map stay as you wrote them."
- `cli.eco.caption.cargo`: "Only [package] version moves. The trailing comment and the dependency table are untouched."
- `cli.eco.caption.pub`: "The top-level version key changes; the SDK constraint and blank lines stay."
- `cli.eco.caption.python`: "PEP 621: the version in the [project] table. The build-system table is left alone."
- `cli.eco.caption.msbuild`: "The <Version> property changes. Other properties and the element layout stay."
- `cli.eco.caption.go`: "Go modules take their version from the Git tag, so apply writes nothing here. The tag v1.5.0 on this commit is the version."
- `cli.eco.caption.devcontainer`: "Features and Templates carry their version in their own JSON file; it is the only line that changes."
- `cli.eco.caption.generic`: "Point a projection at any JSON, TOML or YAML field. Comments and spacing around it are kept."

### cli.units: release units
Three cards side by side, each with a config snippet and the tag struck through and replaced (e.g. ~~sample-cli@2.0.2~~ → sample-cli@2.0.3).
- `cli.units.h2` (≤ 9 words): "A release unit is whatever ships as one."
- `cli.units.body` (≤ 50 words): "Each has one version, one changelog and one primary tag, and writes that version into one manifest, several, or none. You describe them once, in `.intentional/config.yml`. One `apply`, one `tag`, and each unit gets its own tag."
- `cli.units.card1.kind` (≤ 3 words): "One manifest." / `cli.units.card1.text` (≤ 15 words): "A Rust crate. One version, written into its Cargo.toml."
- `cli.units.card2.kind`: "Several." / `cli.units.card2.text`: "A library released to several ecosystems. Every manifest gets the same number from the same decision."
- `cli.units.card3.kind`: "None." / `cli.units.card3.text`: "A Go module. There is no file to write; the tag carries the version."

### cli.run: the release session
Six rows, each a verb, a command and a note. Filled nodes are intentional's steps; open nodes are the user's own (commit, push). Then a small "And around it" list of three more commands.
- `cli.run.h2` (≤ 8 words): "Four commands. The commits stay yours."
- `cli.run.body` (≤ 45 words): "Intentional versions and tags. It never commits, pushes, publishes or calls a hosting platform, so it fits whatever release process you already have. Its steps are the filled nodes; the open ones are yours."
- `cli.run.add` (≤ 30 words; command: `intentional add --release-unit sample-library:minor --message "Add a user-visible capability."`): "Say what the change means, when you make it. Writes a small Markdown intent under .intentional/intents/ to commit with the change."
- `cli.run.status` (`intentional status`): "Pending intents, the current versions read from tags, the next versions they lead to, and any drift. Nothing is written."
- `cli.run.apply` (`intentional apply`): "Writes every manifest and changelog in one planned operation, and consumes the intents. Preview it first with a dry run."
- `cli.run.commit` (`git commit -am "chore: apply release"`, the user's step): "Yours. Intentional never commits."
- `cli.run.tag` (`intentional tag`): "Annotated tags that bind each version, its commit and the plan digest. They are the record of what was released."
- `cli.run.push` (`git push --follow-tags`, the user's step): "Yours too, and so are building and publishing, with the CI you already have."
- `cli.run.around.h3` (≤ 4 words): "And around it"
- `cli.run.around.check` (`intentional check`): "In CI: fails on a release problem before it ships."
- `cli.run.around.verify` (`intentional verify sample-library@1.5.0`): "Anyone, later: checks the release offline, from Git history alone."
- `cli.run.around.skill` (`intentional skill`): "Prints a SKILL.md for your coding agent that matches the installed version."

### cli.install
A list of install commands (Homebrew, Cargo, npm, npx), each with a Copy button and a short hint (hints are fine as they are).
- `cli.install.h2` (≤ 8 words): "Install it where you get your tools."
- `cli.install.body` (≤ 35 words): "One native executable that needs only Git. Prebuilt for Linux (x64, arm64), macOS (arm64) and Windows (x64); anywhere else, Cargo builds it from source."
- `cli.install.next` (≤ 35 words, ends with a link to the docs): "Then run `intentional init`. It finds your manifests and proposes release units, with the evidence for each, for you to confirm. Get started in the docs."

### cli.onward: the link to Release
- `cli.onward.h2` (a link, ≤ 9 words): "Take each version further: Intentional Release"
- `cli.onward.body` (≤ 25 words, after an "Early preview" label): "It carries each tag through build, staging, approval and publication, to everywhere your users get it."

## Page 2: Intentional Release, `/15/release/` (early preview)

### rel.meta
- `rel.meta.title` (≤ 10 words): "Intentional Release: one tag, everywhere your users get it"
- `rel.meta.description` (≤ 35 words): "Intentional Release takes a tagged version through build, staging, approval and publication, to everywhere your users get it. Early preview."

### rel.hero
Product name with an "Early preview" label, headline, lede, an email form ("Join the early preview"), two links.
- `rel.hero.h1` (≤ 8 words, set very large): "One tag. Everywhere your users get it."
- `rel.hero.lede` (≤ 30 words): "Intentional Release takes each tagged version through build, staging, approval and publication, with as much accountability as you choose."
- `rel.hero.links` (two link labels): "Read how to adopt a repository", "It builds on the intentional CLI"
- `rel.form.button` (≤ 4 words): "Join the early preview"; `rel.form.thanks` (≤ 25 words): "Thank you. You are on the list, and we will write to you about the early preview."

### rel.route: the interactive release
A vertical route from the tag `sample-cli@2.0.3`: build → stage → approval gate (button "Approve production") → five destinations in parallel lanes (crates.io fails once and must be re-run) → done.
- `rel.route.h2` (≤ 8 words): "Follow one release from its tag."
- `rel.route.body` (≤ 25 words): "This repository is at the Gated level, so production waits for approval. Approve it to send the build on."
- `rel.route.tag` (≤ 30 words): "Created by `intentional tag`. The service follows the release from here, and records every step below against this tag."
- `rel.route.build.h3` (≤ 8 words): "Your workflows build it once." / `rel.route.build.p` (≤ 15 words): "Building, signing and uploading stay yours."
- `rel.route.stage.h3`: "The service stages and tests that build." / `rel.route.stage.p`: "Each package is tested from the very file that will be published, before anyone can install it."
- `rel.route.approve.h3`: "A person you trust approves production." / `rel.route.approve.p`: "The release holds here until they press Approve on the commit, in GitHub."
- `rel.route.dest.gh` (GitHub Releases): "The staged build is attached to the release."
- `rel.route.dest.crates` (crates.io): "Published, then confirmed available to install, however long the registry takes."
- `rel.route.dest.npm` (npm): "Published, then confirmed available to install."
- `rel.route.dest.brew` (Homebrew tap): "Your tap gets the build that staging tested."
- `rel.route.dest.action` (Action major tag): "The floating major tag, v2, moves to this release."
- `rel.route.fail.static` (≤ 30 words): "When a step like this fails, the release holds here, where you can see it. Re-run the step, and nothing else starts over."
- `rel.route.fail.live` (≤ 15 words): "crates.io failed. The release holds here until you re-run it."
- `rel.route.done.h3`: "The same build, everywhere." / `rel.route.done.p` (≤ 25 words): "Every registry, package index and environment the repository releases to has the build that staging tested."

### rel.gh: approvers
- `rel.gh.h2` (≤ 6 words): "Approvers work in GitHub."
- `rel.gh.lede` (≤ 20 words): "Progress, approval and recovery show on the commit. Approvers have nothing new to learn."
- `rel.gh.body` (≤ 30 words): "Approval gates work for private repositories on any GitHub plan, and can use GitHub's own environment reviewers where your plan has them."

### rel.adopt: setting a repository up
Three steps, each with a node: the interview (a command and three questions), the level ladder (four radio options; Versioned selected by default and the levels above it greyed), commit and install.
- `rel.adopt.h2` (≤ 7 words): "Set each repository up once."
- `rel.adopt.body` (≤ 25 words): "The repository versions its releases with `intentional` first. Release reads the release model it writes."
- `rel.adopt.step1.h3` (≤ 5 words): "Answer the interview."
- `rel.adopt.step1.body` (≤ 30 words): "It writes a short chain of small workflows, one for each step, and lists the setup your answers call for. It asks:"
- `rel.adopt.step1.q1`: "Where do people get what you release?"
- `rel.adopt.step1.q2`: "How is each file built, and which of your own workflows run as release hooks?"
- `rel.adopt.step1.q3`: "What could a bad release reach, and which level do you choose?"
- `rel.adopt.step2.h3` (≤ 5 words): "Choose a level."
- `rel.adopt.step2.body` (≤ 20 words): "Each level adds to the one before it. The interview suggests one; you pick any."
- `rel.level.versioned` (name stays "Versioned"; text ≤ 15 words): "Versions, changelogs and verifiable tags from intentional."
- `rel.level.tracked` (name stays "Tracked"; text after "Adds:"): "Every step followed from tag to publication, held and retried when it fails."
- `rel.level.proven` (name stays "Proven"): "A record of who released what, from which commit and workflow, and what was checked."
- `rel.level.gated` (name stays "Gated"): "Production waits for a person you trust to approve the staged build, with one press in GitHub."
- `rel.adopt.step3.h3` (≤ 9 words): "Commit the workflows and install the GitHub App."
- `rel.adopt.step3.body` (≤ 45 words, two short paragraphs): "Installing the Intentional Release GitHub App registers the repository. The next `intentional tag` starts its first release." / "Release commits and tags are made by Intentional Release, or by your own GitHub App with its key kept where you keep it."

### rel.join: the closing sign-up
- `rel.join.h2` (≤ 5 words): "Join the early preview."
- `rel.join.lede` (≤ 20 words): "Leave your email and we will write to you about Intentional Release."
- `rel.join.back` (a link, ≤ 20 words): "It builds on `intentional`, the CLI that versions and tags. Install that first."
