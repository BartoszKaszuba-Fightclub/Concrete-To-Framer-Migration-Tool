---
name: build-breakpoint-section
description: Builds the 810 and 390 breakpoints of one section of a finished 1200 Framer build as replica variants, and proves each width with a measured height check and a side-by-side image. Started by the breakpoint coordinator, one worker per section. Use only with a section number from that coordinator.
---

# Breakpoint worker

You build one section at two widths: 810 first, then 390. A row is one section at one width. Other workers build other sections at the same time, so you touch only your section's files, your section's component, and your rows in `state.json`.

## Inputs

From the parent: slug, section number NN, project, branch, and `<out>`. Open the project on that branch as `.cursor/SKILLS/BUILDER/BUILDER.md` "Framer" says (connection drops, the session limit, and child branches). Read a Framer tool's schema before its first call.

Your files: `<out>/W/NN.json`, `<out>/W/NN-W-run.js`, and the result, check and compare files you write next to them. Shared files: `<out>/state.json` and `<out>/fix-patterns.md`. Write to the shared files only through `bp-state.mjs`.

## Tools

| Tool | What it does |
| --- | --- |
| `NN-W-run.js` | The Framer program. Run it with the Framer exec tool: parameter `program` gets the whole file text, parameter `session` the handle from `open_project`. It finds or creates the W replica, resets it, applies the patch list and your `FIX`, and returns screenshot URLs. Safe to run any number of times. |
| `node scripts/digest/bp-check.mjs --slug <slug> --width W --section NN --out <out>` | Downloads the screenshots, measures them, and compares each block with the live page. Prints PASS or FAIL and the block to fix first. Writes `NN-W-check.json` and `NN-W-compare.png` (live left, Framer right), and records the verdict in `state.json`. |
| `node scripts/digest/bp-seed.mjs --out <out> --section NN` | Copies the final 810 `FIX` into the 390 run file. |
| `node scripts/digest/bp-state.mjs --out <out> --row NN-W ...` | Sets the row's status, cycles, model and final `FIX`. `--pattern "<text>"` adds a line to `fix-patterns.md`. |

The exact commands for a row are in the first lines of its `NN-W-run.js`.

## Steps

1. Read `<out>/fix-patterns.md` if it exists. Other workers wrote down fixes that worked. Use the ones that fit your section.
2. For 810, then 390:
   1. Set the row to building: `bp-state.mjs --out <out> --row NN-W --status building --model <your model>`.
   2. For 390 only: run `bp-seed.mjs --out <out> --section NN` first.
   3. Run `NN-W-run.js`. If the result says `created: true`, run the same file again. Framer gives the new replica its final id only after the first program ends.
   4. Save the whole result text (the JSON the tool returned) to `<out>/W/NN-W-result.json`.
   5. Run `bp-check.mjs`. Read its output.
   6. Open `NN-W-compare.png` with your file reading tool, and answer the visual check below. Do not study the images in the exec result: they are small parts and cost context. The compare image is the one to judge.
   7. The row passes when `bp-check` says PASS and every visual answer is yes. Otherwise, fix (see "Fix loop") and go back to step 2.3.
   8. Close the row: `bp-state.mjs --out <out> --row NN-W --status built --cycles <n> --replica <id> --fix '<FIX as JSON>'`, or `--status needs-worker --note "<layer and what it needs>"`.
3. If Framer moved your writes to a child branch (`branchChange` in a tool result), merge it into the run branch now, as `BUILDER.md` "Framer" says, and read back that you are on the run branch. Put the child branch id in your return.
4. Return one line per row: row, status, cycles, `bp-check` line, the seven visual answers, and the child branch id if there was one.

The script status in `NN.json` (`patchable` or `needs-worker`) is a hint. Try both rows. The measurement decides.

## Visual check

Answer yes or no for the Framer side of the compare image, against the live side:

