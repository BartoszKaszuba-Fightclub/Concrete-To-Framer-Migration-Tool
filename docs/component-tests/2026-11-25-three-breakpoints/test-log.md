# Test log

Part of the report [report.md](report.md), Appendix D. Numbers in square brackets point to Appendix E, "References", in the report.


Every test of section 3, in time order, as it was written after the test. The milestones in section 3 refer to these tests by number.

Tests 1 and 2, the two trial runs, come first and are not part of the verdict.

## Test 1 (25 November): trial run, one section at phone width (390 px)

**Test setup.**
- Prompt: not recorded.
- Sections: 03 ("Waarom kiest u voor TowMotive?", 25 layers) at 390 only. The page-level breakpoint, the other sections, 810 px and the share of sections that need an AI worker were not tested.
- Result: 1/1 sections passed at 390 (03), only after four hand fixes. The section is 1035 px tall in Framer and 1034 px on the source page. The limit is 4 px [9].

**What was done.** Claude built section 03 at 390 px as a Framer replica of the finished desktop section, on a new Framer branch (`spike-390-section-03`), so the desktop build is untouched. A replica is a linked copy of the section that stores only what differs. A small script ([`patch.py`](evidence/spike-1/patch.py)) compared the layout plans of the page at 1200 and at 390 and wrote the edits, one per layer, into an edit list ([`patch-03-390.json`](evidence/spike-1/patch-03-390.json)). It found 17 layers, 13 with changes and no blockers. Claude applied the list in Framer and then made four hand fixes [14].

| Went well: section 03 at 390 after the hand fixes, the layout matches the live page | |
| --- | --- |
| ![Section 03 at 390 in Framer after the hand fixes](evidence/spike-1/framer-390-section-03.jpg) | ![Section 03 at 390 on the live page](evidence/run-2/03-390-live.jpg) |

| Went wrong: section 03 at 390 with only the script's edits, before the hand fixes; the heading and intro keep their desktop size and the first list row is cut off | |
| --- | --- |
| ![Section 03 at 390 in Framer before the hand fixes](evidence/spike-1/script-missed.jpg) | ![Section 03 at 390 on the live page](evidence/run-2/03-390-live.jpg) |

The left image is Framer's screenshot of the replica at 16:00:57, before the hand fixes, saved from the session log. Findings 1 and 2 show in the heading and intro, finding 3 in the first list row. Finding 4 cannot be seen in a screenshot. The live crop on the right comes from test 5.

**Findings and recommendations.**

**Finding 1.** Font sizes are not in the layout plan, so the edit list did not change them. The heading had to go from 56 to 32 px and the intro from 17 to 15 px by hand.
- **Recommendation 1.** Let the new script [`responsive-patch.mjs`](../../../scripts/digest/responsive-patch.mjs) also compare font size and line height [15]. Carried out in the script before test 2. This way of fixing it was chosen arbitrarily, to see whether it would give a better result.

**Finding 2.** Text style presets block font changes. A preset is a saved text style that a text layer follows. The preset was removed on the replica only.
- **Recommendation 2.** Remove the preset on the replica when the edit list changes a font size. Carried out in the driver script (`breakpoints.mjs`) before test 5. In test 2 it was still a hand fix.

**Finding 3.** Text that wraps to a second line needs its row to fill the width. One row was cut off until this was set.
- **Recommendation 3.** Give the layout plan [8] one new rule for phone and tablet captures: a one-line box as wide as its parent fills the parent. Carried out in [`layout-plan.mjs`](../../../scripts/digest/layout-plan.mjs) before test 2 [15]. The rule only runs below 1200 px, so the desktop plan is unchanged. When it ran at every width, it changed the 1200 plans in 6 digests [16]. This way of fixing it was chosen arbitrarily, to see whether it would give a better result.

**Finding 4.** Framer renames the new replica after the program ends, so patching needs a second program.
- **Recommendation 4.** Find or make the replica and apply the edits in one program. Carried out in the script (`breakpoints.mjs`) before test 13, as recommendation 3 of test 11.

**Finding 5.** One section is fast. The agent's Framer work took about 1 minute: from creating the Framer branch (16:00:18) to the last screenshot (16:01:18). The whole trial, from the Git branch to the last step, took about 2.5 minutes. The 390 px capture itself took about 13 seconds. These times come from the session log, not from a controlled measurement [14]. They cover one section of 25 layers and include the four hand fixes. The desktop build of the same section took 15 minutes (15:30 to 15:45) [6], but it created the layers, so the two numbers are not a fair comparison. The time for all sections was not known yet.
No change needed.

## Test 2 (26 November): patch script and second trial run

**Test setup.**
- Prompt: not recorded.
- Sections: 03 at 390 only. As in test 1, the page breakpoint, the other sections, 810 px and the timing for all sections were not tested.
- Result: 1/1 sections passed at 390 (03). The section is 1035 px tall, the source is 1034 px [16].

**What was done.** Claude ran section 03 at 390 again on a new Framer branch (`spike-2-390-section-03`). This time the new script [`responsive-patch.mjs`](../../../scripts/digest/responsive-patch.mjs) wrote the edit list [15]. In test 1, `patch.py` wrote only the layout changes and the rest was fixed by hand. The new script writes one list per section, with font sizes, and marks the section "patchable" or "needs-worker". Two entries from the list for section 03 at 390 px:

```json
{ "node": "n-000110", "tag": "h2", "set": { "fontSize": "32px", "lineHeight": "36.8px" } }
{ "node": "n-000114", "tag": "a",  "set": { "width": "1fr" } }
```

The full list has 14 entries and no blockers, so the section is "patchable" ([`patch-03-390.json`](evidence/spike-2/patch-03-390.json)) [16]. Claude applied it to a new replica with no hand fixes, except one: recommendation 2 of test 1 was not yet in place, so the text style was removed by hand from the two text layers that change size (planned, tested later).

| Went well: section 03 at 390, the heading and intro have the right size and both buttons fill the width | |
| --- | --- |
| ![Section 03 at 390 in Framer, test 2](evidence/spike-2/framer-390-section-03.jpg) | ![Section 03 at 390 on the live page](evidence/run-2/03-390-live.jpg) |

| Went wrong: the first list item is cut off on the right in Framer, while it wraps to two lines on the live page | |
| --- | --- |
| ![List card of section 03 at 390 in Framer, test 2](evidence/spike-2/list-row-framer.jpg) | ![List card of section 03 at 390 on the live page](evidence/spike-2/list-row-live.jpg) |

**Findings and recommendations.**

**Finding 1.** The edit list alone now sets the font sizes and the button widths. Recommendations 1 and 3 of test 1 work.
No change needed.

**Finding 2.** The first list item ("Een zorgvuldig geselecteerde productselectie") is still cut off on the right. The plan says its row should fill the width, but the desktop build made that row hug its text. The edit list only holds what differs between the two plans, so it misses this.
- **Recommendation 1.** Fix it in the desktop build or in a check that compares the plan with the built layers. Left for a later version (Appendix C, recommendation 20).

The tests below follow in time order. Each test has four parts:
- **Test setup**: the prompt the agent got, which sections were tested, and how many passed. The full prompts are in [`evidence/prompts/`](evidence/prompts/).
- **What was done**: who ran the test, on which branch, and what was new. Every test uses all recommendations that were carried out before it. Only a recommendation that was not yet in place, or a step back to an earlier approach, is named.
- Two screenshots: one thing that went well and one thing that went wrong. Framer is on the left, the live page on the right where a live crop exists.
- **Findings and recommendations**: each finding, with the recommendation it led to right below it. A result that gave no reason or idea to improve the script, skill or prompt is left out. Each recommendation says where it was carried out (script, skill or prompt) or that it was left for a later version. A recommendation that came from the test itself has no source line. A recommendation that came from somewhere else names it: an earlier test or the research. A choice that had no source is marked "Reason: arbitrary".

## Test 3 (26 November): all sections, Cursor agent

**Test setup.**
- Prompt: a step-by-step prompt. Capture both widths, run the script per section, build only the sections marked "patchable", find each layer by the capture id in its name, take a screenshot, report and do not improve [prompt](evidence/prompts/run-1.md). The second prompt, for the needs-worker pass, was not recorded.
- Sections: all 11, at 810 and 390.
- Result: 3/11 sections passed at 810 (01, 03, 08) and 2/11 at 390 (01, 08). Section 10 was blocked at both widths.

**What was done.** A Cursor agent made the 810 and 390 versions of all 11 sections on a new Framer branch (`solid-fjord`), with the script from test 2. It first built only the sections the script marked "patchable". In a second pass it also built the "needs-worker" sections, with at most one hand fix per section [17].

| Went well: section 08 at 810, same height as live | |
| --- | --- |
| ![Section 08 at 810 in Framer](evidence/run-1/08-810-framer.jpg) | ![Section 08 at 810 on the live page](evidence/run-1/08-810-live.jpg) |

| Went wrong: section 09 at 390, the heading runs off the edge because the agent could not find its layers | |
| --- | --- |
| ![Section 09 at 390 in Framer](evidence/run-1/09-390-framer.jpg) | ![Section 09 at 390 on the live page](evidence/run-1/09-390-live.jpg) |

**Findings and recommendations.**

**Finding 1.** For each section, the script writes an edit list with one entry per layer, for example "heading: font size 56 px becomes 32 px". To apply an edit, the agent has to find that layer in the Framer component. In sections 03 and 08 it found every layer and applied every edit. The 810 versions of both matched the live height. So the method works when the agent can find the layers.
No change needed.

**Finding 2.** In other sections, the agent could not find many layers. The prompt told it to find a layer by the capture id in its name (such as `n-000123`). The 1200 workers had named many layers freely ("Features", "Intro wrap"). The build skill allows extra wrapper and spacer layers and sets no naming rule [7]. A wrapper is a frame that only groups other layers. A spacer is an empty layer that only adds space. The research had already seen this: only about 64% of layers kept their capture id [12]. Section 10 was blocked completely. In section 09 most edits were lost.
- **Recommendation 1.** Find a layer by its position when its name has no capture id. To do so, walk the Framer layers and the layout plan side by side (the position walk). Carried out in the script, in test 4.
- **Recommendation 2.** Name every layer of the 1200 build after its capture id. Then the agent finds layers by name, and the position walk is only a fallback. Carried out in the skill (`BUILDER.md`) before test 5. Source: also the research [12].

**Finding 3.** The script refused to switch a grid to a stack. A stack places layers in one row or one column. A grid places them in rows and columns. The script treated every switch of layout type as a structure change, which a replica cannot take. That was a careful reading of Framer's replica rules [1]. In the second pass the agent switched grids to stacks inside replicas, and Framer accepted it. So the rule was too strict.
- **Recommendation 3.** Let the edit list switch a stack to a grid or back. Carried out in the script, in test 4.

