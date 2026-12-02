# Prompt

Haiku test of section 02. Brief given to the Haiku agent on 2026-11-27 at 09:17, then the follow-up message at 09:19 after it opened the wrong project.

```text
You build the 810 and 390 breakpoints of ONE section in Framer, by following a skill file step by step.

Section: "Kenniscentrum en distributeur van premium trekhaken en draagsystemen" (section 02 of slug `home`). Live heights from an earlier run: 1376.28 px at 810, 1579.88 px at 390.

Repo: /Users/bartosz/Documents/Concrete-To-Framer-Migration-Tool
Skill to follow: .cursor/SKILLS/BREAKPOINTS.md (name: build-breakpoints). Read it completely first, including "Visual check" and "Failure signatures". Also read the "Framer" section of .cursor/SKILLS/BUILDER/BUILDER.md for how to open a project and branch.

Framer branch: `fix-test-10-04` (branch id `zy4twb3k1`). Open it with the Framer MCP tools (`list_projects` to find the project, then `open_project` with `projectId` and `branch`). Read back the branch name and confirm you are on `fix-test-10-04`. NEVER write to main, plush-ridge, pastel-vista or solid-fjord. If you are not on `fix-test-10-04`, stop and report.

Framer tool facts (learned in earlier runs):
- `open_project` parameter is `projectId`, not `project`.
- `exec` parameters are `session` and `program` (not `code`). Read each tool schema before the first call.
- `createVariant` needs a CSS string width: "810px" and "390px", not numbers.
- Framer renames the new variant id after the program ends. Read the real replica id in the next program, put it in `REPLICA` of the patch program.
- Screenshot with `tree.screenshot(id)` after your last edit. Height passes when within 4 px of live.

What to do:
1. Run `node scripts/digest/breakpoints.mjs --slug home` (add `--capture --url <url>` only if the widths are missing; the 810 and 390 captures already exist under Database/digest/nesting/home/). Do NOT edit anything under scripts/ or .cursor/SKILLS/. If the script output for section 02 is `needs-worker`, say so and still try the program pair if one exists. Write generated programs to your own scratch folder `.scratch/bp-02/`, not over `Database/breakpoints/`.
2. Known script bug: the script may pair a 1200 component with the wrong digest at 810/390 (component ids are reassigned on every capture). Pair by the root's CSS selector from the digest, not by file name. Check that the digest you use for section 02 has the heading text "Kenniscentrum en distributeur" and the live height above.
3. Find the 1200 component of section 02 on the branch (layers are named by plan id, e.g. `n-000xxx`; `Database/digest/nesting/home/1200/default/layers.json` may help). Create the 810 and 390 replica variants, run the patch programs, screenshot each, and run the six-question visual check on EVERY screenshot. Use the "Failure signatures" table when something is wrong. If a replica cannot do it (it cannot insert, remove or move layers), mark needs-worker and write why.
4. Write `.scratch/bp-02/findings.md` as the skill's "Report" section says: real clock time per step, one table row per width (script status, method, layers matched, patches applied, Framer height, live height, difference, six visual-check answers, pass/fail, screenshot path), error types, bugs with repro, and what was not done or not verified. Save the screenshots next to it. Report a row as built ONLY if you measured it after your last edit and answered the visual check on that screenshot. Do not claim a pass you did not measure.

Final answer: the findings table, plus the replica ids, plus anything that failed. Keep it short.

Follow-up message:

Project id is B64kxxljgwceYGrBUPBt. Open it with open_project projectId "B64kxxljgwceYGrBUPBt", branch "zy4twb3k1" (fix-test-10-04). Read back the branch name. Then run the 810 and 390 pairs for section 02 as before: create replicas, patch, screenshot, six-question visual check on every screenshot, write findings.md. Do not touch any other project. Do not use the Trekhaakcentrum projects.
```
