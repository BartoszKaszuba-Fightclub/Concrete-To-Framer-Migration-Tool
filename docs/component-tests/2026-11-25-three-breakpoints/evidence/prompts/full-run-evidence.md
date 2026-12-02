# Prompt: collect the evidence of the full pipeline run on zeppelin-cat

Given to the Cursor agent that ran the full pipeline on the zeppelin-cat site, on 2026-12-01.

---

You ran the full Concrete to Framer pipeline on the zeppelin-cat site, including the 810 and 390 breakpoints and the page step. Collect the evidence of that run for the test report. This is read-only: do not edit any Framer project, branch, script or skill. Do not start a new run. Do not publish. Never print or copy the Framer API key or any token.

Put every file in `docs/component-tests/2026-11-25-three-breakpoints/evidence/full-run-zeppelin/`. Copy files; do not move them out of `Database/`.

## 1. Copy these files

- The run output folder (`<out>`, default `Database/breakpoints/<slug>`): `summary.md`, `state.json`, `findings.md`, `fix-patterns.md`, `page-result.json`, `page-check.json`, `page-810-compare.png`, `page-390-compare.png`, and, per row, `NN-W-check.json`, `NN-W-compare.png`, `NN-W-verify-check.json`, `NN-W-verify-compare.png`. Keep the `810/` and `390/` folder layout. Skip the large capture and digest files.
- The 1200 build: `build-report.md` and `build/run.md` under `Database/digest/nesting/<slug>/1200/default/`.
- The prompt or prompts I gave you to start the run, word for word, as `prompt.md`. If a prompt is lost, say so in the file.

## 2. Write `run.md` with these facts

Write a fact only when a file or the transcript shows it. Write "unknown" otherwise. Give times in UTC.

1. **Run set-up.** Date. Site URL and slug. Framer project name, the branch the run used and the branch it was made from. Git commit (`git rev-parse --short HEAD`) and whether the tree had uncommitted changes. How many full runs were done. Was each run on a clean branch from a fresh 1200 build?
2. **Agents.** The model of the orchestrator, the breakpoint coordinator and each worker. How many workers ran at the same time.
3. **Time.** Start and end of: the 1200 build, the breakpoint setup, each worker, the close phase (verify and page step), and the whole run. Note any waiting time (session limits, access prompts, my input) with minutes and reason, and say whether it is in the total.
4. **Tokens.** Token use per agent and in total, if Cursor shows it.
5. **Result per row.** For each section at 810 and 390: script status in `summary.md` (patchable or needs-worker), final status (built or needs-worker), model, fix cycles, number of hand-fix entries in the `FIX`, check result, verify result, and the needs-worker note. End with counts: built x/n at 810 and x/n at 390; patchable without hand fixes; built with hand fixes; needs-worker.
6. **Page step.** Per width: sections shown on their replica, sections kept on 1200 and why, the page check result. Did `bp-state.mjs --close` print "state.json marked complete"?
7. **Naming rule.** Was the 1200 build made with the rule that names each layer after its capture id? Count the layers that have a capture id in their name, against all layers, from the build's result files or `layers.json`. How many layers needed the position walk?
8. **Quality checks.** The scorecard M1 to M18 of the 1200 build. Were any checks run on the 810 and 390 rows? Give those results.
9. **Known problems from earlier tests.** Say for each whether it showed up, with the section and file:
   - headings centred where the live page aligns them left (text alignment is not captured);
   - a section too tall because of negative spacing in the 1200 build;
   - layers that only 810 or 390 needs, so the row had to go to needs-worker;
   - more than one replica of the same width on a section;
   - a worker ending on a child branch.
10. **Incidents.** Errors, retries, workers that did not finish, branch forks, refused Framer edits, and any rule in the skills that was unclear or that you broke. Quote the transcript line or name the file.
11. **Deviations.** Every place where you did not follow `ORCHESTRATION.md`, `BREAKPOINTS.md` or `BREAKPOINT-WORKER.md`, and why.
12. **Screenshots.** Name one compare image of a row that went well and one of a row that went wrong, with one line each on what it shows.

## 3. Check before you stop

List the files you copied, and any file named above that did not exist. Then reply with the path of `run.md` and the counts from point 5.
