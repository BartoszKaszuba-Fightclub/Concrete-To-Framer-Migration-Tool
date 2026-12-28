# Case study: agent-supported improvement of the BUILDER skill

Iteration: 20–23 November 2026. Author: Bartosz. Implementation: Claude Code (model Opus 5.5) with the Framer MCP connector.

Times are local (CET). "Session log" means the Claude Code session of 20 November 2026 (id `2f6186a2`). Export it and store it next to this file before you share it.

## 1. Context and assumption

Fightclub is exploring an AI-assisted pipeline to recreate websites in Framer while preserving visual quality, responsive behaviour and native editability. The wider problem and project goals are described in the document "39 - Project plan 2.0".

This iteration focuses on visual migration; SEO and animations are excluded. The pipeline is intended to work unattended across websites. This iteration alone does not prove those broader objectives.

**Terms:** The pipeline has three steps. The *collector* captures the source page into *digests*: JSON files with the measured size, position, styles and content of each element. The *section step* splits the page into *organisms*: self-contained parts of the page, such as a header, a card group or a footer. The *builder* rebuilds each organism as a Framer component and places all of them on one page. Setup writes one *brief* (an instruction file) per organism. A *worker* is the agent that builds one organism from its brief. A *Framer branch* is a branch inside the Framer project; it is separate from the git branch `builder-flow`. A *child branch* is a Framer branch that Framer sometimes creates by itself when a new session writes to the run's branch. The *pixel score* is the mean grey difference between a Framer screenshot and the source screenshot, on a 0–255 scale: 0 is identical, lower is better.

**Problem and decision:** The builder step did not finish reliably. In the earlier test report (`docs/test-report-improvement pipeline.md`, 18 November), builds stopped after the first organism, or built components without placing them on the page. Runs took from 45 minutes to 2 h 18 min. Checklist scores fell as rules were added: 23/32, then 21/34, then 19/34. Fightclub needs to decide whether this builder flow is a sound base for unattended migration, and which improvements to fund next. To inform that decision, this iteration reworked the flow, tested it three times on one site, and lists what is still open.

**Assumption:** The builder would finish a full page without help if its orchestration (how the work is split between agents) were clearer. That means one agent per organism, all run state in files, explicit handling of Framer branches, and fixed retry rules. Spacing and alignment would also become repeatable if layout came from the measured positions and sizes, instead of each agent translating CSS into Framer. Together these should improve M1 (generation time) and the layout metrics: M8–M10 (padding, margin, gap) and M14–M18 (overflow, clipping, overlap, wrapping, stacking). No site-specific rules should be needed.

**Case and scope:**
- Source website: Towmotive home page (`https://towmotive.com/`), one page, one width: 1200 px. Captured 20 November 2026 at 11:49. The capture has 124 digests, 15 colours and 29 text styles. Input folder: `Database/digest/nesting/home/1200/default/`.
- Sections: the page has 11 organisms, numbered 01–11 from the top. Four are discussed below. 03 "Waarom kiest u voor TowMotive?" has three columns with check icons and is 790 px high. 04 "Alle TowMotive producten" has product cards and is 1172 px high. 06 "Deze nieuwe modellen…" has car model cards and is 923 px high. 10 "Maak direct een account aan" is a call to action with buttons and is 316 px high.
- Control: one section (the card group) of Xelion (`https://www.xelion.com/nl`) at 1200 px, from the existing capture in `Database/digest/nesting/nl/1200/default/`. It was not used to write rules.
- Included: geometry, styles and layout of all 11 sections, plus the cookie widget.
- Excluded: SEO, animations, other widths and other pages. The collector and section steps ran unchanged.
- Framer output: project "Enchanting Whoever" (`B64kxxljgwceYGrBUPBt`), workspace Fightclub. Framer branches: `builder-flow-test-1` (pass 1, `c8xvbr65n`), `builder-flow-test-2` (pass 2, `j2rj11wx8`) and `plush-ridge` (23 November run, `yx12hw3c9`).

**Success criteria:** The metrics are defined in `.cursor/SKILLS/pipeline-review/criteria.md` at tag `baseline-builder`. M1 is generation time and M2 the share of native Framer layers. M3–M7 cover font family, size, weight, line height and letter spacing. M8–M10 cover padding, margin and gap. M11–M13 cover text, fill and border colour. M14–M16 cover unintended overflow, clipping and overlap. M17 is text wrapping and M18 stacking. A metric is met when the Framer page matches the source on that point. `criteria.md` gives no numeric thresholds. The only number is a 15-minute target for M1, set in the earlier test report. Two files define M1 differently: `criteria.md` says "time to first completed component", while `BUILDER.md` reports total generation time. All 18 metrics were reported for each full-page run. The baseline is the earlier test report. Other criteria: all organisms placed, native layers only, and no edits to the Framer project's main branch.