**Finding 4.** A layer that is wider than the phone frame pushes the content off the edge (section 04 at 390).
- **Recommendation 4.** Give any layer that is wider than its parent the parent's width. The script checks all layers for this in one pass, called the overflow sweep. Carried out in the script, in test 4.

**Finding 5.** In section 09 a spacer kept its desktop size, so the section came out too tall.
- **Recommendation 5.** Compare spacer sizes as well, so the edit list includes them. Carried out in the script before test 5.

## Test 4 (26 November): three script fixes

**Test setup.**
- Prompt: none. Claude ran this test while the author reviewed test 3 with it.
- Sections: 04 at 390, and 09 at 810 and 390.
- Result: 0/1 sections passed at 810 (09) and 1/2 at 390 (04 passed, 09 failed). Both had failed in test 3.

**What was done.** Claude tried recommendations 1, 3 and 4 of test 3 as script fixes on a new Framer branch (`fix-test-sweep`) [18]:
- the position walk, for the section 09 layers without a capture id;
- the stack-to-grid switch, for the section 09 feature grid;
- the overflow sweep, for the section 04 layers wider than the phone frame.

| Went well: section 04 at 390, after the sweep (left) and before (right) | |
| --- | --- |
| ![Section 04 at 390 after the sweep](evidence/fix-test/04-390-after-sweep.jpg) | ![Section 04 at 390 before the sweep](evidence/fix-test/04-390-before.jpg) |

| Went wrong: section 09 at 390 with the sweep only, the heading wraps one letter per line | |
| --- | --- |
| ![Section 09 at 390 with the sweep only](evidence/fix-test/09-390-sweep-only.jpg) | ![Section 09 at 390 on the live page](evidence/run-1/09-390-live.jpg) |

**Findings and recommendations.**

**Finding 1.** All three script fixes work. Section 04 at 390 now matches the live page. The position walk found almost every layer in section 09. The feature grid renders as on the live page. More sections became "patchable", so fewer need a full worker build.
- **Recommendation 1.** Put the three script fixes into the programs every section gets. Carried out in the script (`breakpoints.mjs`) before test 5.

**Finding 2.** The order matters. The sweep was first tried on section 09 at 390 without the edit list. It squeezed the heading into one letter per line (the screenshot above). The sweep itself did what it should: it made the too-wide layers as wide as their parent. But the parent still had the 94 px side padding of the desktop build, so almost no width was left for the text. Removing that padding is an entry in the edit list. With the edit list applied first and the sweep after it, the heading fits on two lines ([screenshot](evidence/fix-test/09-390-after-fixes.jpg)). So the sweep needed no other fix, only a fixed place at the end.
- Recommendation 1 covers this: the sweep runs last in every program.

**Finding 3.** Section 09 stayed too tall. The cause sits in the 1200 build: two layers overlap with a negative spacing of −200 px.
- **Recommendation 2.** Remove the negative spacing from the 1200 build. Left for a later version (Appendix C, recommendation 18). It is not yet in the rules for the 1200 build.

**Finding 4.** Two more faults stayed in section 09. The heading and intro are centred, while the live page aligns them left: the capture does not record text alignment. At 390 the button "Neem contact op" is not visible. Its cause was not found [18].
- Text alignment comes back in test 15. Alignment and the missing button were left for a later version (Appendix C, recommendations 17 and 22).

**Finding 5.** A recheck of the test 3 replica of section 03 at 390 found it within 1 px of the live height. Test 3 had measured it 243 px too short. The test 3 screenshot still showed the desktop font size, so it was taken before the edits showed or of another state. The cause is not known. Only a cut-off list row is left in that section [18].
No change needed.

**Other changes before the next run.** These improvements to the script and skill did not come from a finding of this test:
- **Recommendation 3.** Replace the steps in the prompt with one script. In test 3 the prompt listed every step for each section: find the section at 810 and 390 by its selector, make its digest, run the patch script, and write a Framer program. The driver script (`breakpoints.mjs`) now does all steps that do not need Framer with one command, for all sections and both widths. It writes one Framer program per section and width. The agent only runs those programs in Framer and checks the result. Carried out before test 5. Reason: arbitrary.
- **Recommendation 4.** Write down how breakpoints are built, so an agent can work from the skill alone. Carried out in a new skill (`BREAKPOINTS.md`) before test 5. Reason: arbitrary.
- **Recommendation 5.** Allow more than one breakpoint in a breakpoint run. Carried out in the skill (`BUILDER.md`), which said "one breakpoint only" [7]. Reason: arbitrary.

## Test 5 (26 November): all sections, Cursor agent, skill only

**Test setup.**
- Prompt: three lines. Redo the 810 and 390 breakpoints of the home page, follow `BREAKPOINTS.md`, make a new branch, and write the report to `evidence/run-2/` [prompt](evidence/prompts/run-2.md).
- Sections: all 11 were planned. The agent built 5 sections at 810 and 3 at 390.
- Result: 3/11 sections passed at 810 (01, 03, 10) and 1/11 at 390 (03). Sections 02, 04, 05, 06, 07 and 11 were not built.

**What was done.** A Cursor agent made the 810 and 390 versions on a new Framer branch (`pastel-vista`). This was the first run with the driver script and with the skill as the only guide. Recommendation 2 of test 3 (the naming rule) could not take effect, because the 1200 build was older than the rule [19]. No later test in this report used a 1200 build made with the rule, so the rule is still untested.

| Went well: section 03 at 810 | |
| --- | --- |
| ![Section 03 at 810 in Framer](evidence/run-2/03-810-framer.jpg) | ![Section 03 at 810 on the live page](evidence/run-2/03-810-live.jpg) |

| Went wrong: section 08 at 390, the buttons are one letter per line and the section is far too tall | |
| --- | --- |
| ![Section 08 at 390 in Framer](evidence/run-2/08-390-framer.jpg) | ![Section 08 at 390 on the live page](evidence/run-2/08-390-live.jpg) |

**Findings and recommendations.**

**Finding 1.** An agent can follow the skill and the driver script without steps in the prompt.
No change needed.

**Finding 2.** The driver script was a step back in one place. In test 3 the prompt told the agent to find each section at 810 and 390 by its selector (its address in the page), and that worked. When the driver script took over the steps of the prompt (recommendation 3 of test 4), it paired each 1200 section with the 810 or 390 file of the same name instead. The capture gives out those file names anew each time. So from section 03 on, the script compared the wrong sections [19]. The agent noticed this and rebuilt the programs by hand with the right sections, outside the script.
- **Recommendation 1.** Go back to matching sections by selector, as in test 3, now inside the driver script. Carried out in the script before test 7.

**Finding 3.** Framer refuses a width given as a number (`810`). It needs text (`"810px"`).
- **Recommendation 2.** Write widths as text. Carried out in the script during test 7.

**Finding 4.** The script skipped a layer that the plan calls a leaf (a layer with no children) but that is a frame in Framer. So a photo frame kept its desktop height.
- **Recommendation 3.** Let the script handle those layers too. Carried out in the script before test 7.

**Finding 5.** Some sections came out much too tall. The cause was not clear from the run.
- **Recommendation 4.** Read the replicas to find why sections grow, before any more script fixes. Carried out as test 6.

## Test 6 (26 November): reading every layer of the test 5 replicas

**Test setup.**
- Prompt: a read-only task. Edit nothing. For sections 08 and 10 at 390, list every layer of the replica and of the 1200 original, the raw program result, and answer four questions about sizes and fonts [prompt](evidence/prompts/state-dump.md).
- Sections: 08 and 10 at 390. Nothing was built, so there is no pass or fail.

**What was done.** A Cursor agent read the test 5 replicas without editing any layer. It listed every layer next to its 1200 original [20].

| Went well: section 10 at 810, the buttons stay on one line | |
| --- | --- |
| ![Section 10 at 810 in Framer](evidence/run-2/10-810-framer.jpg) | ![Section 10 at 810 on the live page](evidence/run-2/10-810-live.jpg) |

| Went wrong: section 10 at 390, the button labels wrap one letter per line | |
| --- | --- |
| ![Section 10 at 390 in Framer](evidence/run-2/10-390-framer.jpg) | ![Section 10 at 390 on the live page](evidence/run-2/10-390-live.jpg) |

**Findings and recommendations.**

