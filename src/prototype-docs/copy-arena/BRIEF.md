# Copy arena brief: write the copy for intentional.foo

You are one of several writers, each writing independently. Write new copy for the two landing pages of intentional.foo's design alternative 15: the page for the `intentional` command line tool, and the page for Intentional Release, a service in early preview.

## The problem with the current copy

The operator's verdict on it: "It sort of just says what it does, but potential users need to know _why_ they should care and use it. What does it make better? What problem does it solve?" The sections are right. They are framed wrong, from the headline down: every section describes a feature, and none says what the reader gains or what problem goes away.

## What to read first

1. The jobs to be done and personas. They say why the product exists, who it is for and what they struggle with. Base every claim about the reader's problem on them. The outcomes in each job are ranked, most important first.
   - `/workspace/intentional/intentional.foo/worktrees/concept/docs/jobs/` (three jobs: the maintainer's, the contributor's, the dependent's)
   - `/workspace/intentional/intentional.foo/worktrees/concept/docs/personas/` (maintainer, contributor, which includes coding agents, and dependent)
   - For Release: `/workspace/intentional/intentional-release/main/docs/jobs/deliver-changes-users-can-trust.yml` and `/workspace/intentional/intentional-release/main/docs/personas/` (maintainer, approver)
2. The concepts, which say what each product does: `/workspace/intentional/intentional.foo/worktrees/concept/docs/concepts/intentional-cli.yml` and `intentional-release.yml`.
3. The slots you are filling: `SLOTS.md` beside this brief. It lists every piece of copy on both pages, in page order, with the current text and a length limit.
4. The pages themselves: https://prototypes.intentional.wyrd.internal/15/ and https://prototypes.intentional.wyrd.internal/15/release/ (source in `/workspace/intentional/intentional.foo/worktrees/prototypes/src/pages/15/`). Look at them, so you know what each demonstration already shows.
5. For facts about how the CLI behaves, the user documentation: `/workspace/intentional/intentional/main/docs/user/`.

Background from the operator, who built the CLI: they used changesets, found it could not be used for Rust, and found no tool that did the same across languages. They wanted consistent tooling across every ecosystem they release to. Writing down a change's significance (breaking, minor, patch) when the change is made helps ensure the right version is cut. Describing the change beyond what the commit messages carry builds the changelog when they are ready to release. And for the reviewer and the coding agent, having to state concisely what a change is meant to do is one more way to check that the change matches what was intended. Coding agents are contributors too; that is why `intentional skill` exists.

## Rules

- **Change only the words.** Do not change the design, the sections, their order, the demonstrations, or which slots exist. Fill every slot in `SLOTS.md`, within its length limit.
- **Why first, then what.** Each section opens with what the reader gains or what problem goes away, in the reader's terms, taken from the jobs and personas. Then say only as much about how as the demonstration needs.
- **Show, don't tell.** The demonstrations (the diff, the struck-through tags, the session, the release route, the ladder) show the product working. Do not narrate what they already show; frame what they prove.
- **Stay true.** Claim nothing the concepts, the user documentation or the current copy do not support. Invent no features, numbers, integrations, customers or testimonials. Release is an early preview: describe it as it is meant to work, without promising dates.
- **Plain, concrete, calm.** Write for a working developer. No hype words ("seamless", "effortless", "supercharge", "blazing", "magic", "game-changing"), no exclamation marks, no rhetorical questions in headings. Short sentences. Name things concretely.
- **One voice across both pages.** The CLI page and the Release page read as one product family.

## Alternatives

You may propose alternative copy for a section, but only when you judge the alternative as strong as your main copy for that section. An alternative is a full replacement for that section's slots, not a single line, and needs a one-sentence reason it is different and why it is as strong. Do not pad with weaker variants: if you have none you rate as highly, propose none.

## What to deliver

Write one file and nothing else: the path given in your task. Do not edit any other file, do not open other candidate files in `candidates/`, and do not commit.

Use this shape:

```markdown
# Candidate <letter>

## Approach
Two to four sentences: the idea that holds your copy together, and which jobs and outcomes it leads with.

## cli.meta
- cli.meta.title: …
- cli.meta.description: …
Why: one sentence on which job or outcome this section serves.

## cli.hero
- cli.hero.h1: …
…
Why: …

### Alternative: cli.hero
- cli.hero.h1: …
…
Why it is as strong: …

(every section in SLOTS.md, in order, every slot listed)
```

Keep inline code in backticks as in `SLOTS.md`. Keep each slot's text on one line.
