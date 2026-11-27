---
name: build-breakpoints
description: Adds the 810 and 390 breakpoints to a finished 1200 Framer build as replica variants, and proves each one against the live page with a measured height check and a side-by-side image. Use when asked for the other breakpoints of a finished build.
---

# Build breakpoints

The 1200 build is done. You add 810 and 390 as replica variants of its components. A script writes one Framer program per section and width. You run it, measure it with a second script, look at one image, and fix what the measurement names. You do not build sections again.

## Inputs

- Slug (for example `home`), the page URL, and the Framer branch the task names. Open the project on that branch as `.cursor/SKILLS/BUILDER/BUILDER.md` "Framer" says. Never write to main or to the branch of another run.
- The finished 1200 build: `Database/digest/nesting/<slug>/1200/default/build/`.
- `<out>`: the output folder the task names. Default `Database/breakpoints/<slug>`.

## Tools

| Tool | What it does |
| --- | --- |
| `node scripts/digest/breakpoints.mjs --slug <slug> --capture --url <url> --out <out>` | Captures each missing width. Writes `<out>/summary.md` and, per section NN and width W, `<out>/W/NN.json` and `<out>/W/NN-W-run.js`. |
| `NN-W-run.js` | The Framer program. Run it with the Framer exec tool: parameter `program` gets the whole file text, parameter `session` the handle from `open_project`. It finds or creates the W replica, resets it, applies the patch list and your `FIX`, and returns screenshot URLs. Safe to run any number of times. |
| `node scripts/digest/bp-check.mjs --slug <slug> --width W --section NN --out <out>` | Downloads the screenshots, measures them, and compares each block with the live page. Prints PASS or FAIL and the block to fix first. Writes `NN-W-check.json` and `NN-W-compare.png` (live left, Framer right). |

The exact commands for a row are in the first lines of its `NN-W-run.js`.

## Steps

1. Run `breakpoints.mjs`. Read `<out>/summary.md`. Take the rows one by one, 810 before 390. A row is one section at one width.
2. For each row:
   1. Run `NN-W-run.js`. If the result says `created: true`, run the same file again. Framer gives the new replica its final id only after the first program ends.
   2. Save the whole result text (the JSON the tool returned) to `<out>/W/NN-W-result.json`.
   3. Run `bp-check.mjs`. Read its output.
   4. Open `NN-W-compare.png` with your file reading tool. Answer the visual check below. The images in the exec result are small parts; the compare image is the one to judge.
   5. The row passes when `bp-check` says PASS and every visual answer is yes. Go to the next row.
   6. Otherwise, fix (see "Fix loop") and go back to step 2.1.
3. Write `<out>/findings.md` (see "Report").

The script status in `summary.md` (`patchable` or `needs-worker`) is a hint. Try every row. The measurement decides.

## Visual check

Answer yes or no for the Framer side of the compare image, against the live side:

1. Is every word on one line without being broken inside the word?
2. Is all text fully visible, nothing cut off at an edge?
3. Is every block in the same order as on the live side?
4. Is there no empty band or dark band that the live side does not have?
5. Do blocks with the same role (cards, list items) have the same size as each other?
6. Does no text or block lie over another one, unless the live side has the same overlap?

Images that are empty on the live side are a capture gap, not a fault. Ignore them.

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
| `missing` in the run result | A key names no layer in this replica. | Check the id against the layer names. Use `name:` for a layer without a plan id. |
| `refused` in the run result | Framer did not accept the value. | Read the error. Use another value for the same goal, for example `"100%"` instead of `"1fr"` outside a stack. |

Change one or two things per cycle. Write down what you changed and the new numbers.

## Stop rule

- One cycle: edit `FIX`, run, save the result, run `bp-check`, look at the compare image.
- A trial is up to 2 cycles with one approach. If the row passes, stop: it is built.
- After 2 failed cycles, start a new trial with a different approach.
- At most 3 trials per row (6 cycles). Then stop, mark the row `needs-worker`, and go on.
- Mark the row `needs-worker` at once when the fix needs a new layer, a removed layer, or a layer in another parent. A replica cannot do that (Framer replica rules). Name the layer and what it needs in `findings.md`.

## Layers that differ per width

A replica cannot insert, remove or re-parent a layer. It can hide one (`visible: false`), show one (`visible: true`), and reorder children (`$order`). A layer needed at one width only must exist in the 1200 primary with `visible: false`. When it is not there, the row is `needs-worker`.

## Report

`<out>/findings.md` has one table row per section and width: section, width, replica id, cycles, the final `FIX`, the `bp-check` summary line (live height, Framer height, difference, PASS or FAIL), the six visual answers, result (`built` or `needs-worker`), and start and end clock time. Below the table: per `needs-worker` row, what is wrong and what would fix it; any script bug with a repro.

A row is `built` only when its last `bp-check` run printed PASS after the last program run, and you answered the visual check on that compare image. `NN-W-check.json` and `NN-W-compare.png` are the evidence. Anyone can repeat the check with the same `bp-check` command.

## Rules

- Do not edit `scripts/` or `.cursor/SKILLS/`. When a program is wrong, log the bug with a repro in `findings.md`.
- Do not call `tree.patch` outside the run program. Do not recapture 1200. Do not change the 1200 primary or another width.
- Read a Framer tool's schema before its first call.
