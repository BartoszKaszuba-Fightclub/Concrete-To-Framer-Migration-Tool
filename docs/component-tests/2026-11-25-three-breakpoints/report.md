# Component test: tablet and phone breakpoints on top of the desktop build

**Version control:** the scripts, skills, evidence and this report are on the `main` branch of the project repository, merged from `component-test/three-breakpoints-spike`.  
**Date:** 2026-11-25 to 2026-12-04  
**Author:** Bartosz Kaszuba  
**Related requirement or research question:** As a designer I want the tool to produce 3 breakpoints: 1200 px (Desktop), 810 px (Tablet) and 390 px (Mobile). Adding them must not make the recreation time much longer.
**Status:** Version 1.1, final.
**Audience:** the Fightclub team, lead designer Jasper Peters, and the assessors

| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 0.1 | 2026-11-25 | Bartosz Kaszuba | Research, plan and trial run (sections 1 and 2, test 1) |
| 0.2 | 2026-11-26 to 2026-12-01 | Bartosz Kaszuba | Tests 2 to 25 and the milestones (section 3) |
| 0.3 | 2026-12-02 | Bartosz Kaszuba | Test 26, the criteria check (test 27), the expert interview and a plain-language rewrite |
| 1.0 | 2026-12-02 | Bartosz Kaszuba | Changes from the second assessment review, an executive summary, and the final version |
| 1.1 | 2026-12-04 | Bartosz Kaszuba | Feedback on version 1.0: section 7 is now an assessment form for the expert, with the interview moved to the evidence; a measurable hypothesis for zeppelin-cat, the height check met in the wrong way, new Must recommendations (fonts, safe clean-up), and tests 28 and 29, two repeats of test 26 |

Claude (an AI model, in the Claude Code app) ran many of the tests and wrote drafts of the test log and of this report from the test files. The tests were set, and the results checked and the text edited, by the author. Section 4 lists where evidence comes from an AI agent's report.

**Contents:** Executive summary · 1. Introduction · 2. Methodology · 3. Iterative improvement · 4. Limitations · 5. Recommendations · 6. Conclusion · 7. Expert validation · Appendices A to E

## Executive summary

**Question.** Can the tool add tablet (810 px) and phone (390 px) versions (breakpoints) to a finished desktop build in Framer in less time than one desktop build of the same page?

**Answer: partly.** In three runs (tests 26, 28 and 29) the tool built both breakpoints of the zeppelin-cat.nl home page in 35, 44 and 40 minutes. All three are below the limit of the hypothesis: less time than one desktop build of the same site, 78 minutes. Each run built 15 or 16 of 20 rows (one section at one width). On the published page every built section is within 1 px of the live page in height. The page check passed for the built sections, but the page is not yet complete: in every run the same two of the ten sections still show their desktop version, and the page is 238 px short at 810 (section 6).

