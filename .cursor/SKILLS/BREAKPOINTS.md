---
name: build-breakpoints
description: Coordinates adding the 810 and 390 breakpoints to a finished 1200 Framer build. Phase "setup" prepares one Framer program per section and width and the run state. One breakpoint worker per section builds and checks both widths. Phase "close" verifies every built row independently, adds the Tablet and Phone page breakpoints with each section on its checked variant, writes findings.md, and marks the run complete. Use when asked for the other breakpoints of a finished build.
---

# Build breakpoints

The 1200 build is done. Its sections get 810 and 390 as replica variants. You coordinate: you run scripts, start or hand out workers, verify, and report. You do not fix a row yourself. Workers follow `.cursor/SKILLS/BREAKPOINT-WORKER.md`.

You run in two phases, "setup" and "close". The parent tells you which one. When nobody started you as a phase (a user asked you directly), run setup, then start the workers yourself (see "Workers"), then run close.

## Inputs

- Slug (for example `home`), the page URL, the Framer project, and the Framer branch the task names. Never write to main or to the branch of another run.
- The finished 1200 build: `Database/digest/nesting/<slug>/1200/default/build/`.
- `<out>`: the output folder the task names. Default `Database/breakpoints/<slug>`. Every file of the run is in `<out>`: `summary.md`, `state.json`, `fix-patterns.md`, `findings.md`, the page files (`page-run.js`, `page-result.json`, `page-check.json`, `page-W-compare.png`), and the folders `810/` and `390/`.

## Phase "setup"

1. Run `node scripts/digest/breakpoints.mjs --slug <slug> --capture --url <url> --out <out>`. It captures each missing width and writes, per section NN and width W, `<out>/W/NN.json` and `<out>/W/NN-W-run.js`, then `<out>/summary.md` and `<out>/state.json`. A second run keeps the `FIX` in existing run files and the progress in `state.json`.
2. Run `node scripts/digest/bp-state.mjs --out <out>`. It prints one line per row.
3. Return to the parent one line per section: NN, name, script status at 810 and 390, and the model for its worker (see "Models"). Stop.

## Workers

One worker per section. It builds 810, then 390, and seeds 390 from its own 810 fix. Give it the slug, NN, the project, the branch, and `<out>`, and nothing else.

- Run at most 6 workers at once. The Framer account allows 6 active sessions. Start the next one as each finishes. Workers touch different components, so they do not block each other.
- A worker that fails or stops does not stop the run. Its rows stay `building` in `state.json`. Start a new worker for that section once. Run files keep their `FIX`, so it continues where the last one stopped.
- When a worker returns a row as `needs-worker` after 3 failed trials (not for a structure reason), start one more worker for that section with the stronger model (see "Models"). Tell it which row to retry. It starts from the `FIX` already in the run file.
- A worker that worked on a child branch merges it into the run branch before it returns. Check that each return names either no child branch or a merged one.

When you have no subagent tool, run `BREAKPOINT-WORKER.md` yourself, one section at a time.

## Models

In Claude Code, choose the worker model per section:

| Section | Model |
| --- | --- |
| Both rows `patchable` in `summary.md` | haiku |
| Any row `needs-worker` in `summary.md` | sonnet |
| A retry after 3 failed trials | the next stronger model: haiku to sonnet, sonnet to opus |
| Coordinator phases | haiku |

In Cursor, every worker uses the model that built the site.

## Phase "close"

Start only after every worker has returned.

1. Run `bp-state.mjs --out <out>`. A row still `pending` or `building` gets one more worker. If it still does not finish, close it yourself as `needs-worker` with the note "worker did not finish".
2. Verify each `built` row. This check is independent of the worker: run the row's `NN-W-run.js` without changing it, save the result to `<out>/W/NN-W-verify.json`, then run `bp-check.mjs --slug <slug> --width W --section NN --out <out> --verify`. It writes `NN-W-verify-check.json` and `NN-W-verify-compare.png` and sets `verified` in `state.json`. Open the verify compare image and answer the visual check in `BREAKPOINT-WORKER.md`. A row that fails verification goes back to a worker once. If it fails again, close it as `needs-worker`.
3. Put the variants on the page. This step needs no worker.
   1. Run `node scripts/digest/bp-page.mjs --slug <slug> --out <out>`. It writes `<out>/page-run.js` from `state.json` and the build's result files.
   2. Run `page-run.js` with the Framer exec tool without changing it. It adds a Tablet (810) and a Phone (390) breakpoint to the page when they are missing, sets their height to auto, switches each section to its replica for a `built` row, keeps the 1200 variant for any other row, and gives a too-wide layer such as the navigation the full breakpoint width. Save the whole result text to `<out>/page-result.json`.
   3. Run `node scripts/digest/bp-check.mjs --slug <slug> --page --out <out>`. It checks that every section shows the chosen variant and, at 810, has the height of its checked replica. It writes `<out>/page-check.json` and `<out>/page-W-compare.png` and records the verdict in `state.json`.
   4. Open each page compare image. Answer the visual check in `BREAKPOINT-WORKER.md` for the sections of `built` rows only.
   5. When the check fails, do not fix it. Write what it names in `findings.md`. A `built` row that the page kept on 1200 means more than one replica has that width and none is named after it.
4. Write `<out>/findings.md` (see "Report").
5. Run `node scripts/digest/bp-state.mjs --out <out> --close`. It marks `state.json` complete. It refuses while a row is open, a built row has no passing check and verification, or the page step has not run. Fix what it names, then run it again. The run is done only when it prints "state.json marked complete".
6. Return the path of `findings.md`, the counts (built, `needs-worker`), and the page check result.

## Report

`<out>/findings.md` has one table row per section and width: section, width, replica id, model, cycles, the final `FIX`, the last `bp-check` line (live height, Framer height, difference), the verify result, the seven visual answers, result (`built` or `needs-worker`), and start and end time from `state.json`. Below the table, a "Page" table with one row per width: breakpoint id, sections on their replica, sections kept on 1200 (with the reason from `page-check.json`), page height, the page check result, and the visual answers. Then:

- Per `needs-worker` row: what is wrong and what would fix it in the 1200 build (which layer must be added hidden, or which wrapper must go).
- The lines of `fix-patterns.md`, marked as candidates for the scripts. A person decides which ones become script rules.
- Any script bug a worker returned, with its repro.
- Child branches that were merged.

A row is `built` only when its last `bp-check` and its verify check printed PASS, and the visual check on both compare images is all yes. The check and compare files are the evidence. Anyone can repeat the check with the same `bp-check` command.

## Rules

- Do not edit `scripts/`, `.cursor/SKILLS/`, or a worker's `FIX`. Do not fix a row yourself.
- Do not call `tree.patch` outside a run program or `page-run.js`. Do not recapture 1200. Do not change the 1200 primary or the Desktop breakpoint.
- Never delete a replica. The page links to each replica by its id.
- Do not edit `state.json` or `fix-patterns.md` by hand. Use `bp-state.mjs`.
- Read a Framer tool's schema before its first call.
