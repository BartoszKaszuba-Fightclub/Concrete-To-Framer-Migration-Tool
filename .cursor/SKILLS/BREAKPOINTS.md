---
name: build-breakpoints
description: Coordinates adding the 1920, 810 and 390 breakpoints to a finished 1440 Framer build. Phase "setup" prepares one Framer program per section and width and the run state. One breakpoint worker per section builds and checks those widths. Phase "close" verifies every built row independently, sets the page breakpoints Desktop 1920, Laptop 1440, Tablet 810 and Phone 390 with each section on its checked variant, writes findings.md, and marks the run complete. Use when asked for the other breakpoints of a finished build.
---

# Build breakpoints

The 1440 build is done. Desktop is that 1440 primary. Its sections get a Wide replica at 1920 only where 1920 differs from 1440, a Tablet replica at 810, and a Phone replica at 390. You coordinate: you run scripts, start or hand out workers, verify, and report. You do not fix a row yourself. Workers follow `.cursor/SKILLS/BREAKPOINT-WORKER.md`.

You run in two phases, "setup" and "close". The parent tells you which one. When nobody started you as a phase (a user asked you directly), run setup, then start the workers yourself (see "Workers"), then run close.

## Inputs

- Slug (for example `home`), the page URL, the Framer project, and the Framer branch the task names. Never write to main or to the branch of another run.
- The finished 1440 build: `Database/digest/nesting/<slug>/1440/default/build/`. A build kept elsewhere: pass `--build <its folder>` to `breakpoints.mjs`, `bp-page.mjs` and `bp-check.mjs --page`.
- `<out>`: the output folder the task names. Default `Database/breakpoints/<slug>`. Every file of the run is in `<out>`: `summary.md`, `state.json`, `fix-patterns.md`, `findings.md`, the page files (`page-run.js`, `page-result.json`, `page-measure.js`, `page-measure.json`, `page-check.json`, `page-W-framer.png`, `page-W-compare.png` and its parts, `page-W-NN-compare.png`), and the folders `1440/`, `1920/`, `810/` and `390/`.

## Phase "setup"

1. Run `node scripts/digest/breakpoints.mjs --slug <slug> --capture --url <url> --out <out>`. It captures each missing width (1440, 1920, 810, 390) and writes, per section NN and width W, `<out>/W/NN.json` and, except for a `same` 1920 row, `<out>/W/NN-W-run.js`, then `<out>/summary.md` and `<out>/state.json`. `<out>/1440/NN.json` holds the live slots of the 1440 build; there is no 1440 replica. A second run keeps the `FIX` in existing run files and the progress in `state.json`, except that it reopens (`pending`, with a `note`) every row whose live height or run program changed, including `built` and `needs-worker` rows. A `needs-worker` row also reopens when only the program's code changed (the scripts were updated); a `built` row does not. Only reopened and unfinished rows need a worker; a section whose rows are all `built` or `same` gets none.

   The script status per row:
   - `patchable`: the edit list covers every layer.
   - `partial`: a structure difference blocks some layers (`blocked` in `NN.json`, with the reason in `blockers`). The rest of the edit list still applies. Only the blocked layers need a worker's fix.
   - `needs-worker`: a build root has no element at that width to compare with.
   - `same`: the 1920 capture matches 1440, ignoring the root width and height. No Wide replica. The page uses Desktop at 1920.

   The narrow widths are planned with the 1440 build's own frames, row frames included, so a row that reads as one column on a phone is the same frames turned vertical.

   Layers that 1920, 810 or 390 shows and the 1440 build does not have (a menu button, a slider bar, a background band) are listed as `extraLayers` in `NN.json`. The run program builds them into the 1440 primary with `visible: false`, named after their capture id, and shows them on the replica. This is Framer's own way to give one width a layer the others do not have.
2. Run `node scripts/digest/bp-state.mjs --out <out>`. It prints one line per row.
3. Open the project on the run branch, as `BUILDER.md` "Framer" says.
4. Make the width variants, before any section program. Run `node scripts/digest/card-facts.mjs --slug <slug> --summary`. When a cell says `variant`, start one variant worker on the model of a section worker (without a subagent tool, do it yourself). It follows `.cursor/SKILLS/BUILDER/BUILDER.md` "Width variants" with the slug, the project, the branch, the session handle and `<out>`. Wait for it before the section workers start. The section run programs switch each component to the variant named after the width.
5. Prepare the page for the checks: run `node scripts/digest/bp-page.mjs --slug <slug> --branch <run branch id> --out <out>`, then run `<out>/page-run.js` with the Framer exec tool and save the result to `<out>/page-result.json`. It sets Desktop to 1920, adds Laptop (1440), Tablet (810) and Phone (390), and publishes the branch preview. A run program shows its replica on that page and publishes again, and `bp-check` measures it there (see `.cursor/SKILLS/SCREENSHOTS.md`). Without the breakpoints a run program returns `preview.error` and no row can be checked.
6. Return to the parent the session handle, and one line per section: NN, name, script status at 1920, 810 and 390, and the model for its worker (see "Models"). Stop.

