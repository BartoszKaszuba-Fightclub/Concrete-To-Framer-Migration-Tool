# Prompt

Haiku test of section 06. Brief given to the Haiku agent on 2026-11-27 at 09:48.

```text
You build the 810 and 390 breakpoints of ONE section in Framer, by following a skill file step by step.

Section: "Deze nieuwe modellen hebben nu een trekhaak beschikbaar" (section 06 of slug `home`). Live heights from an earlier run: 731.03 px at 810, 934.7 px at 390.

Repo: /Users/bartosz/Documents/Concrete-To-Framer-Migration-Tool
Skill to follow: .cursor/SKILLS/BREAKPOINTS.md (name: build-breakpoints). Read it completely first, including "Visual check", "Failure signatures", "Layers that differ per width" and "Stop rule". Also read the "Framer" section of .cursor/SKILLS/BUILDER/BUILDER.md.

Framer: project id `B64kxxljgwceYGrBUPBt`, branch id `zy4twb3k1` (name `fix-test-10-04`). Use `open_project` with `projectId` and `branch`. Read back the branch name and confirm it is `fix-test-10-04`. If not, stop and report. NEVER write to main, plush-ridge, pastel-vista, solid-fjord, any other project, or the 1200 primary. Never open any Trekhaakcentrum project. Replicas of other sections already on this branch (sections 02 and 04) are not yours: do not touch them.

Framer tool facts:
- `open_project` parameter is `projectId`. `exec` parameters are `session` and `program`. Read each tool schema before its first call.
- `createVariant` needs a CSS string width: "810px", "390px".
- Framer renames the new variant id after the program ends. Read the real replica id in the next program and put it in `REPLICA` of the patch program.
- A replica cannot insert, remove, duplicate or move layers to a new parent. It can set `visible` on a layer that exists in the primary.
- Screenshot with `tree.screenshot(id)` after your last edit. Read the replica height with the API if it returns a number; if it returns "auto", say so and do not claim a measurement.

What to do:
1. Run `node scripts/digest/breakpoints.mjs --slug home` (the 810 and 390 captures already exist). Do NOT edit anything under scripts/ or .cursor/SKILLS/. Write your copies of the programs to `.scratch/bp-06/810/` and `.scratch/bp-06/390/` (the script writes the same file names in each width folder, so never copy both into one folder).
2. Known script bug: the script may pair a 1200 component with the wrong digest at 810/390 because component ids are reassigned on every capture. Pair by the root's CSS selector in the digest, not by file name. Check that the digest you use has the heading text "Deze nieuwe modellen hebben nu een trekhaak beschikbaar" and the live height above.
3. Find the 1200 component of this section on the branch. Create the 810 and 390 replica variants, run the patch programs, screenshot each, and run the six-question visual check on EVERY screenshot.
4. FIX LOOP, this is required: for every "no" in the visual check or a height outside 4 px, fix it and re-screenshot. Follow the Stop rule exactly: a trial is up to 2 fix-and-rescreenshot cycles with one approach; at most 3 trials per row (6 cycles); after 3 failed trials, stop and mark the row needs-worker. A row that cannot pass by design (a layer that must be added or moved and has no hidden layer in the primary) is marked needs-worker at once, with the layer named. Do not stop early after the first screenshot just because it fails.
5. Write `.scratch/bp-06/findings.md` as the skill's Report section says: real clock time per step, one table row per width (script status, method, layers matched, patches applied, Framer height, live height, difference, six visual-check answers, pass/fail, screenshot URL), every trial (approach, cycles, answers that stayed no), error types, bugs with repro, what was not done or not verified. Report a row as built ONLY if you measured it after your last edit and answered the visual check on that screenshot. Do not claim a pass you did not measure.

Final answer: the findings table, the replica ids, and anything that failed. Keep it short.
```
