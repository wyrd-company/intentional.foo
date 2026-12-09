# Council member opus

## Ranking
1. B: the one idea ("releases that say what they change", then "the tested build, everywhere") runs through both pages, every section opens on a ranked outcome in the persona's own words, and its claims hold up against the concepts and docs.
2. A: just as calm and true, with the strongest Release hero and route, but the CLI's middle sections (eco, units) repeat "share one release practice" and are weaker than B's on why the reader should care.
3. D: plain and true, with the best lines for the dependent and the contributor, but it is the least cohesive: it drops the "never commits, pushes or publishes" promise, drops the Gated level name in the route, rewrites the interview questions, and changes register ("You're", "We'll") partway through.
4. C: punchy problem framing, but it breaks the brief's "plain, calm" rule ("Stop" opens seven slots, "babysitting", "mystery drift", "Drop the guesswork") and makes the most claims the sources do not support ("every language", "No partial releases").

## Scores
| Candidate | Cohesiveness | Impact | cli.meta | cli.hero | cli.eco | cli.units | cli.run | cli.install | cli.onward | rel.meta | rel.hero | rel.route | rel.gh | rel.adopt | rel.join |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 8 | 8 | 8 | 8 | 6 | 7 | 8 | 7 | 7 | 8 | 9 | 9 | 8 | 8 | 8 |
| B | 9 | 9 | 8 | 9 | 8 | 9 | 9 | 9 | 9 | 8 | 9 | 9 | 9 | 8 | 8 |
| C | 6 | 7 | 5 | 7 | 6 | 7 | 7 | 6 | 6 | 6 | 7 | 5 | 7 | 7 | 5 |
| D | 6 | 7 | 7 | 8 | 8 | 8 | 7 | 7 | 7 | 7 | 8 | 7 | 8 | 6 | 6 |

## Alternatives
| Candidate | Section | Score | Beats its main copy |
|---|---|---|---|
| A | cli.hero ("The changelog is written with the change.") | 8 | No. It is equal for the maintainer at release time, but the main copy's headline also speaks to the dependent, and the dependent is the reason the version matters. |
| A | rel.hero ("Every place users look gets the release.") | 7 | No. The lede ("A release can land on npm and stall on crates.io.") is excellent, but the headline is vaguer than "Users get the build you tested." |
| B | cli.hero ("One way to release, whatever the language.") | 8 | No. It is the operator's own reason for building the tool and lands for the maintainer, but it says less for the dependent and contributor than the main copy, which also leads with the job's first outcome. |
| B | rel.hero ("Stop writing release glue for every repository.") | 7 | No. It is about the maintainer's labour rather than what users get, and "glue" is jargon that the main copy avoids. |
| C | cli.hero ("One way to version every language you ship.") | 7 | No, it ties. It carries the same "every language" overclaim as the main copy. |
| C | rel.hero ("Stop babysitting releases across every registry.") | 6 | No. "Babysitting" and "you never wonder" are the hype register the brief rules out. |
| D | cli.hero ("Skip the commit archaeology on release day.") | 7 | No. "Commit archaeology" is a clever phrase, but the main copy's "Removing an API matters to the developer who calls it" is more concrete and serves two personas. |

