---
name: build-breakpoints
description: Adds the 810 and 390 breakpoints to a finished 1200 Framer build. A script captures the narrower widths and writes the patch lists and Framer programs. The agent runs the programs, measures, and fixes what the script marks needs-worker. Use when asked for the other breakpoints of a finished build.
---

# Build breakpoints

The 1200 build is done. Add 810 and 390 as replica variants of its components. Do not run the full build per width.

## Inputs

- Slug (for example `home`) and the page URL.
- The finished 1200 build: `Database/digest/nesting/<slug>/1200/default/build/` with `NN-*.md` and `NN-*.result.md` per section, and `layers.json` if the build wrote one.
- A Framer branch the task names. Open it as `BUILDER.md` "Framer" says. Never touch main or the branch of another run.

## Steps

1. Run `node scripts/digest/breakpoints.mjs --slug <slug> --capture --url <url>`. It captures each missing width, then writes `Database/breakpoints/<slug>/`:
   - `summary.md`: status and live height per section and width.
   - `<width>/NN.json`: patch list and blockers.
   - `<width>/NN-1-create.js` and `NN-2-patch.js`: Framer programs.
2. Take the rows of `summary.md` one by one. For a row with a program pair:
   1. Run `NN-1-create.js` with the Framer exec tool. Framer renames the new variant after the program ends. Read the real replica id in the next program.
   2. Put that id in `NN-2-patch.js` (`REPLICA`) and run it. It returns `matched`, `total`, `applied`, `missing` and `swept`.
   3. Screenshot the replica with `tree.screenshot` after your last edit. Compare its height with the live height. Within 4 px passes.
3. A row the script marks `needs-worker`, or a row that misses the limit: read the screenshot, name what is wrong, and use the cheapest fix that works. Order: hand patch, then a worker build of that section at that width. A replica cannot insert, remove or move layers.
4. Check the first program pair on one section before you run the rest.

## Rules

- Do not edit scripts or skills. When a script or program is wrong, log the bug with a repro and fix only your copy of the program for this run.
- A row counts as built only if you measured it after your last edit.
- Write the real clock time of every step.
- The 1200 build and the other widths of the same Framer file stay as they are.

## Report

`<out>/findings.md` holds: start and end time per row and the total; one table row per section and width with script status, method, layers matched, patches applied, Framer height, live height, difference, pass or fail, screenshot path; error types with the rows they affect; bugs with repros; what was not done or not verified. Save Framer and live screenshots for every row next to it.

## Forbidden

Editing `scripts/`, editing `.cursor/SKILLS/`, writing to main, recapturing 1200, and reporting a row as built without a measurement.
