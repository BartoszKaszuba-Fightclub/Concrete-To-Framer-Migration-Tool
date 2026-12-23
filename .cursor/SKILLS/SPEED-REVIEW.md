---
name: review-speed-change
description: Improves recreation speed of the Framer migration kit. Use when asked to make the builder faster, review a speed change, run a speed test, or find a kit fix that keeps quality. Measures towmotive and zeppelin-cat against a frozen baseline. Does not recapture a frozen site and does not edit Framer main.
---

# Speed review

A kit change stays only when recreation is faster on both sites and quality is no worse than the frozen baseline. The clock and the floor come from files. The agent that edits the kit does not write KEEP.

The job is a page that finishes in about ten minutes, with components, tokens, and breakpoints, on more than one site. Time sits in agent turns, Framer execs, publishes, and fix cycles. A script that already finishes in seconds is closed for speed work.

Read `.cursor/SKILLS/SCREENSHOTS.md` before any picture or size of Framer work. No Framer program takes a screenshot.

## Roles

**Improver.** Picks the bet from the clock, edits the kit, runs the probe, writes the run folder. Does not write KEEP or REVERT.

**Scorer.** Reads the run folders, runs `scripts/speed/score.mjs`, opens the 1440 compare of the representative template, writes KEEP or REVERT. Does not edit the kit.

When one agent is given the whole job, it runs the improver steps, then starts a fresh scorer with only the packet in "Scorer packet". The improver waits for that verdict. When no subagent tool is available, the improver writes the packet paths and stops. A new chat scores.

## Sites and folders

- Sites: `towmotive` and `zeppelin-cat`. Build width 1440. Every speed probe builds one representative template at 1440. Breakpoints wait until that 1440 template holds the floor.
- Representative template: count the templates in `sections-prompt.md` in listed order. Take the middle one. When the count is even, take the later of the two middle templates. Write that id in `bet.md` and in `clock.json` as `organism`.
- Building agents: every template worker in a speed probe runs as Grok 4.7 on high (`grok-4.7-high`).
- Frozen captures live in git under `Database/digest/nesting/<slug>/` and `Database/Screenshots/<slug>/`. Restore a missing capture from git. When `structure.json` is present and `digests/` is missing, write tokens and digests with the collector commands in `.cursor/SKILLS/COLLECTOR.md`. Recapture only when `structure.json` is missing.
- Run folder: `improvement-jobs/runs/<yyyy-mm-dd>-<bet>-<site>-<n>/`.
- Memory: `improvement-jobs/SPEED.md`. Read it before the first bet. Write the two-sentence result there after the verdict.
- Framer project: the project the user named. When none is named, use Enchanting Whoever (`B64kxxljgwceYGrBUPBt`). Each probe gets a new clean Framer branch. Never write to Framer `main`. Publish the branch preview only.

Done when both capture folders hold `structure.json`, `digests/index.json`, and the 1440 screenshot.

## Clock

Wall time is the score. Exec count, publish count, and fix-cycle count explain it.

Buckets, from the run files:

| Bucket | Start | End |
| --- | --- | --- |
| collect | capture command start | digests and tokens on disk |
| sections | section agent start | `sections-prompt.md` on disk |
| setup | `run.md` Started | `run.md` Setup done |
| organisms | Setup done | last organism result Finished |
| assemble | assemble start | `run.md` Finished |

A bucket under 30 seconds is closed. The next bet names the largest open 1440 bucket. Breakpoints stay parked.

Each probe writes `clock.json` in the run folder:

```json
{
  "site": "towmotive",
  "width": 1440,
  "phase": "organisms",
  "organism": "06",
  "model": "grok-4.7-high",
  "startedAt": "ISO time",
  "finishedAt": "ISO time",
  "wallMs": 0,
  "framerExecs": 0,
  "publishes": 0,
  "fixCycles": 0,
  "sections": [
    { "id": "06", "liveH": 923, "framerH": 923, "text": "same", "fontPx": 56 }
  ]
}
```

`phase` is `script`, `organisms`, `desktop`, or `full`. `organism` is the representative id. `model` is `grok-4.7-high`. Copy `liveH` from the brief Bounds. Copy `framerH` from the boxes file `preview.mjs` wrote. `text` is `same` or `missing`. `fontPx` is the heading size on that section.

Done when `clock.json` exists and every number in it was copied from a file or a stopwatch, not estimated.

## Floor

Quality holds when the candidate is no worse than the baseline on that site:

- The representative template the baseline placed at 1440 is still placed.
- A section the baseline held within 4 px of the live height stays within 4 px.
- A section the baseline already missed stays a miss, and the miss grows by at most 4 px.
- Text that the baseline kept stays present.
- A heading font size does not drop versus the baseline. A height pass made by shrinking text is a miss.
- A line break that moved is written in the run folder. It does not fail the floor by itself.

A baseline miss is not this bet's work. The improver records it and leaves it. The scorer opens the 1440 compare of the representative template. On that picture the scorer checks font, icons, text colour, line breaks, and the desktop menu.

Done when `score.mjs` has read both `clock.json` files and printed a quality line.

## What may change

The kit: `.cursor/SKILLS/`, `scripts/`, and packets those scripts write.