## Workers

One worker per section. It builds 1920 when that row is not `same`, then 810, then 390, and seeds 390 from its own 810 fix. Give it the slug, NN, the project, the branch, and `<out>`, and nothing else.

- Start all workers at once, and give each the session handle from setup. Framer queues their programs on that one session, so the account's session limit (6) does not apply. Workers touch different components, so they do not block each other. If a worker returns `own session`, start the remaining workers at most 6 at once.
- A worker that fails or stops does not stop the run. Its rows stay `building` in `state.json`. Start a new worker for that section once. Run files keep their `FIX`, so it continues where the last one stopped.
- When a worker returns a row as `needs-worker` after 3 failed trials (not for a structure reason), start one more worker for that section with the stronger model (see "Models"). Tell it which row to retry. It starts from the `FIX` already in the run file.
- A worker on the shared session does not merge a child branch; it names it in its return. In phase "close", merge each named child branch into the run branch once, before the page step, as `BUILDER.md` "Framer" says. A worker that returns `own session` merges its own child branch.

When you have no subagent tool, run `BREAKPOINT-WORKER.md` yourself, one section at a time.

## Models

In Claude Code, every section worker and the variant worker run on haiku with high effort, and so do the coordinator phases. Only a retry after 3 failed trials takes the next stronger model (haiku to sonnet).

In Cursor, every worker uses the model that built the site.

## Phase "close"

Start only after every worker has returned.

1. Run `bp-state.mjs --out <out>`. A row still `pending` or `building` gets one more worker. If it still does not finish, close it yourself as `needs-worker` with the note "worker did not finish". Then merge every child branch the workers named into the run branch (see "Workers").
2. Verify each `built` row. This check is independent of the worker: run the row's `NN-W-run.js` without changing it, save the result to `<out>/W/NN-W-verify.json`, then run `bp-check.mjs --slug <slug> --width W --section NN --out <out> --verify`. It writes `NN-W-verify-check.json` and `NN-W-verify-compare.png` and sets `verified` in `state.json`. Open the verify compare image (its parts, top to bottom, when `bp-check` printed them) and answer the visual check in `BREAKPOINT-WORKER.md`. A row that fails verification goes back to a worker once. If it fails again, close it as `needs-worker`. A `same` row is not verified: there is no replica.
3. Put the variants on the page. This step needs no worker.
   1. Run `node scripts/digest/bp-page.mjs --slug <slug> --branch <run branch id> --out <out>`. The run branch is the one this task names, which may differ from the 1440 build's branch. It writes two programs from `state.json` and the build's result files: `<out>/page-run.js`, which writes, and `<out>/page-measure.js`, which only reads.
   2. Run `page-run.js` with the Framer exec tool without changing it. It sets Desktop to 1920, adds Laptop (1440), Tablet (810) and Phone (390) when they are missing, sets their height, and the height of each section and its band frame on them, to auto, switches each section to Wide for a `built` 1920 row, and to Tablet or Phone for every 810 or 390 row that has a replica, also a failed one (a failed narrow layout still reads better than the 1440 layout on a narrow screen), keeps Desktop for every other row, gives a too-wide layer such as the navigation the full breakpoint width, and publishes the branch preview. Save the whole result text to `<out>/page-result.json`.
   3. Run `page-measure.js` in a separate exec, without changing it. Save the whole result text to `<out>/page-measure.json`. It reads the variant and size attributes of each instance for the causes, and takes no screenshot. Never measure in the program that writes: Framer then returns the sizes from before the writes. `page-measure.js` changes nothing and may be run again at any time.
   4. Run `scripts/framer/place-canvas.js` with the Framer exec tool, as the whole `program`. The new Wide, Tablet, and Phone variants then sit with the other variants, below the pages.