**Case-study question:** How was the agent-supported implementation carried out, what did this iteration show, and how could it be improved?

| Subquestion | Where answered |
| --- | --- |
| How was the implementation carried out and which decisions guided it? | Sections 2–3 |
| What were the results, regressions and limitations? | Sections 4–6 |
| Which improvements should Fightclub pursue and why? | Section 7 |

## 2. Implementation approach

**Starting point.** The baseline is git tag `baseline-builder`: branch `main` as it was on 19 November 2026 ("merge after the unattended pipeline development"). On 20 November Bartosz also had uncommitted work: a new `.cursor/SKILLS/BUILDER/` folder and a path fix in `ORCHESTRATION.md`. The agent saved that work unchanged as the first commit of a new branch, `builder-flow`. All later changes are on `builder-flow`, last commit 20 November 2026 at 14:08. On 24 November `builder-flow` was merged into `main`, together with this case study.

To see every change, including Bartosz's own folder (9 files, 890 added lines):

```bash
git diff baseline-builder builder-flow -- .cursor scripts
```

To see only the agent's five commits after Bartosz's own:

```bash
git diff builder-flow~5 builder-flow
```

**What changed.**
1. *Flow.* The builder now runs in two phases: setup, then assembly. Between them, one worker builds each organism, at most 6 at a time. Run state lives in files: `build/run.md`, plus one brief and one result file per organism. A failed worker can therefore be replaced by a fresh one. New file: `ORGANISM.md`.
2. *Framer handling.* Setup creates its own Framer branch and switches to it before any write. It stops when the project is unreachable. It writes `framer-api.md` with the Framer calls that worked, for the workers to reuse. On "active session limit", a worker waits 2 minutes and retries, up to 3 times. Writes that Framer moves to a child branch are merged into the run's Framer branch, never into the Framer project's main branch.
3. *Layout from geometry.* A new script, `scripts/digest/layout-plan.mjs`, reads the measured box of every element. It writes a layout plan: stack direction, padding, gap, spacers, alignment, grids and text widths. `GEOMETRY.md` now builds from that plan instead of from CSS declarations. When the screenshot disagrees with the plan, the worker may correct the layer once. It must record each correction in a line starting with `Plan:` in its result file, so the script can be fixed later.
4. *Smaller rules.* Text styles with a 0 px size are skipped. Links use literal URLs. When a section's background colour sits on a parent element outside the organism, assembly wraps the component in a frame with that colour; a component instance cannot take a fill. The page frame for the 1200 px width gets a fixed height. Icon-font glyphs are skipped.

**How the work was checked.** The agent ran test builds in Framer and compared them with the source using a pixel scorer it wrote during the session. In the second pass, a separate reviewer agent read the changes without seeing the implementing agent's reasoning. It looked for site-specific rules and contradictions. Xelion served as control site.

## 3. Process and decision log

**Implementation sequence:** All steps below were completed unless the row says otherwise.

