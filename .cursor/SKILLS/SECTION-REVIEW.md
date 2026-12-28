Part of `REVIEW-CHANGE.md`. Read it when the change is in the step that writes `sections-prompt.md`.

This step builds no Framer page, and no script scores the prompt yet. So "Run" and "Verdict" below replace "Build twice per site" and "Compare" of `REVIEW-CHANGE.md`, and `problem.mjs` is not used. Read `section-improvements/MEMORY.md` first.

Write `review-runs/problems/<name>/PROBLEM.md` by hand: the problem, every band on both sites that has it, the suspected causes with their evidence, and what each pass showed. Each pass has a folder `pass-<n>/` in it, with its `bet.md`.

## Run

For each site, twice (`<n>` is 1 and 2). Run folder: `section-improvements/runs/<yyyy-mm-dd>-<name>-<site>-<n>/`.

1. Copy the saved `sections-prompt.md` of the capture to `<run>/old-sections-prompt.md`. Then move the saved file out of the capture folder, so that the agent cannot copy it.
2. Start a fresh Haiku agent on high effort (`claude-haiku-5-5`) with only: the site name, the width (1440), the capture folder, `digests/index.json` and the screenshot path. It follows `.cursor/SKILLS/SECTIONS.md` and stops.
3. Copy the new prompt to `<run>/sections-prompt.md`. Write `<run>/clock.json` with the start time, the end time and the wall time. Then put the saved prompt back in the capture folder.

Done when both run folders hold `sections-prompt.md`, `old-sections-prompt.md` and `clock.json`.

## Right prompt

A right prompt:
- has one template per visual band
- uses pixel bounds from node boxes
- keeps every y-range of the old prompt within 1 px, unless `bet.md` names that band
- keeps an overlay as an overlay
- lists every digest id of `digests/index.json` on one template or under `Unlisted`
- takes the page name from the stored title or the main heading
- names cards, buttons and forms on the `Components` line

A baseline miss stays a miss. The improver records it and leaves it.

## Verdict

The agent that made the change does not give it. A fresh agent gets only: the two site names, the run folders with the old and the new prompts, `section-improvements/MEMORY.md`, the list above, and the band names that `bet.md` names, without the claim. It writes `verdict.md` in each run folder: KEEP or REVERT, and each miss.

When you cannot start a fresh agent, write the packet paths and stop. A new chat gives the verdict.

The change can stay only when both runs on both sites are KEEP. It goes into `main` only when every band in `PROBLEM.md` is right in both runs on both sites. Then go on with "Present" in `REVIEW-CHANGE.md`. `present.mjs` needs builds, and this step has none: write `PRESENT.md` by hand in the folder of the pass, with the parts that "Showing a change" in `docs/improvement-pipeline.md` lists, and the same question. The record does not move.