4. Check the assembled page. This step needs no worker.
   1. Run `node scripts/digest/bp-check.mjs --slug <slug> --page --out <out>`. It opens the published preview with Playwright and measures each section there, in the page's HTML: the real site, which can differ from the canvas (zeppelin-cat 08 at 810: its heading wraps once more, 51 px). Per width and section it compares the Framer section with its live slot: the height difference (`dH`), the extra or missing space before it (`step`), and a cause. It writes `<out>/page-check.json`, `<out>/page-W-compare.png` with a line at every section top on both sides, and `<out>/page-W-NN-compare.png` for each failing section, and records the verdict in `state.json`. A row that is not `built` or `same` is listed as an expected miss and does not fail the other sections. The check also fails when `page-run.js` did not publish the preview, when a section is not found on it, when the page is taller than its sections add up to, when the page height differs from live by more than the unbuilt rows explain, when a section with no live box shows on Framer, and when the space a built section owns has another colour than live.
   2. Open each page compare image, and the section compares the check made. A page compare is thousands of pixels tall: open the `page-W-compare-partN.png` files the check printed, top to bottom, never the whole image. Answer the visual check in `BREAKPOINT-WORKER.md` for the sections of `built` rows only.
   3. When the check fails, do not fix it. Copy each failing section's cause from `page-check.json` into `findings.md`. "slot space not built" or "the live space there belongs to no section" means the row was built before `breakpoints.mjs` gave sections their space: run `breakpoints.mjs` again (it reopens every row whose live height changed) and re-run those rows; it is not a page fix. A `built` row that the page kept on Desktop means more than one replica has that width and none is named Wide, Tablet or Phone.
5. Write `<out>/findings.md` (see "Report").
6. Run `node scripts/digest/bp-state.mjs --out <out> --close`. It marks `state.json` complete. It refuses while a row is open, a built row has no passing check and verification, or the page step has not run. A `same` row needs neither check nor verification. Fix what it names, then run it again. The run is done only when it prints "state.json marked complete".
7. Return the path of `findings.md`, the counts (built, `same`, `needs-worker`), and the page check result.

## Report

`<out>/findings.md` has one table row per section and width: section, width, replica id, model, cycles, the final `FIX`, the last `bp-check` line (live height, Framer height, difference), the verify result, the seven visual answers, result (`built`, `same` or `needs-worker`), and start and end time from `state.json`. Below the table, a "Page" table with one row per width: breakpoint id, sections on their replica, sections kept on Desktop (with the reason from `page-check.json`), Framer and live page height, the page check result, and the visual answers. Under it, one line per failing section and width with `dH`, `step` and the cause from `page-check.json`. Then:

- Per `partial` or `needs-worker` row: the blocked layers from `NN.json`, what is wrong, and what would fix it in the 1440 build (which wrapper must go, which layer must move).
- Extra layers the run programs added to a 1440 primary (`extra.built` in the result files), per section.
- The lines of `fix-patterns.md`, marked as candidates for the scripts. A person decides which ones become script rules.
- Any script bug a worker returned, with its repro.
- Child branches that were merged.
- The width variants made, from `<out>/variants.md`.

A row is `built` only when its last `bp-check` and its verify check printed PASS, and the visual check on both compare images is all yes. The check and compare files are the evidence. Anyone can repeat the check with the same `bp-check` command. A `same` row is done without those checks.

## Rules

- Do not edit `scripts/`, `.cursor/SKILLS/`, or a worker's `FIX`. Do not fix a row yourself.
- Do not call `tree.patch` outside a run program, `page-run.js`, `scripts/framer/place-canvas.js`, or the variant worker's programs. Do not call `getRect` in a program that patches. Do not recapture 1440. Do not change the 1440 primary except to set Desktop to 1920 in `page-run.js`. The other exception is the hidden extra layers a run program adds to the primary.
- Never delete a replica. The page links to each replica by its id.
- Do not edit `state.json` or `fix-patterns.md` by hand. Use `bp-state.mjs`.
- Read a Framer tool's schema before its first call.
- Screenshots: follow `.cursor/SKILLS/SCREENSHOTS.md`. No Framer program takes one; never add `tree.screenshot` or `api.screenshot` to a program, and never use a Playwright or browser MCP tool for a picture. The scripts measure the published branch preview. Publishing here means the branch preview only, done by the run programs, `page-run.js` and `scripts/framer/publish-preview.js`; never staging or production. A worker chat that ended on "Invalid Image": set its row back to `pending` with `bp-state.mjs` and a note, and start a new worker in a new chat.
- A 401 or "session expired" from a Framer tool: open the project again on the run branch, give workers the new handle, and repeat the last exec. Every program here is safe to repeat.