| Step | Input | Action and actor | Output and evidence |
| --- | --- | --- | --- |
| 1. Brief | Repo at `baseline-builder` with Bartosz's uncommitted BUILDER folder | Bartosz set the goal, scope and metrics (11:44) and asked for a separate branch (11:46). | Session log 11:44–11:46 |
| 2. Flow rework | Baseline skills | The agent saved the baseline, then reworked the flow into setup, workers and assembly. | Branch `builder-flow`, first two commits (11:47, 11:48) |
| 3. First setup attempts | Towmotive capture | The agent ran collector, section step and setup. Setup stopped: the Framer connector was signed in to an account without access to the project. The agent added stop rules for an unreachable project. | Session log 11:53–12:31; two commits on `builder-flow` (12:17, 12:18) |
| 4. Access | Project link from Bartosz | Bartosz reconnected the Framer connector with the Fightclub account. | Session log 12:31–12:38 |
| 5. Pass 1, organisms | 11 briefs | The agent started 11 workers. Framer refused some with "active session limit". 10 of 11 built; section 04 failed. | Session log 12:41–12:51 |
| 6. Pass 1, assembly | 10 components | Framer put some assembly writes on two child branches: `golden-isle` (a rebuilt section 04) and `matte-atlas` (one empty component). The assembly agent stopped and asked Bartosz what to do. Bartosz chose "Merge and assemble". The agent merged, fixed the 04 grid directly in Framer outside the skill, and placed all 11 sections. | Framer branch `builder-flow-test-1`; session log 12:59–13:34 |
| 7. Fixes from pass 1 | Worker reports | The agent capped workers at 6 and added the child-branch merge rule and `framer-api.md`. It also fixed the page height and the band-colour rule. | One commit on `builder-flow` (13:33) |
| 8. Pass 2, layout plan | Pass 1 problems | At Bartosz's request (13:48), the agent wrote `layout-plan.mjs`, and a reviewer agent checked it. | Session log 13:48–14:01 |
| 9. Pass 2, test | Sections 03, 04, 06, 10 and one Xelion section | The agent rebuilt five sections and scored them. It found the link-variable regression and two plan bugs, and fixed all three in the skills and the script. | Framer branch `builder-flow-test-2`; last commit on `builder-flow` (14:08) |
| 10. Rebuild 04 and 06 | Fixed plan script | Offered; Bartosz chose "Not now". **Not done.** | Session log 14:13 |
| 11. Third run | Committed `builder-flow` skills | Full page built on 23 November, 15:05–16:25. It ran outside the 20 November session; the run files do not record who started it or with which tool. | Framer branch `plush-ridge`; `build/run.md`, `build-report.md` |

For each feedback-identified decision, use original evidence to record the alternatives, reasons and consequences. Do not reconstruct them from assumptions.

| Situation | Options considered | Reported choice | Why and consequence | Evidence / date |
| --- | --- | --- | --- | --- |
| Access to Fightclub | The agent offered two routes: sign in to Framer in the app's browser pane and request access, or invite the connector's account from Share. Later it proposed a third: reconnect the Framer connector with the Fightclub account. | Grant access: Bartosz reconnected the connector with the Fightclub account. | The connector was signed in to an account whose only workspace was "Wouter's Workspace". The agent could not request access for that account. After the reconnect, setup ran. Access took 11:53–12:38, about 45 minutes of M1; the agent also committed skill fixes in that time. [Bartosz: add your own reason for this route.] | Session log 20 Nov, 11:53–12:38 |
| Combining work | The agent asked whether to merge `golden-isle` into `builder-flow-test-1` and finish assembly there. The alternative was to stop with no page placed. | "Merge and assemble" | The rebuilt section 04 came back to the run branch, and all 11 sections were placed. `matte-atlas` was left in the project and still needs a decision. The wait for this answer added 31 minutes to M1. [Bartosz: add your reason.] | Session log 20 Nov, 12:59 (question), 13:30 (answer) |
| Rebuild | The agent offered "Rebuild 04 and 06" or "Not now". | "Not now" | The two plan-script fixes were checked offline only, not in Framer. Results R4 and R5 in section 4 stay open. [Bartosz: add your reason.] | Session log 20 Nov, 14:08 (question), 14:13 (answer) |
| Xelion appeared in the work | Build only Towmotive sections, or add one section from another site as a control. | Questioned its relevance: "why are you looking at xelion components if you are rebuilding towmotive?" | The agent answered that all new rules came from Towmotive failures. A section from a site that never shaped the rules tests whether they are general. Bartosz's earlier test report had flagged that risk. The agent kept the Xelion section; its height matched the source (856 px). One section is weak evidence of generality. [Bartosz: say whether you accepted this answer.] | Session log 20 Nov, 14:05–14:06 |
| Direction of analysis | Report what the agent did not do per component, or analyse trends across agents. | Focus on bigger trends, rather than only what the agent did not do | Bartosz asked for one more improvement pass and a report on why agents struggle, with examples. This led to the layout-plan script and the trend analysis in section 6. [Bartosz: add your reason.] | Session log 20 Nov, 13:48 |

## 4. Results and limitations

