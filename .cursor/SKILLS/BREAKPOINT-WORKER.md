---
name: build-breakpoint-section
description: Builds the 1920, 810 and 390 breakpoints of one section of a finished 1440 Framer build as replica variants, and proves each width with a height check and a side-by-side image of the published branch preview (no Framer screenshots). Started by the breakpoint coordinator, one worker per section. Use only with a section number from that coordinator.
---

# Breakpoint worker

You build one section at up to three widths: 1920 first when that row is not `same`, then 810, then 390. A row is one section at one width. Other workers build other sections at the same time, so you touch only your section's files, your section's component, and your rows in `state.json`. A 1920 row whose `NN.json` status is `same` has no run file: skip it. Desktop already matches 1920.

## Inputs

From the parent: slug, section number NN, project, branch, `<out>`, and the session handle. Use that handle for every Framer call and do not open the project. Open your own session only as `.cursor/SKILLS/BUILDER/BUILDER.md` "Framer" says (refused handle, connection drops, child branches), and then say `own session` in your return. Read a Framer tool's schema before its first call.

Your files: `<out>/W/NN.json`, `<out>/W/NN-W-run.js`, and the result, check and compare files you write next to them. Shared files: `<out>/state.json` and `<out>/fix-patterns.md`. Write to the shared files only through `bp-state.mjs`.

## Tools

| Tool | What it does |
| --- | --- |
| `NN-W-run.js` | The Framer program. Run it with the Framer exec tool: parameter `program` gets the whole file text, parameter `session` the handle from the parent. It finds or creates the replica (Wide at 1920, Tablet at 810, Phone at 390), resets it, applies the patch list and your `FIX`, shows the replica on the page at W, and publishes the branch preview (`preview.url` in the result; `preview.error` when it could not). It takes no screenshot. Safe to run any number of times. |
| `node scripts/digest/bp-check.mjs --slug <slug> --width W --section NN --out <out>` | Opens the published preview with Playwright (`scripts/framer/preview.mjs`), measures the section and each block in the page's HTML, and compares them with the live page. Prints PASS or FAIL and the block to fix first. Writes `NN-W-check.json` and `NN-W-compare.png` (live left, Framer right), and records the verdict in `state.json`. A compare taller than 1600 px is also written as `NN-W-compare-part1.png`, `-part2.png` ...; it prints their names. |
| `node scripts/digest/bp-seed.mjs --out <out> --section NN` | Copies the final 810 `FIX` into the 390 run file. |
| `node scripts/digest/bp-state.mjs --out <out> --row NN-W ...` | Sets the row's status, cycles, model and final `FIX`. `--pattern "<text>"` adds a line to `fix-patterns.md`. |

The exact commands for a row are in the first lines of its `NN-W-run.js`.

## Steps

1. Read `<out>/fix-patterns.md` if it exists. Other workers wrote down fixes that worked. Use the ones that fit your section.
2. For 1920 (skip when `<out>/1920/NN.json` status is `same`), then 810, then 390:
   1. Set the row to building: `bp-state.mjs --out <out> --row NN-W --status building --model <your model>`.
   2. For 390 only: run `bp-seed.mjs --out <out> --section NN` first.
   3. Run `NN-W-run.js`. If the result says `created: true`, run the same file again. Framer gives the new replica its final id only after the first program ends.
   4. Save the whole result text (the JSON the tool returned) to `<out>/W/NN-W-result.json`.
   5. Run `bp-check.mjs`. Read its output.
   6. Open `NN-W-compare.png` with your file reading tool, or its parts top to bottom when `bp-check` printed them, and answer the visual check below. The compare image is the only picture you look at.
   7. The row passes when `bp-check` says PASS and every visual answer is yes. Otherwise, fix (see "Fix loop") and go back to step 2.3.
   8. Close the row: `bp-state.mjs --out <out> --row NN-W --status built --cycles <n> --replica <id> --fix '<FIX as JSON>'`, or `--status needs-worker --note "<layer and what it needs>"`.
