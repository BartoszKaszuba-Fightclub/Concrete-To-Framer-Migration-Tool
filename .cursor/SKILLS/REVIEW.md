---
name: review-kit-change
description: Reviews a kit change against a baseline on both sites. Use when asked to test a skill, script, or prompt change, run a general review, or score KEEP or REVERT after a kit edit. Uses the versioned capture. Does not capture from a live site and does not edit Framer main.
---

# Review a kit change

A kit change stays only when quality is no worse than the baseline on both sites. A second agent, or a new chat, writes KEEP or REVERT. The agent that edits the kit does not write KEEP.

Read `review-runs/MEMORY.md` before the first bet.

## Roles

**Improver.** Writes the benchmark, sets the baseline, edits the kit, runs the probe, writes the run folder. Does not write KEEP or REVERT.

**Scorer.** Reads the run folders, opens the Playwright pictures, compares the new result with the baseline, writes KEEP or REVERT. Does not edit the kit.

When one agent is given the whole job, it runs the improver steps, then starts a fresh scorer with only the packet in "Scorer packet". The improver waits for that verdict. When no subagent tool is available, the improver writes the packet paths and stops. A new chat scores.

## Sites and folders

- Sites: `towmotive` and `zeppelin-cat`. Width 1440 unless the benchmark names another width.
- Versioned captures live under `Database/digest/nesting/<slug>/1440/default/` and `Database/Screenshots/<slug>/1440/default/`. Use those files. Leave the live site closed. When a capture file is missing, stop and name the path.
- Run folder: `review-runs/<yyyy-mm-dd>-<bet>-<site>-<n>/`.
- Memory: `review-runs/MEMORY.md`.
- Probe agents run as Grok 4.7 on high (`grok-4.7-high`).
- Framer project: the project the user named. When none is named, use Enchanting Whoever (`B64kxxljgwceYGrBUPBt`). Each probe gets a new clean Framer branch. Never write to Framer `main`.

Done when both capture folders hold `structure.json`, `digests/index.json`, and the 1440 screenshot.

## Benchmark

Before the baseline run, write the benchmark in `bet.md`:

- what the test scores
- the files that prove it
- whether speed is one of the metrics
- the floor lines this test uses

Speed is a metric only when the benchmark names it. A speed KEEP also needs the quality floor, and the run must be faster than the baseline.

Done when `bet.md` on both sites names the score, the proof files, and the floor.

## Size

**Small.** A field permission, a one-line skill rule, or a script that already has a checker. Test quickly on both sites, implement, check the named files, and report. A small change still runs on both sites.

**Large.** A new packet, a new capture rule, or a change that can drop a band, a component, or text. Follow the full loop below.

When the size is unclear, treat it as large.

## Floor

Quality must be no worse than the baseline.

- The benchmark names the checks.
- Text the baseline kept stays present.
- A heading does not get smaller.
- A baseline miss stays a miss. Record it and leave it.

When the benchmark names builder work, section height stays within 4 px of the versioned capture height.

When the benchmark names section work, every band stays, overlays stay, every digest is listed, and cards, buttons, and forms stay named.

## Loop

1. **Benchmark.** Write the benchmark. Name the mechanism from MEMORY.md.

2. **Baseline.** Set the baseline first, on both sites, from the versioned capture, with the current kit. Write each run to `review-runs/<date>-<bet>-<site>-1/baseline/`. Take Playwright pictures of the baseline. Record the clock when the benchmark names speed.

   Done when both baseline folders hold the proof files the benchmark named, and the Playwright pictures.

3. **Bet.** Write `bet.md` in each candidate run folder: the one change, the benchmark, and the success measure.

4. **Change.** Change one thing. A site-specific class, size, or structure is REVERT.

5. **Run.** Run the changed kit on both sites, from the same versioned capture. Write each run to `review-runs/<date>-<bet>-<site>-1/candidate/`.

   Done when both candidate folders hold the proof files the benchmark named.

6. **Picture.** Take Playwright pictures of the candidate. Write them to files. Open those files, or their parts, each at most 1600 px tall.

   ```bash
   node scripts/review/screenshot.mjs --url <page> --width 1440 --out review-runs/<run>/candidate/page.png
   node scripts/review/screenshot.mjs --file Database/Screenshots/<site>/1440/default/screenshot.png --out review-runs/<run>/baseline/capture.png
   ```

   A Framer program writes no screenshot. A Playwright or browser MCP tool writes no screenshot. The pictures live in files.

   Done when each run folder holds the picture files, and every opened part is at most 1600 px tall.

7. **Score.** A second agent, or a new chat, writes KEEP or REVERT. Give that scorer the packet below.

   When the scorer writes REVERT, the reply to the user starts with **REVERT**. Name both sites, the miss, and that the kit files were restored. Put REVERT in the first line. Do not leave it for a later paragraph.

   Done when each candidate folder holds `verdict.md` with KEEP or REVERT.

8. **Confirm.** On KEEP, repeat steps 5 to 7 once more on both sites, in `review-runs/<date>-<bet>-<site>-2/`. Score again. The change stays only when the confirm run is also KEEP. On REVERT, restore the kit files `bet.md` named.

9. **Record.** Append two sentences to MEMORY.md: what was tested and the success measure, then whether it stayed, why, and which mechanism is closed.

## Scorer packet

Give the scorer only:

- the two site names
- the baseline run folders and the candidate run folders
- `review-runs/MEMORY.md`
- this skill's Floor
- the benchmark lines from `bet.md` that name the checks, without the improver's claim

Keep the improver's claim and the rest of the bet text out of the packet. The scorer opens the Playwright pictures, compares the new result with the baseline, and writes `verdict.md` in each candidate run folder: KEEP or REVERT, the floor lines, and any miss.

KEEP needs the floor on that site and no picture miss the benchmark named.

## Stop

- Same blocker twice: write one positive line in MEMORY.md, then continue or close the mechanism.
- Missing capture: stop and name the missing path.
- A Framer session error: open the project again on the same branch and repeat the last program once. A second failure closes that probe as INCOMPLETE.