**Comparison setup:**
- Baseline: tag `baseline-builder` (`main` on 19 November 2026) and the earlier test report. Those runs used other sites (mainly Yellow Hive), other skill versions and a longer checklist with "Other" rows. They are not directly comparable to these runs.
- Reference for single sections: the baseline has no numbers for the Towmotive sections. For R2, R4, R5 and R7 the Baseline column therefore holds pass 1 results.
- Iteration: branch `builder-flow` (last commit 20 November 2026, 14:08). Pass 1 used the skills as they were before the last two commits. Pass 2 used the skills of the last commit, before its two plan-script fixes were added. The 23 November run used the last commit; the skill files on disk match it.
- Input: Towmotive capture of 20 November, 1200 px. Control: one Xelion section.
- Tools: Claude Code desktop app, model Opus 5.5, Framer MCP connector. The skills target Cursor but ran in Claude Code, so tool names and agent limits may differ from the intended setup. The tool used on 23 November is not recorded.
- Runs: one run per configuration. Pass 1: full page, 20 November. Pass 2: four Towmotive sections plus one Xelion section, 20 November. Third run: full page, 23 November.
- Measurement: M1–M18 come from the agent's own scorecard in `build-report.md`. Each status cites result files or Framer read-backs. Pixel scores come from the agent's scorer (see Terms).
- Known differences: in pass 1, the agent fixed section 04 by hand during assembly. Pass 1 M1 includes about 75 minutes of waiting for access and for the merge decision.
- Raw outputs: the 23 November run is in `Database/digest/nesting/home/1200/default/build/` and `build-report.md` (not committed). The pass 1 and pass 2 output files were overwritten or removed after the session. Their numbers survive only in the session log. The Framer branches still exist.

"Unverified" in the table means no person has checked the claim yet. Section 5 lists the proposed checks.

| ID / metric or finding | Baseline | Iteration result | Change or regression | Evidence and status |
| --- | --- | --- | --- | --- |
| R1: M1 total generation time | 45 min to 2 h 18 min 42 s (Yellow Hive; test 4: 59 min 12 s) | Pass 1: 103 min, of which about 75 min waiting. 23 Nov, M1 (prompt to finish): 80 min 46 s; setup to finish: 66 min. | Not directly comparable: other site. Faster than the slowest baseline run, slower than test 4. Misses the 15-minute target. | Pass 1: session log, unverified. 23 Nov: `build/run.md`, unverified |
| R2: Link-variable regression | Pass 1: literal URLs, links set | Pass 2: the agent had switched links to link variables. Inside section 10 the links were empty. | Regression seen in one component on `builder-flow-test-2`. Reverted to literal URLs in the last commit. No other impact observed. | Session log 20 Nov 14:01; unverified |
| R3: Organisms placed | Builds stopped after the first organism or left the page unplaced | Pass 1: 11 of 11 placed. 23 Nov: 11 of 11, all result files `done`, no session-limit retries, no child branches. | Improvement on this site | `build/*.result.md`, `build-report.md`; unverified |
| R4: Plan bug, inline box (section 04, source 1172 px) | Pass 1: 1172 px, pixel score 3.3 (with the hand-fixed grid) | Pass 2: 1207 px, pixel score 14.0 | 35 px too high; regression. Script fixed afterwards, section not rebuilt. | `builder-flow-test-2`; session log 14:04; unverified |
| R5: Plan bug, spacer gap (section 06, source 923 px) | Pass 1: pixel score 26.4, cards hard to read | Pass 2: 940 px, pixel score 15.0 | Better score and readable cards, but 17 px too high. Script fixed afterwards, section not rebuilt. | `builder-flow-test-2`; session log 14:06; unverified |
| R6: Metrics met | 23/32, 21/34, 19/34 checklist rows (other sites, other list) | Pass 1: 11 of 18. 23 Nov: 17 of 18; only M12 (fill colour) not met. | Higher, but self-reported. Several "met" rows rest on "no mismatch listed" rather than a measurement. | Pass 1: session log, unverified. 23 Nov: `build-report.md`, unverified |
| R7: Pixel score, other sections | Pass 1: section 10 1.4; section 03 3.0 | Pass 2: section 10 1.4; section 03 3.1 | Section 10 equal, with no hand fixes needed. Section 03: columns aligned in pass 2, but shadow and opacity were lost in pass 2. | Session log; scorer deleted, cannot be rerun |
| R8: Control site (Xelion card group) | None | Height matched the source (856 px), pixel score 3.8 | No baseline | `builder-flow-test-2`; session log 14:07; unverified |
| R9: Native layers (M2) | Not reported per run | 23 Nov: 631 of 631 layers native, no custom code | Meets the native goal on this page | `build-report.md`; unverified |