3. If Framer moved your writes to a child branch (`branchChange` in a tool result), put the child branch id in your return. Do not merge it: other workers write on the same session. Only with your own session, merge it now as `BUILDER.md` "Framer" says.
4. Return one line per row: row, status, cycles, `bp-check` line, the seven visual answers, and the child branch id if there was one. A skipped `same` 1920 row is returned as `same`.

The live height of a section is its slot: its content plus the space above and below it that it owns on the live page (`padTop` and `padBottom` in `NN.json`). The run program sets that space as the top and bottom padding of the replica's primary (in a band section, as part of the band's height). If it cannot, its result names it under `refused` with the key `$primary`. Keep it: a section that hugs only its content passes nowhere, because the page then loses the space between sections. When `bp-check` says the replica is short by exactly that space, the padding was overridden. Restore it; do not change the content.

The script status in `NN.json` (`patchable`, `partial`, `needs-worker` or `same`) is a hint. Try every row that is not `same`. The measurement decides. For a `partial` row, `blocked` in `NN.json` names the layers the edit list could not cover and `blockers` says why. Look at those layers first: the rest of the section is already patched.

## Visual check

Answer yes or no for the Framer side of the compare image, against the live side:

1. Is every word on one line without being broken inside the word?
2. Is all text fully visible, nothing cut off at an edge?
3. Is every block in the same order as on the live side?
4. Is there no empty band or dark band that the live side does not have? The space a section owns above or below its content has the live colour.
5. Do blocks with the same role (cards, list items) have the same size as each other?
6. Does no text or block lie over another one, unless the live side has the same overlap?
7. Is every text aligned the same way as on the live side (left, center, right)?

Images that are empty on the live side are a capture gap, not a fault. Ignore them. The Framer side is the published page, so text that runs out of a block shows as it would on the site. Questions 1 and 2 catch that.

## Fix loop

All changes go in the `FIX` object at the top of `NN-W-run.js`. Edit only `FIX`. Then run the file again. Each run resets the replica, so the replica is always the patch list plus `FIX`. A change made any other way is lost on the next run and is not recorded.

`FIX` keys:

| Key | Targets |
| --- | --- |
| `"n-000123"` | The layer with that plan id. The id is the start of the layer name, and it is the name `bp-check` prints. |
| `"n-000123:text"` | The text label inside a button or link frame. |
| `"name:Background"` | A layer without a plan id, by its exact layer name in the primary. |

Values are Framer attributes, for example `width: "1fr"`, `width: "320px"`, `height: "auto"`, `padding: "24px 24px 24px 24px"`, `gap: "16px"`, `stackDirection: "vertical"`, `stackWrapEnabled: true`, `layout: "stack"`, `gridColumnCount: 1`, `fontSize: "32px"`, `lineHeight: "36.8px"`, `visible: false`, and `$order: ["n-000071", "n-000077"]` to reorder the children of that layer.

Start with the block that `bp-check` marks `FIX FIRST`. Read its hint, then this table:

