# Handover: parallel work for Cursor agents

2 January 2027. Each agent takes **one track**, works about **two hours**, then stops.

## Direction

The tool must turn **any website** into a Framer page that looks the same and is easy to edit. A change is good when it is right for a website that nobody has looked at. A change for one website is a failure.

## Tracks

| Track | Goal, done when | Files you may change | Builds |
| --- | --- | --- | --- |
| 1. Bold texts (Grok) | `review-runs/handover-2027-01-02/HANDOVER.md` on branch `grok-bold-texts` says it. That file is the whole task | Named there | 10 at most |
| 2. New websites | Capture, digest and layout plan run on 3 websites that the tool never saw. A table says what crashed and what is missing, with file and line | None. Only your report folder | 0 |
| 3. Capture faults 22, 28, 10 | A photo that fails to load gives a warning; the file behind a `<use>` icon is saved; `text-align` is in the digest. Each one shown on a small local test page | `scripts/generic-extractor/`, `scripts/digest/generate.ts`, `scripts/digest/schema.ts` | 0 |
| 4. No wrapper frames around text | The layout plan puts no extra box around a text. Each place where a box is still needed is listed with the reason | `scripts/digest/layout-plan.mjs` | 0 |

Start order: 1, 2, 3. Start 4 when you want more; it is the least certain, because only a build can prove it.

The fault numbers are in `improvement-jobs/MEMORY.md`. Commands: `npm run extract:generic -- <url> --widths 1440 --out <folder outside the repo> --slug <name>`; for the digest read the top of `scripts/digest/cli.ts`; then `node scripts/digest/layout-plan.mjs <digest.json> --out <plan.json>`.

## Setup, every track

1. `git fetch origin`. Then make your own folder, outside `.claude/`, and run `npm ci` in it. Tracks 2, 3, 4: `git worktree add ../ctf-<track> -b cursor/<track> origin/cursor-parallel-handover`. Track 1: `git worktree add ../ctf-bold grok-bold-texts`. A folder path in the track 1 handover that starts with `.claude/worktrees/` means this folder.
2. Write `review-runs/cursor-<track>/GOAL.md`: the goal, the files you may change, the done test. Read it again after each step.

## Guardrails

**Stop and report when one of these is true:**
- Two hours passed.
- The done test is true. Do not start a second goal.
- You need a file that is not in your row.
- The same step failed twice.
- The repair works only for one website.

**Not your work.** Write one line in `review-runs/cursor-<track>/PARKED.md` and go on:

| Subject | Reason |
| --- | --- |
| Dark layers and gradients (faults 1, 2, 3, 27), branch `fix-dark-layers` | Parked by the user |
| Phone and tablet, variants, menu: `bp-*.mjs`, `breakpoints.mjs`, `responsive-patch.mjs`, `BREAKPOINTS.md`, `BUILDER.md` | Claude works on these |
| The review: `scripts/review/`, `Database/review/`, the record, the register | The judge. An agent does not change its judge |
| Speed, animations, several pages | Not now |
| Refactors, renames, new documents, new test suites, dependency updates | Not asked |

**Always:**
- Never change `Database/`, except the files that track 1 names. The record depends on the saved captures.
- No rule with a website name, a class name of one website or a font name of one website.
- A new website is public, with no login. No forms. Stop at a bot check. Its capture never goes into git: the repository is public.
- One heavy command at a time per agent, two on the computer.
- No push, no merge, no write to Framer `main`.
- Before each commit: `git diff --name-only origin/cursor-parallel-handover` shows (track 1: `origin/main`) only your files and your report folder.
- Every 30 minutes add one line to your report: done, doing next, minutes used.

## Report

`review-runs/cursor-<track>/REPORT.md`, short, in simplified technical English:

1. **What I did**, and what you left out or did not check.
2. **Insights**
3. **Why it matters**
4. **Next steps**, and which need the user's decision.

A change without a build is "not proven". Say so. "Stopped, because ..." is a good result.