1. Is every word on one line without being broken inside the word?
2. Is all text fully visible, nothing cut off at an edge?
3. Is every block in the same order as on the live side?
4. Is there no empty band or dark band that the live side does not have?
5. Do blocks with the same role (cards, list items) have the same size as each other?
6. Does no text or block lie over another one, unless the live side has the same overlap?
7. Is every text aligned the same way as on the live side (left, center, right)?

Images that are empty on the live side are a capture gap, not a fault. Ignore them. `bp-check` cannot see text that runs out sideways inside a block, because a screenshot is cut at the layer's edge. Questions 1 and 2 catch that.

## Fix loop

All changes go in the `FIX` object at the top of `NN-W-run.js`. Edit only `FIX`. Then run the file again. Each run resets the replica, so the replica is always the patch list plus `FIX`. A change made any other way is lost on the next run and is not recorded.

`FIX` keys:

| Key | Targets |
| --- | --- |
| `"n-000123"` | The layer with that plan id. The id is the start of the layer name, and it is the name `bp-check` prints. |
| `"n-000123:text"` | The text label inside a button or link frame. |
| `"name:Background"` | A layer without a plan id, by its exact layer name in the primary. |

Values are Framer attributes, for example `width: "1fr"`, `width: "320px"`, `height: "auto"`, `padding: "24px 24px 24px 24px"`, `gap: "16px"`, `stackDirection: "vertical"`, `layout: "stack"`, `gridColumnCount: 1`, `fontSize: "32px"`, `lineHeight: "36.8px"`, `visible: false`, and `$order: ["n-000071", "n-000077"]` to reorder the children of that layer.

Start with the block that `bp-check` marks `FIX FIRST`. Read its hint, then this table:

| bp-check says | Likely cause | FIX to try |
| --- | --- | --- |
| narrower than live | A fixed width from 1200, or the parent still has the 1200 layout (two columns, horizontal). | `width: "1fr"` on the block, or on its parent: `layout: "stack", stackDirection: "vertical"` or `gridColumnCount: 1`. |
| wider than live | A fixed width larger than the parent. | `width: "1fr"`. |
| taller, width correct | Text wraps more: font size too big or text width too small. Or padding, gap or a fixed height too big. | Compare the text in the image. Set `fontSize` and `lineHeight` on the text layer, or `width: "1fr"` on it. Lower `padding` or `gap`. |
| shorter, width correct | Padding, gap or a spacer too small, a fixed height too small, or a layer hidden. | Raise `gap` or `padding` by the difference, or set `height`. |
| total passes, blocks fail | Errors cancel out. | Fix the blocks. A total pass alone is not a pass. |
| words broken into letters | A fill width inside a parent that hugs its content. | `width: "auto"` on that text, or `width: "1fr"` on its parent. |
| a background band stops early or a dark band appears | An absolute background layer kept its 1200 size. | `"name:<layer>": { left: "0px", top: "0px", width: "100%", height: "100%" }`. |
| blocks in the wrong order | The 1200 order differs from this width. | `$order` on the parent, with the plan ids in live order. |
| text centred where live is left-aligned (or the reverse) | The 1200 alignment is kept. The patch list does not compare text alignment. | `textAlign` on the text layer, or `stackAlignment` on its parent. |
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
- Close the row as `needs-worker` at once when the fix needs a new layer, a removed layer, or a layer in another parent. A replica cannot do that. Name the layer and what it needs in `--note`.

## Layers that differ per width

A replica cannot insert, remove or re-parent a layer. It can hide one (`visible: false`), show one (`visible: true`), and reorder children (`$order`). A layer needed at one width only must exist in the 1200 primary with `visible: false`. When it is not there, the row is `needs-worker`.

## Rules

- Do not edit `scripts/` or `.cursor/SKILLS/`. When a program is wrong, put the bug and a repro in your return.
- Do not call `tree.patch` outside the run program. Do not recapture. Do not change the 1200 primary, another width, or another section.
- Do not edit `state.json` or `fix-patterns.md` by hand.