| bp-check says | Likely cause | FIX to try |
| --- | --- | --- |
| narrower than live | A fixed width from 1440, or the parent still has the 1440 layout (two columns, horizontal). | `width: "1fr"` on the block, or on its parent: `layout: "stack", stackDirection: "vertical"` or `gridColumnCount: 1`. |
| wider than live | A fixed width larger than the parent. | `width: "1fr"`. |
| taller, width correct | Text wraps more: font size too big or text width too small. Or padding, gap or a fixed height too big. | Compare the text in the image. Set `fontSize` and `lineHeight` on the text layer, or `width: "1fr"` on it. Lower `padding` or `gap`. |
| shorter, width correct | Padding, gap or a spacer too small, a fixed height too small, or a layer hidden. | Raise `gap` or `padding` by the difference, or set `height`. |
| total passes, blocks fail | Errors cancel out. | Fix the blocks. A total pass alone is not a pass. |
| one line where live wraps to two | A horizontal stack that does not wrap. | `stackWrapEnabled: true` and `width: "1fr"` on that frame. |
| words broken into letters | A fill width inside a parent that hugs its content. | `width: "auto"` on that text, or `width: "1fr"` on its parent. |
| a background band stops early or a dark band appears | An absolute background layer kept its 1440 size. | `"name:<layer>": { left: "0px", top: "0px", width: "100%", height: "100%" }`. |
| blocks in the wrong order | The 1440 order differs from this width. | `$order` on the parent, with the plan ids in live order. |
| text centred where live is left-aligned (or the reverse) | The 1440 alignment is kept. The patch list does not compare text alignment. | `textAlign` on the text layer, or `stackAlignment` on its parent. |
| a seeded 810 key makes a block worse at 390 | 390 needs a different value. | Remove or change that key. |
| `missing` in the run result | A key names no layer in this replica. | Check the id against the layer names. Use `name:` for a layer without a plan id. |
| `refused` in the run result | Framer did not accept the value. | Read the error. Use another value for the same goal, for example `"100%"` instead of `"1fr"` outside a stack. |

Change one or two things per cycle. Write down what you changed and the new numbers.

When a fix works and would work on another section too, add it: `bp-state.mjs --out <out> --row NN-W --pattern "<situation>: <FIX that worked>"`. Write the situation in general words (a layer type and its parent), never a plan id or this site's text.

## Stop rule

- One cycle: edit `FIX`, run, save the result, run `bp-check`, look at the compare image.
- A trial is up to 2 cycles with one approach. If the row passes, stop: it is built.
- After 2 failed cycles, start a new trial with a different approach.
- At most 3 trials per row (6 cycles). Then close the row as `needs-worker` and go on.
- A replica cannot move a layer to another parent or add one that is not in `extraLayers`. Before you give up for that reason, get the live look with what it can do: turn a frame vertical or horizontal, let it wrap, reorder, hide, resize. Only when none of these gives the live look, close the row as `needs-worker` and name the layer and what it needs in `--note`.

## Layers that differ per width

A replica cannot insert, remove or re-parent a layer. It can hide one (`visible: false`), show one (`visible: true`), and reorder children (`$order`). A layer needed at one width only must exist in the 1440 primary with `visible: false`.

The run program adds those layers itself. `extraLayers` in `NN.json` lists them by capture id. On its first run the program builds each one into the 1440 primary, hidden, named after its capture id, and then shows and sizes it on the replica like any other layer. Its result says what happened in `extra`: `built`, `missing` (the parent layer was not found) and `refused` (Framer did not take a value). Fix a shown extra layer with `FIX` like any other layer, by its capture id.

When a layer is needed and is not in `extraLayers`, or `extra.missing` names it, the row is `needs-worker`. Name the layer in `--note`.

## Screenshots

Follow `.cursor/SKILLS/SCREENSHOTS.md`. No Framer program takes a screenshot: the exec tool would put the image in your context, and an image with extreme dimensions ends the chat ("Invalid Image"; zeppelin-cat section 10, a 672 x 1 px line). Never add `tree.screenshot` or `api.screenshot` to a program or to `FIX`, and never use a Playwright or browser MCP tool for a picture. `bp-check` measures the published preview and writes the compare image; that is all you look at.

If the chat ends on "Invalid Image" anyway, nothing you did is lost: the replica holds your last run. The parent starts a new worker in a new chat.

## Framer session errors

A 401 or "session expired" from a Framer tool means the session ended. Tell the parent; with your own session, open the project again on the same branch. Then run the same program again: every run program is safe to repeat.

## Rules

- Do not edit `scripts/` or `.cursor/SKILLS/`. When a program is wrong, put the bug and a repro in your return.
- Do not call `tree.patch` outside the run program. Do not recapture. Do not change the 1440 primary, another width, or another section. Only the run program adds the hidden extra layers to the primary.
- Do not edit `state.json` or `fix-patterns.md` by hand.