A change is a speed bet only when it can remove turns, execs, publishes, or fix cycles from the named bucket.

A rule that copies one site's classes, sizes, or structure is out. A script may run a step that is the same on every site. Bands, components, content, and repair stay with the agent.

## Loop

1. **Environment.** Restore the two captures as "Sites and folders" says. Read `improvement-jobs/SPEED.md`. Done when both captures are complete and SPEED.md is in context.

2. **Baseline.** When SPEED.md has no baseline run folder for a site and phase under the one-organism 1440 probe, the improver runs the current kit on that site and phase, writes the run folder, and records the path in SPEED.md. Same captures, Grok 4.7 high, one representative template at 1440, clean Framer branch. A full-page clock from before this probe is history. Done when both sites have a baseline folder for the phase the next bet will claim.

3. **Bet.** Name one mechanism, the bucket it moves, the files it may change, and the closed mechanism it is not. The bucket is the largest open bucket in SPEED.md. Done when those four lines are written in the run folder as `bet.md`.

4. **Diff gate.** Read the planned diff. When it cannot remove turns, execs, publishes, or fix cycles, write that in SPEED.md, close the mechanism, and pick the next bet. Done when the gate passes or the mechanism is closed.

5. **Change.** Edit only the files `bet.md` names. Done when the diff matches `bet.md`.

6. **Prefilter.** When a script changed, run it twice on both sites. Output must match across the two runs. Record the script clock. A script result is a prefilter. Done when both sites match twice, or the mechanism is closed.

7. **Probe.** Run the claimed phase on both sites, once each, on clean Framer branches. Use the frozen captures. Build the representative template at 1440. Start every building worker as Grok 4.7 high. Write `clock.json`, the boxes files, and the preview URL in each run folder. Count every Framer exec, every publish, and every fix cycle as they happen. Done when both run folders hold `clock.json` and the 1440 quality files for that phase.

8. **Score.** Start the scorer with the packet below. Done when the scorer has written KEEP or REVERT for both sites.

9. **Confirm.** On KEEP, repeat step 7 once more on both sites with the same kit. Score again. The change stays only when the confirm run is also KEEP on both sites. On REVERT, restore the kit files `bet.md` named, close the mechanism, and write the two-sentence result.

10. **Record.** Append two sentences to SPEED.md: what was tested and the success measure, then whether it stayed, why, and which mechanism is closed. Update the open bucket clocks from the kept run. Done when SPEED.md holds that result and one next bucket, or the word `none` when every open bucket is under 30 seconds and the ten-minute job is met.

## Phase commands

Use the frozen capture. Skip collect and sections unless the bet names those buckets. Builder setup still writes every brief. Start a worker only for the representative template. Start that worker as Grok 4.7 high.

- **organisms.** Builder setup, then one template worker for the representative template, as `.cursor/SKILLS/BUILDER/TEMPLATE.md` says. Measure `preview NN` on `/agent-preview` with `preview.mjs`. Stop before assemble unless the phase is `desktop` or `full`.
- **desktop.** Templates, then place the representative template. Measure `preview NN` with `preview.mjs` at 1440.
- **full.** Collect through desktop at 1440, on the frozen captures. Skip the three start questions. Use the sites and the Framer project in this skill. Breakpoints stay out of this check.
- **script.** No Framer. `clock.json` holds the script wall time. `sections` may be empty.

Publish with `scripts/framer/publish-preview.js` or a run program that publishes at its end. Measure with:

```bash
node scripts/framer/preview.mjs --url <preview url> --path <page path> --width 1440 \
  --layer "preview NN" --boxes <run>/NN-boxes.json --out <run>/NN-framer.png \
  --live Database/Screenshots/<slug>/1440/default/screenshot.png --live-top <y> --live-height <h>
```

Score:

```bash
node scripts/speed/score.mjs --baseline <baseline run folder> --candidate <candidate run folder>
```

Two sites, one verdict:

```bash
node scripts/speed/score.mjs \
  --pair towmotive=<baseline folder>,<candidate folder> \
  --pair zeppelin-cat=<baseline folder>,<candidate folder>
```

## Scorer packet

Give the scorer only:

- the two site names
- the baseline run folders and the candidate run folders
- `improvement-jobs/SPEED.md`
- this skill's Floor and the score commands
- the rule that a site-specific class, size, or structure is REVERT

Keep the improver's claim and the bet text out of the packet. The scorer runs `score.mjs`, opens the compare parts named in Floor, and writes `verdict.md` in each candidate run folder: KEEP or REVERT, the score.mjs lines, and the picture notes.

KEEP needs score.mjs KEEP on that site and no picture miss on font, icons, text colour, or desktop menu. A moved line break is written down and can still KEEP.

## Stop

- Same blocker twice: write one positive line in SPEED.md, then continue or close the mechanism.
- A Framer session error: open the project again on the same branch and repeat the last program once. A second failure closes that probe as INCOMPLETE.
- Missing capture after restore and digest generation: stop and name the missing path.
- Full pipeline only when the bet claims the ten-minute 1440 page, or when a kept phase win must be checked for work pushed into the next phase.
- Breakpoints stay parked until the representative 1440 template holds the floor on both sites.
