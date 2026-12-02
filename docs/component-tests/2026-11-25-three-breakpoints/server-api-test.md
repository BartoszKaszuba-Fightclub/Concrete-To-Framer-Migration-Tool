# Server API test: running the breakpoint program from Node

Date: 2026-11-27. Framer project `B64kxxljgwceYGrBUPBt`, branch `fix-test-10-04` (`zy4twb3k1`). Package `framer-api` 5.1.0 (already in `package.json`).

## Question

Can the breakpoint program (`NN-W-run.js`) run from a Node script through the Framer Server API instead of through the Framer MCP exec tool? The aim: no program text and no screenshots in an agent's context, so a model is needed only for rows that fail.

## Answer

Yes, with two workarounds. Six rows over five sections ran without a model in the loop. Three passed the 4 px check on the patch list alone. The other three are rows the driver already marks `needs-worker`, and they need fixes either way.

## What was tested

A test runner, `evidence/server-api/api-run.mjs`, ports the exec program to the Server API:

1. Connect with the project key, switch to the run branch, and stop if the active branch is not `zy4twb3k1`. A Server API session starts on `main`.
2. Find the component through `getNodesWithType("ComponentNode")` and its children. `getNode(<variant id>)` returns null for variants.
3. Delete the runner's own earlier replica and make a new one with `ComponentNode.addVariant(primary, { name, width })`. The API has no `resetOverrides`, so a new replica is the only clean state. The runner touches only replicas named `bp-api-*`. It left the replicas Haiku built alone.
4. Map plan ids to layers: by layer name first, then by walking the plan order (same rule as the exec program). Map each primary layer to its replica layer through `originalId`.
5. Apply the patch list and `FIX` with `framer.setAttributes`. Font size goes through a text style (see "Cons").
6. Take screenshots with `framer.screenshot(id, { format: "png" })`. The image comes back as a Buffer and is saved to a file.
7. Measure with the normal `bp-check.mjs`, which now also reads local image paths.

## Results

| Row | Script status | Live height | Framer height | Difference | Check | Runner time |
| --- | --- | ---: | ---: | ---: | --- | ---: |
| 09 at 810 | patchable | 581.39 | 582 | +0.61 | PASS | 12.2 s |
| 09 at 390 | needs-worker | 861.41 | 862 | +0.59 | PASS | 11.4 s |
| 10 at 810 | patchable | 294.97 | 295 | +0.03 | PASS | 4.1 s |
| 05 at 810 | needs-worker | 642.25 | 900 | +257.75 | FAIL | 10.8 s |
| 07 at 810 | needs-worker | 1610.63 | 925 | -685.63 | FAIL | 15.9 s |
| 11 at 810 | needs-worker | 887.56 | 924 | +36.44 | FAIL | 11.0 s |

- Before font sizes were applied, 09 at 810 was 96.61 px too tall. The heading kept its 1200 size.
- Layer matching: 41/41, 41/41, 7/7, 51/51, 83/83 and 55/55 plan ids. Every replica layer mapped to its primary layer.
- No value was refused and no key was missing in any row.
- One fix cycle on 11 (`gridRowHeightType: "auto"` on the grid) took 14 s from edit to check. It did not change the height. The grid still makes both rows as tall as the tallest one.
- Three rows run in parallel from three processes finished in 17 s, without errors.
- For comparison: the Haiku run through MCP built 4 rows in about 8 minutes, with 39 tool calls and about 203,000 tokens.

The compare image of 09 at 810 matches in height, but the heading and the intro text are centred where the live page is left-aligned. The patch step does not compare text alignment. This happens through MCP too. The worker skill's visual check now has a seventh question about alignment.

## Token cost through MCP

An exec program that returned only text, with the `https://` taken off the screenshot URL, still came back with the screenshot attached as an image. The MCP tool attaches every screenshot the program takes, whatever the program returns. Through MCP the only lever is fewer screenshots per run (now at most 8). Through the Server API, screenshots never reach the agent. The agent reads one image: the Playwright compare image that `bp-check` makes.

## Pros

- No model tokens to run, measure or re-run a row. An agent is needed only for a row that fails, and it reads the `bp-check` text and one compare image.
- About 4 to 16 seconds per row, against about 2 minutes per row through an agent.
- Runs in parallel. Three processes worked at once. The limit was not found.
- Screenshots are local files. They are evidence that stays, and the check can run again without Framer.
- A plain script can run every row as a first pass, update `state.json`, and hand only failing rows to workers.
- `screenshot` takes `clip` and `scale`. Blocks could be cut from one root image instead of one call per block.

## Cons

- No `resetOverrides`. Each run deletes and re-creates the replica, so the replica id changes every run. That breaks anything that points to the old id, such as a page breakpoint that already uses the variant.
- No font size on a text layer. The runner makes a text style per size and sets it as the layer's style. The test made 12 styles for 2 sizes, because it did not look for an existing style first. A real script must reuse styles and clean them up. It also changes how text is styled compared with the MCP program, which sets `fontSize` directly.
- `ComponentNode.addVariant` is marked `@alpha` in the package types. It may change.
- The API key is bound to one project and acts as the user who made it. A person must create it in Site Settings for each project. It must stay in `.env`, never in a skill or a prompt.
- A Server API session opens on `main`. Every script must switch to the run branch and check it before any write. A bug there writes to `main`.
- The replica's position on the canvas was not set. It was not checked whether new replicas overlap other layers on the canvas.
- Not tested on the same row as MCP. The two replicas Haiku built (03 and 08) were left alone, so this test does not show that both routes give exactly the same layers.

## Left on the branch

- Replicas named `bp-api-*`: 09 at 810 (`RhvHRKZ8w`), 09 at 390 (`poOjfcxOn`), 10 at 810 (`ks0cpJNyb`), 05 at 810 (`QkcE_ug16`), 07 at 810 (`swfYmLhGA`), 11 at 810 (`iTNmnbocz`).
- 12 text styles in the folder `/bp-api/` (`32px-36.8px` and `15.008px-26.0139px`).

## Recommendation

Use the Server API for the first pass, and agents only for failing rows:

1. A script runs every row through the Server API, measures it, and writes the verdict into `state.json`.
2. Rows that pass go to the close phase. Rows that fail go to a breakpoint worker.
3. The worker edits `FIX` and runs the same script for its row. It never sees a screenshot except the compare image.

Before this goes into the skills, three things must be done and tested:

- Move the runner into `scripts/digest/` and reuse text styles.
- Test one row through both routes on a fresh branch, and compare the layers.
- Decide how to keep the replica id stable. One option: create the replica once, and on later runs set every patched key back to the primary's value instead of deleting the replica.

Evidence: `evidence/server-api/` holds the runner (`api-run.mjs`) and, per row, the run result, the `bp-check` output and the compare image. The check and compare files of 09 at 810, 10 at 810 and 05 at 810 are from the parallel run.