**Limitations:**
- Tested on one site at one width, with one run per configuration. A single Xelion section is not enough to show that the rules are general.
- The baseline runs used other sites, other skill versions and another checklist. Only R3 compares the same kind of outcome.
- The skills changed between pass 1 and pass 2, so the pass 2 differences mix several changes.
- In pass 1 the agent fixed section 04 by hand, which flatters its pass 1 score.
- Pass 1 M1 includes about 75 minutes of waiting for access and a decision. The 23 November run has no recorded waiting.
- The same agent that built each page wrote its scorecard. No person has checked them yet.
- The pixel scorer lived in the session's temporary folder and is gone. The pass 1 and pass 2 output files were overwritten. Those numbers cannot be reproduced as they stand.
- The metric definitions have no numeric thresholds, and two files define M1 differently.
- Not tested: other widths (M4 and M18 across breakpoints), other pages, and unattended runs started without a person present.

## 5. Independent verification

For each finding in section 4, independently check at least one supporting claim. Record its result ID, the date, method and evidence, and whether you agree or disagree. The checks below are proposed; none is complete.

| Claim to check / result ID | Independent check | Result and agreement | Evidence / date |
| --- | --- | --- | --- |
| R7: a shadow value is at `styles.shadow.value`, and an opacity of 0.6 at `layout.opacity` | Open `digests/cmp-036.json`. Inspect `styles.shadow.value` on `n-000119` and `layout.opacity` on `n-000112`. | [Pending] | [File, excerpt / date] |
| R7: pixel scores reported by the agent | The scorer is gone. Write or choose a scorer, document its settings, and score screenshots of `builder-flow-test-1` and `builder-flow-test-2` against the source crops. | [Pending] | [Command, output / date] |
| R4: section 04 is 35 px too high | Open section 04 on Framer branch `builder-flow-test-2` at 1200 px. Record its height (reported 1207 px; source 1172 px). | [Pending] | [Screenshot or link / date] |
| R5: section 06 is 17 px too high | Same check for section 06 (reported 940 px; source 923 px). | [Pending] | [Screenshot or link / date] |
| R4, R5: the script fixes work | Run `node scripts/digest/layout-plan.mjs` on `cmp-039.json` and `cmp-040.json`. Then rebuild 04 and 06 and measure them. | [Pending] | [Output, screenshot / date] |
| R2: Framer link variables cannot hold a default | In Framer, create a link variable on a component and try to set a default. Record the Framer version and the steps. | [Pending] | [Evidence / date] |
| R3, R6, R9: the 23 November page | Open `plush-ridge` in Framer. Count the sections and compare the page with the source screenshot band by band. Spot-check three "met" rows by measurement, for example M8, M9 and M17. | [Pending] | [Screenshots / date] |
| R1: M1 times | Check the times in `build/run.md` and in the exported session log. | [Pending] | [Files / date] |
| Section 2: the change list | Run `git diff builder-flow~5 builder-flow -- .cursor/SKILLS scripts` and compare it with section 2. | [Pending] | [Output / date] |

## 6. Critique of the AI output

Separate observed behaviour from possible explanations. Record whether Bartosz caught each issue, discovered it later, or has not yet checked it. The following are issues identified in the feedback, pending supporting evidence.

| Issue to investigate | Evidence and impact | Detection / control | Follow-up |
| --- | --- | --- | --- |
| Link-variable regression | R2. The agent changed `TOKENGEN.md` to use link variables after reading a Framer error message. Framer link variables cannot hold a default, so the links in section 10 came out empty. | Found by the agent's own section 10 worker in pass 2, at 14:01. Bartosz did not catch it and has not checked it yet. | Verify in Framer (section 5). Rule: test an API change in Framer before writing it into a skill. |
| Two plan bugs | R4: an inline link 23 px high held a 40 px icon. The plan used the small link box for padding, so each button column grew by about 17 px; the section ended 35 px too high. R5: for uneven gaps, the plan set a base gap plus spacers, and each spacer added one more gap; the section ended 17 px too high. | The reviewer agent flagged the R4 case before the run. The agent found both bugs when it measured the pass 2 results. Bartosz has not checked them. | Rebuild 04 and 06 (declined so far). Add tests for the plan script. |
| Baseline fixed manually by the AI | In pass 1 assembly, the agent changed section 04's wrapping row (three 374.66 px columns in a 1124 px row) to a 3-column grid, directly in Framer and outside the skill. The pass 1 score of 3.3 for 04 therefore reflects a fix the skill did not make. | The agent recorded it in the session log at 13:31. Bartosz has not checked it. | Use the 23 November run, or a fresh run without hand fixes, as the reference for 04. |
| Commit briefly included Bartosz's deletions | At about 13:33 on 20 November, a commit also took in Bartosz's uncommitted deletions of old skill folders. The agent redid the commit with a soft reset, staging only its own files. The deletions stayed uncommitted. | The agent found and corrected it right after the commit. | Check with `git log --stat builder-flow` that no commit deletes those folders. |
| Project chosen without asking | The agent used "Enchanting Whoever" because the previous run had used it. The connector had no access, which cost two failed setups. | The agent stopped correctly under its new rule. Bartosz then supplied the link and the account. | Name the project in the run input instead of letting the agent infer it. |
| Evidence that cannot be reproduced | The scorer and the pass 1 and pass 2 files were temporary. | Found while writing this case study. | Keep scorers in the repo, and copy run outputs to a folder per run. |

