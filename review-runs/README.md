# Review runs

- `problems/<name>/`: one problem of the tool, worked on with `.cursor/SKILLS/REVIEW-CHANGE.md`. Each problem has its own folder, so that the next pass finds what the earlier ones learned:
  - `PROBLEM.md`: the problem, every place where it occurs with its state, the suspected causes, and what was learned. The scripts write the block between the two markers. The rest is text of the agent.
  - `spots.json`: the same list for the scripts. Only `scripts/review/problem.mjs` writes it.
  - `pass-<n>/`: one small change against one cause, with `bet.md`, `test.json`, the builds and their reviews, and `verdict.md`. `BROKEN.md` names everything that broke, for the agent, with what the builder's files say about it.
  - `full-test-<n>/`: the test before `main`. Holds the same, and `PRESENT.md`: the page with pictures that the person saw, and their answer.
  - `idea-<name>/`: a change that is ready, but was not tested yet.
- `REGISTER.md`: the record (written by `scripts/review/record.mjs`, never by hand) and, for each measure, what raised it, what must stay, and the ideas that failed. Read it first.
- `IDEAS.md`: possible repairs that nobody has worked on yet, for the faults in `improvement-jobs/MEMORY.md` and for the review.
- `PROMPTS.md`: the three prompts and the values for every test build. The same prompts for each build, so that only the change differs.
- `builds/`: builds that run at this moment. They are not in git. `PROMPTS.md` says when they move.
- `record-2026-12-27/`: the four builds of the record, with `NOTES.md`.
- `handover-2026-12-26/`: the report of the handover on 26 December. Do not change it.
- A review run without `--out` also lands in this folder.

One review has 6 to 7 MB of pictures. Those of a pass stay on the computer that made them. Those of a full test go into git, because its builds can become the record.

When a person changes the review scripts, old and new scores can no longer be compared. Then review every build that `REGISTER.md` lists again, into the same folder, and run `record.mjs` with those folders. The review opens the Framer preview of each build, so keep the Framer branches of those builds.
