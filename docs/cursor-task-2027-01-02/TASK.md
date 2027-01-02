# Task: make the dark layers stay (problem `dark-layers`)

On both websites a dark layer lies over a photo, so that white text on it can be read. Our builds lose it. Repair this with the review pipeline: use the review scripts for every score. Never write or estimate one.

Worktree: `.claude/worktrees/cursor-shadows` in the repository. Branch: `fix-dark-layers`. `main` is already merged into it.

Before anything else, run `pwd` and `git branch --show-current`. The path must end in `.claude/worktrees/cursor-shadows` and the branch must be `fix-dark-layers`. If not, move there; do not switch the branch of another folder.

## Where it stands

Read `review-runs/problems/dark-layers/PROBLEM.md`, then `pass-5/BROKEN.md`.

- Passes 1 to 3 helped and are on the branch.
- Pass 5 had all 5 spots right in all 4 builds. It was put back only because Zeppelin Cat took 16 and 16 minutes, against 15 and 14. Nobody knows why it was slower.
- Pass 5 also lost things: the title of towmotive section 09 was not centred (passes 4 and 5), and `BROKEN.md` lists more. Check these again.

## What to do

You build with **Grok 4.7 on high effort**. The saved builds are by Haiku, so you compare your builds only with your own: follow "Another builder model" in `.cursor/SKILLS/REVIEW-CHANGE.md`. Results go to `review-runs/problems/dark-layers/grok-1/`.

1. Control: build the tool as it is now, twice per site, into `grok-1/control/<site>-<n>/`, and review each build. Do this before you change a file.
2. Bring the change back: `git apply docs/cursor-task-2027-01-02/pass-5-on-main.patch`. Make the data again if the change needs it.
3. Build twice per site into `grok-1/changed/<site>-<n>/`, and review.
4. Compare the 5 spots, and what broke, in one table: right or wrong in each of the 8 builds.
5. Keep the change when it repairs a spot and breaks nothing: commit it. Otherwise put its files back and keep the notes.
6. Stop and report. The user decides what goes into `main`.

Sections to build and review: Towmotive `04,06,09`, Zeppelin Cat `02,03`. Build with the three prompts of `review-runs/PROMPTS.md`. Do not run `compare.mjs`, `problem.mjs --pass`, `present.mjs` or `record.mjs`: they compare with the Haiku builds.

## Limits

- Never push and never merge into `main`. The user decides that.
- Do not change `scripts/review/` or `Database/review/`. Do not run `npm run review:test`.
- Framer: project "Enchanting Whoever", a new branch for each build, never Framer `main`.
- At most two heavy commands at once, each behind `systemd-run --user --scope --quiet --collect -p MemoryMax=3G -p MemorySwapMax=256M --`.
- Never run `git clean`: the Zeppelin font files here are not in git.

## Report

Four headings: **What I did** (also what you left out), **Insights**, **Why it matters**, **Next steps**. Copy every number from a script's output.