**Agent behaviour:**
- *Observation:* Workers translated CSS into Framer in their own way. In pass 1, the section 10 worker changed the button padding by hand to match the screenshot, and section 04 needed a grid fixed by hand. *Possible explanation:* Framer stacks (its auto-layout frames) work differently from CSS. Borders sit inside the frame. Margins do not collapse. A gap cannot be combined with space-between. The skill left this translation to judgment, so every agent improvised.
- *Observation:* Agents used only the data fields that the skill named. The shadow (`styles.shadow.value`) and the opacity (`layout.opacity`) were in the digest, but section 03 lost both. *Possible explanation:* agents follow the field names in the instructions and do not explore the data file.
- *Observation:* Rules added after each failure began to contradict each other. The reviewer agent found conflicting overflow rules and conflicting inline-icon rules. *Possible explanation:* each rule fixed one case without checking the others. The earlier test report shows the same pattern: scores fell as rules were added.
- *Observation:* An untested API rule caused a regression (R2). *Possible explanation:* the agent trusted an error message instead of testing in Framer.
- *Observation:* Self-checks compared CSS values and did not look at the rendered page. *Possible explanation:* the check list in the skill named values to compare, so agents compared values.
- *Observation:* The fixed plan repeated its bug in every button column (R4). In pass 1, agents working without a plan had adapted per column. *Possible explanation:* the skill told workers to follow the plan over their own judgment, so a bug in the plan repeats everywhere. The plan script needs its own tests. The skill now lets the screenshot override the plan once.
- *Observation:* Some data is not captured at all: text alignment, italics, icon fonts and transforms. Agents guessed these from the screenshot or skipped them. *Possible explanation:* the collector does not record these fields, so the skill cannot pass them on.

## 7. Recommendations and decisions

Bartosz should endorse, defer or reject each proposal using the results and verification above, considering value, effort, cost, risk and project needs. Where evidence is insufficient, propose a follow-up test rather than a proven change.

| Priority / decision | Finding ID and evidence | Proposed action | Effort | Bartosz's reasoning: value, cost and risk | Success measure |
| --- | --- | --- | --- | --- | --- |
| [Endorse / defer / reject]; 1 | R6, R7 and limitations: scorecards are self-reported, and the scorer is gone | Add a pixel scorer and a height check to the repo, and run them after every build | About 1 day | [Your reasoning] | Every run has a stored score that anyone can rerun |
| [Endorse / defer / reject]; 2 | R4, R5 | Rebuild sections 04 and 06 with the fixed script, and add unit tests for `layout-plan.mjs` | Half a day | [Your reasoning] | 04 and 06 within 4 px of the source height |
| [Endorse / defer / reject]; 3 | R8 and limitations: one site | Run the full flow on two more captured sites, without changing any rule between runs | 2–3 h per site, mostly unattended | [Your reasoning] | All organisms placed on each site; metric results equal across sites |
| [Endorse / defer / reject]; 4 | R1 and the conflicting M1 definitions | Pick one M1 definition, and set a pass rule with a number for each metric where possible | 1–2 h | [Your reasoning] | One definition file; each metric has a pass rule |
| [Endorse / defer / reject]; 5 | R7 and agent behaviour: shadow, opacity, alignment, italics, transforms | Capture text alignment, italics and transforms in the collector, and list every style field in the skill | Unknown | [Your reasoning] | Section 03 keeps shadow and opacity; no guessed alignment |
| [Endorse / defer / reject]; 6 | R2 | Test every Framer API rule in Framer before it goes into a skill, and record the test in `framer-api.md` | 1–2 h per rule | [Your reasoning] | No API regressions in the next three runs |
| [Endorse / defer / reject]; 7 | Combining work decision | Decide whether to delete the empty child branch `matte-atlas` in "Enchanting Whoever" | Minutes | [Your reasoning] | The project holds only intended branches |