## Through each persona
- **CLI maintainer:** B resonates most and D least (D's hero never mentions more than one ecosystem, and its session drops the promise that the tool leaves commits, pushes and publishing alone). The line that lands hardest: B cli.hero.lede, "A breaking change shipped as a fix is found by your users." It is the maintainer's own frustration, almost word for word.
- **CLI contributor (including coding agents):** D resonates most and C least (C mentions reviewers once and treats agents only as tool users). The line that lands hardest: D cli.run.add, "Tell the reviewer what users will notice and how much it matters. Commit the Markdown intent alongside the code so they can check one against the other." For agents specifically, B cli.run.around.skill ("so the convention is written where an agent can read and follow it") is the best line.
- **CLI dependent:** D resonates most and C least. The line that lands hardest: D cli.eco.body, "Someone installing your library from Cargo should see the same version as someone installing it from npm."
- **Release maintainer:** B resonates most and D least (D's route body drops the level name and its adopt section rewrites the interview). The line that lands hardest: B rel.hero.lede, "A release can ship what nobody tested, or stop halfway without telling you."
- **Release approver:** B resonates most and C least. The line that lands hardest: B rel.gh.lede, "An approver signs off the staged build that ships, not a rebuild." D rel.gh.h2, "Know what you're approving.", is a close second.

## Best lines to graft
1. B cli.hero.lede: "A breaking change shipped as a fix is found by your users." It is the job's first outcome as a consequence the reader has felt.
2. B cli.run.h2: "Keep your release process. Add four commands." It answers the "tools that take over" frustration in six words and frames the filled and open nodes.
3. B cli.run.around (h3 "And for everyone else", lines opening "In CI:", "For anyone who depends on you:", "For your coding agent:"): naming who each command is for puts all three CLI personas on the page.
4. A cli.run.h2: "You already described every change." It pays off the hero at the moment release day arrives, and it is a strong second choice to B's heading.
5. A rel.hero.h1: "Users get the build you tested." It is the shortest statement of Release's first outcome.
6. A rel.hero alternative lede: "A release can land on npm and stall on crates.io." It is concrete, and it sets up the route's failing crates.io lane.
7. B rel.hero.lede: "A release can ship what nobody tested, or stop halfway without telling you." It names Release's first two outcomes as problems, in one sentence.
8. B cli.onward.body: "A tag is not yet in your users' hands." It names the gap the CLI leaves on purpose, so the second page reads as the next step.
9. D cli.eco.body: "Someone installing your library from Cargo should see the same version as someone installing it from npm." It frames the eight-ecosystem picker from the dependent's side.
10. D cli.units.h2: "Version your CLI separately from your library." It is a concrete reason for release units, and it matches the sample-cli and sample-library cards.
11. D cli.run.add: "Tell the reviewer what users will notice and how much it matters. …" It is the operator's reviewer-check rationale, stated better than any other candidate states it.
12. D rel.gh.h2: "Know what you're approving." It is the approver's first goal as a heading. Pair it with a lede the concept supports (see Truth check).
13. A rel.route.approve.p: "They approve this staged build with one press in GitHub. That is the build that ships." It answers the approver's frustration that what they approved is not always what ships.
14. B rel.adopt.step2.body: "Match it to what a bad release could reach. Each level adds to the last. The interview suggests; you decide." It is true to the adoption feature and short.
15. B rel.level.versioned: "Releases that say what they change: versions, changelogs and verifiable tags from intentional." It echoes the CLI headline at the bottom of the ladder, which ties the two pages together.

## Truth check
- C cli.meta.title "accurate versions and changelogs across every language" and C cli.hero.lede "in any language": the concept's ecosystem-support property lists specific ecosystems plus any JSON, TOML or YAML field. It does not claim every language. Source: concept/docs/concepts/intentional-cli.yml.
- C rel.route.done.p "No partial releases and no mystery drift": the concept promises that a failed step holds visibly and can be re-run (recover-from-a-failed-step), not that partial releases cannot happen. The route's own crates.io failure is a partial release. Source: intentional-release.yml concept.
- C rel.route.dest.brew "so Homebrew users never drift": "drift" is not defined for a tap anywhere. The concept says only that the tap gets the tested build. Source: intentional-release.yml concept.
- C rel.route.body "so nothing ships unchecked": the Gated level holds production for approval. The sentence is broader than the hold-production-for-approval feature it rests on. This is a mild overclaim. Source: intentional-release.yml concept.
- D rel.gh.lede "See the changes and staging results together on the GitHub commit": the concept says progress, approval and recovery show where you work. Showing the changes on the commit is the approver persona's goal, not a stated property. Source: intentional-release.yml concept (release-status-where-you-work); intentional-release/main/docs/personas/approver.yml.
- D rel.adopt.step1.q3 "What could a bad release affect, and what checks should it pass?": the interview suggests a level from what a bad release can reach, and the maintainer picks the level. It does not ask which checks to pass, so the rewritten question misdescribes the interview. Source: intentional-release/main/docs/features/adopt-a-repository.yml ("Owner picks the level").
- A rel.adopt.step1.h3 "Answer three questions.": no source fixes how many questions the interview asks. The page shows three, but the feature describes "the questions the release template asks". This is low risk, but it could become false. Source: adopt-a-repository.yml.
- Things I checked that hold up: B cli.install.next ("even in a repository that already releases or uses Changesets") is supported by docs/user/initialization.md and changesets-adoption.md. C cli.run.around.check ("missing baselines") is supported by docs/user/usage.md, where `check` validates baselines. B rel.gh.body ("On GitHub Free…") is supported by the Release maintainer persona's frustrations.

## Weaknesses of the winner
- cli.hero.lede: in "whoever makes a change says what it means for them", "them" can be read as the contributor rather than the users. Say "for users".
- The contributor's main gain is thin. The operator's point is that stating a change's purpose lets the reviewer or agent check the change against it. B says only "committed and reviewed with the code" (cli.run.add). A and D say it outright, so graft D cli.run.add.
- Coding agents appear only in the last "around" line. The hero's "whoever makes a change" does not tell an agent-heavy maintainer that agents are covered.
- cli.run.around.h3 "And for everyone else" does not fit its first line. `check` runs in the maintainer's own CI, not for "everyone else".
- "Practice" appears three times in cli.eco (h2, body, and the alternative hero), and "glue" appears in rel.adopt.h2, rel.join.lede and the alternative hero. Both words start to read as slogans.
- rel.route.body opens "Nothing is rebuilt, and nothing stalls unseen." That tells the reader what the demonstration is about to show, against the brief's "frame, don't narrate".
- rel.gh.body leads with a limit of GitHub's ("On GitHub Free, a private repository has no approval gate") rather than the approver's gain. The approver persona also names Enterprise, not Free, as the plan that gates, so the framing is narrower than the source.
- rel.join.lede "If your releases run on glue you maintain alone" turns the sign-up into a condition. A reader who does not recognise "glue" is told the preview is not for them.
- rel.form.thanks is exactly at its 25-word limit, so it has no slack if the design tightens.
