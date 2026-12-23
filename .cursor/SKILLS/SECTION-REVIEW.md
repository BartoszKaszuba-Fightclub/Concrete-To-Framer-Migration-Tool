---
name: review-section-change
description: Improves the section step that writes sections-prompt.md. Use when asked to change section rules, test a section fix, review a section baseline, or decide whether a section bet stays. Measures towmotive and zeppelin-cat at 1440 on frozen captures. Does not recapture a frozen site and does not edit Framer.
---

# Section review

A section change stays only when both sites write a usable `sections-prompt.md` and quality is no worse than the frozen baseline. The agent that edits the kit does not write KEEP.

The job is a correct section prompt: one template per visual band, pixel bounds from node boxes, every digest on a template or under `Unlisted`, overlay bars kept, and cards, buttons, and forms named for the builder.

Read `section-improvements/MEMORY.md` before the first bet.

## Roles

**Improver.** Picks the bet, edits the kit, runs the probe, writes the run folder. Does not write KEEP or REVERT.

**Scorer.** Reads the run folders and the written prompts against the floor. Writes KEEP or REVERT. Does not edit the kit.

When one agent is given the whole job, it runs the improver steps, then starts a fresh scorer with only the packet in "Scorer packet". When no subagent tool is available, the improver writes the packet paths and stops. A new chat scores.

## Sites and folders

- Sites: `towmotive` and `zeppelin-cat`. Width 1440.
- Frozen captures live under `Database/digest/nesting/<slug>/1440/default/` and `Database/Screenshots/<slug>/1440/default/`. Recapture only when `structure.json` is missing.
- Run folder: `section-improvements/runs/<yyyy-mm-dd>-<bet>-<site>-<n>/`.
- Memory: `section-improvements/MEMORY.md`.
- Probe agents run as Grok 4.7 on high (`grok-4.7-high`).
- Move the capture `sections-prompt.md` aside before a probe. Restore it after the new prompt is copied into the run folder.

Done when both capture folders hold `structure.json`, `digests/index.json`, and the 1440 screenshot.

## Size

**Small.** A field permission, a one-line skill rule, or a script that already has a checker. Test quickly on both sites, implement, check the written prompt, and report. A small change still runs on both sites.

**Large.** A new packet, a new capture rule, or a change that can drop a band or a component. Follow the full loop below.

When the size is unclear, treat it as large.

## Floor

Quality holds when the candidate is no worse than the baseline on that site:

- Every baseline template y-range is still present within 1 px, unless the bet names that band.
- An overlay the baseline kept stays an overlay.
- Every digest id from the index is on one template or under `Unlisted`.
- Page name comes from the stored title or the primary heading.
- Cards, buttons, and forms the builder already treats as components stay named on the `Components` line.
- A baseline miss stays a miss. The improver records it and leaves it.

Done when both run folders hold the written prompt, a clock, and a floor note.

## Loop

1. **Environment.** Restore the two captures. Read `section-improvements/MEMORY.md`. Done when both captures are complete and MEMORY.md is in context.

2. **Baseline.** When MEMORY.md has no baseline run folder for a site, run the current `SECTIONS.md` on that frozen capture with a fresh agent, write the run folder, and record the path. Done when both sites have a baseline folder.

3. **Bet.** Name one mechanism, the files it may change, the success measure, and the closed mechanism it is not. Done when those four lines are in `bet.md`.

4. **Change.** Edit only the files `bet.md` names. Done when the diff matches `bet.md`.

5. **Prefilter.** When a script changed, run it twice on both sites. Output must match. Done when both sites match twice, or the mechanism is closed.

6. **Probe.** Start a fresh section agent on each site. Give it the slug, width, capture folder, digest index, and screenshot path. It follows `.cursor/SKILLS/SECTIONS.md` and stops. Write `clock.json` and copy the new prompt into the run folder. Done when both run folders hold those files.

7. **Score.** Start the scorer with the packet below. Done when the scorer has written KEEP or REVERT for both sites.

8. **Confirm.** On KEEP, repeat step 6 once more on both sites. Score again. The change stays only when the confirm run is also KEEP. On REVERT, restore the kit files `bet.md` named.

9. **Record.** Append two sentences to MEMORY.md: what was tested and the success measure, then whether it stayed, why, and which mechanism is closed.

## Scorer packet

Give the scorer only:

- the two site names
- the baseline run folders and the candidate run folders
- `section-improvements/MEMORY.md`
- this skill's Floor

Keep the improver's claim and the bet text out of the packet. The scorer writes `verdict.md` in each candidate run folder: KEEP or REVERT, the floor lines, and any miss.

## Stop

- Same blocker twice: write one positive line in MEMORY.md, then continue or close the mechanism.
- Missing capture: stop and name the missing path.
- Coarse-split `Unlisted` stays parked until a build check shows whether those bands assemble.
