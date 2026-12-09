
Read, in this order:
1. The rubric you judge by: /workspace/intentional/intentional.foo/worktrees/prototypes/src/prototype-docs/copy-arena/RUBRIC.md
2. The brief the writers were given: BRIEF.md beside it, and the slots they filled: SLOTS.md.
3. The personas and jobs to be done you read as: /workspace/intentional/intentional.foo/worktrees/concept/docs/personas/ and docs/jobs/ (the CLI), and /workspace/intentional/intentional-release/main/docs/personas/ and docs/jobs/ (Release). The concepts, for the truth check: /workspace/intentional/intentional.foo/worktrees/concept/docs/concepts/. The CLI's user documentation: /workspace/intentional/intentional/main/docs/user/.
4. The pages the copy goes on, so you judge it in place: https://prototypes.intentional.wyrd.internal/15/ and https://prototypes.intentional.wyrd.internal/15/release/ (source in /workspace/intentional/intentional.foo/worktrees/prototypes/src/pages/15/).
5. The four candidates, end to end: /workspace/intentional/intentional.foo/worktrees/prototypes/src/prototype-docs/copy-arena/candidates/A.md, B.md, C.md, D.md.

Take on each persona in turn and read every candidate as that persona: what would make you care, what would you skip, what would you not believe. Then score.

Write your verdict to exactly this file and nothing else: /workspace/intentional/intentional.foo/worktrees/prototypes/src/prototype-docs/copy-arena/council/<member>.md

Use this shape, every slot of prose on one line:

# Council member <member>

## Ranking
The four candidates from best to worst, one line each with the reason.

## Scores
One table: rows are candidates A to D, columns are Cohesiveness, Impact, and one column per section (cli.meta, cli.hero, cli.eco, cli.units, cli.run, cli.install, cli.onward, rel.meta, rel.hero, rel.route, rel.gh, rel.adopt, rel.join). Every score out of 10.

## Alternatives
One table: every alternative a candidate offered (candidate, section), its score out of 10, and whether it beats that candidate's main copy for the section.

## Through each persona
For each persona (CLI: maintainer, contributor, dependent; Release: maintainer, approver): which candidate resonates most and least, and the single line from any candidate that lands hardest for them, quoted with its slot id.

## Best lines to graft
Up to fifteen lines or sections from any candidate that should survive into the final copy whatever wins, quoted with candidate and slot id, each with one sentence on why.

## Truth check
Every claim you believe is unsupported, quoted with candidate and slot id and the source you checked. Write "none found" if none.

## Weaknesses of the winner
What the top-ranked candidate still gets wrong, specifically.

Do not edit any other file, do not commit, and do not start subagents. When done, reply with one line: your ranking.
