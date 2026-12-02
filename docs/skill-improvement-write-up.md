# Case study: making the page builder finish on its own

<a id="in-short"></a>
**In short.** The page builder now finishes a full page on the test site. Before the rework, it often stopped after the first section [[1]](#ref-1). After the rework, it placed all 11 sections in two full runs [[2]](#ref-2) [[3]](#ref-3). In the last run, 17 of 18 checks passed [[3]](#ref-3). The builder scored this itself, by reading its work back from Framer (see [section 4](#4-results-and-limitations)).


**What was done.** Between 20 and 23 November 2026, an AI agent rewrote the builder's instructions. It split the work per section and took spacing from measurements. It then tested the result three times on one website.

**Why.** Fightclub must decide whether this builder is worth further investment. The earlier version did not finish pages, so it could not be judged at all.

[it's more about giving the repo to opus and then talking about the results]

Author: Bartosz. AI agent: Claude Code (model Opus 5.5) with the Framer connector. All times are Dutch local time. The *session log* is the record of the agent's work on 20 November [[2]](#ref-2). Technical details are in the appendix.

## 1. Context and assumption

**The point.** The builder failed because its work was badly divided. This study tested whether a clearer division fixes that.

**Background.** Fightclub wants an AI tool that copies existing websites into Framer [[4]](#ref-4). Framer is a website design tool. The copy should look the same, fit every screen size, and stay editable in Framer. This study covers only the look of one page.

**How the tool works.** The tool runs three steps, in order:

1. The *collector* opens the source page and measures every element: size, position, colours and text.
2. The *section step* splits the page into *sections*, such as a header, a row of cards or a footer.
3. The *builder* rebuilds each section as a reusable *block* in Framer, then places the blocks on one page.

This study changed step 3 only. Five terms are used throughout:

- *Instructions*: the text files that tell the AI agents what to do.
- *Brief*: the instructions for building one section.
- *Worker*: an AI agent that builds one section from its brief.
- *Framer branch*: a test copy of the Framer project. Changes there do not touch the live project.
- *Pixel score*: how much a Framer screenshot differs from the source. 0 means identical; lower is better. The scale ends at 255.

**The problem.** The builder did not finish pages reliably [[1]](#ref-1):

- It often stopped after the first section, or built sections without placing them.
- A run took between 45 minutes and 2 hours 18 minutes.
- Each new rule made scores worse: 23 of 32 checks passed, then 21 of 34, then 19 of 34.
- A later run scored 26 of 31 without any new rule.

**The assumption.** The builder would finish a page alone if the work were divided more clearly. That meant three things:

1. One worker per section.
2. All progress saved in files, so a new worker can replace a failed one.
3. Fixed rules for Framer branches and for trying again after an error.

A second assumption was that spacing would improve if it came from measured positions. Before, workers read the source page's style code. Rules written for one site only were not allowed.

**Test page.** The test used the Towmotive home page [[5]](#ref-5) at a screen width of 1200 pixels. It was captured on 20 November 2026 and has 11 sections [[6]](#ref-6). Four sections are discussed in detail:

- Section 03: three columns with check icons, 790 pixels high.
- Section 04: product cards, 1,172 pixels high.
- Section 06: car model cards, 923 pixels high.
- Section 10: a sign-up block with buttons, 316 pixels high.

One card section from a second site, Xelion, served as a *control* [[7]](#ref-7). It shows whether the rules also work on a site that did not shape them. Other screen widths, other pages, search ranking and animations were left out.

**How success was measured.** Success was measured with 18 checks, called M1 to M18 [[8]](#ref-8):

- M1: how long a build takes.
- M2: how much of the page uses normal Framer layers instead of custom code.
- M3 to M7: text (font, size, weight, line height, letter spacing).
- M8 to M10: spacing (space inside, space outside, gaps between items).
- M11 to M13: colours (text, background, border).
- M14 to M18: layout faults (content spilling out, cut off or overlapping, wrong line breaks, wrong layer order).

A check passes when the Framer page matches the source on that point. The checks have no number limits. The only target is 15 minutes for M1, set in the earlier tests [[1]](#ref-1). Three more conditions applied: every section placed, normal layers only, and the live project untouched.

**Question.** How did the agent do the work, what did the tests show, and what should come next? Sections 2 and 3 cover the work. Sections 4 to 6 cover the results and problems. Section 7 covers next steps.

## 2. Implementation approach

**The point.** The agent made four kinds of change to the builder's instructions. Then it tested them in Framer.

**Starting point.** The starting point was the version of the code saved on 19 November 2026 [[10]](#ref-10). All changes were made in a separate copy of the code, called a *code branch*. The agent's last change was on 20 November at 14:08. The code branch was merged into the main code on 24 November [[10]](#ref-10).

**What changed** [[10]](#ref-10):

1. **Work split per section.** The builder now runs in three stages: setup, workers, assembly [[9]](#ref-9) [[13]](#ref-13).
   1. Setup writes one brief per section.
   2. Workers build the sections, at most 6 at the same time.
   3. Assembly places the finished blocks on the page.
2. **Safer use of Framer** [[9]](#ref-9).
   - Setup creates its own Framer branch before it changes anything.
   - Setup stops when it cannot open the project.
   - When Framer reports too many open sessions, a worker waits 2 minutes and tries again, up to 3 times.
   - Framer sometimes moves changes to an extra branch by itself. The builder merges them back, never into the live project.
3. **Spacing from measurements.** A new script reads the measured size and position of every element [[11]](#ref-11). It writes a *layout plan*: direction, spacing, gaps and alignment. Workers build from this plan. A worker may correct the plan once when the screenshot disagrees, and must record why.
4. **Smaller rules** [[10]](#ref-10). Links use plain web addresses. A section keeps its background colour. Text styles of size 0 and icon fonts are skipped.

**How the work was checked.** The agent built test pages in Framer and gave them a pixel score [[2]](#ref-2). In round 2, a separate reviewer agent read the changes without the first agent's reasoning [[2]](#ref-2). It looked for site-specific rules and for rules that contradict each other.

## 3. Process and decision log

**The point.** The work took one day, plus a third run three days later. Bartosz made five decisions along the way; their reasons are not recorded yet.

**Steps.** All steps were done, unless the row says otherwise. Times are from 20 November 2026 [[2]](#ref-2).

| Step | What happened, and who did it | Source |
| --- | --- | --- |
| 1. Brief (11:44) | Bartosz set the goal, the scope and the checks. Bartosz asked for a separate code branch. | [[2]](#ref-2) |
| 2. Rework (11:47) | The agent saved the starting point, then split the builder into setup, workers and assembly. | [[10]](#ref-10) |
| 3. First attempts (11:53) | Setup stopped: the Framer connector had no access to the project. The agent added a rule for this case. | [[2]](#ref-2) [[10]](#ref-10) |
| 4. Access (12:31) | Bartosz signed the Framer connector in with the Fightclub account. | [[2]](#ref-2) |
| 5. Round 1, sections (12:41) | The agent started 11 workers. 10 sections were built; section 04 failed. | [[2]](#ref-2) |
| 6. Round 1, page (12:59) | Framer moved some changes to extra branches. Bartosz chose to merge them. The agent repaired section 04 by hand and placed all 11 sections. | [[2]](#ref-2) [[12]](#ref-12) |
| 7. Fixes (13:33) | The agent limited workers to 6 at a time and fixed four rules. | [[10]](#ref-10) |
| 8. Layout plan (13:48) | At Bartosz's request, the agent wrote the layout plan script. A reviewer agent checked it. | [[2]](#ref-2) |
| 9. Round 2 (14:01) | The agent rebuilt five sections and scored them. It found and fixed three errors. | [[2]](#ref-2) [[12]](#ref-12) |
| 10. Rebuild 04 and 06 (14:13) | Offered; Bartosz chose "Not now". **Not done.** | [[2]](#ref-2) |
| 11. Round 3 (23 November) | A full page was built from 15:05 to 16:25. The run files do not say who started it. | [[3]](#ref-3) [[12]](#ref-12) |

**Decisions.** Each row lists the options, the choice and the result.

| Situation | Options | Choice | Result | Source |
| --- | --- | --- | --- | --- |
| No access to the Framer project | 1. Ask for access in Framer. 2. Invite the connector's account. 3. Sign the connector in with the Fightclub account. | Option 3 | Setup ran afterwards. Getting access took about 45 minutes. Reason: [not recorded yet]. | [[2]](#ref-2) |
| Changes on extra Framer branches | 1. Merge them and finish the page. 2. Stop with no page. | Option 1 | All 11 sections were placed. One empty extra branch is still in the project. The wait added 31 minutes. Reason: [not recorded yet]. | [[2]](#ref-2) |
| Rebuild after the script fixes | 1. Rebuild sections 04 and 06. 2. Not now. | Option 2 | The fixes were not tested in Framer, so R4 and R5 stay open. Reason: [not recorded yet]. | [[2]](#ref-2) |
| Testing a Xelion section | 1. Test Towmotive only. 2. Add a section from another site. | Option 2 | Bartosz questioned this; the agent kept it as a control. Whether Bartosz agreed: [not recorded yet]. | [[2]](#ref-2) |
| What to analyse | 1. List each worker's failures. 2. Look for patterns across workers. | Option 2 | This led to the layout plan script and to the patterns in section 6. Reason: [not recorded yet]. | [[2]](#ref-2) |

## 4. Results and limitations

**The point.** The builder now places every section on this site. Build time and quality improved less clearly. The quality scores come from the builder's own read-back of its work.

**Comparison.** The earlier tests used other sites, older instructions and a longer list of checks [[1]](#ref-1). They show the trend, but are not a fair comparison. For single sections, round 1 is the comparison. Each version ran once.

**How the score was gathered.** The builder scored its own work in three steps [[9]](#ref-9) [[13]](#ref-13):

1. **Each worker checked its own section.** After building, it read the section back from Framer. It compared a Framer screenshot with the source screenshot. It compared heights, line counts, fonts, colours, padding, gaps and borders with the measurements. It fixed each difference once, then listed what was left in its result file.
2. **Assembly checked the whole page.** It read each placed section's position and height from Framer. Every section was within 1 pixel of the source [[3]](#ref-3). It then compared one screenshot of the page with the source, section by section.
3. **The report added it up.** M1 came from the run file's start and finish times. M2 came from counting all 631 layers. M3 to M13 came from the workers' lists of differences. M14 to M18 came from assembly's read-back.

A check counted as passed only when it pointed to a file, a Framer layer or a read-back [[9]](#ref-9). For M3 to M13, "passed" means the worker listed no difference. Those values were not stored, so they cannot be re-measured from the report.

| ID and topic | Before | After | What it means | Source |
| --- | --- | --- | --- | --- |
| R1: Build time (M1) | 45 minutes to 2 hours 18 minutes, on another site [[1]](#ref-1) | Round 1: 103 minutes, including about 75 minutes of waiting. Round 3: 81 minutes. | Within the earlier range, but far above the 15-minute target. | [[2]](#ref-2) [[3]](#ref-3) |
| R2: Links broke | Round 1: links worked | Round 2: links in section 10 were empty | The agent caused this and reversed it in its last change. | [[2]](#ref-2) |
| R3: Sections placed | Often only the first section [[1]](#ref-1) | Round 1 and round 3: 11 of 11 | The main goal was met, on this site. | [[2]](#ref-2) [[3]](#ref-3) |
| R4: Section 04 height (source: 1,172 pixels) | Round 1: correct height, pixel score 3.3, after a hand repair | Round 2: 35 pixels too high, pixel score 14.0 | Worse. The script was fixed; the section was not rebuilt. | [[2]](#ref-2) |
| R5: Section 06 height (source: 923 pixels) | Round 1: pixel score 26.4, cards hard to read | Round 2: 17 pixels too high, pixel score 15.0 | Clearer cards, but too tall. Fixed in the script, not rebuilt. | [[2]](#ref-2) |
| R6: Checks passed | 19 to 26 checks out of about 32, on other sites [[1]](#ref-1) | Round 1: 11 of 18. Round 3: 17 of 18; background colour failed. | Higher. For fonts, colours and spacing, a pass means the worker found no difference. | [[2]](#ref-2) [[3]](#ref-3) |
| R7: Sections 03 and 10 | Round 1 pixel scores: 3.0 and 1.4 | Round 2 pixel scores: 3.1 and 1.4 | Equal scores. In round 2, section 03 lost a card shadow and a faded intro text. Round 3 kept both. | [[2]](#ref-2) [[15]](#ref-15) |
| R8: Control site (Xelion) | No earlier result | Correct height, pixel score 3.8 | One good result; too little to prove the rules work everywhere. | [[2]](#ref-2) |
| R9: Normal Framer layers (M2) | Not reported | Round 3: all 631 layers are normal Framer layers | Meets the goal on this page. | [[3]](#ref-3) |

**Limitations.**

- One site, one screen width and one run per version.
- The earlier tests used other sites and checks, so only R3 compares like with like.
- The instructions changed between rounds 1 and 2, so round 2 mixes several changes.
- The hand repair of section 04 flatters its round 1 score.
- The same agent built and scored each section. For M3 to M13 it stored only differences, not the measured values.
- The pixel scoring script and the round 1 and 2 files were deleted. Those numbers cannot be reproduced.
- Two files define M1 differently: time to the first block [[8]](#ref-8), or total time [[9]](#ref-9).

**Still unknown.**

- Whether the two script fixes work in Framer (R4, R5).
- Whether the builder works on other sites, screen widths and pages.
- Whether a build finishes when nobody is watching.
- Who started round 3, and with which tool.
- Whether an automatic comparison of every value would confirm the 17 passed checks.

## 5. Independent verification

**The point.** The source measurements were proven reliable by a separate test (see the proof below). The Framer results rest on the builder's own read-back (see section 4). On 1 December 2026, the agent checked three more claims against the saved files. The Framer checks below are still open. Appendix B lists the exact steps.

Framer layers are named as they appear in Framer's layer panel. Each section is a Framer component named after its heading.

| Claim | Planned check | Result | Date |
| --- | --- | --- | --- |
| R7: the source page has a card shadow and a faded intro text in section 03 | Look them up in the measurement file of section 03 [[14]](#ref-14). | Agent: both are there. The card has a shadow; the intro text is 60% visible. | 1 December 2026 (agent) |
| R7: round 2 lost them, round 3 kept them | In Framer, open "Waarom kiest u voor TowMotive?". Round 2: layers `n-000119` and `n-000112`. Round 3: layers "Benefits card" and "Intro". | Agent: round 2 has no shadow and full visibility. Round 3 has both effects [[15]](#ref-15). | 1 December 2026 (agent) |
| R7: the pixel scores | Write a new scoring script and score the round 1 and 2 pages again. | [Not done yet] | [Not done yet] |
| R4, R5: sections 04 and 06 are too high | On the round 2 page, select "Alle TowMotive producten" and "Deze nieuwe modellen hebben nu een trekhaak beschikbaar". Read each height. | [Not done yet] | [Not done yet] |
| R4, R5: the script fixes work | Rebuild both sections, then measure them. | [Not done yet] | [Not done yet] |
| R2: Framer link variables cannot hold a default address | Try it in Framer and note the version. | [Not done yet] | [Not done yet] |
| R3, R6, R9: the round 3 page | Compare the page with the source, part by part. Measure three passed checks. | [Not done yet] | [Not done yet] |
| R6: the one failed check (background colour) | In "Kenniscentrum en distributeur van premium trekhaken en draagsystemen", open layer "Navy wash". The source fades to black; this layer is one flat colour. | [Not done yet] | [Not done yet] |
| R1: build times | Compare the run file with the session log. | Agent: the run file gives 15:05 to 16:25:46, which is 80 minutes 46 seconds [[3]](#ref-3). The session log is not exported yet. | 1 December 2026 (agent) |
| Section 6: Bartosz's deletions were never saved | List every file deletion on the code branch. | Agent: no save deletes a file. | 1 December 2026 (agent) |

### Proof: the sections were measured reliably

**The point.** The collector measured the test sections correctly. A separate script measured them again and matched 1,678 of 1,680 values [[16]](#ref-16) [[17]](#ref-17). The two differences are one margin that changes with timing; the element's position is identical.

**Why this test.** Every result in this study depends on the source measurements. If those were wrong, a "correct" Framer page could still be wrong. The test asks: does the collector record what the browser really shows?

**How it was done.** On 1 December 2026, a new script re-measured two sections on the live Towmotive page [[17]](#ref-17). It does not reuse the collector's code.

1. It opens towmotive.com in a fresh browser window of 1200 by 900 pixels, the same size as the capture.
2. It scrolls through the page and waits for fonts and images.
3. It finds each element by the address the capture recorded.
4. It reads position, size, padding, margins, text colour, background colour, shadow and opacity.
5. It compares each value with the capture. Positions and sizes may differ by up to half a pixel; styles must match exactly.

Both methods ask the browser the same questions. So the test proves the values were recorded and stored correctly. It does not test the browser itself.

**Results** [[16]](#ref-16):

| Section | Elements | Values compared | Runs | Matched |
| --- | --- | --- | --- | --- |
| 03, "Waarom kiest u voor TowMotive?" | 17 | 272 per run | 3 | 272 of 272, in every run |
| 04, "Alle TowMotive producten" | 88 | 1,408 | 1 | 1,406 of 1,408 |
| Control: section 03 at 1180 pixels wide | 17 | 272 | 1 | 210 of 272, as expected |

- **Section 03 matched completely,** three times in a row. The card shadow and the faded intro text were confirmed too.
- **Section 04 had two differences.** The page container's left and right margins were 0 pixels in the capture and 30 pixels now. Its position (30 pixels from the left) and width (1,140 pixels) were identical. A quick extra read straight after page load gave 0 pixels again. So this margin value depends on when it is read.
- **The control run proves the test can fail.** With the window 20 pixels narrower, 62 values no longer matched.
- **The live site had not changed** in these two sections since the capture of 20 November, eleven days earlier.

**Limits of this proof.** Two of 11 sections were tested, at one width. The collector does not record text alignment, italics or rotations, so those were not tested. One margin value is timing-dependent; builders should rely on positions, not on that margin.

## 6. Critique of the AI output

**The point.** The agent made three mistakes that changed results, and three process mistakes. Most problems trace back to unclear instructions.

| Problem | What happened | How it was found | Follow-up |
| --- | --- | --- | --- |
| Broken links (R2) | The agent changed the link rule based on a Framer error message, without testing it. | The agent's own worker, during round 2. | Test every Framer rule in Framer first. |
| Two errors in the layout plan script (R4, R5) | Both made sections too tall: one used a too-small box, one added gaps twice. | The reviewer agent warned about one; the agent found both by measuring. | Rebuild 04 and 06; add automatic tests. |
| Section 04 repaired by hand | In round 1, the agent fixed section 04 in Framer, outside its instructions. | The agent noted it in the session log. | Compare against a run without hand repairs. |
| Bartosz's deletions saved by mistake | One save also included files Bartosz had deleted. The agent undid it at once. | The agent itself. | Confirm no save deletes those files (Appendix B). |
| Project picked without asking | The agent reused the previous run's Framer project, which it could not access. | Setup stopped, as its new rule required. | Name the project in the run's input. |
| Results that cannot be reproduced | The scoring script and early run files were temporary. | While writing this case study. | Keep scoring scripts and run files with the code. |

**Patterns in the agents' behaviour.** Each pattern lists what happened, then a possible explanation.

- **Each worker improvised.** Workers translated the source page's style code into Framer differently [[2]](#ref-2). *Possible explanation:* the instructions left this translation open. (Unsupported: not checked against Framer documentation.)
- **Agents used only named data.** In round 2, section 03 lost a shadow that was in its measurement file [[14]](#ref-14). Round 3 kept it [[15]](#ref-15). *Possible explanation:* agents read only the fields their instructions name. Why round 3 did better is unknown.
- **New rules contradicted old ones.** The reviewer agent found two conflicts [[2]](#ref-2). The earlier tests show the same trend [[1]](#ref-1). *Possible explanation:* each rule fixed one case without checking the rest.
- **Self-checks compared numbers, not the page.** *Possible explanation:* the checklist named values, so agents compared values.
- **The plan repeated its own error.** One script error appeared in every button column (R4). *Possible explanation:* workers were told to follow the plan over their own judgement.
- **Some details are never measured.** Text alignment, italics and rotations are missing, so agents guessed them. *Possible explanation:* the collector does not record them.

## 7. Recommendations and decisions

**The point.** The first step is an independent score that anyone can rerun. Without it, no other result can be trusted. Bartosz still has to accept, postpone or reject each step.

| Priority | Based on | Proposed step | Effort | Decision and reasoning | Success looks like |
| --- | --- | --- | --- | --- | --- |
| 1 | R6, R7 | Add a pixel scoring script and a height check to the code. Run them after every build. | About 1 day | [Not recorded yet] | Every run has a stored score anyone can rerun. |
| 2 | R4, R5 | Rebuild sections 04 and 06. Add automatic tests for the layout plan script. | Half a day | [Not recorded yet] | Both sections within 4 pixels of the source height. |
| 3 | R8 | Run the builder on two more sites, without changing rules in between. | 2 to 3 hours per site | [Not recorded yet] | Every section placed on each site. |
| 4 | R1 | Choose one definition of M1. Give each check a number limit where possible. | 1 to 2 hours | [Not recorded yet] | Each check has one clear pass rule. |
| 5 | R7 | Measure text alignment, italics and rotations. Name every style field in the instructions. | Not known yet | [Not recorded yet] | Every section keeps its shadows and transparency, as section 03 did in round 3. |
| 6 | R2 | Test every new Framer rule in Framer before adding it. | 1 to 2 hours per rule | [Not recorded yet] | No broken Framer rules in the next three runs. |
| 7 | Section 3 | Decide whether to delete the empty extra Framer branch. | Minutes | [Not recorded yet] | The project holds only intended branches. |

Rejected for now:

- Adding more rules after each failure: earlier tests show scores fell when this was done [[1]](#ref-1).

## Appendix A: technical details

- Code: the starting point is git tag `baseline-builder` (main on 19 November 2026). The work is on code branch `builder-flow` [[10]](#ref-10).
- All changes, including Bartosz's own folder: `git diff baseline-builder builder-flow -- .cursor scripts`.
- Only the agent's changes: `git diff builder-flow~5 builder-flow`.
- Framer project "Enchanting Whoever" (`B64kxxljgwceYGrBUPBt`), workspace Fightclub [[12]](#ref-12).
- Framer branches: `builder-flow-test-1` (round 1), `builder-flow-test-2` (round 2), `plush-ridge` (round 3). The empty extra branch is `matte-atlas`.
- Round 3 times: request at 15:05, setup started at 15:19, finished at 16:25 [[3]](#ref-3).
- Round 1 waiting: about 45 minutes for access and 31 minutes for the merge decision [[2]](#ref-2).
- Section 04 error: a 23-pixel link held a 40-pixel icon, so each button column grew by about 17 pixels [[2]](#ref-2).
- Section 06 error: for uneven gaps, the script added spacers, and each spacer added one more gap [[2]](#ref-2).

## Appendix B: verification steps

The saved files are in the `legacy/` folder of the repository [[3]](#ref-3). Framer checks use project "Enchanting Whoever" [[12]](#ref-12).

1. **Source effects in section 03.** Open `legacy/Database/digest/nesting/home/1200/default/digests/cmp-036.json` [[14]](#ref-14). Search for `n-000119` and read `styles.shadow.value`. Search for `n-000112` and read `layout.opacity`. You can also open towmotive.com in Chrome, right-click the element, and choose Inspect.
2. **Section 03 in Framer.** Open the component "Waarom kiest u voor TowMotive?".
   - Round 2 (Framer branch `builder-flow-test-2`): select layers `n-000119` (the card with three check marks) and `n-000112` (the intro text). Note their shadow and opacity.
   - Round 3 (Framer branch `plush-ridge`): select layers "Benefits card" and "Intro". Note the same values.
3. **Heights.** On Framer branch `builder-flow-test-2`, at 1200 pixels, select each section on the page, not the component. "Alle TowMotive producten" was reported at 1,207 pixels. "Deze nieuwe modellen hebben nu een trekhaak beschikbaar" was reported at 940.
4. **Script fixes.** Run `node scripts/digest/layout-plan.mjs` on the measurement files of sections 04 and 06. They are `cmp-039.json` and `cmp-040.json` in the same folder. Then rebuild both sections.
5. **Round 3 page.** On Framer branch `plush-ridge`, count the sections. Compare them with `legacy/Database/Screenshots/home/1200/default/screenshot.png`. Measure checks M8, M9 and M17.
6. **Background colour.** On `plush-ridge`, open "Kenniscentrum en distributeur van premium trekhaken en draagsystemen" and select layer "Navy wash".
7. **Build times.** Compare `legacy/Database/digest/nesting/home/1200/default/build/run.md` [[3]](#ref-3) with the exported session log [[2]](#ref-2).
8. **Saved deletions.** Run `git log --diff-filter=D --name-only baseline-builder..builder-flow`. An empty result means no save deleted a file.

## References

<a id="ref-1"></a>1. **Earlier test report**, 18 November 2026: [`docs/test-report-improvement pipeline.md`](test-report-improvement%20pipeline.md). Stopping after the first section: line 156. Run times: lines 170 and 234. Scores: lines 160–176 and 246. 15-minute target: line 140. Supports: [In short](#in-short), [section 1](#1-context-and-assumption), [section 4](#4-results-and-limitations), [section 6](#6-critique-of-the-ai-output), [section 7](#7-recommendations-and-decisions).

<a id="ref-2"></a>2. **Session log**, Claude Code session of 20 November 2026, id `2f6186a2`. One session on Towmotive and Xelion. Not exported yet. Supports: [In short](#in-short), [sections 2](#2-implementation-approach) to [6](#6-critique-of-the-ai-output), [Appendix A](#appendix-a-technical-details).

<a id="ref-3"></a>3. **Round 3 run files**, 23 November 2026, one run on Towmotive: `legacy/Database/digest/nesting/home/1200/default/build/run.md`, the result files beside it, and `build-report.md` one folder up. Saved in git at commit `1200f44` (27 November 2026), deleted from `Database/` on 30 November, and restored to `legacy/` on 1 December. See [`legacy/README.md`](../legacy/README.md). Supports: [In short](#in-short), [section 3](#3-process-and-decision-log), [section 4](#4-results-and-limitations), [section 5](#5-independent-verification), [Appendix A](#appendix-a-technical-details), [Appendix B](#appendix-b-verification-steps).

<a id="ref-4"></a>4. **Fightclub, "39 - Project plan 2.0"**. Not in the repository; link not recorded yet. Supports: [section 1](#1-context-and-assumption).

<a id="ref-5"></a>5. **Towmotive home page**: https://towmotive.com/. Supports: [section 1](#1-context-and-assumption).

<a id="ref-6"></a>6. **Towmotive capture**, 20 November 2026: [`legacy/Database/digest/nesting/home/1200/default/`](../legacy/Database/digest/nesting/home/1200/default/). Section heights come from the briefs in its `build/` folder. Supports: [section 1](#1-context-and-assumption).

<a id="ref-7"></a>7. **Xelion capture**: [`legacy/Database/digest/nesting/nl/1200/default/`](../legacy/Database/digest/nesting/nl/1200/default/); site https://www.xelion.com/nl. Supports: [section 1](#1-context-and-assumption).

<a id="ref-8"></a>8. **Check definitions**: `.cursor/SKILLS/pipeline-review/criteria.md` at git tag `baseline-builder`. M1 as time to the first block: line 32. Supports: [section 1](#1-context-and-assumption), [section 4](#4-results-and-limitations).

<a id="ref-9"></a>9. **Builder instructions**: [`.cursor/SKILLS/BUILDER/BUILDER.md`](../.cursor/SKILLS/BUILDER/BUILDER.md). M1 as total time: line 111. Scoring rules: line 118. Line numbers are for code branch `builder-flow`. Supports: [section 2](#2-implementation-approach), [section 4](#4-results-and-limitations).

<a id="ref-10"></a>10. **Git history**: tag `baseline-builder` and code branch `builder-flow`. Changes saved on 20 November between 11:47 and 14:08; merged on 24 November. View with `git log baseline-builder..builder-flow`. Supports: [section 2](#2-implementation-approach), [section 3](#3-process-and-decision-log), [Appendix A](#appendix-a-technical-details).

<a id="ref-11"></a>11. **Layout plan script**: [`scripts/digest/layout-plan.mjs`](../scripts/digest/layout-plan.mjs). Supports: [section 2](#2-implementation-approach).

<a id="ref-12"></a>12. **Framer project "Enchanting Whoever"**, workspace Fightclub, with branches `builder-flow-test-1`, `builder-flow-test-2` and `plush-ridge`. Supports: [section 3](#3-process-and-decision-log), [section 5](#5-independent-verification), [Appendix A](#appendix-a-technical-details), [Appendix B](#appendix-b-verification-steps).

<a id="ref-13"></a>13. **Worker instructions**: [`.cursor/SKILLS/BUILDER/ORGANISM.md`](../.cursor/SKILLS/BUILDER/ORGANISM.md). Check rules: lines 25–35 on code branch `builder-flow`. Supports: [section 2](#2-implementation-approach), [section 4](#4-results-and-limitations).

<a id="ref-14"></a>14. **Measurement file for section 03**: [`legacy/Database/digest/nesting/home/1200/default/digests/cmp-036.json`](../legacy/Database/digest/nesting/home/1200/default/digests/cmp-036.json). Supports: [section 5](#5-independent-verification), [section 6](#6-critique-of-the-ai-output), [Appendix B](#appendix-b-verification-steps).

<a id="ref-15"></a>15. **Framer layer read-out**, 1 December 2026. The agent read section 03's layers through the Framer connector, without changing anything. Round 2 (`builder-flow-test-2`): layers `n-000119` and `n-000112` have no shadow and full opacity. Round 3 (`plush-ridge`): layer "Benefits card" has shadow `0px 4px 4px 0px rgba(0, 0, 0, 0.25)`; layer "Intro" has opacity 0.6. One read per branch. Supports: [section 4](#4-results-and-limitations), [section 5](#5-independent-verification), [section 6](#6-critique-of-the-ai-output).

<a id="ref-16"></a>16. **Measurement test reports**, 1 December 2026, live towmotive.com at 1200 by 900 pixels: [`legacy/verification/measure-check-cmp-036.json`](../legacy/verification/measure-check-cmp-036.json) (section 03, 3 runs), [`measure-check-cmp-039.json`](../legacy/verification/measure-check-cmp-039.json) (section 04, 1 run) and [`measure-check-cmp-036-control-1180.json`](../legacy/verification/measure-check-cmp-036-control-1180.json) (control, 1 run). Supports: [section 5](#5-independent-verification).

<a id="ref-17"></a>17. **Measurement test script**: [`scripts/verify/measure-check.mjs`](../scripts/verify/measure-check.mjs). Rerun with `node scripts/verify/measure-check.mjs legacy/Database/digest/nesting/home/1200/default cmp-036.json --runs 3`. Supports: [section 5](#5-independent-verification).
