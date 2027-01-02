# Task: make the dark layers stay (problem `dark-layers`)

On both websites a dark layer lies over a photo, so that white text on it can be read. Our builds lose it. Repair this with the review pipeline: follow `.cursor/SKILLS/REVIEW-CHANGE.md` and let the review scripts give every verdict.

Worktree: `.claude/worktrees/cursor-shadows` in the repository. Branch: `fix-dark-layers`. `main` is already merged into it.

Before anything else, run `pwd` and `git branch --show-current`. The path must end in `.claude/worktrees/cursor-shadows` and the branch must be `fix-dark-layers`. If not, move there; do not switch the branch of another folder.

## Where it stands

Read `review-runs/problems/dark-layers/PROBLEM.md`, then `pass-5/BROKEN.md`.

- Passes 1 to 3 helped and are on the branch.
- Pass 5 had all 5 spots right in all 4 builds. It was put back only because Zeppelin Cat took 16 and 16 minutes, against 15 and 14. Nobody knows why it was slower.
- Pass 5 also lost things: the title of towmotive section 09 was not centred (passes 4 and 5), and `BROKEN.md` lists more. Check these again.
- Cause D has one pass left.

## What to do

1. Start the pass: `node scripts/review/problem.mjs --name dark-layers --pass --cause D`.
2. Fill in `bet.md`: the change of pass 5, tried once more on the merged tool.
3. Bring the change back: `git apply docs/cursor-task-2027-01-02/pass-5-on-main.patch`.
4. Build and compare as steps 5 and 6 of the skill say: 2 builds per site.
5. After HELPS: commit on this branch, then do what "Next step" names (the full test, then "Present").
6. After REVERT: do what the skill says. Then stop and report. If speed was the only reason, say so and give the times. Do not try a fourth pass and do not change how speed is judged.

## Builders

`review-runs/PROMPTS.md` asks for a new **Claude Haiku 5.5** agent on high effort for each prompt. The older builds are made with it. **If you cannot start Haiku 5.5 agents, stop before you build and tell the user.** A different model makes the comparison worthless.

## Limits

- Never push and never merge into `main`. The user decides that.
- Do not change `scripts/review/` or `Database/review/`. Do not run `npm run review:test`.
- Framer: project "Enchanting Whoever", a new branch for each build, never Framer `main`.
- At most two heavy commands at once, each behind `systemd-run --user --scope --quiet --collect -p MemoryMax=3G -p MemorySwapMax=256M --`.
- Never run `git clean`: the Zeppelin font files here are not in git.

## Report

Four headings: **What I did** (also what you left out), **Insights**, **Why it matters**, **Next steps**. Copy every number from a script's output.
