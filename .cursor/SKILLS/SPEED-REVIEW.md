Part of `REVIEW-CHANGE.md`. Read it when the change must make the tool faster.

## Goal

A page with components, styles and breakpoints in about ten minutes, on both sites. Speed counts only when accuracy did not drop.

## Where the time goes

Agent turns, Framer programs, publishes and repair rounds. Before you build, read the planned diff. When it cannot remove turns, execs, publishes or fix cycles, write that in `improvement-jobs/SPEED.md`, close the idea and pick another.

| Bucket | Start | End |
| --- | --- | --- |
| collect | capture command start | digests and tokens on disk |
| sections | sections start | `sections-prompt.md` on disk |
| setup | `run.md` Started | `run.md` Setup done |
| organisms | Setup done | last organism result Finished |
| assemble | assemble start | `run.md` Finished |

A bucket under 30 seconds is closed. The next change is in the largest open 1440 bucket named in `improvement-jobs/SPEED.md`. Collect is not measured here, because it deletes the saved captures. Breakpoints stay parked until the representative 1440 template holds on both sites.

A rule that copies one site's classes, sizes or structure is out. A script may run a step that is the same on every site. Bands, components, content and repair stay with the agent.

## Probe phases

Each probe builds the representative template at 1440, on the saved captures. Builders are Grok 4.7 agents on high effort, and times are compared only between builds of the same model. Take the representative template from `sections-prompt.md`: count the templates in listed order, take the middle one, and with an even count the later of the two middle ones. Write its id in `bet.md` and in `clock.json` as `organism`.

- **script**: no Framer. `clock.json` holds the script's wall time. `sections` may be empty.
- **organisms**: builder setup, then one template worker for the representative template, as `.cursor/SKILLS/BUILDER/TEMPLATE.md` says. Stop before assemble.
- **desktop**: templates, then place the representative template at 1440.
- **full**: setup through desktop at 1440. Do not ask the three start questions. Breakpoints stay out. Run it only when the bet claims the ten-minute page, or when a kept phase win must be checked for work moved into the next phase.

Publish with `scripts/framer/publish-preview.js` in the Framer exec tool. Measure with:

```bash
node scripts/framer/preview.mjs --url <preview url> --path <page path> --width 1440 \
  --layer "preview NN" --boxes <run>/NN-boxes.json --out <run>/NN-framer.png \
  --live Database/Screenshots/<site>/1440/default/screenshot.png --live-top <y> --live-height <h>
```

Count every Framer exec, publish and fix cycle as it happens. When `improvement-jobs/SPEED.md` has no baseline folder for a site and phase, build the current tool the same way first and record that folder there. A clock from before the probe is history.

## Clock

Each probe writes `clock.json` in its run folder:

```json
{
  "site": "towmotive", "width": 1440, "phase": "organisms", "organism": "06",
  "model": "<exact model id of the builder>", "effort": "high",
  "startedAt": "ISO time", "finishedAt": "ISO time", "wallMs": 0,
  "framerExecs": 0, "publishes": 0, "fixCycles": 0,
  "sections": [{ "id": "06", "liveH": 923, "framerH": 923, "text": "same", "fontPx": 56 }]
}
```

`phase` is `script`, `organisms`, `desktop` or `full`. `liveH` is copied from the brief Bounds. `framerH` is copied from the boxes file that `preview.mjs` wrote. `text` is `same` or `missing`. `fontPx` is the heading size of that section. `score.mjs` reads `site`, `phase`, `wallMs`, `framerExecs`, `publishes`, `fixCycles`, and each section's `id`, `liveH`, `framerH` and `text`. It compares `fontPx` only when both clocks have it.

Done when every number in `clock.json` was copied from a file or a stopwatch, not estimated.

## Verdict

Cheap test first. Build one representative template per site and write `clock.json`. Then run:

```bash
node scripts/speed/score.mjs --pair towmotive=<old>,<new> --pair zeppelin-cat=<old>,<new>
```

REVERT on either site: stop. INCOMPLETE (a clock lacks a field, has no sections in a non-script phase, or the two clocks differ in site or phase): fix the clock and run again. KEEP on both: build two full builds per site, as "Build twice per site" in `REVIEW-CHANGE.md` says, with the sections of the record that `review-runs/PROMPTS.md` lists. The cheap test is not the verdict. On the 1440 compare of the representative template, check that the desktop menu is there.

The verdict and the page come from these commands. Copy the `--old` line and the `--start` line from the record block of `review-runs/REGISTER.md`. The third command is for a yes of the person. It moves the record.

```bash
node scripts/review/compare.mjs <the --old line> <the --start line> --new <new reviews> --target speed --out <pass>/verdict.md
node scripts/review/present.mjs <the --old line> <the --start line> --new <new reviews> --target speed --run <pass>
node scripts/review/record.mjs --from <new reviews> --target speed --approved <pass>/PRESENT.md
```

They need the minutes in every review: `run.md` must have `Prompt` or `Started`, and `Finished`. KEEP means: at least 1 minute and 5 % faster than the old builds, and nothing got worse. `compare.mjs` sets the margin as the largest of the old builds' spread, 1 minute, and 5 % of the smallest old time. Compare only builds with the same model and effort.

## Folders and record

Probe folders: `improvement-jobs/runs/<yyyy-mm-dd>-<bet>-<site>-<n>/`.

A speed change has no spots, so `problem.mjs` is not used. Write `review-runs/problems/<name>/PROBLEM.md` by hand: the bucket, its clocks, and what each pass showed. Each pass has a folder `<pass>` = `review-runs/problems/<name>/pass-<n>/`, with `bet.md`, the four builds, their reviews and `verdict.md`. "Change the tool", "Present" and "Close" in `REVIEW-CHANGE.md` hold here too.

Write two sentences in `improvement-jobs/SPEED.md`: what was tested and which measure should win; then whether it stayed, why, and which idea is closed. Update the bucket clocks from the kept run. Done when `SPEED.md` holds that result and one next bucket, or `none` when every open bucket is under 30 seconds.