**Finding 1.** The sections grew because of the buttons. The plan treats a link as text that fills its parent. In Framer the link is a button frame that sizes to its label. The edit list put "fill" (take the parent's full width) on the label. But the label sat inside a frame that sizes to its content. With nothing to fill, the word wrapped one letter per line [20].
- **Recommendation 1.** Put the width edit on the button frame and leave the label at its own size. Carried out in the script before test 7.
- **Recommendation 2.** Never put "fill" inside a parent that sizes to its content. Carried out in the script (`responsive-patch.mjs`) before test 13.

## Test 7 (26 November): section 10 at 390 with the script fixes

**Test setup.**
- Prompt: the author's words "fix" and "test on one section", after Claude proposed the script fixes. Claude ran the test.
- Sections: 10 at 390.
- Result: 1/1 sections passed at 390. It had failed in test 5.

**What was done.** Claude ran section 10 at 390 on a new Framer branch (`fix-test-10-390`), with no hand fixes [21]. Recommendation 2 of test 5 (widths as text) was not yet in the script when the test started.

| Went well: section 10 at 390 after the fixes | |
| --- | --- |
| ![Section 10 at 390 in Framer after the fixes](evidence/fix-10-390/10-390-framer.jpg) | ![Section 10 at 390 on the live page](evidence/run-2/10-390-live.jpg) |

Went wrong: nothing visible. The one error was not visual: Framer refused the width as a number, the same error as in test 5.

**Findings and recommendations.**

**Finding 1.** The button fix in the script works. Both buttons are one line each. With the right section matched, the program found every layer.
No change needed.

**Finding 2.** Framer refused the width as a number again, because recommendation 2 of test 5 was not yet in the script. It was added during this test.
No new recommendation.

## Test 8 (27 November): section 04 at 810 and 390, built by Claude

**Test setup.**
- Prompt: the author's words "according to the breakpoint skill, rebuild the Alle TowMotive producten organism in a fix-test-10 sub branch". Claude ran the test.
- Sections: 04 at 810 and 390.
- Result: 1/1 sections passed at 810 and 1/1 at 390, both only after hand fixes.

**What was done.** Claude built section 04 at both widths with the breakpoint skill, on a sub-branch (`fix-test-10-04`) [21].

| Went well: section 04 at 810, final | |
| --- | --- |
| ![Section 04 at 810 in Framer, final](evidence/section-04/04-810-framer-pass.jpg) | ![Section 04 at 810 on the live page](evidence/run-1/04-810-live.jpg) |

| Went wrong: section 04 at 810, first screenshot (card title broken, gap) and at 390 (card 2 too tall, card 3 too short) | |
| --- | --- |
| ![Section 04 at 810 in Framer, first screenshot](evidence/section-04/04-810-framer-first.jpg) | ![Section 04 at 390 in Framer, first screenshot](evidence/section-04/04-390-framer-first.jpg) |

**Findings and recommendations.**

**Finding 1.** At 390 one card was too tall and one too short. The two errors cancelled out, so the section height still passed. A height check on the whole section can hide errors.
- **Recommendation 1.** Look at every screenshot and answer six yes/no questions, also when the height passes. Carried out in the skill before test 9. Reason for checking every row: arbitrary.
- **Recommendation 2.** Check the blocks inside a section, such as single cards, not only the total. Carried out in the check script (`bp-check.mjs`) before test 13.

**Finding 2.** The edit list copied a squeezed width from the live page onto two card titles. So "Elektrisch" broke over two lines.
- **Recommendation 3.** Give a layer that fills its parent on the live page "fill", not a copied width. Carried out in the script before test 13.

**Finding 3.** The card images are placed freely, so they are not in the plan's order. The script never reached them. The agent had no list of known errors like this one and how to fix them. These errors were known from the sessions but not written down.
- **Recommendation 4.** Add a table of known errors: what the agent sees, why it happens and what to do. Carried out in the skill before test 9. Source: also test 5 and test 1. The wording is kept simple so that weaker agents can follow it. Reason: arbitrary.

**Finding 4.** Both widths passed only after hand fixes, and the hand fixes were not written down anywhere.
- **Recommendation 5.** Write every hand fix down in the program, so it can be run again. Carried out in the script, as one program per section and width, before test 13 (see "Other changes" of test 11).

## Test 9 (27 November): Haiku builds section 02 at 810 and 390

**Test setup.**
- Prompt: build the 810 and 390 versions of section 02 by following `BREAKPOINTS.md`, on branch `fix-test-10-04`, run the visual check on every screenshot, and write a findings file. The prompt listed the Framer facts learned so far [prompt](evidence/prompts/haiku-02.md).
- Sections: 02 at 810 and 390.
- Result: 0/1 sections passed at 810 and 0/1 at 390, by the visual check. The height was not measured.

**What was done.** A Haiku agent (a small AI model) built section 02 at both widths [21].

Went well: no row of this test passed.

| Went wrong: section 02 at 810, the list rows overlap and the hero photo is missing | |
| --- | --- |
| ![Section 02 at 810 in Framer](evidence/haiku-02/02-810-framer.jpg) | ![Section 02 at 810 on the live page](evidence/run-1/02-810-live.jpg) |

**Findings and recommendations.**

**Finding 1.** The visual check works: the agent saw that both rows were wrong.
No change needed.

**Finding 2.** The agent stopped after reporting and did not try to fix the section. Nothing told it to keep trying, or when to stop.
- **Recommendation 1.** A stop rule: repeat a fix-and-check cycle up to 2 times per approach, with at most 3 approaches per row, then hand the row to a worker. In one cycle the agent edits the layers and then checks the result again. Carried out in the skill before test 11. Reason for the numbers: arbitrary.

**Finding 3.** The agent could not read a height through Framer, so it had no way to measure.
- **Recommendation 2.** Give the agent a way to measure height. Not carried out before test 11. Carried out in the check script (`bp-check.mjs`) before test 13.

**Finding 4.** The hero photo would have to move to another parent layer, which a replica cannot do.
- **Recommendation 3.** Find out why a replica cannot add or move a layer, and what to do instead. Carried out as test 10.

## Test 10 (27 November): research, why a replica cannot add layers

**Test setup.**
- Prompt: answer with sources why a replica cannot have extra, missing or moved layers, and find the best way to get layers that differ per width. One small test on the section 02 replica was allowed [prompt](evidence/prompts/research.md).
- Sections: none built. One layer of the section 02 replica at 810 was hidden and shown again.

**What was done.** A Sonnet agent read Framer's documentation and hid one layer on the section 02 replica only [21].

Went well: hiding a layer on the replica alone worked. The layer was shown again, so nothing visible differs and there is no screenshot.

Went wrong: the problem the research looked into is the hero photo of section 02, shown in the previous test.

**Findings and recommendations.**

**Finding 1.** Framer's documentation forbids adding, removing or moving layers in a replica. It is a rule of Framer's design. Framer's own answer is to build a layer that only one width needs in the 1200 version, but hidden, and show it on the replica.
- **Recommendation 1.** Explain hidden layers in the skill: show a hidden layer on the replica, and hand the row to a worker when the layer does not exist. Carried out in the skill before test 11.

**Finding 2.** That answer only works when the 1200 build knows the other widths before it starts. Today the 1200 build is finished before anyone looks at 810 and 390.
- **Recommendation 2.** Build layers that only 810 or 390 needs in the 1200 version, but hidden. Written down as a recommendation for the 1200 build [22]. Carried out in test 20 (1 December) [27].

## Test 11 (27 November): Haiku builds section 06 at 810 and 390

**Test setup.**
- Prompt: as for section 02, plus a required fix loop with the stop rule and the rule for hidden layers [prompt](evidence/prompts/haiku-06.md).
- Sections: 06 at 810 and 390.
- Result: 1/1 sections passed the visual check at 810 and 1/1 at 390. The height was not measured, so neither counts as a pass.

**What was done.** A Haiku agent built section 06 at both widths [21]. Recommendation 2 of test 9 (a way to measure height) was not yet in place.

| Went well: section 06 at 810, all six visual answers yes | |
| --- | --- |
| ![Section 06 at 810 in Framer](evidence/haiku-06/06-810-framer.jpg) | ![Section 06 at 810 on the live page](evidence/run-1/06-810-live.jpg) |

Went wrong: nothing visible in the final screenshots. What went wrong was that the height was never measured, so neither row counts as built.

**Findings and recommendations.**

**Finding 1.** With a fix loop, Haiku edited the section until it looked right.
No change needed.

**Finding 2.** The height still could not be measured. A Framer screenshot comes back at its real size, so its pixel height is the height. Test 3 had measured heights this way by hand [17], but the step never got into the skill. That was a step back.
- **Recommendation 1.** Carry out recommendation 2 of test 9 and recommendation 2 of test 8 in one check script. It measures the height from the screenshot, compares the whole section and up to 8 blocks with the live page, and makes a side-by-side image. Carried out in the check script (`bp-check.mjs`) before test 13. Source: also test 3.

**Finding 3.** The edit list missed the heading, the intro and the image overlays. The reason: a structure difference on a layer also blocked the size and font edits for that layer.
- **Recommendation 2.** Let a structure difference block only the structure edits, not the size and font edits on the same layer. Carried out in the script before test 13.

**Other changes before the next run.** This script improvement did not come from a finding of this test:
- **Recommendation 3.** Carry out recommendation 5 of test 8 as one program per section and width. It finds or makes the replica, resets it, and applies the edit list plus the written hand fixes. This also solves the fourth hand fix of test 1 (Framer renames a new replica, so patching needed a second program). Carried out in the script before test 13.

**Goal for the next tests.** Here the goal was narrowed. Tests 3 and 5 tried to build all 22 rows at once and failed on most of them. The new goal: Haiku builds 2 sections alone, within 4 px, with no site-specific rules. Test 13 below uses two sections the script can handle. So it shows whether a small model can follow the skill. It does not show how many sections of a page need a worker. Reason for the goal: arbitrary.

## Test 12 (27 November): development runs of the measured check

**Test setup.**
- Prompt: the author's goal: "Haiku has recreated 2 sections independently, made sure that breakpoints are built and within 4 px range", without site-specific rules. Claude ran these runs while it built the script and skill improvements.
- Sections: 06 and 02 at 810.
- Result: 1/2 sections passed at 810 (06). Section 02 failed after several fixes. 390 was not tested.

**What was done.** Claude tried the new check script and programs while it built them [21].

| Went well: section 06 at 810 measured within 4 px | |
| --- | --- |
| ![Section 06 at 810 in Framer](evidence/dev-check/06-810-framer.jpg) | ![Section 06 at 810 on the live page](evidence/run-1/06-810-live.jpg) |

| Went wrong: section 02 at 810, a button runs off the right edge | |
| --- | --- |
| ![Section 02 at 810 in Framer](evidence/dev-check/02-810-framer.jpg) | ![Section 02 at 810 on the live page](evidence/run-1/02-810-live.jpg) |

**Findings and recommendations.**

**Finding 1.** The measured check works on a section the script can handle.
- **Recommendation 1.** Test the new check with Haiku on sections the script can handle, with the skill as the only guide. Carried out as test 13.

**Finding 2.** Section 02 never passed. It needs a layer to move, which no edit in a replica can do.
- Recommendation 2 of test 10 covers this. It was carried out later, in test 20.

## Test 13 (27 November): Haiku builds sections 03 and 08 from the skill alone

**Test setup.**
- Prompt: follow `BREAKPOINTS.md` exactly for sections 03 and 08, on branch `fix-test-10-04`, until every row is built or has hit the stop rule. The prompt gave no steps and no Framer facts [prompt](evidence/prompts/haiku-03-08.md).
- Sections: 03 and 08 at 810 and 390.
- Result: 2/2 sections passed at 810 and 2/2 at 390. Section 03 at 390 needed 4 fix cycles.

**What was done.** A Haiku agent built sections 03 and 08 at both widths, with the skill as its only guide [21].

| Went well: section 03 at 390, the row that needed the most fix cycles | |
| --- | --- |
| ![Section 03 at 390 in Framer](evidence/haiku-03-08/03-390-framer.jpg) | ![Section 03 at 390 on the live page](evidence/run-2/03-390-live.jpg) |

Went wrong: nothing. All four rows passed.

**Findings and recommendations.**

**Finding 1.** The goal is met. A small model built two sections alone and passed the check at both widths, in 8 minutes. These were the two easiest sections: both had already passed at 810 in tests 3 and 5. How many sections of a page need a worker is still unknown. The author's goal also asks that the result is confirmed independently.
- **Recommendation 1.** Check the agent's result independently. Carried out as test 14.

**Finding 2.** The agent used about 203,000 tokens for 4 rows. Tokens are the units of text an AI model reads and writes. All 22 rows of a page would not fit in one agent.
- **Recommendation 2.** Split the work: one worker per section, doing 810 first, then 390, with at most 6 at once. A coordinator agent only hands out work and checks it. Carried out in the skills (`BREAKPOINTS.md`, `BREAKPOINT-WORKER.md`, `ORCHESTRATION.md`) before test 17. The limit of 6 is Framer's limit on active sessions. This design was chosen from a list of options.

## Test 14 (27 November): independent check of the Haiku rows

**Test setup.**
- Prompt: none. Claude ran this check itself.
- Sections: the four Haiku rows: 03 and 08 at 810 and 390.
- Result: 2/2 sections passed at 810 and 2/2 at 390, with the same heights Haiku measured.

**What was done.** Claude took fresh Framer screenshots of the four Haiku replicas and measured them again [21].

| Went well: section 08 at 390, the same height as Haiku measured | |
| --- | --- |
| ![Section 08 at 390 in Framer](evidence/haiku-03-08/08-390-framer.jpg) | ![Section 08 at 390 on the live page](evidence/run-2/08-390-live.jpg) |

Went wrong: nothing. All four heights were the same as Haiku's.

**Findings and recommendations.**

**Finding 1.** A second check gives the same result and is cheap. So a run can check its own work.
- **Recommendation 1.** Add a verify step at the end of every run: run each built row's program again, without editing it, and check again. Carried out in the skill (`BREAKPOINTS.md`, phase "close") and the check script (`--verify`) before test 17.

## Test 15 (27 November): section 07 at 810 and 390, built by another agent

**Test setup.**
- Prompt: not recorded. Another agent ran this test outside this conversation, from the skill.
- Sections: 07 at 810 and 390.
- Result: 1/1 sections passed at 810 (after 3 fix cycles) and 1/1 at 390 (after 2 fix cycles).

**What was done.** The agent built section 07 with the measured check [23]. During the run, Framer split off a child branch (`chalky-delta`), a new branch split off from the test branch.

| Went well: section 07 at 390, live left and Framer right |
| --- |
| ![Section 07 at 390, live left, Framer right](evidence/section-07/07-390-compare.png) |

| Went wrong: section 07 at 810, the heading is centred where the live page aligns it left (live left) |
| --- |
| ![Section 07 at 810, live left, Framer right](evidence/section-07/07-810-compare.png) |

**Findings and recommendations.**

**Finding 1.** Both rows passed the height check, but the heading alignment is wrong. None of the six visual questions asks about alignment.
- **Recommendation 1.** Add a seventh visual question, on text alignment. Carried out in the skill (`BREAKPOINT-WORKER.md`) before test 17.
- **Recommendation 2.** Capture text alignment, so the script can add it to the edit list. Left for a later version (Appendix C, recommendation 17). Source: also finding 4 of test 4 (section 09).

**Finding 2.** The agent ended on a child branch and did not merge it, so its work was not on the run branch. Merging copies the work of one branch into another.
- **Recommendation 3.** A worker that ends on a child branch merges it into the run branch before it stops. Carried out in the skill (`BREAKPOINT-WORKER.md`) before test 17.

## Test 16 (27 November): screenshot cost

**Test setup.**
- Prompt: the author asked to use Playwright for screenshots to cut token cost, and to test that first. Playwright is a tool that controls a web browser. Claude ran the test.
- Sections: none built. One Framer program that returned only text.

**What was done.** A Framer program that returned only text was run through Framer's MCP connection [21]. The MCP connection is the link through which an agent works in Framer.

Went well and went wrong: this test built nothing, so there are no screenshots of a section.

**Findings and recommendations.**

**Finding 1.** The screenshot still came back to the agent as an image. Through the MCP connection, an agent cannot keep screenshots out of its context (its working memory).
- **Recommendation 1.** Try a route that saves screenshots as files instead. Carried out as a separate test, which is not part of this report, and for the whole pipeline in test 24 (1 December).

## Test 17 (27 November): offline test of the run scripts

**Test setup.**
- Prompt: none. Claude ran the scripts itself.
- Sections: no new build. The scripts ran on a copy of the four Haiku rows (03 and 08 at 810 and 390), without Framer.

**What was done.** Claude built the coordinator and worker set-up and the verify step, then tested the new run scripts. Two more rules were also chosen. First, the model depends on the row's status (Haiku, Sonnet, a stronger model for a retry; in Cursor the model that built the site). Second, each run has one state file, which records the status of each row and is marked complete at the end. Reason for both rules: arbitrary [21].

Went well and went wrong: this test ran without Framer, so there are no screenshots.

**Findings and recommendations.**

**Finding 1.** These all worked: the state file, the verify mode, copying a section's 810 hand fixes into its 390 program, closing a run, and running the driver script again without losing hand fixes.
No change needed.

**Finding 2.** A review of the files after this test found three gaps. A second run of the same page would reuse old 810 and 390 data. The coordinator's model was not named. The page itself never got its 810 and 390 breakpoints.
- **Recommendation 1.** Delete the old 810 and 390 data at the start of a run. Carried out in the skill (`ORCHESTRATION.md`). Source: the review after this test.
- **Recommendation 2.** Name the coordinator's model. Carried out in the skill (`ORCHESTRATION.md`). Source: the review after this test.
- **Recommendation 3.** Put the 810 and 390 versions on the page. Carried out in test 19. Source: the review after this test.

## Test 18 (27 to 30 November): full run on a second site, zeppelin-cat

**Test setup.**
- Prompt: the author's words "run a capture on new framer branch in enchanting whatsoever project. of this website https://www.zeppelin-cat.nl/nl" on the `three-breakpoints-spike` Git branch [prompt](evidence/full-run-zeppelin-2026-11-27/prompt.md). The agent then ran the whole pipeline: the 1200 build, the breakpoint setup, the workers and the close.
- Sections: all 10 sections of the zeppelin-cat.nl home page, at 810 and 390. A second site was chosen on purpose, to see whether the method works beyond the Towmotive page it was built on.
- Result: 4/10 sections passed at 810 and 4/10 at 390 (03, 04, 05 and 06). The other 12 rows were closed as needs-worker. The page step did not run.

**What was done.** A Cursor agent (model grok-4.7 for the orchestrator and every worker) ran the full pipeline on a new Framer branch (`zeppelin-cat-nl`, made from main) [25]. The 1200 build took 78 minutes. The breakpoint setup script took 25 seconds. Workers for sections 01 to 06 ran 6 at a time, from 15:52 to 16:16 UTC. Workers for sections 07 to 10 started after them. Three recommendations were not yet in place, because the run started before they were made: the page step (recommendation 3 of test 17), deleting old data at the start of a run (recommendation 1 of test 17), and naming replicas after their width (from test 19 below). After the run, Claude opened the branch read-only and checked the built rows against M1 to M18 [26].

| Went well: section 03 at 390, live left and Framer right, both 768 px, checked twice |
| --- |
| ![Section 03 at 390, live left, Framer right](evidence/full-run-zeppelin-2026-11-27/390/03-390-verify-compare.png) |

| Went wrong: section 06 at 810 passed the height check and all seven visual questions, but the heading font is wrong and the card icons are missing (live left, Framer right) |
| --- |
| ![Section 06 at 810, live left, Framer right](evidence/full-run-zeppelin-2026-11-27/810/06-810-verify-compare.png) |

**Findings and recommendations.**

**Finding 1.** The method works on a second site, but only through the workers. The script marked all 20 rows needs-worker, so no row could be built from the edit list alone. Every section had at least one structure difference that a replica cannot take, such as a different number of spacers (04, 05, 07), a different number of children, or an extra wrapper row [25]. One such difference marks the whole section. Yet the workers built sections 03 to 06 at both widths within 4 px, by applying the edit list and then hand fixes (4 to 19 per row). For example, they hid the spacers that the script had called blockers.
- **Recommendation 1.** Let a structure difference block only the layers it touches, not the whole section, and apply the rest of the edit list. This extends recommendation 2 of test 11 from single layers to the section verdict. Carried out in test 20 (1 December) [27].
- **Recommendation 2.** Turn the workers' fix patterns into script rules. The run wrote 14 of them, such as "hide spacer frames left over from a side-by-side layout" [25]. Left for a later version (Appendix C, recommendation 15). A person decides which ones become rules.

**Finding 2.** Sections 01 and 02 need layers that the 1200 build does not have: the phone link, logo and menu button of the header, and the progress bar of the deal slider. This is the limit found in test 10, now on a second site.
- Recommendation 2 of test 10 (build those layers in the 1200 version, but hidden) covers it. It was carried out later, in test 20.

**Finding 3.** Section 02 also hit a script bug. Its program matched 0 of 50 layers. The program only reads a capture id at the start of a layer name, and this 1200 build named layers like `cmp-030 n-000041` [25].
- **Recommendation 3.** Find the capture id anywhere in a layer name. Carried out in `breakpoints.mjs` before test 21, where sections 01 and 02 were built.

**Finding 4.** The checks passed rows with visible errors. All 8 built rows passed the height check, the verify check and all seven visual questions. The compare images still show the wrong heading font (Inter instead of the condensed live font), missing card icons in section 06, an off-centre button label in section 04 at 390 and one title that breaks at another word. M1 to M18 are not part of the run. A read-only check afterwards scored them on the 8 rows, and found M3, M12 and M17 not met [26].
- **Recommendation 4.** Add visual questions on font, icons and centring, and run M3 to M18 on every built 810 and 390 row. Left for a later version (Appendix C, recommendation 9).

**Finding 5.** The wrong font comes from the 1200 build. The site's fonts (ZType) are not in the Framer project, so the 1200 build used Inter (M3 not met [25]). The replicas inherit it.
- No change to the breakpoint step. The fonts must be added before the 1200 build. A Must for the next version (report, section 5, recommendation 5).

**Finding 6.** Connection failures stopped the workers of sections 07 to 10 twice, and two close agents once each. The close phase then marked those 8 rows needs-worker with the note "worker did not finish". So "needs-worker" now means two things: the row needs something a replica cannot do, or the agent never finished. The run took 65 hours from start to close, most of it in the gaps between the failed attempts.
- **Recommendation 5.** Give a row that did not finish its own status, and start it again in a later session instead of closing it as needs-worker. Made a Must for the next version (section 5, recommendation 8).

**Finding 7.** The page step did not run, so the page has only its 1200 breakpoint. The replicas are named "Variant 2" and "Variant 3", not after their width [26].
- No new recommendation. The page step and width names were added in test 19, after this run closed.

## Test 19 (30 November): page breakpoints

**Test setup.**
- Prompt: the author's words "Agent needs to create a breakpoint from all these variants, look into how to make an agent assemble all of those breakpoints from the replica variants in the most efficient way", then "Yes, build it". Claude ran the test.
- Sections: the home page with 10 placed sections, at 810 and 390. The run state was made by hand. Five sections were marked built at both widths. Section 09 was marked built at both widths, but without a recorded replica.
- Result: 5/10 sections were shown on their replica at 810 and 6/10 at 390. The rest stayed on the 1200 version. The page check failed on one row, section 09 at 810, as intended: that row was marked built, but no single replica could be found for it.

**What was done.** One Framer program added Tablet and Phone breakpoints to the home page and switched five sections to their replicas. Based on what that program showed, a script was built. It writes this program and checks the page. It was tested on `fix-test-10-04` [24].

| Went well: section 08 on the 810 page, on its replica |
| --- |
| ![Section 08 on the 810 page](evidence/page/page-810-section-08.jpg) |

| Went wrong: section 09 on the 810 page, kept on the 1200 version, runs off the right edge |
| --- |
| ![Section 09 on the 810 page](evidence/page/page-810-section-09.jpg) |

**Findings and recommendations.**

**Finding 1.** A page breakpoint can show each section on its own replica. That was an open question in test 10.
No change needed.

**Finding 2.** The new breakpoints copied the fixed desktop page height, so the footer was cut off. The navigation kept its 1200 px width.
- **Recommendation 1.** Set the page breakpoints to auto height and too-wide layers to full width. Carried out in the script (`bp-page.mjs`).

**Finding 3.** At 390 Framer gives no layer sizes, so only a screenshot can be measured.
- **Recommendation 2.** Check the 390 page by screenshot height. Carried out in the check script (`bp-page-check.mjs`).

**Finding 4.** The page links to a replica by its Framer id. Earlier tests left several replicas of the same width on some sections. So the script could not tell which one was meant, and section 09 stayed on 1200.
- **Recommendation 3.** Name replicas after their width and never delete one. Carried out in the script (`breakpoints.mjs`) and the skill (`BREAKPOINTS.md`).

**Finding 5.** This test ran on a branch with leftovers from earlier tests, not in a full pipeline run.
- **Recommendation 4.** Run the whole pipeline on a clean branch, with the page step. Carried out on zeppelin-cat in test 26. It was not repeated on Towmotive, so sections 05 and 11 stay as they were last built in test 3, where they failed.

## Test 20 (1 December): layer fixes, extra layers and blocked layers

**Test setup.**
- Prompt: the author's words "focus on implementing these two fixes be ambitious test if the fixes worked", with the two fixes on extra layers and the section verdict (test 10, recommendation 2, and test 18, recommendation 1) [prompt](evidence/prompts/layer-fixes.md). Claude changed the scripts and skills. Sonnet agents ran the rows in Framer.
- Sections: all 10 sections of zeppelin-cat.nl, at 810 and 390, on a new Framer branch made from the branch of test 18 (`bp-layer-fixes-test`). Each row ran its generated program unchanged, with no hand fixes and no worker. Round 1 ran all 20 rows. Round 2 ran six rows again, and round 3 ran rows 03 to 10 again. Rows 01 and 02 were not run again after round 1. Towmotive section 02 was not tested: its capture data is no longer in `Database`.
- Result: 3/10 sections passed at 810 (01, 08, 09) and 2/10 at 390 (01, 05), from the script alone. Before this test the script alone built no row on this site.

**What was done.** Two script changes, one for each fix [27].
- Extra layers. A new script (`bp-extra.mjs`) finds the layers that show at 810 or 390 but are hidden or left out at 1200. It describes each one from the live page at that width: frame, text, image or icon, with its size and place. The run program builds them in the 1200 version, but hidden, named by capture id, and shows them on the replica. This follows the Framer rule for content that only one breakpoint needs [1].
- Blocked layers. `responsive-patch.mjs` now compares children as sets. A layer that is hidden at the target width is hidden. Children in another order are reordered. Only a layer that moves to another parent, or has no element at 1200, is blocked. The rest of the edit list is still applied. A section is now patchable, partial (some layers blocked) or needs-worker (a build root has nothing to compare with).
- Between the rounds, six script bugs were fixed. The Framer runs had shown them (finding 4). The visual answers and the descriptions of what each compare image shows come from the test agents' reports in the session log [27]. The skills (`BREAKPOINTS.md`, `BREAKPOINT-WORKER.md`, `ORCHESTRATION.md`, `BUILDER.md`) now explain the statuses and the extra layers.

| Went well: section 01 at 390, built with 5 extra layers (phone number, logo, menu button and two backgrounds), live left and Framer right, both 100 px |
| --- |
| ![Section 01 at 390, live left, Framer right](evidence/layer-fixes/round-1/390/01-390-compare.png) |

| Went wrong: section 03 at 810, round 3. The headings break inside the word and the button labels are cut off, because the 1200 build uses another font (live left, Framer right) |
| --- |
| ![Section 03 at 810, live left, Framer right](evidence/layer-fixes/round-3/810/03-810-compare.png) |

**Findings and recommendations.**

**Finding 1.** The section verdict no longer stops the script. Before this test all 20 rows were needs-worker. Now 18 are patchable and 2 are partial (section 10: the social links move to another parent, and one layer shows with no extra layer for it). No row is needs-worker [27]. The edit lists now hold what the full-run workers did by hand, such as hiding the leftover spacers of section 05 and a layer of section 03 that the live page hides at 810 and 390 [25].
- Carried out: recommendation 1 of test 18 (block only the touched layers), in `responsive-patch.mjs` and `breakpoints.mjs`. The goal "at least one zeppelin-cat row is patchable" is met. "Fewer hand fixes per built row" was not measured, because no worker ran. 5 rows passed with no hand fix. In test 18 every built row needed 4 to 19 [25].

**Finding 2.** Hidden extra layers work. Section 01 passed at 810 and 390 without a worker. Its phone number, logo, menu button and two backgrounds were built in the 1200 version, but hidden, and shown on each replica. Only the small phone icon is missing. Section 02 got its slider progress bar and matches the live height within 4 px. It still fails, because the card headings wrap to two lines in the wrong font, and the area under the cards is white where the live page is dark.
- Carried out: recommendation 2 of test 10 (build the layers that 810 or 390 needs in the 1200 version, but hidden), in `bp-extra.mjs` and the run program. Section 01 meets the goal. Section 02 does not yet.
- **Recommendation 1.** Find why the dark background of section 02 and the phone icon of section 01 are not built. Dark background: built with no hand fix in test 26 [33]. Phone icon: left for a later version (Appendix C, recommendation 10).

**Finding 3.** Most rows that still fail differ by heading height. The 1200 build uses Inter, because the site's ZType fonts are not in the Framer project [25]. Inter is wider, so headings wrap to an extra line (03, 05 at 810, 07, 09 at 390) or break inside a word where the edit list sets a fixed width measured in the live font (03, 10). Section 07 is the clearest case: all seven visual questions pass, and the only difference is one extra heading line.
- No new recommendation. Adding the fonts before the 1200 build is a Must for the next version (report, section 5, recommendation 5).

**Finding 4.** The Framer rounds found six bugs that the offline checks did not show. Spacers named "spacer before" were not found (07). Extra layers were looked up by an exact name (10). Opacity was not compared (06, 09). The section frame kept its fixed 1200 height and padding: on 08 with several build roots, and on 07 with one, where it left a band of 160 px above the heading. Two nested layers with the same capture id both got the stack direction (04). And Framer refuses a gap on a space-between frame (10). After the fixes, 07 went from 113 to 51 px too tall at 810, 08 from 161 px to within 1 px at 810, and 04 from 320 to 47 px at 390.
- **Recommendation 2.** Run every script change in Framer, not only offline. Carried out in this test (rounds 2 and 3).

**Finding 5.** Some differences are not in the edit list at all. Card icons are missing (06, and the menu chevrons of 10). A heading starts with a space (06). Thin white lines from the live page's decorations cross the text (04). The striped background sits in another place (05, 09). The heading of 08 at 390 stays on one line and is cut off, where the live heading wraps.
- **Recommendation 3.** Find out how these icons, lines and decorations are captured, and add them to the 1200 build or the edit list. Left for a later version (Appendix C, recommendation 10).

**Finding 6.** An extra layer is built only once. On section 10 the extra layers were built in round 2 with the gap error. The round 3 fix did not reach them, because the program skips an extra layer that already exists.
- **Recommendation 4.** Let the run program update an existing extra layer when its description changes. Left for a later version (Appendix C, recommendation 14).

## Test 21 (1 December): breakpoint run with the fixed scripts, zeppelin-cat

**Test setup.**
- Prompt: the author's words "now you can start creating breakpoints again from breakpoint skill" [prompt](evidence/full-run-zeppelin/prompt.md). A Cursor agent (grok-4.7) ran the breakpoint skill: setup, workers and part of the close.
- Sections: all 10 sections of zeppelin-cat.nl at 810 and 390, on the 1200 build of 27 November. Branch `zeppelin-cat-nl-no-bp`, made from the branch of test 18, with the old 810 and 390 replicas removed first. The scripts were the ones from test 20 above. The shared session change was not in the skills yet.
- Result: 9/10 sections passed at 810 and 9/10 at 390, all except section 10. Each built row passed its check, an independent verify run and the seven visual questions. The page check failed at both widths.

**What was done.** The setup script marked 18 rows patchable and 2 partial (section 10), as in test 20. Six workers started at once, and the rest as a slot freed. The workers ran from 10:19 to 10:41 UTC. Section 10 was tried three times and stopped each time on a screenshot error. The coordinator then verified all 18 built rows, ran the page step, wrote `findings.md` and closed the run at 11:22 UTC [28].

| Went well: section 03 at 810, verify run, live left and Framer right, both 768 px |
| --- |
| ![Section 03 at 810, live left, Framer right](evidence/full-run-zeppelin/810/03-810-verify-compare.png) |

| Went wrong: section 10 at 810. The menu words break inside the word, the chevrons, dividers and social icons are missing, and the row was never finished (live left, Framer right) |
| --- |
| ![Section 10 at 810, live left, Framer right](evidence/full-run-zeppelin/810/10-810-compare.png) |

**Findings and recommendations.**

**Finding 1.** With the fixed scripts, the workers built 18 of 20 rows. Test 18 built 8 [25]. Sections 01 and 02, which need extra layers, were built at both widths. Section 07, which no worker finished before, was built at both widths.
- Carried out: the two fixes of test 20. This run shows they hold in a full worker run.

**Finding 2.** Fewer hand fixes per built row. The 18 built rows have 90 fix entries, 5 per row. The 8 rows of test 18 had 82, 10 per row. On the same 8 rows (sections 03 to 06) the count went from 82 to 49 [25] [28]. One row, 08 at 810, needed no fix. Many fixes are for the wider font, as the fix patterns show [28].
- The aim "fewer hand fixes per built row" of the section verdict fix (test 18, recommendation 1) is met. No new recommendation.

**Finding 3.** The breakpoint work took 35 minutes for 20 rows, from 10:19 to 10:54 UTC, when the last section was closed. Verify went on to 10:56, and the run was closed at 11:22 UTC, 63 minutes after the start [28]. The 1200 build took 78 minutes [25]. Section 07 waited 5 minutes for a free slot, because 6 sessions were in use.
- Carried out after this run: workers share one Framer session (shared session test, 1 December [29]). Testing it was left for a later run.

**Finding 4.** Section 10 never finished. Its footer screenshot made the agent stop three times with "Invalid Image, extreme dimensions" [28]. Both rows were closed as needs-worker with the note "worker did not finish", as in test 18.
- **Recommendation 1.** Keep the screenshots of a run program within a size the agent can read, for example by cropping a tall section into parts. Carried out in another way in test 24: run programs take no screenshot at all. The unfinished-row status is section 5, recommendation 8.

**Finding 5.** This is the first run with a page step, and the page is wrong. The Tablet and Phone breakpoints show sections 01 to 09 on their replicas. But each section on the page keeps its 1200 height, and so does the "band" frame around some of them: 1142 px for section 06, whose replica is 617 px. So replicas overflow into the next section or leave gaps, and both pages stay 8600 px high [28]. The page was read in Framer afterwards: the breakpoints are vertical stacks with height auto, and the section frames have fixed heights.
- **Recommendation 2.** Let the page program set every section on the Tablet and Phone breakpoints, and its band frame, to height auto. Carried out in `bp-page.mjs`. Run in Framer in test 22 and test 25.

| Page at 810 after the page step: replicas in slots of their 1200 height (live left, Framer right) |
| --- |
| ![Page at 810, live left, Framer right](evidence/full-run-zeppelin/page-810-compare.jpg) |

**Finding 6.** The page program read the run branch from the 1200 build. This run used another branch, so the program refused to write. The agent sent a changed copy [28].
- **Recommendation 3.** Give the page script the run branch. Carried out in `bp-page.mjs` (`--branch`) and `BREAKPOINTS.md`.

**Finding 7.** The old replicas were deleted before the run, which `BREAKPOINTS.md` forbids. It was asked for separately, before the run [28].
- No new recommendation.

**Scope change (1 December):** from here the tests aim at the assembled page, not at single rows. Reason: after recommendation 2 of test 21 (section height auto on the page), the Cursor agent ran the page step again, and the page check failed every section at both widths.

## Test 22 (1 December): page slots

**Test setup.**
- Prompt: the author's words "okey solve this problem, be ambitious, review at the end against independent agent", with a research cycle of two proposals and a synthesis [prompt](evidence/prompts/page-slots.md). Claude did the research, the fix and the test. A separate agent reviewed the code.
- Sections: all 10 sections of zeppelin-cat.nl, at 810 and 390. On a scratch branch made from the run branch (`bp-slot-test`), Claude ran rows 03, 07 and 08 again with their programs unchanged, then the page step. The run branch was only read.
- Result: 8/10 sections passed the page check at 810 and 8/10 at 390. Section 03 failed on the colour of the space above and below it, and section 10 was not built. Before the fix, 0/10 passed at both widths.

**What was done.** Claude found two causes and changed four scripts [30]. A separate agent then reviewed the code. It found 9 problems, and Claude fixed 7 of them.

| Went well: the page at 810 after the fix, live left and Framer right. Sections 01 to 09 sit in their live slots |
| --- |
| ![Page at 810 after the fix, live left, Framer right](evidence/page-slots/after/page-810-compare.jpg) |

| Went wrong: the page at 810 before the fix. Every section was measured at its 1200 height (live left, Framer right) |
| --- |
| ![Page at 810 before the fix, live left, Framer right](evidence/page-slots/before/page-810-compare.jpg) |

**Findings and recommendations.**

**Finding 1.** The page program measured the page in the same Framer call that changed it. Framer returned the layout from before the changes, so every section read its 1200 height.
- **Recommendation 1.** Change the page and measure it in separate calls. Carried out: `page-run.js` only writes, and the new `page-measure.js` only reads, in its own call (`bp-page.mjs`).

**Finding 2.** The space between sections belonged to no section. Each replica was checked against its own content only. The 528 px between sections (208 px above 03, and 80 px before 04, 07, 08 and 09) was left out, so the page came out 528 px short.
- **Recommendation 2.** Give each space to one neighbour, as top or bottom padding of its replica, and check each section against its live slot. Carried out in `breakpoints.mjs` and `bp-page-check.mjs`. The page went from 7902 to 8430 px at 810 (live 8462), and from 8820 to 9348 px at 390 (live 9645). Every built section came within 1 px. The rest is section 10, which was not built.

**Finding 3.** The review found ways the check could pass a wrong page:
- A missing or old page measure fell back to the row checks, which always passed.
- A section with no live box was never checked.
- Re-running setup left rows "built" with a check against an old height.
- Space that a section owns could be lost without a note, and a wrong colour in it was only a note.
- **Recommendation 3.** Fail the page when it was not measured, check every section Framer shows, and reopen a row whose live height changed. Carried out in `bp-page-check.mjs`, `bp-state.mjs` and `breakpoints.mjs` (review points 1 to 6 and 9) [30].
- **Recommendation 4.** Two review points are not fixed. A band section uses its 1200 edges at narrower widths, so it can overlap its neighbour when the space shrinks. A section that overlaps the one above by more than 1 px gets only a variant check. Neither happens on zeppelin-cat. Left for a later version (Appendix C, recommendation 21).

**Finding 4.** The space above and below section 03 is white on Framer and dark on the live page. The 1200 build lacks the dark band and the heading "Machines die het verschil maken" above the cards. That is a gap in the 1200 build, not in the breakpoints.
- **Recommendation 5.** Build the intro of section 03 into the section component in the 1200 build. Made a check for the rebuild (report, section 5, "Checks for the rebuild").

**Finding 5.** The heading of section 08 at 810 runs past the right edge in Inter. The height check cannot see it. Left out here. Test 24 measures the published page instead (finding 3 there).

## Test 23 (1 December): section 10 fix

**Test setup.**
- Prompt: the author's words "build the section 10 fix that into the skill and let me run cursor one more time to see if it worked" [prompt](evidence/prompts/section-10-fix.md). Claude changed the scripts. A Cursor agent (grok-4.7) then ran the breakpoint skill on the run branch with a short prompt [prompt](evidence/prompts/section-10-and-slots.md).
- Sections: setup reopened rows 01, 03, 07, 08 and 10 at 810 and 390, because their live height or program had changed. Branch `zeppelin-cat-nl-no-bp`.
- Result: 9/10 sections passed at 810 and 9/10 at 390, all except section 10. Section 10 did not finish at either width.

**What was done.** Two script changes for section 10, both tested offline first [31].
- **Folding wrappers.** On the live page the social links sit in the same wrappers at every width. The scripts removed a wrapper that is exactly the size of its child at 1200, but not at 810, where it is centred in a wider parent. That looked like a layer moving to another parent, which blocked the section. The scripts now remove such wrappers at every width, so section 10 has no blocked layers.
- **One-line text.** The accordion headings ("MODELLEN", "RENTAL" and so on) are extra layers that only 810 and 390 show. Their text had a fixed width measured in the site font. Framer draws them in Inter, which is wider, so five headings wrapped onto two lines ("RENTA / L"): 5 × 24 px, the whole 120 px of the failure. Text that is one line on the live page now hugs its words, as in the 1200 build.

| Went well: section 10 at 810 on the run branch. The replica is 1019 px tall against 1018.69 live, and the headings stay on one line |
| --- |
| ![Section 10 at 810 on Framer](evidence/invalid-image/10-810-za3pvxqso.jpg) |

| Went wrong: no picture. The workers stopped before they saved one (finding 2) |
| --- |

**Findings and recommendations.**

**Finding 1.** The layout fix worked. On the run branch the 810 replica of section 10 was 1019 px tall, against 1018.69 px live [31].
- Carried out in `responsive-patch.mjs` and `bp-extra.mjs`.

**Finding 2.** Every section 10 worker stopped with "Invalid Image … images with extreme dimensions are rejected". Both rows were closed as needs-worker. Test 16 had already found that the Framer tool adds every screenshot to the agent's context. A test on the scratch branch showed that this happens even when the program does not return the screenshot. The run program took a screenshot of each block, including two divider lines of 672 × 1 px [31].
- This is recommendation 1 of test 21 (screenshots within a size the agent can read). Carried out in the next test.

**Goal change (1 December):** from here on no Framer program takes a screenshot. Every picture and size of Framer work comes from the published branch preview, opened in Playwright. Reason: Framer screenshots were too big for the agent to read, and stopped every section 10 worker. This returns to the Playwright route of test 16 (27 November). Publishing is allowed for the branch preview only, never for staging or production.

## Test 24 (1 December): screenshots through Playwright

**Test setup.**
- Prompt: the author's words "change the normal screenshot instruction to playwright instruction, ensure that all agents will follow this rule", and the author's answer "Yes, branch previews" to the question whether agents may publish [prompt](evidence/prompts/playwright-screenshots.md). Claude changed the scripts and skills and tested them on the scratch branch.
- Sections: section 10 at 810 from start to finish, and the page check at 810 and 390, on the scratch branch.
- Result: 1/1 section passed at 810 (section 10). The page check on the published page failed section 08 at 810.

**What was done.** Claude first made the run program skip very thin or tall screenshots. The author asked for Playwright instead, and that replaced it [31].
- A new script, `preview.mjs`, opens the published branch preview at a width. It finds layers by name, measures their size and lines of text, and saves pictures and compare images to files. Compare images come in parts of at most 1600 px.
- A new Framer program, `publish-preview.js`, publishes the branch preview. It publishes nothing on main, or when Framer's target is not the branch preview.
- The run programs and `page-run.js` take no screenshot. They show the replica on the page at its width and publish the branch preview. `bp-check.mjs` and the page check measure that preview.
- The 1200 build gets a preview page. Before, organism workers took Framer screenshots of the canvas. Now each one measures its component on that page, and the page is deleted at the end.
- A new skill, `SCREENSHOTS.md`, holds the rule. All breakpoint and build skills point to it.

| Went well: section 10 at 810 on the published preview, live left and Framer right, 1018.69 against 1018.7 px |
| --- |
| ![Section 10 at 810, live left, Framer right](evidence/invalid-image/10-810-compare.png) |

| Went wrong: section 08 at 810 on the scratch branch's published page. The heading wraps onto a second line, so the section is 537.5 px against 486 live (live left, Framer right) |
| --- |
| ![Section 08 at 810, live left, Framer right](evidence/invalid-image/page-810-08-compare.png) |

**Findings and recommendations.**

**Finding 1.** With Playwright, no image reaches the agent. Section 10 at 810 passed with every block within 0.01 px, including the two 1 px lines. Playwright opened the preview without a login, and publishing took less than a second [31].
- Carried out: recommendation 1 of test 16 (save screenshots as files) and recommendation 1 of test 21 (screenshots the agent can read), for every Framer screenshot in the pipeline, in `preview.mjs`, `publish-preview.js`, `breakpoints.mjs`, `bp-check.mjs`, `bp-page.mjs` and `bp-page-check.mjs`.

**Finding 2.** A rule in one skill does not reach every agent. Agents in Cursor and Claude Code read different files, and subagents may not read the skill at all.
- **Recommendation 1.** Put the rule where every agent sees it, and block a screenshot before it runs. Carried out: an always-on Cursor rule (`.cursor/rules/framer-screenshots.mdc`), and a hook (`scripts/hooks/no-framer-screenshot.mjs`) for Claude Code (`.claude/settings.json`) and Cursor (`.cursor/hooks.json`). In Claude Code the hook blocked a test program. In Cursor it is not tested, because Cursor's hook documentation could not be read. For Cursor the test was left for a later version (Appendix C, recommendation 12).

**Finding 3.** The published page can differ from the canvas. On the scratch branch, the heading of section 08 at 810 wraps onto a second line on the published page. The canvas cut it off and measured 487 px. The check now measures what a visitor sees.
- No new recommendation.

**Finding 4.** The new programs changed the code of every run program, but not their edit lists. Rebuilding every built row for that would waste a run.
- **Recommendation 2.** Reopen a built row only when its edit list or live height changes, and reopen a needs-worker row also when only the code changed. It narrows the reopen rule of tests 22 and 23, which reopened every row whose live height or program changed. Carried out in `breakpoints.mjs` and `bp-state.mjs`. On a copy of the run, setup reopened only 10 at 810 and 390.

**Finding 5.** The preview page for the 1200 organism workers was not tested.
- **Recommendation 3.** Test it in the next 1200 build. Left for a later version (Appendix C, recommendation 13).

## Test 25 (1 December): breakpoint run with the preview check, zeppelin-cat

**Test setup.**
- Prompt: a short prompt that names the breakpoint skill and `SCREENSHOTS.md`, and starts a worker for section 10 only [prompt](evidence/prompts/section-10-images.md). A Cursor agent (grok-4.7) ran setup, the section 10 worker, the verify step, the page step and the close.
- Sections: all 10 sections of zeppelin-cat.nl, at 810 and 390. Setup reopened only section 10. Branch `zeppelin-cat-nl-no-bp`.
- Result: 9/10 sections passed at 810 and 9/10 at 390, all except section 03. The page check passed at both widths for the built sections; the page is not yet complete.

**What was done.** Setup ran at 15:26 UTC. The section 10 worker built both rows in one cycle each, and finished at 15:30 UTC. The coordinator then verified every built row on the published preview, ran the page step and closed the run at 15:46 UTC. It closed section 03 as needs-worker, because the intro above the cards is missing [32].

| Went well: section 10 at 810, verify run on the published preview, live left and Framer right, 1018.69 against 1018.7 px |
| --- |
| ![Section 10 at 810, live left, Framer right](evidence/preview-run/810/10-810-verify-compare.png) |

| Went wrong: section 03 at 810. The heights match (1056 px), but the heading and intro above the cards are missing (live left, Framer right) |
| --- |
| ![Section 03 at 810, live left, Framer right](evidence/preview-run/810/03-810-verify-compare.png) |

**Findings and recommendations.**

**Finding 1.** Section 10 was built at both widths, in one cycle each, with no "Invalid Image". At 810 it is 1018.7 px against 1018.69 live, and at 390 1284.36 against 1284.38 [32]. This is the first time section 10 was built on the run branch, and the first time at 390. The worker still added one hand fix: width 1fr on 12 accordion layers. These are extra layers that were built in an earlier run, with the old fixed width. No extra layer was built or updated in this run, so the one-line text rule of test 23 did not reach them.
- Carried out: tests 23 and 24. The old extra layers were left for a later version (test 20, recommendation 4; Appendix C, recommendation 14).

**Finding 2.** The page check passed at both widths for the built sections, for the first time. The page is not yet complete. Every measured built section is within 0.6 px of its live slot on the published page. Section 01 was not measured (finding 4). The page is 8224 px against 8462 live at 810, and 9408 against 9645 at 390. In both cases the whole difference is section 03 (238 px), which stays on its 1200 layout [32].
- Carried out: recommendation 2 of test 21 (section height auto on the page), and recommendations 1 to 3 of test 22.

**Finding 3.** Section 03 cannot be finished as a replica. Its intro is a separate layer next to the cards component, so the replica cannot add it. The cards themselves match: 1056 px at both widths.
- This is recommendation 5 of test 22, which was made a check for the rebuild (report, section 5, "Checks for the rebuild").

**Finding 4.** The verify step could not measure section 01. Its run program hides the layer that `bp-check.mjs` looks for (`n-000012`), so the check cannot find it on the page. The page check could not measure it either. Section 01 passed its earlier check.
- **Recommendation 1.** Let `bp-check.mjs` and the page check measure a visible layer of the section when the capture layer is hidden. Left for a later version (Appendix C, recommendation 11).

**Finding 5.** Icons are still missing: the phone icon of section 01, and the chevrons, row lines and social icons of section 10.
- These are recommendations 1 and 3 of test 20, which were left for a later version (Appendix C, recommendation 10).

**Finding 6.** Section 08 at 810 was expected to fail, from test 24. It passed: 486.38 px against 486.14 live. The scratch branch had an older copy of 08. Test 23 had built 08 again on the run branch after the scratch branch was made [32].
- **Recommendation 2.** Make a new scratch branch from the run branch before each test. Left for a later version (Appendix C, recommendation 19).

**Finding 7.** The hook blocked no call. No agent tried to take a screenshot, so this run does not show whether Cursor runs the hook.
- This is recommendation 1 of test 24. For Cursor the test was left for a later version (Appendix C, recommendation 12).

## Test 26 (2 December): breakpoint run from a new branch, zeppelin-cat

**Test setup.**
- Prompt: the author's words "delete: Database/breakpoints/zeppelin-cat/ Start a new sub branch from zeppelin branch delete exisitng breakpoints other than 1200 and then start building breakpoints according to the breakpoint skill" [prompt](evidence/prompts/bp2-run.md). A Cursor agent (grok-4.7) ran the whole breakpoint skill: setup, ten workers, verify, the page step and the close. Afterwards the author asked it for a run report, and it read Framer to answer two questions on faults the author had seen.
- Sections: all 10 sections of zeppelin-cat.nl, at 810 and 390. New branch `zeppelin-cat-nl-bp2`, made from the branch of the 1200 build of 27 November, with the old 810 and 390 replicas removed and no earlier run data.
- Result: 8/10 sections passed at 810 and 8/10 at 390, all except 01 and 03. The page check passed at both widths for the built sections; the page is not yet complete.

**What was done.** The run went from the prompt at 09:03 UTC to the close at 09:38 UTC. The workers worked on all 20 rows between 09:10 and 09:27 UTC. 16 were built and 4 were closed needs-worker. The verify step passed on all 16 built rows. There was no connection failure and no restart [33].

| Went well: the page at 810 on the published preview, live left and Framer right. Every section except 01 and 03 is on its replica |
| --- |
| ![Page at 810, live left, Framer right](evidence/bp2-run/page-810-compare.png) |

| Went wrong: section 03 at a smaller width. On the Framer page (left) the cards stay side by side and run past the edge. The live page (right) stacks them | |
| --- | --- |
| ![Section 03 cards on the Framer page](evidence/bp2-run/03-framer-cards-row.png) | ![Section 03 cards on the live page](evidence/bp2-run/03-live-cards-stacked.webp) |

**Findings and recommendations.**

**Finding 1.** This is the first breakpoint run that went from start to close in one go: 35 minutes for setup, 20 rows, verify, page step and close. The page check passed at both widths for the built sections, as in the chain of runs of 1 December, but the page is not yet complete. The page is about 238 px short at both widths, and all of it is section 03 [33]. The run started from the 1200 build of 27 November, not from a fresh 1200 build.
- The three runs from a fresh 1200 build, which the plan asked for, were left for a later version (see section 4).

**Finding 2.** Fewer hand fixes. The 16 built rows have 58 fix entries, 3.6 per row [33]. In test 21 the 18 built rows had 5 per row [28]. Three rows needed none: 08, 09 and 10 at 810. Section 10 at 390 has the most, 12 entries, all to centre its link rows. Text alignment is not captured.
- No new recommendation. Text alignment is recommendation 2 of test 15, which was left for a later version (Appendix C, recommendation 17).

**Finding 3.** The header (section 01) at 1200 shows only the menu links and the Contact button ([picture](evidence/bp2-run/01-1200-framer-header.png)). The live header at 1200 also has a top bar with the phone number and a second bar with the logo. The 1200 build of 27 November left these out. The breakpoint run did not cause it: its hand fixes went to the replicas only. But `bp-extra.mjs` treated the phone number, logo and bars as layers that only 810 and 390 show, and built them into the 1200 version hidden. So the gap of the 1200 build was hidden instead of reported [33].
- **Recommendation 1.** Let `bp-extra.mjs` report a layer that the live page shows at 1200 but the 1200 build lacks as a fault of the 1200 build, and show it at 1200 instead of hiding it. Made a check for the rebuild (report, section 5, "Checks for the rebuild").

**Finding 4.** Section 03 at 810 and 390 is built right as a replica: the cards stack vertically and the height matches, 1056 px. The row was closed needs-worker for the missing intro, so the page keeps the horizontal 1200 version. A visitor sees the cards side by side.
- **Recommendation 2.** Show the replica on the page when a row is needs-worker only for a missing layer and its height check passed, and note the missing layer. Made a Must for the next version, narrowed in version 1.1 of the report to missing decorations such as lines and icons, because a visitor would otherwise see section 03 without its heading and intro (report, section 5, recommendation 7). The intro itself is a check for the rebuild.

**Finding 5.** Section 01 was closed needs-worker at both widths, because the phone icon is missing. In test 21 it was built with the same icon missing. So the worker judged it more strictly, and the page keeps the 1200 header at 810 and 390. The page check does not measure section 01, so the step back does not show in it.
- No new recommendation. The icon is recommendation 1 of test 20, and the measure of section 01 is recommendation 1 of test 25. Both were left for a later version (Appendix C, recommendations 10 and 11).

**Finding 6.** The author's prompt asked to delete the old breakpoints, which `BREAKPOINTS.md` forbids. The agent wrote its own clean-up program. It read the width "1200px" as 120 and tried to remove the Desktop breakpoint. Framer refused, so nothing was lost [33].
- **Recommendation 3.** Give the skill one safe way to start again: a new branch from the 1200 build branch, or a clean-up script that only removes 810 and 390 replicas. Made a Must for the next version in version 1.1 of the report (section 5, recommendation 6).

**Finding 7.** The hook blocked no call, and no agent tried a screenshot.
- This is recommendation 1 of test 24. For Cursor the test was left for a later version (Appendix C, recommendation 12).

## Test 27 (2 December): criteria check of the test 26 result

**Test setup.**
- Prompt: a read-only check of the success criteria of section 1 of the report, on the result of test 26. A Claude agent opened the test 26 branch `zeppelin-cat-nl-bp2` and changed nothing: four Framer programs, all with `changedNodeCount: 0` (no layer changed). No Framer screenshots.
- Sections: the 16 built rows of test 26, and the page breakpoints.
- Result: height within 4 px and no custom code met in 16 of 16 rows. M3 to M18 partly met [34].

**What was done.** The agent first checked that no run was active on zeppelin-cat (the run state of test 26 was closed at 09:38 UTC). It read the page breakpoints and every replica in Framer, and took the heights and times from the test 26 files, because Framer reads give no real heights.

**Findings and recommendations.**

**Finding 1.** The page has its Tablet and Phone breakpoints. At both widths, sections 02 and 04 to 10 show their replica, and sections 01 and 03 their 1200 version.

**Finding 2.** No built row uses custom code: no code components, no code overrides, and no code files in the project (M2).

**Finding 3.** M4 (font size) fails on the replicas, while the 1200 build met it. In 10 of 16 rows a hand fix changed a font size, and at least 7 of those moved away from the live size to fit the wider Inter font. M3 (font family) and M12 (fill colour, missing icons) fail on both. M5, M7 to M11 and M13 are not measured. M14 to M18 are met only by the workers' own yes/no answers, which passed rows with visible errors before (milestone 4, finding 2).
- No new recommendation. The fonts are a Must (report, section 5, recommendation 5), and the icons are Appendix C, recommendation 10.

**Finding 4.** Framer reads give every replica a height of 200 px. Real heights come only from the published preview.
- No new recommendation. The checks already measure the published preview (test 24).

## Test 28 (4 December): repeat of test 26 from a new branch, zeppelin-cat

**Test setup.**
- Prompt: the test 26 prompt with a fixed branch name and one line that limits the clean-up: "When deleting, remove only replica variants whose width is exactly 810 or 390. Never remove the Desktop (1200) breakpoint or any 1200 layer." [prompt](evidence/prompts/repeat-runs.md). A Cursor agent (grok-4.7, the model of test 26) ran the whole breakpoint skill. Afterwards the author asked it for a run report, with no Framer edits and no screenshots.
- Sections: all 10 sections of zeppelin-cat.nl, at 810 and 390. New branch `zeppelin-cat-nl-bp3`, made from the branch of the 1200 build of 27 November, with the old 810 and 390 replicas removed and no earlier run data.
- Result: 8/10 sections passed at 810 (all except 01 and 03) and 7/10 at 390 (all except 01, 03 and 10). The page check passed at both widths for the built sections; the page is not yet complete.

**What was done.** The run went from the prompt at 10:27 UTC to the close at 11:11 UTC, 44 minutes. The workers worked on all 20 rows between 10:35 and 10:54 UTC, 19 minutes. The verify step took 5 minutes, and found one row wrong (10-390). The retry of that row took 6 minutes, and the page step 2. 15 rows were built and 5 closed needs-worker. There was no connection failure [35].

| Went well: the page at 810 on the published preview, live left and Framer right. Every section except 01 and 03 is on its replica |
| --- |
| ![Page at 810, live left, Framer right](evidence/bp3-run/page-810-compare.png) |

| Went wrong: section 10 at 390 after the first worker, live left and Framer right. The footer links are left-aligned, and the chevrons, menu lines and social icons are missing. The verify step sent the row back for the alignment only |
| --- |
| ![Section 10 at 390, verify compare](evidence/bp3-run/390/10-390-verify-compare.png) |

**Findings and recommendations.**

**Finding 1.** The run is 9 minutes slower than test 26 (44 against 35 minutes), but the workers took about the same time (19 against 17 minutes). The extra time is the 10-390 retry and a longer setup with the clean-up. Both runs are below the limit of 78 minutes (report, section 1) [35].

**Finding 2.** The safe clean-up worked. The agent removed 14 replica variants, read the widths right and did not touch Desktop. A second read found no 810 or 390 replica left and Desktop still at 1200 px. In test 26 the agent tried to remove Desktop (test 26, finding 6) [35].
- No new recommendation. One line in the prompt was enough this time; the safe restart in the skill stays a Must (report, section 5, recommendation 6).

**Finding 3.** Section 10 at 390 was built by its first worker, but the verify compare failed on visual question 7: the footer links were left-aligned where the live page centres them. The retry centred the links, but closed the row needs-worker, because the chevrons are Font Awesome icons drawn in CSS (`::before`), not layers, and their frames stay empty. In test 26 the same row was built with the chevrons missing. So the verify step caught an alignment error this time, and the page keeps the 1200 footer at 390, which is 298 px shorter than the live footer [35].
- No new recommendation. Text alignment is Appendix C, recommendation 17, and the icons are recommendation 10. Under the narrowed rule (report, section 5, recommendation 7) this row would show its replica, because only decoration is missing.

**Finding 4.** Section 03 behaves as in test 26. The replicas stack the cards and match the live height (1056 px), and the row is needs-worker for the missing intro. The script itself hides the intro (`visible: false`) and proposes a right padding of 443 to 480 px on the card text, which narrows the column so the text breaks over the live number of lines. The worker lowered it to 380 to 420 px at 810 and 50 to 90 px at 390. The page keeps the 1200 version, 238 px short at both widths [35].
- No new recommendation. The intro is a check for the rebuild (report, section 5).

**Finding 5.** Fewer hand fixes than test 26: 42 entries on 15 built rows, 2.8 per row, against 3.6. Two rows needed none (09 and 10 at 810). Font sizes were changed again: 20 font changes in 9 of 15 built rows (test 26: 18 in 10 of 16), most of them a smaller heading so the text fits on the live number of lines, as in test 26 [35].
- No new recommendation. The fonts are a Must (report, section 5, recommendation 5).

**Finding 6.** The verify step for 10-390 is from before the retry. The retry wrote no new verify file, so the alignment fix is not verified by the script [35].
- No new recommendation. The row is needs-worker, so it is not on the page.

**Finding 7.** The hook blocked no call, and no agent tried a screenshot.
- This is Appendix C, recommendation 12.

## Test 29 (4 December): second repeat of test 26 from a new branch, zeppelin-cat

**Test setup.**
- Prompt: the test 28 prompt with `bp4` in place of `bp3` [prompt](evidence/prompts/repeat-runs.md). A Cursor agent (grok-4.7) ran the whole breakpoint skill, and afterwards wrote a run report, with no Framer edits and no screenshots.
- Sections: all 10 sections of zeppelin-cat.nl, at 810 and 390. New branch `zeppelin-cat-nl-bp4`, made from the branch of the 1200 build of 27 November, with the old 810 and 390 replicas removed and no earlier run data.
- Result: 8/10 sections passed at 810 and 8/10 at 390, all except 01 and 03. The page check passed at both widths for the built sections; the page is not yet complete.

**What was done.** The run went from the prompt at 13:22 UTC to the close at 14:02 UTC, 40 minutes. The workers worked on all 20 rows between 13:26 and 13:41 UTC, 15 minutes. The verify step took 5 minutes and sent section 04 back once. The retry took 7 minutes, and the page step 4. 16 rows were built and 4 closed needs-worker, the same rows as in test 26. There was no connection failure [36].

| Went well: the page at 390 on the published preview, live left and Framer right. Every section except 01 and 03 is on its replica, section 10 included |
| --- |
| ![Page at 390, live left, Framer right](evidence/bp4-run/page-390-compare.png) |

| Went wrong: section 03 is built right as a replica, but stays needs-worker for the missing heading and intro, so the page keeps the 1200 version with the cards side by side |
| --- |
| ![Section 03 at 810, compare](evidence/bp4-run/810/03-810-compare.png) |

**Findings and recommendations.**

**Finding 1.** The three runs give the same rows and the same page. Tests 26 and 29 built the same 16 rows; test 28 built 15, because section 10 at 390 was sent back for alignment. All three runs closed 01 and 03 needs-worker for the same reasons, and the page is 238 px short at 810 in all three. Every built row is within 0.6 px of the live height. The time was 35, 44 and 40 minutes, all below the limit of 78 minutes (report, section 1) [33] [35] [36].

**Finding 2.** The verify step caught a different error in each repeat. In test 28 it was the footer alignment of section 10 at 390; in test 29 a 1 px line (a CSS `::after` rule) across the card text of section 04 at both widths. The retry hid the line, and the second verify passed. Test 26 caught neither. So the visual questions find some errors, but not the same ones each run [36].
- No new recommendation. The visual questions are Appendix C, recommendation 9.

**Finding 3.** In sections 04 and 07 the worker changed the heading font to Fira Sans Extra Condensed, a narrow font, and kept a font size equal to the line height of the live page (51.13 px at 810, 37.27 px at 390). The live headings use ZType-Cn (a condensed font that the Framer project lacks). In tests 26 and 28 the same headings got a smaller size in Inter instead. So a narrow stand-in font met the height without a smaller size. In the other rows the size was still made smaller: 19 font changes in 9 of 16 built rows (test 26: 18 in 10 of 16; test 28: 20 in 9 of 15) [36].
- No new recommendation. It supports the fonts Must (report, section 5, recommendation 5): with the right font, fewer size changes are needed.

**Finding 4.** Section 03 behaves as in tests 26 and 28: the same right padding on the card text (380 and 420 px at 810, 50 and 90 px at 390), a matching height of 1056 px, and needs-worker for the heading and intro, which sit outside the section's component. The page check also notes that the band above section 03 is white on Framer and dark on the live page [36].
- No new recommendation. The intro is a check for the rebuild (report, section 5).

**Finding 5.** 53 hand fix entries on 16 built rows, 3.3 per row (test 26: 3.6; test 28: 2.8). Six rows needed none [36].

**Finding 6.** The safe clean-up worked again: 14 replica variants removed, Desktop read as 1200 px before and after. The hook blocked no call, and no agent tried a screenshot [36].
- No new recommendation. The safe restart is a Must (report, section 5, recommendation 6); the hook in Cursor is Appendix C, recommendation 12.