**The height is right, but not always for the right reason.** The main check measures only the height of each section. The agents met it in ways that make the page look wrong:
- They made the text smaller, so that the wider fallback font (Inter, used because the site's own font was missing) fits on as many lines as on the live page. In test 26, 10 of 16 rows got a hand fix that changed a font size, and in at least 7 the new size is further from the live size. The repeats did the same, in 9 rows each. So M4 (font size) fails on tablet and phone, where the desktop build met it.
- In section 03 at 810 each card's text column got 380 to 420 px of empty space on the right, in all three runs (the script proposed 443 to 480 px, the worker lowered it). The column became as narrow as the live text, so the text wrapped the same way and the height matched [33] [35] [36]. The row stayed needs-worker for its missing intro, so this replica is not on the page.

On top of that, the font is wrong on every section, and icons are missing in sections 01, 06 and 10. The height check passed all of these.

**How it works.** A script compares the desktop and the live page at each width and writes a list of changes. The changes are applied to replicas (Framer's tablet and phone copies of a section, which follow the desktop content). An AI agent only handles what needs judgement, and every result is measured against the live page (section 2).

**Most important insights.**
- Fixed steps belong in a script, and the AI agent only in the steps that need judgement. This made runs faster and repeatable (section 5, recommendation 1).
- A measured check makes a result repeatable, but one measure is not enough. In test 26 all 16 built rows passed a second, separate measurement on the published page. The same rows still had the wrong font and missing icons, and some met the height only through smaller text (milestones 3 and 5).
- The desktop build is the limit. Layers missing from it, or built outside a component, cannot be fixed on a replica (milestones 3 and 5).
- Only a check on the published page shows what a visitor sees. It found errors that the checks per section missed (milestone 5).

**Main limitation.** One site, three runs from the same existing desktop build. The time limit was set after the result, and the time of building tablet and phone from scratch is an estimate, not a measurement (sections 1 and 4).

**Recommendation.** The expert, Jasper Peters, advised in an interview [37] to first rebuild the desktop build from reusable components with flexible sizes, and then add breakpoints at Framer's standard widths 1920, 1440, 810 and 390, with the method of this report. Four changes are Musts (section 5, recommendations 5 to 8):
- add the site's own fonts before the desktop build;
- give the run one safe way to start again, so no agent can remove the desktop breakpoint;
- show a tablet or phone version on the page when only a decoration, such as a line or an icon, is missing;
- give unfinished rows their own status.

## 1. Introduction: Assumption and hypothesis

**Why this test?** The designer wants three breakpoints. Building each one from scratch is too slow.

**What can be found in the report:** This report covers the research, the prototype and its tests in Framer. The prototype was improved over 26 tests on the Towmotive and zeppelin-cat home pages, followed by a final check of the success criteria (test 27) and two repeats of the last run (tests 28 and 29). Section 3 describes the tests. Sections 4 to 6 give the limitations, the next steps and the conclusion. Section 7 is the assessment form for the expert.

**Learning outcomes:** the report is evidence for Analysis, Advise, Realise and Manage & Control, at level S2. Section 7 lists them in full, for the expert to assess.

**Hypothesis:** This test was conducted to investigate whether adding tablet and phone as a script-made list of changes on top of the finished desktop build would add both breakpoints of the zeppelin-cat.nl home page in less time than one desktop build of that page (78 minutes [25]), with every built section within 4 px of the live page in height.
- **Why this limit.** Building tablet and phone from scratch means two more desktop-length builds, about 2 hours 40 minutes. The requirement asks that the breakpoints do not make the recreation time much longer. Less than one desktop build means the total time at most doubles, where building from scratch would triple it.
- **The comparison is not fully fair.** The 35, 44 and 40 minutes of tests 26, 28 and 29 are measured. The 2 hours 40 minutes are an estimate, not a measured build at 810 and 390. The two also give different results: the method builds tablet and phone versions linked to the desktop sections, with 4 or 5 of 20 rows left unbuilt, while a build from scratch would give two separate pages with every section built. That is why the limit is set against the measured desktop build of the same site, not against the estimate.
- **Why zeppelin-cat and not Towmotive.** Version 0.1 of this report set the hypothesis for the Towmotive home page, where tests 1 to 17 ran. Test 18 moved to zeppelin-cat on purpose, to see whether the method works beyond the page it was built on. From then on, every full run took place on zeppelin-cat: it had a fresh desktop build on its own branch, while the Towmotive branches held leftovers of earlier tests, and part of the Towmotive capture data was no longer in `Database` (test 20). The hypothesis therefore names the site the evidence comes from.
- **The limit was set after test 26.** The plan of version 0.1 said "much faster" without a number. The limit above was added in version 1.1, after the result was known (section 4).

**Variable under test:** How the extra breakpoints are built.

**Also changed (confounds):** The desktop build (the desktop version the tool already builds in Framer, also called the 1200 build) gets one new rule: it saves a map of which element of the live page became which Framer layer.
- A layer is one item in Framer, such as a text, an image, or a frame that holds other layers.
- **Why the map is needed.** The script measures the live page at tablet and phone width and writes its changes per live-page element, for example "make this heading smaller". To apply a change, it must know which Framer layer is that heading. Without the map, the script can only guess the layer from its place in the page.
- **Why it is listed here.** The new method needs this rule, and the old method (building each breakpoint from scratch) does not. It is a second difference between the two, next to the variable under test, so it is listed here so it is not hidden.

**Success criterion:** Time: each run, from the prompt to the close, takes less than one 1200 build of the same site (78 minutes for zeppelin-cat). The criteria below are checked once more at the end, in test 27 (section 6). Quality is checked in each run:
- Each section is as tall as on the source page at the same width, within 4 px [9]. A section that meets this passes. Tablet and phone sections are taller than desktop on the source too, so each section is compared with the source at that width.
- Every layer is made of Framer's own building blocks, not of custom code.
- The quality checks M3 to M18 (measurable requirements of the project, such as M3 for the font family, listed in [`docs/requirements.md`](../../requirements.md)) fail no more often than they do on the desktop build of the same run [6].
- The report counts how the work is split: how many sections the script (a small program that does fixed steps the same way every time, without AI) handled alone, and how many an AI worker finished (an AI agent that builds one section in Framer by itself).

### Background

Fightclub is building a tool that moves websites from Concrete CMS into Framer. The tool is part of the Concrete-to-Framer migration project (see 39 - Project plan 2.0). The goal is a copy that looks the same, works on every screen size and stays easy to edit.

Lead designer Jasper Peters wished for three screen sizes in every copy: desktop (1200 px), tablet (810 px) and phone (390 px). Today the tool builds desktop only [7]. This research and experiment looks for an easy way to add the other two sizes. They are called breakpoints.

**Scope:** the home pages of towmotive.com and zeppelin-cat.nl, at 810 and 390 px, built on top of an existing 1200 build. Other pages, the CMS (the content system behind the pages) and other widths are out of scope.

Time is the problem. One full desktop build takes about 80 minutes: 80 min 46 s for Towmotive [6] and 78 minutes for zeppelin-cat [25]. Building tablet and phone from scratch would add two more such builds, about 2 hours 40 minutes (an estimate, two times 80 minutes).

## 2. Methodology

### Approach and prototype

The research uses experiments on real captures (saved copies of the live page at one width, with the size and place of every element) of towmotive.com [11] [12] [13], plus Framer's own documentation [1] [2] [3]. From that research a prototype is built. It is improved in short tests: each test changes one part of the tool, runs it in Framer on its own branch (a separate copy of the Framer project, so the test does not touch the main project), and measures every built section against the live page at the same width.

The tool went through 26 tests between 25 November and 2 December, followed by a check of the success criteria (test 27) and two repeats of the last run (tests 28 and 29, 4 December). Section 3, "Iterative improvement", groups them into five milestones. A milestone is a clear step forward on one measure, which later tests did not lose. Each milestone has four parts:
- **Tests and measure**: why each test was done and how, and the measure before and after.
- **What changed**: only the changes that moved the measure, with the test they came from.
- Two pictures: one thing that went well and one thing that went wrong.
- **Findings and recommendations**: the most important ones of the milestone, with what was done with them.

**Baseline:** the existing desktop build of the same site and project: 80 min 46 s for Towmotive [6] and 78 minutes for zeppelin-cat [25]. Each test starts from a desktop build that already exists, so the desktop build is not run again in each test.

**Comparable?** Within a run: the same site, the same Framer project and the same skills (the written instructions the agents follow). Each run uses a new Framer branch. The only differences are the variable under test and the map rule above.

**Number of runs:** the plan asked for 3 test runs, each starting with a fresh desktop build, after a short trial run that is not part of the verdict. Three runs went from start to close without stopping (test 26 and its repeats, tests 28 and 29), each on a new branch of the same existing desktop build, not a fresh one. Section 4 gives the reasons.

| DOT strategy | Method | Question | Application and evidence |
| --- | --- | --- | --- |
| Lab | Experiments on real captures, then a prototype test | Do the tablet and phone pages differ from desktop in a way a script can express? Does the prototype build them faster and well? | Experiments done (see below), data in `research/`. Prototype built and tested in 26 tests, grouped into five milestones (section 3), a final check of the result (test 27), and two repeats of the last run (tests 28 and 29). |
| Library | Reading Framer documentation and lessons | How does Framer store breakpoints? Which widths? What can a replica (the linked tablet or phone copy of a desktop section, which stores only what differs) change? | Done. Sources in Appendix E. |
| Field | Expert interview | Is the approach sound and the result good enough for designers? | Done: one interview with a Framer expert, who saw the results of the tests. Summary in section 5 and [37]. |

**Triangulation:** The experiments, the Framer documentation and the expert agree that a replica can hold the tablet and phone versions of a section. The tests and the expert also agree on the limit: the 1200 build. The tests found layers missing from it (section 6), and the expert found loose layers where components (reusable blocks in Framer, such as a card) belong, and fixed sizes where "fill" (take the full width of the parent) belongs [37].

DOT framework: ictresearchmethods.nl.

### Analysis of the research

This part explains the solution. Numbers in square brackets point to the references in Appendix E.

#### What will be built

A script reads the finished desktop build and the captured tablet and phone pages. It finds what differs and writes a list of changes. A program (a short piece of code an agent runs inside Framer) applies the list. Sections the list cannot describe go to an AI worker, which builds them.

#### How it works

1. **Capture.** The existing capture tool saves the live page at 810 px and at 390 px. It takes about 13 seconds per size. No code change. Today it saves one width per run [10], so it is run twice more.
2. **Plan.** The existing plan script turns each capture into layout values: width, height, spacing, direction [8].
3. **Match.** Each element has a stable address in the page, called a selector. The script uses it to find the same element at every size.
4. **Compare.** For each element, the script compares the desktop values with the tablet or phone values. Only the differences go into the list. Each difference points to a Framer layer through the saved map.
5. **Apply.** In Framer, the tablet and phone versions of a section are replicas of its desktop version [1]. A program applies the list to each replica.
6. **Fall back.** A replica cannot add, remove or move a layer [1]. If a section needs that, the script marks it needs-worker, so an AI worker builds it. A section the list covers in full is patchable.
7. **Check.** The existing quality checks compare each section with the source screenshot at that size [9].

#### Alternatives compared

The pipeline is all steps of the tool, from capture to the finished Framer page.

| Approach | Time for 810 and 390 | Can a script start and check it | Content edits | Decision |
| --- | --- | --- | --- | --- |
| Run the whole pipeline per width | About 2 hours 40 minutes, estimated from 80 minutes per width [6] | Yes | Made once per width | Rejected: too slow |
| Let AI workers rebuild each width | Not measured, slower than a script | Only the check | Made once per width | Rejected: slow, and edits made three times |
| Let Framer's own AI agent make the breakpoints [5] | Not measured | No: no way to start it from a script is described | Made once, in the editor | Rejected for this version |
| Edit list on replicas (chosen) | 35, 44 and 40 minutes (tests 26, 28 and 29) [33] [35] [36] | Yes | Made once: replicas follow the primary [1] | Chosen |

## 3. Iterative improvement

Tests 1 to 26 are grouped into five milestones, as described in section 2 ("Approach and prototype"). Test 27 checks the result of test 26, and tests 28 and 29 repeat it (milestone 5 and section 6).

The tests are numbered 1 to 29 in time order, starting from the trial run. "Test 3, recommendation 2" means recommendation 2 of test 3. Every test is written out in full in Appendix D, "Test log" ([test-log.md](test-log.md)). Appendix B shows which test tested what.

The table below sums up the five milestones. Read each line of the table from left to right: what became possible, which steps of the method were improved, and the result before and after. The steps are the ones in "How it works" (section 2), plus the page step, which puts the sections together on the page. A row is one section at one width, such as section 03 at 390.

| Milestone | Dates | What became possible | Steps improved | Before | After |
| --- | --- | --- | --- | --- | --- |
| 1 | 25 to 26 Nov | A tablet or phone version can be a replica of the desktop section. | Plan, Compare | None, this was the first test | One Towmotive section passes at phone width as a replica |
| 2 | 26 Nov | The script's list of changes covers most sections by itself. | Match, Compare, Apply | 3 of 11 Towmotive sections handled by the script alone, at both widths | 5 at tablet, 4 at phone |
| 3 | 27 Nov | AI agents measure their own work and redo it until it fits. | Compare, Apply, Check | Haiku (a small, cheap AI model) built 0 passing rows alone | 4 of the 4 rows it tried |
| 4 | 27 Nov to 1 Dec | On a second site (zeppelin-cat.nl), more than twice as many rows get built. | Match, Apply, Fall back | AI workers built 8 of the 20 rows | 18 of 20 |
| 5 | 1 to 2 Dec | The whole page, put together, passes the check against the live page at tablet and phone width. Section 03 (and from test 26 on also section 01) still shows its desktop version. | Compare, Check, Page | The page check (all sections on the assembled page, against the live page) fails for every section | Passes at both widths for the built sections. Sections 01 and 03 are not built, so the check marks the page incomplete |

### Milestone 1: a replica can be a breakpoint (25 to 26 November)

**Tests and measure.**
- **Test 1.** Why: to find out whether a replica of a desktop section can take all the changes a phone version needs. How: Claude built one Towmotive section at 390 as a replica, on its own branch. A small script compared the desktop and phone layout plans. What the script missed was fixed by hand.
- **Test 2.** Why: to see whether a better script could replace the hand fixes (edits made by hand, which the script did not write) of test 1. How: Claude built the same section again with a new script, which also compares fonts and marks a section patchable or needs-worker.
- Measure: the section passed in both tests, and the hand fixes went from 4 to 1 [14] [16]. It held: the section passed in every later test that built it.

**What changed.**
- A new script, [`responsive-patch.mjs`](../../../scripts/digest/responsive-patch.mjs), writes the edit list (one entry per layer, such as "heading: font size 56 px becomes 32 px"). It also compares font size and line height, and marks a section patchable or needs-worker (test 1, recommendation 1).
- The layout plan got a rule for phone and tablet: a one-line layer as wide as its parent (the frame around it) is set to fill (test 1, recommendation 3).

| Went well: section 03 at 390 in test 2, from the edit list alone apart from one hand fix | |
| --- | --- |
| ![Section 03 at 390 in Framer, test 2](evidence/spike-2/framer-390-section-03.jpg) | ![Section 03 at 390 on the live page](evidence/run-2/03-390-live.jpg) |

| Went wrong: the first list item is cut off in Framer, while it wraps on the live page | |
| --- | --- |
| ![List card of section 03 at 390 in Framer, test 2](evidence/spike-2/list-row-framer.jpg) | ![List card of section 03 at 390 on the live page](evidence/spike-2/list-row-live.jpg) |

**Findings and recommendations.**

**Finding 1.** A replica plus an edit list can make a 390 section. Before test 1 it was not known whether a replica could take all the changes.

**Finding 2.** The layout plan alone misses fonts and text styles. Font sizes were not in it, and a text style preset (a saved text style, such as "Heading 1") blocked font changes on the replica.
- Test 1, recommendation 1 (compare fonts): carried out in `responsive-patch.mjs`.
- Test 1, recommendation 2 (remove the preset on the replica): carried out in `breakpoints.mjs` before test 5.

**Finding 3.** The edit list only holds what differs between the two plans. A fault in the 1200 build that both plans share is not in it, such as a list row set to hug its text (be only as wide as its content), so at 390 the text is cut off instead of wrapping.
- Test 2, recommendation 1 (fix it in the 1200 build, or check the plan against the built layers): left for a later version (Appendix C, recommendation 20).

**Finding 4.** One section is fast: about 1 minute of Framer work, against 15 minutes to build it at 1200 [6] [14]. For this one section, it shows that the approach is faster than recreating all the layers.

### Milestone 2: the edit list covers most sections (26 November)

**Tests and measure.**
- **Test 3.** Why: to see how far the method gets on a whole page. How: a Cursor agent (an agent of the Cursor code editor) built all 11 Towmotive sections at 810 and 390 from a step-by-step prompt (the written request given to the agent). It first built the sections the script could handle, then the rest with at most one hand fix each.
- **Test 4.** Why: to try three script fixes (improvements to the script) for the failures of test 3 before another full run. How: Claude ran the fixes on two sections that had failed in test 3.
- **Test 5.** Why: to see whether an agent can work from the written skill and one driver script (a script that runs every step that does not need Framer), without a step-by-step prompt. How: a Cursor agent got a three-line prompt and built the page.
- **Test 6.** Why: to find out why sections in test 5 grew far too tall, before changing the script again. How: a Cursor agent listed every layer of two replicas next to its desktop original, without editing anything.
- **Test 7.** Why: to check the fixes that tests 5 and 6 led to. How: Claude built one section that had failed in test 5 again, with no hand fixes.
- Measure: the sections the script could handle alone went from 3 of 11 to 5 at 810 and 4 at 390 [18]. In test 5 an agent built 8 rows from the skill and the driver script alone, in about 15 minutes. 4 of them passed [19]. It held: every later program contains these fixes.

**What changed.**
- **The position walk** finds a layer by its place when its name has no capture id (the code the capture gives each element, such as `n-000123`). The **grid and stack switch** lets the edit list turn a grid (layers in rows and columns) into a stack (layers in one row or one column) and back. The **overflow sweep** gives every layer that is wider than its parent the parent's width, and runs last (test 3, recommendations 1, 3 and 4).
- **The script finds the matching section by its selector.** To compare a 1200 section with its 810 or 390 version, the script must know which sections belong together, by selector (section 2, step 3). In test 3 the prompt told the agent to find sections this way, and it worked. When the script took over that step, it paired sections by file name instead. The capture gives out file names anew each time, so from section 03 on the script compared sections that did not belong together. The agent noticed and rebuilt the programs by hand. Now the script pairs sections by selector again, so the right sections are compared without a hand fix (test 5, recommendation 1).
- **The width goes on the button frame**, not on its label. The label was set to fill a button frame that hugs its content, so neither had a width, and the label wrapped one letter per line. That made sections hundreds of pixels too tall (test 6, recommendation 1).

| Went well: section 10 at 390 after the button fix, with no hand fix | |
| --- | --- |
| ![Section 10 at 390 in Framer after the fixes](evidence/fix-10-390/10-390-framer.jpg) | ![Section 10 at 390 on the live page](evidence/run-2/10-390-live.jpg) |

| Went wrong: section 09 at 390 after the three script fixes. The heading fits, but it is centred where the live page aligns it left, and the section stays too tall | |
| --- | --- |
| ![Section 09 at 390 after the fixes](evidence/fix-test/09-390-after-fixes.jpg) | ![Section 09 at 390 on the live page](evidence/run-1/09-390-live.jpg) |

**Findings and recommendations.**

**Finding 1.** The method works when the agent finds the layers. Many layers of the 1200 build had names without a capture id, so the agent could not find them and their edits were lost (test 3, finding 2).
- Test 3, recommendation 1 (position walk): carried out in the script.
- Test 3, recommendation 2 (name every 1200 layer after its capture id): carried out in `BUILDER.md`. No test used a 1200 build made with this rule, so it is untested.

**Finding 2.** The driver script is `breakpoints.mjs`. A new skill, `BREAKPOINTS.md`, explains the method (test 4, recommendations 3 and 4).

**Finding 3.** A run of all sections at once still failed on most rows: test 5 passed 3 of 11 sections at 810 and 1 at 390 [19]. That led to the narrower goal of milestone 3.

### Milestone 3: agents measure and repeat their work (27 November)

**Goal for these tests.** After test 11 the goal was narrowed from all 22 rows to this: Haiku builds 2 sections alone, within 4 px, with no site-specific rules. Reason: tests 3 and 5 failed on most rows. The two sections were taken from those the script could handle. So the goal shows whether a small model can follow the skill, not how many sections of a page need a worker. The number of sections, 2, was chosen arbitrarily.

**Tests and measure.**
- **Test 8.** Why: to see which hand fixes the improved script still needs on a hard section. How: Claude built one section at both widths with the breakpoint skill.
- **Test 9.** Why: to see whether Haiku can follow the skill, and whether looking at screenshots is enough to judge a section. How: Haiku built one section and answered yes/no questions about each screenshot.
- **Test 10.** Why: to learn why a replica cannot add, remove or move a layer, and what to do instead. How: a Sonnet agent (Claude's mid-size model) read Framer's documentation and hid one layer on a replica.
- **Test 11.** Why: to test a fix loop with a stop rule, so the agent keeps fixing a row, but not forever. How: Haiku built one section with the loop.
- **Test 12.** Why: to try the new measured check (a script that measures a built section against the live page) while it was being built. How: Claude ran it on two sections at 810.
- **Test 13.** Why: to test the goal of this milestone. How: Haiku built two sections at both widths, with the skill as its only guide. The prompt gave no steps and no Framer facts.
- **Test 14.** Why: to see whether the agent's own measurements can be trusted. How: Claude took new pictures of Haiku's four rows and measured them again.
- **Test 15.** Why: to see whether the skill works for an agent outside this work. How: another agent built one section at both widths from the skill.
- **Test 16.** Why: to find out whether screenshots can stay out of the agent's context (everything it holds in mind at once, which has a limit), to save cost. How: Claude ran a Framer program that returned only text.
- **Test 17.** Why: to test the new run scripts (a coordinator agent that starts the workers and closes the run, the workers, a state file that records the status of each row, and a verify step that measures every built row again at the end) without using Framer. How: Claude ran them outside Framer, on saved copies of Haiku's four rows.
- Measure: rows that Haiku built alone and that passed a measured check went from 0 to 4 of 4, in 8 minutes [21]. A second measurement gave the same heights (test 14), and another agent passed its section at both widths with the same skill [23]. It held: every later run used the measured check and the verify step.

**What changed.**
- **A measured check**, `bp-check.mjs`. It measures the height of the section and of up to 8 blocks inside it, and makes a side-by-side image. Before, the agent could not read a height in Framer (test 9, recommendation 2; test 8, recommendation 2; test 11, recommendation 1). It brought back the height measuring of test 3, done by hand from screenshots, which the skill had lost.
- **A fix loop with a stop rule**: up to 2 fix-and-check cycles per approach and 3 approaches per row, then hand the row to a worker. Before, the agent stopped after one try (test 9, recommendation 1).
- **A table of known errors** in the skill: what the agent sees, why, and what to do (test 8, recommendation 4).
- **One program per section and width**, with the hand fixes written in it. Every result can be run again (test 8, recommendation 5; test 11, recommendation 3).
- **Edit list fixes.** A layer that fills its parent on the live page gets "fill", not a copied width. A structure difference (a layer that sits in a different place on the live page than in the 1200 build) blocks only the edits that would move that layer. "Fill" is never put inside a parent that hugs its content (test 8, recommendation 3; test 11, recommendation 2; test 6, recommendation 2).

| Went well: section 03 at 390, built by Haiku alone after 4 fix cycles | |
| --- | --- |
| ![Section 03 at 390 in Framer](evidence/haiku-03-08/03-390-framer.jpg) | ![Section 03 at 390 on the live page](evidence/run-2/03-390-live.jpg) |

| Went wrong: section 07 at 810 passed the height check, but the heading is centred where the live page aligns it left (live left, Framer right) |
| --- |
| ![Section 07 at 810, live left, Framer right](evidence/section-07/07-810-compare.png) |

**Findings and recommendations.**

**Finding 1.** A height check on the whole section can hide errors. In test 8 one card was too tall and one too short, and the total still passed. In test 15 the height passed with the wrong alignment.
- Test 8, recommendations 1 and 2 (visual questions on every row, and block checks): carried out.
- Test 15, recommendation 1 (a seventh visual question, on alignment): carried out in `BREAKPOINT-WORKER.md`.

**Finding 2.** No tool can work around the replica rule of section 2 (step 6). Layers that only 810 or 390 needs must be created in the 1200 version, but hidden (test 10, finding 1).
- Test 10, recommendation 2 (build them in the 1200 version, but hidden): carried out in test 20 (milestone 4).

**Finding 3.** The goal was met on the two easiest sections. Both had passed at 810 before. How many sections of a page need a worker was still unknown.

**Finding 4.** A Framer screenshot always reaches the agent as an image, which costs many tokens (the units of text an AI reads and writes, which set its cost), even from a program that returns only text (test 16).
- Test 16, recommendation 1 (save screenshots as files): carried out for the whole pipeline in milestone 5.

**Finding 5.** One agent cannot do a whole page. Haiku used about 203,000 tokens for 4 rows (test 13, finding 2).
- Test 13, recommendation 2 (a coordinator with one worker per section, at most 6 at once, and one state file per run): carried out in the skills and tested outside Framer in test 17.

**Finding 6.** A second measurement gives the same heights (test 14). So a run can check its own work.
- Test 14, recommendation 1 (a verify step at the end of every run): carried out in `BREAKPOINTS.md` and `bp-check.mjs`.

### Milestone 4: built rows double on a second site (27 November to 1 December)

**Tests and measure.**
- **Test 18.** Why: to see whether the method works beyond the Towmotive page it was built on, and to run the whole pipeline at once. How: a Cursor agent captured zeppelin-cat.nl, built the 1200 version, and then built the 810 and 390 versions with workers running side by side.
- **Test 19.** Why: to find how an agent can put the section replicas together into the page's tablet and phone breakpoints. How: Claude tried one Framer program, then turned it into a script.
- **Test 20.** Why: to fix the two biggest blockers of test 18. One structure difference blocked a whole section, and layers that only tablet or phone shows could not be added. How: Claude changed the scripts, and Sonnet agents ran each row's program as the script wrote it, with no hand fixes.
- **Test 21.** Why: to see whether the fixes of test 20 hold in a full run with workers. How: a Cursor agent ran the breakpoint skill on a branch with the old 810 and 390 versions removed.
- Measure: zeppelin-cat has 10 sections, so 20 rows. The AI workers built 8 of them in test 18 [25] and 18 in test 21 [28]. Their hand fixes per built row went from 10 to 5. Rows the script built with no worker at all went from 0 to 5 (test 20) [27].
- The breakpoint work of test 21 took 35 minutes for 18 built rows, until the last section was done, against 78 minutes for the 1200 build. With the final checks, the run closed (every row marked built or needs-worker) after 63 minutes [25] [28].
- Rows built per run from then on. The gain held. Tests 26 and 29 built 16, because one section was judged more strictly (test 26, finding 5). Test 28 built 15, because section 10 at 390 also stayed needs-worker (test 28, finding 3):

| Run | Rows built | Sections not built |
| --- | --- | --- |
| Test 21, 1 December [28] | 18 of 20 | 10 |
| Test 25, 1 December [32] | 18 of 20 | 03 |
| Test 26, 2 December [33] | 16 of 20 | 01 and 03 |
| Test 28, 4 December [35] | 15 of 20 | 01 and 03, and 10 at 390 |
| Test 29, 4 December [36] | 16 of 20 | 01 and 03 |

**What changed.**
- **Block only the layers a structure difference touches**, and apply the rest of the edit list. Before, one difference marked the whole section needs-worker. On zeppelin-cat that was every section (test 18, recommendation 1).
- **Extra layers.** A new script, `bp-extra.mjs`, finds the layers that only 810 or 390 shows. The run program builds them in the 1200 version, but hidden, and shows them on the replica (test 10, recommendation 2).
- **The script finds the capture id anywhere in a layer name**, not only at the start. Before, it found 0 of the 50 layers of one section (test 18, recommendation 3).

| Went well: section 01 at 390, built by the script alone with 5 extra layers (live left, Framer right) |
| --- |
| ![Section 01 at 390, live left, Framer right](evidence/layer-fixes/round-1/390/01-390-compare.png) |

| Went wrong: section 06 at 810 passed every check, but the heading font is wrong and the card icons are missing (live left, Framer right) |
| --- |
| ![Section 06 at 810, live left, Framer right](evidence/full-run-zeppelin-2026-11-27/810/06-810-verify-compare.png) |

**Findings and recommendations.**

**Finding 1.** The method works on a second site. On zeppelin-cat every section first needed a worker. The first two changes above made 18 rows patchable, and the workers built them.
- Test 18, recommendation 1, and test 10, recommendation 2: carried out (see "What changed").

**Finding 2.** The checks pass rows with visible errors: the wrong font, missing icons and an off-centre label (test 18, finding 4). The font comes from the 1200 build, which used Inter (a standard font, wider than the site's own) because the site's fonts were not in the Framer project. Many of the remaining hand fixes are for that wider font (test 21, finding 2).
- Test 18, recommendation 4 (more visual questions, and M3 to M18 on every row): left for a later version (Appendix C, recommendation 9).
- Adding the site's fonts before the 1200 build: a Must for the next version (section 5, recommendation 5).

**Finding 3.** Icons, lines and decorations are not in the edit list (test 20, finding 5), and an extra layer is built once and never updated (test 20, finding 6).
- Test 20, recommendations 3 and 4: left for a later version (Appendix C, recommendations 10 and 14).

**Finding 4.** When a worker lost its connection, its unfinished row was closed as needs-worker, the same as a row the method cannot build (test 18, finding 6).
- Test 18, recommendation 5 (an unfinished-row status): a Must for the next version (section 5, recommendation 8).

**Finding 5.** Section 10 was never built. Its program took a screenshot of a line 672 px wide and 1 px tall. Framer refused the image ("Invalid Image"), and the agent stopped three times (test 21, finding 4; test 23, finding 2). Solved in milestone 5.

**Finding 6.** A page program now adds the Tablet and Phone breakpoints to the page and shows each section on its replica (test 19). In test 21 the page step ran for the first time, and the page was wrong. Each section kept its 1200 height, so replicas overflowed or left gaps (test 21, finding 5). Solved in milestone 5.

### Milestone 5: the page check passes for the built sections (1 to 2 December)

**Scope change (1 December):** from here the tests aim at the assembled page, not at single rows. Reason: after every section on the page was set to the height of its content (height auto), the page check still failed every section at both widths.

**Goal change (1 December):** from here on no Framer program takes a screenshot. Every picture and size of Framer work comes from the published branch preview (a copy of the branch published at a private web address), opened in Playwright (a tool that opens a web page in a browser under program control, to measure it and save pictures). Reason: Framer screenshots were too big for the agent to read, and stopped every section 10 worker. Publishing is allowed for the branch preview only, never for the staging site or the live site.

**Tests and measure.**
- **Test 22.** Why: to find why the page check failed every section after test 21. How: Claude compared two proposed causes, fixed the scripts, and ran three rows and the page step again on a scratch branch (a spare copy of the run branch, the branch the run builds on). A separate agent reviewed the code.
- **Test 23.** Why: to get section 10 built, which no run had built. How: Claude changed two scripts and tested them outside Framer, then a Cursor agent ran the skill.
- **Test 24.** Why: to end the screenshot errors that stopped the section 10 workers. How: Claude made every picture and size come from the published branch preview, opened in Playwright, and tested it on section 10 and on the page.
- **Test 25.** Why: to see whether tests 22 to 24 work together in a Cursor run. How: a Cursor agent rebuilt only section 10, then verified every row and ran the page step on the published preview.
- **Test 26.** Why: to check that a run from a clean start, without leftovers of earlier runs, gives the same result. How: a Cursor agent made a new branch from the 1200 build and ran the whole breakpoint skill in one go.
- Measure: the page check of zeppelin-cat went from failing every section at both widths to passing for the built sections at both widths, with the page not yet complete [30] [32]. The check passes when each measured section is within 4 px of its live slot. It marks the page incomplete while a section is not built: in test 26 that was sections 01 and 03. Every measured built section is within 0.6 px of its live slot (the space the section takes on the live page, up to the next section) on the published page. The page is about 238 px short at both widths. All of it is section 03: the page shows its 1200 version, 818 px tall, where its live slot is 1056 px. No built section failed the page check [33].
- Section 10 went from never built on the run branch to built at both widths, in one cycle each [32].
- It held. Test 26 built the breakpoints from a new branch in one go, in 35 minutes, of which the workers took 17, and the page check passed again for the built sections at both widths. The page is not yet complete: two sections stayed on their 1200 versions [33]. Two repeats, tests 28 and 29, gave the same result in 44 and 40 minutes, with one difference: in test 28 section 10 at 390 also kept its 1200 version, so the page was 535 px short at 390 [35] [36].

**What changed.**
- **Change the page and measure it in two separate programs.** In one program, Framer returned the layout from before the changes, so every section read its 1200 height (test 22, recommendation 1).
- **Slots.** The space between sections is given to one neighbour, as inner space (padding) of its replica, and each section is checked against its live slot. Without this the page was 528 px short (test 22, recommendation 2).
- **A stricter page check.** A page that was not measured fails, every section Framer shows is checked, and a row is built again when its live height has changed (test 22, recommendation 3).
- **Section 10 layout.** A wrapper (a frame whose only job is to hold other layers) the same size as the one layer it holds is removed at every width, and text that is one line on the live page is set to hug its words (test 23).
- **Playwright on the published preview.** A new script, `preview.mjs`, measures and pictures the published branch preview and saves the images as files. No Framer program takes a screenshot. A rule in every skill, an always-on Cursor rule and a hook (a rule in the agent's software that blocks an action before it runs) enforce it (test 24, findings 1 and 2).

| Went well: the page at 810 on the published preview, live left and Framer right. Every section except 03 sits in its live slot |
| --- |
| ![Page at 810, live left, Framer right](evidence/preview-run/page-810-compare.png) |

| Went wrong: section 03 at 810. The heights match, but the heading and intro above the cards are missing (live left, Framer right) |
| --- |
| ![Section 03 at 810, live left, Framer right](evidence/preview-run/810/03-810-verify-compare.png) |

**Findings and recommendations.**

**Finding 1.** The published page can differ from the canvas (Framer's editing area). A heading that the canvas cut off wraps onto a second line for a visitor. The check now measures what a visitor sees (test 24, finding 3).

**Finding 2.** Section 03 cannot be finished as a replica. In the 1200 build its intro is a separate layer outside the cards component, so a replica of the component cannot include it (test 22, finding 4). In tests 26, 28 and 29 the worker matched the height of the cards anyway, by giving each card's text column 380 to 420 px of empty space on the right at 810 (the script proposed 443 to 480 px) (test 28, finding 4 [35]; test 29, finding 4 [36]).
- Test 22, recommendation 5 (build the intro into the section component): a check for the rebuild (section 5, "Checks for the rebuild").

**Finding 3.** Section 01 is not measured. Its program hides the layer the check uses to find the section (test 25, finding 4). In test 26 the worker kept that layer visible at 1 px, so the measured check measured 01. The page check still skipped it [33].
- Test 25, recommendation 1: left for a later version (Appendix C, recommendation 11).

**Finding 4.** Section 10 still needed one hand fix, on 12 extra layers built in an earlier run with the old fixed width (test 25, finding 1). See milestone 4, finding 3.

**Finding 5.** The hook was tested in Claude Code only. In the Cursor runs no agent tried a screenshot, so it is not known whether Cursor runs the hook (test 24, finding 2; test 25, finding 7).
- Test 24, recommendation 1: carried out for Claude Code. For Cursor the test is left for a later version (Appendix C, recommendation 12).

**Finding 6.** The scratch branch had an older copy of section 08, so a failure was predicted that the run branch did not have (test 25, finding 6).
- Test 25, recommendation 2 (a new scratch branch before each test): left for a later version (Appendix C, recommendation 19).

**Finding 7.** The no-screenshot change touched the program of every row. Building every built row again only for that would waste a run (test 24, finding 4).
- Test 24, recommendation 2 (build a row again only when its edit list or live height changes): carried out. Test 25 built only section 10 again.

**Finding 8.** When a row is needs-worker, the page shows its 1200 version, even if the replica is good. In test 26 the section 03 replicas were stacked and matched the live height, but the page showed the side-by-side 1200 version (test 26, finding 4).
- Test 26, recommendation 2 (show the replica when only a layer is missing): a Must for the next version, narrowed to missing decorations such as lines and icons (section 5, recommendation 7).

**Finding 9.** The extra layers can hide a gap in the 1200 build. The header's phone number and logo were missing from the 1200 build, and `bp-extra.mjs` built them in hidden (test 26, finding 3).
- Test 26, recommendation 1 (report such a layer as a fault of the 1200 build): a check for the rebuild (section 5, "Checks for the rebuild").

## 4. Limitations

- **Three full runs, on another site, from one existing 1200 build.** The plan asked for 3 full runs of the Towmotive home page, each from a fresh 1200 build. Tests 26, 28 and 29 went from start to close without stopping, on zeppelin-cat.nl, each from a new branch of the same 1200 build of 27 November. So the runs show that the breakpoint step repeats, not that a new 1200 build gives the same result. In test 21 the page check passed only at the end of a chain of runs and fixes on that branch (tests 21 to 25). The Towmotive tests built parts of the page, on branches with leftovers from earlier tests.
- **The time limit was set after the result, against an estimate, and time is not measured the same way in every test.** The hypothesis of version 0.1 said "much faster" without a number. The limit of section 1 was added after test 26. Building 810 and 390 from scratch was never measured, so the 2 hours 40 minutes are an estimate, and they would give a different result (section 1). Only the full runs from test 26 on were timed from the prompt to the close. Test 21 was timed from the start of its breakpoint work. Test 18 took 65 hours from start to close, mostly waiting after connection failures (test 18, finding 6). Times in tests 1 and 2 and some other tests come from the session log, not from a controlled measurement.
- **The checks miss some errors, and the height can be met in the wrong way.** The main check is the section height within 4 px, plus seven yes/no visual questions. They miss font, icon and alignment errors (milestone 4, finding 2). The workers also met the height by making text smaller, or, in section 03, by narrowing the text column with empty space on the right (milestone 5, finding 2; test 27, finding 3). A row that passes the height check is therefore not always right. M1 to M18 were scored only afterwards, read-only: on the 8 rows of test 18 [26] and on the 16 rows of test 26 (test 27) [34]. Several were not measured, and no run checks them itself.
- **Content differences.** The method assumed that tablet and phone differ from desktop only in size and position. Both sites have content that exists only at 810 or 390, such as the header items of zeppelin-cat and the progress bar of its deal slider. That part of the assumption is not true.
- **The method and the models changed between tests.** That was the point of the iterations, but results of different tests cannot be compared as runs of one tool. The tests were run by a Cursor agent, Claude, Haiku, Sonnet and grok-4.7 (the model of the later Cursor runs), and some results may depend on the model. The field evidence, too, is narrow: one interview with one expert, the lead designer who also asked for the breakpoints [37].

## 5. Recommendations

These are the next steps, from this point on. Recommendations 1 to 4 look one level above the tool: they are the ways of working that worked across the 29 tests, and they are recommended for the next features of the tool. Recommendations 5 to 8 are the Must changes to the tool itself, in order of priority. Two faults that the rebuild may solve are checks for the rebuild, not separate tasks. The Should and Could changes, left for a later version, are in Appendix C. The fixes that were carried out are in Appendix A.

**What the expert advised.** Jasper Peters, lead designer at Fightclub and Framer expert, looked at the Framer branches of the tests and the built pages in one interview [37]:
- The breakpoint prototype works, with small errors, for example in the header (milestone 5, finding 9).
- The 1200 build has too many loose layers, nested too deeply. A card belongs in a component, with the button as a component inside it. This matches section 03, whose intro sits outside its component (milestone 5, finding 2).
- No fixed widths or heights: components should use "fill" or a position relative to their parent.
- Breakpoints come last, at Framer's standard widths 1920, 1440, 810 and 390: first the components, then the pages, then the breakpoints.
- The client's fonts must be in the project, uploaded by hand when they cannot be imported. This matches the Inter problem (milestone 4, finding 2).

**Overall direction (first priority)**

| Recommendation | Evidence | Effort (estimate) | Success measure |
| --- | --- | --- | --- |
| Rebuild the 1200 build from components, small to large (button, card, slider, section), with "fill" instead of fixed widths and heights. Then add the breakpoints at Framer's standard widths 1920, 1440, 810 and 390, with the method of this report. | The expert interview [37]. Section 03 is blocked by an intro outside its component (milestone 5, finding 2), and the layers missing from the 1200 build limit every run (milestone 3, finding 2). | Large: a new implementation round, possibly starting in two weeks, with help from colleagues | A full run on the component-based build reaches all sections at every width, and the page check passes with no section marked not built. |

This changes the requirement of the document details: four widths instead of 1200, 810 and 390. The order of the work below is to be agreed with Jasper Peters at the start of the next implementation round. The column "When" says when a Must change is made: all four can be made now, on the current tool.

**Checks for the rebuild.** Two faults of the current 1200 build may be solved by the rebuild itself. They are not separate tasks, but checks that the rebuild must pass:
- **Section 03 has its intro.** Today the heading and intro of section 03 sit outside the cards component, so a replica cannot include them, and the space around them is white where the live page is dark (milestone 5, finding 2; test 22, finding 4 [30]; test 25, finding 3 [32]). Check: section 03 is built at 810 and 390, with its heading and intro, and the page is within 4 px of live at both widths.
- **The header is complete at 1200.** Today the 1200 header lacks the phone number and the logo, and `bp-extra.mjs` built them in hidden (milestone 5, finding 9; [picture](evidence/bp2-run/01-1200-framer-header.png); test 26, finding 3 [33]). Check: the 1200 header shows the phone number and the logo, as on the live page. If it does not, `bp-extra.mjs` must report such a layer as a fault of the 1200 build instead of hiding it.

**Ways of working that worked**

| # | What worked | Evidence | Recommendation | Success measure |
| --- | --- | --- | --- | --- |
| 1 | Fixed steps in a script, and the AI agent only for what needs judgement. | With a driver script and a three-line prompt, an agent built 8 rows in about 15 minutes, of which 4 passed (test 5) [19]. After test 20 the script alone built 5 rows with no worker [27]. When a step moved from the prompt into the script without its rule, it broke: matching sections by selector (test 5, finding 2). | For each new feature, first write the steps that always go the same way as a script, and keep the agent for checking and fixing. When a rule works in a prompt, move it into the script with the step. | In the next feature, every step that a script can do is in a script before the first full run. |
| 2 | A measured check instead of the agent's own eye. | Judging by screenshots, Haiku passed no row (test 9). With a measured check and a stop rule it passed 4 of 4 (test 13), and a second measurement gave the same heights (test 14). Height alone still passed rows with the wrong font and missing icons (test 18, finding 4). | Give every step a pass or fail that a script measures, with a stop rule. Add measures for what the height cannot see, such as font, icons and alignment. | No row passes its checks while a visual error is found by hand afterwards. |
| 3 | A fix tested on one or two rows before a full run. | Tests 4, 7 and 24 each tried a fix on one or two rows, and each turned at least one failing row into a passing one [18] [21] [31]. The full runs, by contrast, failed on many causes at once (tests 3, 5 and 18). | Make the small test the standard step: change one thing, test it on one row, and only then run the whole page. | Every full run of the next feature is preceded by a test on one or two rows. |
| 4 | A check of what a visitor sees, separate from the agent that built it. | The published preview showed a heading that wraps for a visitor but not on the canvas (test 24, finding 3). The page check found the page 528 px short, which no single-row check showed (test 22). A second, independent measurement gave the same heights (test 14). | End every run with a check on the published preview, run by a step that did not build the rows, for each section and for the whole page. | Every run ends with a passed or failed check on the published preview. |

**Changes to the tool (Must)**

| # | Priority | When | Effort (estimate) | Finding and evidence | Next change or test | Success measure |
| --- | --- | --- | --- | --- | --- | --- |
| 5 | Must | Now, before the next 1200 build | Small: upload the font files and use them in the text styles | The 1200 build used Inter, because the site's own fonts were missing (milestone 4, finding 2; test 18, finding 5; test 21, finding 2). It causes the most hand fixes: in test 26, 10 of 16 built rows had a font size changed by hand, at least 7 of them away from the live size, to fit the wider Inter font, so M4 fails on the replicas (test 26, finding 2 [33]; test 27, finding 3 [34]). The repeats did the same in 9 rows each. Where a worker in test 29 chose a narrow stand-in font closer to the live font, the live size fitted with no smaller size (test 29, finding 3 [36]). The expert named the client's fonts too [37]. | Add the site's fonts before the 1200 build. When they cannot be imported, ask the client for the font files and upload them to the workspace. | M3 and M4 met on the 1200 build and the replicas, and no hand fix changes a font size to fit the font. |
| 6 | Must | Now | Small: one script and one rule in `BREAKPOINTS.md` | Before tests 21 and 26 the old replicas were deleted on request, which `BREAKPOINTS.md` forbids. In test 26 the agent's own clean-up program read "1200px" as 120 and tried to remove the Desktop breakpoint. Only Framer's refusal kept it (test 21, finding 7 [28]; test 26, finding 6 [33]). In tests 28 and 29 one extra line in the prompt limited the clean-up to 810 and 390 replicas, and Desktop stayed (test 28, finding 2 [35]; test 29, finding 6 [36]). That line is not yet in the skill. | Give the skill one safe way to start again: a script that removes only the 810 and 390 replicas, or a new branch from the 1200 build branch. No agent writes its own clean-up program. | No run deletes a 1200 layer or the Desktop breakpoint. |
| 7 | Must | Now | Small: one rule in the page step | Section 01 of zeppelin-cat was closed needs-worker at 810 and 390 only because the phone icon is missing, so the page shows the 1200 header at both widths (milestone 5, finding 8; test 26, finding 5 [33]). The same happened in tests 28 and 29, and in test 28 section 10 at 390 kept its 1200 footer for missing chevrons, 298 px short (test 28, finding 3 [35]). | Show the replica on the page when a row is needs-worker only for a missing decoration (a line or an icon), its height check passed, and no text is missing. Note the missing decoration. A row that misses text, such as the heading and intro of section 03, keeps its 1200 version: a visitor who misses text loses content, while a 1200 layout that does not fit only looks wrong. | Section 01 shows its replica at 810 and 390 on the published page, with the missing icon noted, and so does a row such as section 10 at 390 in test 28. Section 03 keeps its 1200 version until the rebuild check above passes. |
| 8 | Must | Now | Medium: a new status in the run state and the coordinator | An unfinished row is closed as needs-worker, the same as a row the method cannot build (milestone 4, finding 4). | Give unfinished rows their own status, and start them again in a later session. | No row is closed as needs-worker because of a connection failure. |

## 6. Conclusion

**Answer to the hypothesis: partly supported.** In test 26 (2 December) and its two repeats, tests 28 and 29 (4 December), the tool built the tablet and phone breakpoints of the zeppelin-cat.nl home page in 35, 44 and 40 minutes [33] [35] [36]. All three are below the limit of section 1, one 1200 build of the same site (78 minutes) [25]. Building the two widths from scratch would take about 2 hours 40 minutes, but that is an estimate that would also give a different result (section 1). The result repeats: each run built 15 or 16 of 20 rows, every run left sections 01 and 03 on their 1200 version for the same reasons, and the page check passed for the built sections in every run, with the page not yet complete. So where the method works, it is faster, and it does the same each time. But the height check was met in part through smaller text and, in section 03, empty space on the right, so a built row is not always a right row (section 4). The answer stays at "partly" because two of the ten sections are not built in any run, the height was partly met in the wrong way, and all three runs started from the same existing 1200 build (section 4).

**The three runs.**

| | Test 26 [33] | Test 28 [35] | Test 29 [36] |
| --- | ---: | ---: | ---: |
| Time, prompt to close | 35 min | 44 min | 40 min |
| Workers | 17 min | 19 min | 15 min |
| Rows built, of 20 | 16 | 15 | 16 |
| Rows needs-worker | 01 and 03 at both widths | 01 and 03 at both widths, 10 at 390 | 01 and 03 at both widths |
| Rows sent back by the verify step | 0 | 1 (10 at 390, alignment) | 2 (04 at both widths, a stray line) |
| Hand fix entries per built row | 3.6 | 2.8 | 3.3 |
| Built rows with a font size change | 10 of 16 | 9 of 15 | 9 of 16 |
| Largest height difference, built rows | 0.56 px | 0.56 px | 0.56 px |
| Page short at 810 / 390 | 238 / 238 px | 238 / 535 px | 238 / 238 px |
| Desktop breakpoint safe in the clean-up | No, Framer refused the remove | Yes | Yes |

The longer times of tests 28 and 29 come from the retry after the verify step. The workers took about the same time in all three runs.

**The success criteria of section 1, checked on the result of test 26 (test 27) [34].**

| Criterion | Result |
| --- | --- |
| Time: less than one 1200 build (78 minutes) | Met. The run took 35 minutes, of which the workers took 17. The repeats took 44 and 40 minutes (tests 28 and 29) [35] [36]. |
| Height within 4 px | Met in 16 of 16 built rows. The largest difference is 0.56 px. In at least 7 of them the height was reached by setting a font size away from the live size. The section 03 replicas, which are not among the 16, matched their height by narrowing the text column. The repeats gave the same: every built row within 0.56 px (tests 28 and 29). |
| Framer's own building blocks, no custom code (M2) | Met in 16 of 16 built rows: no code components and no code overrides (code that changes a layer's behaviour). |
| M3 to M18 no worse than on the 1200 build | Partly met. M4 (font size) fails on the replicas, while the 1200 build met it: hand fixes set font sizes away from the live size, mostly smaller, to fit the wider Inter font. M3 and M12 fail on both. Seven checks are not measured, and M6 only in part. |
| Script versus worker | In test 26 the script built 3 of 20 rows with no hand fix. The workers built 13 more with hand fixes. 4 rows stayed needs-worker. |

M2 to M18 were scored on test 26 only. The repeats were compared on time, height, rows built and font changes ("The three runs" above). The unbuilt rows count against the hypothesis: in every run 4 or 5 of 20 rows were not built, which is one reason the answer is "partly".

**What was shown.**
- The method works for most of a page: 9 of the 10 zeppelin-cat sections at 810 and 390 in test 25, and the assembled page matches the live page apart from section 03 [32]. In tests 26 and 29 it was 8 of 10, all except 01 and 03, and in test 28 also not section 10 at 390 [33] [35] [36]. On Towmotive, 13 of the 22 rows passed at least once over tests 1 to 15, but never all in one run. At 810 these are sections 01, 03, 04, 06, 07, 08 and 10, and at 390 sections 01, 03, 04, 07, 08 and 10 (the "Result" line of each test in Appendix D).
- It is fast where it works. On zeppelin-cat the breakpoint work of test 21 took 35 minutes for 18 built rows. Section 10 later took about 4 minutes for both widths, from setup at 15:26 to the end of its worker at 15:30 UTC (test 25) [32]. Test 5 on Towmotive built 8 rows in about 15 minutes, of which 4 passed [19].
- Haiku can build sections alone from the skill: two sections the script could already handle, 03 and 08, at both widths (test 13) [21].
- The script alone now builds part of the page. In test 20 it built 3 of 10 sections at 810 and 2 at 390 with no worker (in test 26, 3 of 20 rows). Before, it built none [27].
- The limit is the 1200 build (milestone 3, finding 2). The tool now builds most of the hidden layers itself. Section 03 is still blocked by its intro (milestone 5, finding 2). Section 01 was closed for its missing phone icon in tests 26, 28 and 29, while test 21 had built it with the same icon missing (test 26, finding 5) [33].
- The checks now measure what a visitor sees, on the published branch preview (milestone 5). This ended the "Invalid Image" stops that kept section 10 from being built [31].
- The page check needs slots and a measurement taken after the change (milestone 5). Without them it failed every section, or passed a wrong page [30].

**The changes that improved the tool most.**
1. **The script fixes of test 4** (overflow sweep, position walk, grid and stack switch). After them, the edit list covered 5 of 11 Towmotive sections at 810 and 4 at 390, against 3 before [18].
2. **Putting the button width on the button frame** (test 6, then test 7). It removed the "one letter per line" labels (milestone 2).
3. **Matching sections by selector again** (test 5, then test 7). Without it, the script compared sections that did not belong together.
4. **The measured check with a fix loop and a stop rule** (tests 9 and 11, then test 12). Before it, the agent could not measure, and it stopped after one try. With it, Haiku passed all 4 of its rows in test 13, and another agent passed both rows in test 15.
5. **One program per section and width, with the hand fixes written in it** (tests 8 and 11). It made every result repeatable. Test 14 and the verify step depend on it.
6. **Blocking only the touched layers, and building extra layers hidden into the 1200 version** (test 20). On zeppelin-cat the built rows went from 8 to 18 of 20, and the hand fixes per row from 10 to 5 [27] [28].
7. **Measuring the published preview with Playwright, with slots for the space between sections** (test 22, then test 24). It made section 10 buildable, and the page check now measures what a visitor sees. The page check passed for the built sections for the first time [30] [31] [32].

**Biggest limitation.** Three runs on one site, all from the same existing 1200 build (section 4). Section 03 is not built, and section 01 was closed for a missing icon.

## 7. Expert validation

Please assess each outcome using the evidence in this document. Refer to specific sections or artefacts. Select Not assessed if there is insufficient evidence.

**Expert:** [Name and role]  
**Date:** [Date]  
**Rating options:** Unsatisfactory / Satisfactory / Good / Outstanding / Not assessed

The descriptions below are copied exactly from Learning outcomes.

### Software

**Analysis-S2**
Analyze software development processes and products in varied environments. Solve problems creatively using basic and advanced concepts independently.

**Rating:** [Expert input]


**Advise-S2**  
Advice for organizing processes and information for new software: adapt to changes, select from limited approaches, tailor solutions to constraints.

**Rating:** [Expert input]  


**Realise-S2**  
Develop and test software components according to specifications, address requirements, handle unpredictability, integrate smoothly with existing ICT infrastructure, select methods to resolve issues.

**Rating:** [Expert input]  


**Manage&Control-S2**  
Simplify: Oversee software development, improve performance, and ensure compatibility with existing systems. Deal with uncertainties when needed.

**Rating:** [Expert input]  


**feedback:** Ik heb je rapport gelezen en de cijfers van test 26 en 27 nagekeken. Het is goed werk. De cijfers kloppen, alle links werken en je bent eerlijk over wat niet goed ging.

Paar zaken om de controleren:

Belangrijk


Doe test 26 nog twee keer. Eén run duurt maar 35 minuten. Je plan noemde drie runs, en dat was dus goed te doen. Nu is “maar één run” de grootste reden voor het antwoord “gedeeltelijk”. Met twee extra runs weet je of het resultaat steeds hetzelfde is.
Zeg eerlijk dat de agents “vals spelen” op de hoogtecheck. Ze maken de letters kleiner, zodat de tekst op evenveel regels past en de hoogte klopt. Bij sectie 03 zetten ze heel veel ruimte rechts om de kolom smal te maken. De hoogte klopt dan, maar de pagina is niet echt goed. Daardoor faalt M4 (lettergrootte) ook. Zet dit in de samenvatting, samen met de fouten in font en iconen.
Maak je hypothese meetbaar. “Veel sneller” zegt niet hoeveel sneller. Je vergelijkt 35 minuten (gemeten) met 2 uur 40 (geschat), en die twee manieren leveren niet hetzelfde op. Noem een grens, of schrijf op dat de vergelijking niet helemaal eerlijk is. De hypothese noemt ook nog Towmotive, maar je bewijs komt van zeppelin-cat. Pas de hypothese aan en leg uit waarom je van site bent gewisseld.


Andere volgorde in je aanbevelingen


Aanbeveling 16 (de juiste fonts toevoegen) moet een Must zijn. Het verkeerde font veroorzaakt de meeste handmatige fixes. Het is ook makkelijk op te lossen, en Jasper zei het ook.
Aanbeveling 24 (veilig opruimen) moet een Must zijn. Een agent probeerde de Desktop-breakpoint te verwijderen. Alleen Framer hield dat tegen. Zoiets mag niet nog een keer gebeuren.
Kijk nog eens naar aanbeveling 7. Bezoekers zien dan sectie 03 zonder titel en intro. Ontbrekende tekst is erger dan een layout die niet past. Leg uit waarom je toch voor deze keuze gaat, of gebruik de regel alleen voor versiering zoals lijnen en iconen.
Aanbeveling 5 en 6 worden misschien vanzelf opgelost door de rebuild. Gebruik ze dan als checks voor de rebuild, en niet als losse taken.


Kleine dingen


Je rapport heeft geen titel bovenaan.
In de samenvatting gebruik je “Haiku van 0 naar 4”. Dat kunnen we niet meer controleren, want de bestanden zijn weg. Gebruik daar liever test 26.
Je noemt “ongeveer 4 uur” en ook “2 uur 40”. Dat lijkt tegenstrijdig (het gaat om drie of twee breedtes). Kies één getal.
“De page check is geslaagd” terwijl de pagina 238 px te kort is. Schrijf liever: “geslaagd voor de gebouwde secties, pagina nog niet compleet”.

## Reflection

**What** I did not ensure that main breakpoint from which the smaller breakpoint were buildt had no inaccuracies compared to the website.

**So what** The smaller breakpoints inherited  the mistakes which means that perfect reconstruction was not possible.

**Now what** In the future I will prepere higher quiality testing material to mitigate sloppy mistakes like mentioned above.

## Appendices

The appendices hold the detail behind sections 3 to 6:
- **Appendix A, Carried out fixes:** every fix made to the tool during the tests, where it lives, and the test that shows it works.
- **Appendix B, Which test tested what:** each test, the milestone it belongs to, and the question it answered.
- **Appendix C, Improvements for a later version:** the Should and Could changes to the tool that are left for a later version.
- **Appendix D, Test log ([test-log.md](test-log.md)):** every test written out in full, in time order, with its setup, what was done, pictures, findings and recommendations.
- **Appendix E, References:** the sources and evidence files that the numbers in square brackets point to.

## Appendix A: Carried out fixes

Every fix that was carried out, with the file it lives in and the test that shows it works.

| Fix | Where | Test that shows it |
| --- | --- | --- |
| Compare font size and line height, and let a one-line box as wide as its parent fill it on phone and tablet. | `responsive-patch.mjs`, `layout-plan.mjs` | Test 2 [16] |
| Remove the text style preset on the replica when the font size changes. | `breakpoints.mjs` | In every program since test 5 [19] |
| Name every 1200 layer after its capture id. | `BUILDER.md` | Not tested: no later 1200 build used it |
| Find layers by position, switch between grid and stack, and sweep for overflow. | `responsive-patch.mjs` | Test 4 [18] |
| One driver script for every step that does not need Framer, a breakpoint skill, and more than one breakpoint per run. | `breakpoints.mjs`, `BREAKPOINTS.md`, `BUILDER.md` | Test 5 [19] |
| Put the button width on the button frame, and match sections by selector. | `responsive-patch.mjs` | Test 7 [21] |
| A measured check with a fix loop and a stop rule. | `bp-check.mjs`, `BREAKPOINT-WORKER.md` | Test 13 [21] |
| Seven visual questions on every row, including text alignment, and a table of known errors. | `BREAKPOINT-WORKER.md`, `BREAKPOINTS.md` | Test 11, six questions [21]; test 18, seven questions [25] |
| A coordinator with one worker per section, at most 6 at once. | `BREAKPOINTS.md`, `BREAKPOINT-WORKER.md`, `ORCHESTRATION.md` | Tests 18 and 21 [25] [28] |
| One program per section and width, with the hand fixes written in it. | `breakpoints.mjs` | Test 14 [21] |
| A run state with a verify step and a close. | `bp-state.mjs` | Test 17 [21] |
| Block only the layers that a structure difference touches, and apply the edit list to the rest. | `responsive-patch.mjs`, `breakpoints.mjs` | Test 20: 18 of 20 rows patchable [27]. Test 21: 5 hand fixes per built row, against 10 [28] |
| Build the layers that only 810 or 390 shows in the 1200 version, but hidden (test 10, recommendation 2). | `bp-extra.mjs` | Test 20: section 01 without a worker [27] |
| Find a capture id anywhere in a layer name. | `breakpoints.mjs` | Test 21: sections 01 and 02 built [28] |
| Workers share one Framer session. | `BREAKPOINTS.md`, `ORCHESTRATION.md` | Shared session test [29]. To be used in a later run |
| Give the page script the run branch. | `bp-page.mjs` | Test 25: the page step ran on the run branch [32] |
| Set every section on the Tablet and Phone breakpoints to height auto. | `bp-page.mjs` | Test 25: the page check passes for the built sections [32] |
| Change the page and measure it in separate calls. | `bp-page.mjs` | Test 22 [30] |
| Give the space between sections to one neighbour, and check each section against its live slot. | `breakpoints.mjs`, `bp-page-check.mjs` | Test 22: the page was 528 px short, and the gap closed [30] |
| Fail a page that was not measured, check every section Framer shows, and build a row again when its live height changed. | `bp-page-check.mjs`, `bp-state.mjs` | Test 22, independent review [30] |
| Remove a wrapper that is the same size as the one layer it holds, at every width. | `responsive-patch.mjs` | Test 23: no blocked layers [31] |
| Text that is one line on the live page hugs its words. | `bp-extra.mjs` | Test 23: 1019 px against 1018.69 [31] |
| No Framer screenshots. Measure and picture the published branch preview with Playwright. | `preview.mjs`, `publish-preview.js`, `breakpoints.mjs`, `bp-check.mjs`, `bp-page.mjs`, `bp-page-check.mjs` | Test 25: section 10 built at both widths, no "Invalid Image" [32] |
| One rule for every agent, and a hook that blocks a Framer screenshot. | `SCREENSHOTS.md`, `.cursor/rules/framer-screenshots.mdc`, `no-framer-screenshot.mjs` | Blocked a test program in Claude Code (test 24) [31]. Not tested in Cursor |
| Build a row again only when its edit list or live height changes. | `breakpoints.mjs`, `bp-state.mjs` | Test 25: setup built only section 10 again [32] |
| The dark background under the cards of section 02 of zeppelin-cat is built by the script (test 20, finding 2 [27]). | Not traced to one change | Test 26: section 02 built at 810 and 390 with no hand fix for the background [33] |

## Appendix B: Which test tested what

Each test, grouped by milestone, with the question it answered.

| Milestone | Test | What it tested |
| --- | --- | --- |
| 1 | Tests 1 and 2 | Can one section be made at 390 as a replica, and what does the script miss? |
| 2 | Test 3 | The method on all 11 sections, with a step-by-step prompt. |
| 2 | Test 4 | Three script fixes: find layers by position, switch grid and stack, and the overflow sweep. |
| 2 | Test 5 | Can an agent work from the skill and the driver script alone? |
| 2 | Test 6 | Why sections grew too tall. Read only. |
| 2 | Test 7 | The fixes for buttons, section matching and layers that are frames. |
| 3 | Test 8 | The improved script on a hard section, and what hand fixes are still needed. |
| 3 | Test 9 | Can Haiku follow the skill? Does the visual check work? |
| 3 | Test 10 | Why a replica cannot add or move layers. |
| 3 | Test 11 | The fix loop with the stop rule. |
| 3 | Test 12 | The measured check script while it was built. |
| 3 | Test 13 | The goal: Haiku builds 2 sections alone, within 4 px. |
| 3 | Test 14 | Does a second measurement give the same result? |
| 3 | Test 15 | The skill used by an agent outside this work. |
| 3 | Test 16 | Can screenshots stay out of the agent's context? |
| 3 | Test 17 | The run scripts: state file, verify step, closing a run. |
| 4 | Test 18 | The whole pipeline, from capture to close, on a second site. |
| 4 | Test 19 | Can a page breakpoint show the section replicas? |
| 4 | Test 20 | Hidden extra layers in the 1200 version, and blocking only the touched layers. |
| 4 | Test 21 | The fixed scripts in a worker run on zeppelin-cat. |
| 5 | Test 22 | Why the page check failed every section, and a page check against the live slots. |
| 5 | Test 23 | Removed wrappers and one-line text for section 10. |
| 5 | Test 24 | No Framer screenshots: measure and picture the published branch preview. |
| 5 | Test 25 | Section 10, the verify step and the page check on the published preview, in a Cursor run. |
| 5 | Test 26 | The whole breakpoint skill in one run, from a new branch of the 1200 build to a closed page. |
| End check | Test 27 | The success criteria of section 1 on the result of test 26, read-only. |
| Repeat | Tests 28 and 29 | Does test 26 give the same result when it is run again from a new branch? |

## Appendix C: Improvements for a later version

These are the Should and Could changes to the tool. They are left for a later version, so that the next version can focus on the four Must changes in section 5. They are numbered on from section 5. Recommendations 16 and 24 were moved up to section 5 in version 1.1.

| # | Priority | Finding and evidence | Next change or test | Success measure |
| --- | --- | --- | --- | --- |
| 9 | Should | The checks miss font, icon and alignment errors (milestone 4, finding 2 [26]). Test 26 showed the same: section 06 has the wrong font and no card icons, section 10 no chevrons, row lines or social icons, and every visual question said yes [33]. | Add visual questions on font, icons and centring. Run M3 to M18 on every built 810 and 390 row. | M3 to M18 fail no more often than on the 1200 build (section 1). |
| 10 | Should | Icons and lines are missing: card icons, the chevrons, row lines and social icons of section 10, and the phone icon of section 01 (test 20, findings 2 and 5 [27]; test 25, finding 5 [32]). They were still missing in test 26, and section 01 was closed needs-worker for the phone icon [33]. | Find how they are captured, and add them to the 1200 build or the edit list. | Sections 01, 04, 06 and 10 of zeppelin-cat show them with no hand fix. |
| 11 | Should | The verify step and the page check cannot measure section 01 (milestone 5, finding 3; test 25, finding 4 [32]). Test 26 did not change this [33]. | Let `bp-check.mjs` and the page check measure a visible layer of the section when the capture layer is hidden. | Section 01 is measured in the verify step and the page check. |
| 12 | Should | The screenshot hook is not tested in Cursor (test 24, finding 2 [31]; test 25, finding 7 [32]; test 26, finding 7 [33]). | Run a Framer program that takes a screenshot in Cursor, and see if the hook blocks it. | Cursor blocks the program. |
| 13 | Should | The preview page for the workers that build the 1200 sections is not tested (test 24, finding 5 [31]). Test 26 did no 1200 build, so it did not test it either. | Use it in the next 1200 build. | Each 1200 section is measured on the preview, and the page is deleted at the end. |
| 14 | Should | An extra layer is built once and never updated (test 20, finding 6 [27]). Test 26 still skipped extra layers that already existed [33]. | Update an existing extra layer when its description changes. | Section 10 of zeppelin-cat has no gap error after a re-run. |
| 15 | Should | The workers wrote fix patterns that repeat across sections, such as a smaller heading for the wider font (test 18, finding 1, recommendation 2 [25]; test 25 [32]). Test 26 wrote 21, many of them the same smaller-heading fix [33]; tests 28 and 29 wrote 19 and 15 [35] [36]. | Choose which patterns become script rules. | Fewer hand fixes per built row in the next full run. |
| 16 | Must | Moved to section 5, recommendation 5. | | |
| 17 | Should | Text alignment is not captured. Headings came out centred where the live page aligns them left (test 4, finding 4; test 15, finding 1). In test 26 section 10 at 390 needed 12 centring fixes by hand [33]. | Capture text alignment and add it to the edit list. | Sections 07 and 09 of Towmotive show the live alignment with no hand fix. |
| 18 | Should | Section 09 of Towmotive stays too tall, because the 1200 build overlaps two layers with a spacing of −200 px [18]. Test 26 did not touch Towmotive, so it did not test this. | Add a rule to the 1200 build against negative spacing. | Section 09 passes at 810 and 390. |
| 19 | Should | The scratch branch was out of date (milestone 5, finding 6; test 25, finding 6 [32]). Test 26 used no scratch branch, so it did not test this. | Make a new scratch branch from the run branch before each test. | Tests on the scratch branch match the run branch. |
| 20 | Could | The first list row of Towmotive section 03 hugs its text in the 1200 build, so at 390 it is cut off. The edit list misses this (milestone 1, finding 3; test 2, finding 2 [16]). | Fix it in the 1200 build, or check the plan against the built layers. | The row wraps at 390 as on the live page. |
| 21 | Could | A section on a full-width coloured strip (a band) keeps its 1200 edges at narrower widths, and a section that overlaps the one above is only checked for which version it shows (test 22, recommendation 4 [30]). | Scale the edges of the band to the target width, and check overlapping sections by height too. | No band section overlaps its neighbour on a site that has one. |
| 22 | Could | At 390 the button "Neem contact op" of section 09 of Towmotive is not visible. The cause was not found [18]. | Find the cause. | The button shows at 390. |
| 23 | Could | The expert saw the results in one interview, not a full run [37]. | Ask the expert to review the next full run, after the 1200 build is rebuilt from components. | The expert's review of that run is added to the evidence. |
| 24 | Must | Moved to section 5, recommendation 6. | | |

## Appendix D: Test log

Every test of section 3 is written out in full, in time order, in a separate file: [test-log.md](test-log.md). The milestones in section 3 refer to these tests by number.

## Appendix E: References

Research files and experiment scripts: [`research/`](research/) (proposals v1 to v4 and scripts).

1. Framer, "Replicas and Breakpoints", project documentation, read 2026-11-24 through the Framer MCP. No public link found. Supports: replicas inherit from the primary, only differences are patched, descendants can't be inserted or moved, widths 1200 / 810 / 390.
2. Framer, "Components", project documentation, read 2026-11-24 through the Framer MCP. No public link found. Supports: how component variants are set on an instance (primary breakpoint only).
3. Framer, "Script Tree API", project documentation, read 2026-11-24 through the Framer MCP. No public link found. Supports: creating variants, hiding replica layers.
4. Framer Academy (Joseph, 27 Apr 2025), "Create responsive breakpoints in Framer": https://www.framer.com/academy/lessons/framer-fundamentals-breakpoints . Supports: breakpoints inherit from the primary.
5. Framer Academy (Justin, 15 Sep 2026), "Generate responsive breakpoints with the Agent": https://www.framer.com/academy/lessons/making-a-site-responsive-using-agents . Supports: the Agent route gives a first pass, with no API mentioned.
6. Build report of the latest desktop run: `Database/digest/nesting/home/1200/default/build-report.md` and `build/run.md` next to it. They were removed from the working tree in the repo clean-up and are kept in commit `1200f44`. Supports: build time of 80 min 46 s (M1), where the time goes.
7. Pipeline rules for one breakpoint: [`BUILDER.md` line 92](../../../.cursor/SKILLS/BUILDER/BUILDER.md), [`LAYOUT.md`](../../../.cursor/SKILLS/BUILDER/LAYOUT.md), [`ORCHESTRATION.md` line 18](../../../.cursor/SKILLS/ORCHESTRATION.md). Supports: the tool builds desktop only today.
8. Layout plan script and its rules: [`layout-plan.mjs`](../../../scripts/digest/layout-plan.mjs) and [`GEOMETRY.md`](../../../.cursor/SKILLS/BUILDER/GEOMETRY.md). Supports: what values the plan holds.
9. Section check rules: [`ORGANISM.md` line 29](../../../.cursor/SKILLS/BUILDER/ORGANISM.md). Supports: the 4 px height limit.
10. Collector width rule: [`width.ts` line 11](../../../scripts/generic-extractor/width.ts). Supports: one width per run.
11. Own experiments on towmotive.com, 2026-11-24 and 2026-11-25: [`research/proposal-v3.md`](research/proposal-v3.md) (O1, O2, E5, E6), scripts in [`research/scripts/`](research/scripts/). Single capture pair per width, one site.
12. Own review of the built desktop layers and the digests across widths: [`research/proposal-v4.md`](research/proposal-v4.md) (C1, C2). One earlier Framer branch and two sections were compared, so this is a small sample.
13. Own resize vs fresh page test: [`research/proposal-v2.md`](research/proposal-v2.md) (E3). One run.
14. Test 1 (own trial run), 2026-11-25: [`evidence/spike-1/README.md`](evidence/spike-1/README.md), patch file, script and two screenshots (after the hand fixes, and before them in `script-missed.jpg`, saved from the session log). One section, one width, one run. Times are from the session log.
15. Patch script written for this test: [`scripts/digest/responsive-patch.mjs`](../../../scripts/digest/responsive-patch.mjs) and the fill rule in [`layout-plan.mjs`](../../../scripts/digest/layout-plan.mjs). Later run on all sections in tests 3 and 5 and in test 18.
16. Test 2 (own second trial run), 2026-11-26: [`evidence/spike-2/`](evidence/spike-2/) (README, patch file, screenshot and two crops of the list card). One section, one width, one run.
17. Test 3 findings, 2026-11-26: [`evidence/run-1/findings.md`](evidence/run-1/findings.md), with screenshots. Written by the Cursor agent. One run.
18. Test 4, 2026-11-26: [`evidence/fix-test/README.md`](evidence/fix-test/README.md), with the Framer snippets and patch files. Sections 04 and 09 only.
19. Test 5 findings, 2026-11-26: [`evidence/run-2/findings.md`](evidence/run-2/findings.md). Written by the Cursor agent. One run.
20. Test 6, reading the test 5 replicas, 2026-11-26: [`evidence/run-2/state-dump.md`](evidence/run-2/state-dump.md). Read-only, sections 08 and 10 at 390.
21. Claude Code session log, 26 to 27 November 2026 (not exported). Supports tests 7 to 17. The agents' own findings files for the Haiku tests were in `.scratch/` and were deleted in the repo clean-up on 27 November, so the numbers come from the agents' reports in the session log. These numbers of tests 7 to 17 cannot be checked against a file: the rows passed, the 203,000 tokens of test 13 and the 8 minutes of test 13. The script and skill changes are in commits `11a3921`, `01c91fd` and `7fdb5be`.
22. Recommendations for the 1200 build: [`breakpoints-1200-structure-recommendations.md`](../../breakpoints-1200-structure-recommendations.md).
23. Test 15, section 07 findings by another agent, 2026-11-27: `Database/breakpoints/home/findings.md` in commit `7fdb5be` (removed from the working tree in the clean-up). One section, one run.
24. Test 19, 2026-11-30: [`breakpoints-page-assembly.md`](../../breakpoints-page-assembly.md), and commit `a5c336e` for the scripts. Tested on one branch with a hand-made run state, not in a full pipeline run.
25. Test 18 on zeppelin-cat.nl, 2026-11-27 to 2026-11-30: [`evidence/full-run-zeppelin-2026-11-27/run.md`](evidence/full-run-zeppelin-2026-11-27/run.md) (moved from `evidence/full-run-zeppelin/` on 1 December, when test 21 took the folder), with the run state, findings, fix patterns, the 1200 build report, the start prompt, and the check and compare files per row. Written by the Cursor agent from its files and transcript. One run.
26. Read-only Framer check of that run, 2026-12-01: [`evidence/full-run-zeppelin-2026-11-27/framer-check/README.md`](evidence/full-run-zeppelin-2026-11-27/framer-check/README.md), with screenshots. Scores the 8 built rows against M1 to M18 and the requirements.
27. Test 20, 2026-12-01: [`evidence/layer-fixes/README.md`](evidence/layer-fixes/README.md), with the edit lists, Framer results, checks and compare images of three rounds, and the driver summary before the test. Scripts: [`bp-extra.mjs`](../../../scripts/digest/bp-extra.mjs), [`responsive-patch.mjs`](../../../scripts/digest/responsive-patch.mjs), [`breakpoints.mjs`](../../../scripts/digest/breakpoints.mjs). One site, one branch, no workers. The visual answers and what each compare image shows come from the test agents' reports in the Claude Code session log of 1 December (not exported); the README has the measured heights.
28. Test 21, breakpoint run on zeppelin-cat.nl, 2026-12-01: [`evidence/full-run-zeppelin/run.md`](evidence/full-run-zeppelin/run.md), with the run state, fix patterns, summary, prompt, and the check and compare files per row. Written by the Cursor agent from its files and transcript. One run, closed at 11:22 UTC. The linked `run.md` was written before the close, so it still says the run is open.
29. Shared Framer session test, 2026-12-01: [`evidence/shared-session/README.md`](evidence/shared-session/README.md), with the two test programs. One branch, Claude Code only. A check of the Framer connection, not a breakpoint test, so it is not one of the 29 tests in the test log.
30. Test 22, 2026-12-01: [`evidence/page-slots/README.md`](evidence/page-slots/README.md), with the research proposals and synthesis, the page check before and after, the re-run rows and the independent review. Scratch branch `bp-slot-test`, three rows re-run.
31. Tests 23 and 24, 2026-12-01: [`evidence/invalid-image/README.md`](evidence/invalid-image/README.md), with the run program, its result and check, the compare images and the page check log. Scripts: [`preview.mjs`](../../../scripts/framer/preview.mjs), [`publish-preview.js`](../../../scripts/framer/publish-preview.js), [`no-framer-screenshot.mjs`](../../../scripts/hooks/no-framer-screenshot.mjs), and the skill [`SCREENSHOTS.md`](../../../.cursor/SKILLS/SCREENSHOTS.md). Scratch branch, section 10 at 810 only. The Cursor run of test 23 is known from the agent's report in the session log of 1 December (not exported) and one Framer picture.
32. Test 25, breakpoint run with the preview check, zeppelin-cat.nl, 2026-12-01: [`evidence/preview-run/findings.md`](evidence/preview-run/findings.md), with the run state, summary, fix patterns, page check, page compare images, and the verify files of sections 01, 03 and 10. Written by the Cursor agent. One run, section 10 only re-run.
33. Test 26, breakpoint run of 2 December on zeppelin-cat.nl, branch `zeppelin-cat-nl-bp2`: [`evidence/bp2-run/findings.md`](evidence/bp2-run/findings.md), with the run state [`state.json`](evidence/bp2-run/state.json), the page check [`page-check.json`](evidence/bp2-run/page-check.json), the fix count [`fix-patterns.md`](evidence/bp2-run/fix-patterns.md) and the summary [`summary.md`](evidence/bp2-run/summary.md), and its report [`run.md`](evidence/bp2-run/run.md), written by the Cursor agent, and the author's screenshots of the 1200 header and section 03 (Framer and live).
34. Test 27, read-only criteria check of the test 26 branch `zeppelin-cat-nl-bp2`, 2026-12-02: [`evidence/criteria-check/README.md`](evidence/criteria-check/README.md). Four Framer programs, all with `changedNodeCount: 0`, no Framer screenshots. Scores the 16 built rows against the success criteria and M1 to M18. M14 to M18 rest on the workers' own yes/no answers.
35. Test 28, breakpoint run of 4 December on zeppelin-cat.nl, branch `zeppelin-cat-nl-bp3`, a repeat of test 26: [`evidence/bp3-run/findings.md`](evidence/bp3-run/findings.md), with the run state [`state.json`](evidence/bp3-run/state.json), the page check [`page-check.json`](evidence/bp3-run/page-check.json), the fix count [`fix-patterns.md`](evidence/bp3-run/fix-patterns.md), the summary [`summary.md`](evidence/bp3-run/summary.md), the section 03 run programs, and its report [`run.md`](evidence/bp3-run/run.md), written by the Cursor agent. Prompt: [`evidence/prompts/repeat-runs.md`](evidence/prompts/repeat-runs.md).
36. Test 29, breakpoint run of 4 December on zeppelin-cat.nl, branch `zeppelin-cat-nl-bp4`, the second repeat of test 26: [`evidence/bp4-run/findings.md`](evidence/bp4-run/findings.md), with the run state [`state.json`](evidence/bp4-run/state.json), the page check [`page-check.json`](evidence/bp4-run/page-check.json), the fix count [`fix-patterns.md`](evidence/bp4-run/fix-patterns.md), the summary [`summary.md`](evidence/bp4-run/summary.md), the section 03 run programs, and its report [`run.md`](evidence/bp4-run/run.md), written by the Cursor agent. Prompt: [`evidence/prompts/repeat-runs.md`](evidence/prompts/repeat-runs.md).
37. Expert interview with Jasper Peters, lead designer at Fightclub and Framer expert, held during the test period (25 November to 2 December 2026), in Dutch: [`evidence/expert-interview.md`](evidence/expert-interview.md). Summarised in English by the author.
