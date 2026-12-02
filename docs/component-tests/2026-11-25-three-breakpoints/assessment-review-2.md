# Assessment review 2: Three breakpoints report

Reviewed: `report.md` (573 lines, version 0.3, 2026-12-02), Appendix D `test-log.md`, and spot checks of `evidence/bp2-run/`, `evidence/criteria-check/README.md` and the baseline in commit `1200f44`. Line numbers refer to `report.md`.

Out of scope by agreement with the author: a research question, the baseline difference between sites (80 min 46 s vs 78 min), neutral voice, inline term explanations, the limit of 5 limitations, the interview date and section 8. Agent hand fixes are treated as part of the design.

All relative links and images in `report.md` and `test-log.md` resolve to existing files. The baseline of 80 min 46 s (line 63) matches `build-report.md` in commit `1200f44`.

## Verdicts

| Learning outcome | Verdict | Why |
| --- | --- | --- |
| Realise-S2 | Mostly shown | A working component, tested in 26 iterations and checked against its own success criteria (test 27); weakened by the hypothesis site (Towmotive) not being the verdict site, one complete run, no automated tests of the scripts, and uncommitted code. |
| Manage & Control-S2 | Partly shown | Strong iteration control and measurable improvement (rows built, hand fixes per row), but time is measured inconsistently, key evidence of milestone 3 is lost, and a risk to the existing 1200 build (test 26, finding 6) is closed as "not taken further". |
| Analysis-S2 | Mostly shown | Clear root-cause work (tests 6, 10, 22), two sites, several agents and models, and honest limitations; weakened by an arbitrary selection (line 186), a "page check passes" headline that the check's own file marks incomplete, and a Field strategy that rests on the stakeholder who framed the requirement. |
| Advise-S2 | Partly shown | Recommendations are traceable with evidence and success measures, but the "Overall direction" (line 355) changes the specification (1920/1440 instead of 1200) without a ranked, evidenced recommendation row, the four Musts are unranked and not validated with the stakeholder, and the alternatives (lines 97 to 101) are thin. |

## 1. Reason and evidence

**Introduction.** The purpose is clear (line 20, line 24, line 26). Two leftovers mislead the reader:
- Line 22 says the prototype "was improved over 18 tests on the Towmotive an Zeppelin-cat home pages". Lines 57, 105 and Appendix B give 26 tests plus test 27. "an" should be "and".
- Line 22 says "Section 7 is left for an expert". Section 7 is filled in (lines 411 to 429).

**Background.** It sits after the hypothesis and the success criteria (line 41), so the reader meets "1200 build", "replica" and "map" before learning what the tool is. The organisation is not described: line 43 says what Fightclub builds, not what Fightclub is. The project plan is named ("see 39 - Project plan 2.0", line 43) but not linked or listed in Appendix E. The requirement (line 4, line 45) has no source: it is not a user story in `docs/requirements.md`, and the report does not say where or when the lead designer stated it.

**Problem evidence.** Line 49 gives a measured number (81 minutes [6]), which is good. The "about four hours" from scratch is an estimate (3 x 81 min), and the success claim in line 377 compares the 35-minute run against this estimate (2 h 40 min), not against a measured build at 810 or 390. The tool cannot build at 810 or 390 from scratch today (line 45), so the estimate assumes a from-scratch path that does not exist. An assessor will accept it as an estimate, but expects it named as such in the conclusion.

**Evidence that rests on lost or unexported sources.** Milestone 3 (lines 184 to 234), the milestone that introduced the measured check, the fix loop and the verify step, rests on reference [21]: a session log that is "not exported", with the agents' findings files deleted in the clean-up (line 560). Reference [23] (line 562) and the baseline [6] (line 545) are only in older commits. Tests 20 and 23 partly rest on unexported session logs too (lines 566, 570). The assessor cannot check the numbers of tests 7 to 17 (0 to 4 of 4 rows, 203,000 tokens, 8 minutes).

## 2. Contradictions

| Line(s) | Issue |
| --- | --- |
| 22 vs 57, 105 | 18 tests vs 26 tests. |
| 26 vs 345, 390 | The hypothesis names the Towmotive home page. Every full run and the verdict are on zeppelin-cat. The report says so (line 390), but the hypothesis was never updated or split per site. |
| 67 vs 63, 345 | Line 67 states "3 test runs, each starting with a fresh desktop build" as a requirement in present tense. Line 63 says each test starts from an existing desktop build. Line 67 should read as the original plan, with the actual number (1). |
| 117, 297, 377 vs `evidence/bp2-run/page-check.json` | The report says the page check "passes at both widths". The check file says `"pass": true, "complete": false`, with sections 01 and 03 unbuilt, and the page is 238 px short (line 297). The rec 5 success measure (line 370) asks for the page within 4 px of live, which the "pass" does not meet. The pass rule (each measured section against its own slot) should be stated where the pass is claimed. |
| 117 vs 372 | Milestone 5 "passes at both widths", while recommendation 7 shows the section 03 cards running past the edge on that page. |
| 149 | "It proofs that this approach is faster then recreation of all the layers" is drawn from one section in a trial run, which section 2 excludes from the verdict (line 67). Grammar: "proves", "than". |
| 49 vs 377 | "About four hours" (three widths) and "2 hours 40 minutes" (two widths) both appear; the comparison basis switches without saying so. |
| 353 to 355 vs 4, 35 to 39 | The Overall direction moves the breakpoints to 1920, 1440, 810 and 390. The requirement and the success criteria are 1200, 810 and 390. No recommendation row carries the change. |
| 413 to 417 | The learning outcome texts are paraphrased. Realise-S2 drops "select methods to resolve issues" and "handle unpredictability". |

## 3. Leftovers and polish

- Line 5: the status line has no full stop; line 1 says the changes of 1 and 2 December are not committed (see Manage & Control).
- Line 122: "Claude (the AI model family …)" is explained a second time after line 14.
- Line 186: "The number of sections, 2, was chosen arbitrarily." An assessor reads this as an unjustified choice. A reason (time, token cost per row from test 13, the two sections the script could already handle) is available in the report itself.
- Line 245: "The doubling held" while 8 to 18 is more than double and test 26 built 16; say "the gain held".
- Line 364: rec 4 evidence cites test 22 for a 528 px gap, line 303 and line 468 call it "528 px short" and "528 px of the gap closed"; the wording differs for one fact.
- Line 387 vs line 393: "3 of 20 rows with no hand fix" (test 26) and "3 of 10 sections at 810 and 2 at 390 with no worker" (test 20) measure different things; label them so the reader does not read them as a drop from 5 to 3.

## 4. Framing for grading

- Section 8 is a placeholder (agreed).
- There is no map from learning outcome to sections. Section 7 lists the outcomes, but an assessor has to find the evidence alone. Five lines (outcome, sections, tests, appendix) would carry the four outcomes.
- The student's own decisions are visible in three places (goal narrowed, line 186; scope change, line 287; goal change, line 289). Line 14 says the AI ran many tests and drafted the text. The neutral voice is agreed, but the decisions that steered the work (why a second site, why the scope change, why Musts were chosen) are scattered. The Analysis-S2 word "independently" depends on them being easy to find.

## 5. Learning outcome review

### Realise-S2

*Develop and test software components according to specifications, address requirements, handle unpredictability, integrate smoothly with existing ICT infrastructure, select methods to resolve issues.*

**Feed up.** Develop and test: working code, tests with recorded results. According to specifications: a stated specification and a check against it. Address requirements: each requirement met or named as not met. Handle unpredictability: failures beyond the happy path and how the component reacts. Integrate: the component uses and fits existing systems. Select methods: a choice between ways to fix an issue, with the reason.

**Verdict: mostly shown.** The component exists, is tested repeatedly and is checked against its own criteria; the specification site, the single complete run and the lack of script-level tests hold it back.

**Strengths**
- Specification stated as success criteria (lines 35 to 39) and checked read-only in test 27 (lines 379 to 387, [34]).
- Development is traceable from finding to fix to test (Appendix A, lines 448 to 475; every row names the test that shows it).
- Integration with the existing pipeline: capture, plan script and quality checks are reused (lines 89 to 95); M2 (no custom code) met in 16 of 16 rows (line 385).
- Unpredictability handled: connection failures (line 278), "Invalid Image" (line 281, solved line 306), the canvas vs published page difference (line 318).
- Methods selected to resolve issues: two causes compared for the page check (line 292), a screenshot hook vs a rule (line 306).

**Weaknesses an assessor will flag**
- The specification names Towmotive (line 26); the realised and verified product is zeppelin-cat. On Towmotive no run built all rows (line 390).
- One complete run (test 26), from an existing 1200 build (line 345). The plan asked for three.
- M4 regressed on the replicas (line 386), and 4 of 20 rows were not built (line 387).
- No automated tests of the scripts themselves (`responsive-patch.mjs`, `bp-state.mjs` and others have no test files). Test 17 (line 198) is a one-off offline run. An assessor expects repeatable tests for "test software components".
- The code changes of 1 and 2 December are not committed (line 1), so the tested version of the component is not fixed in version control.

### Manage & Control-S2

*Oversee software development, improve performance, ensure compatibility with existing systems. Deal with uncertainties when needed.*

**Feed up.** Oversee: a controlled process with versions, test isolation and recorded decisions. Improve performance: a performance measure tracked over time. Compatibility: no harm to existing systems, checked. Uncertainties: risks named, with what was done about them.

**Verdict: partly shown.** The iteration control and the improvement in rows built and hand fixes are clear, but timing, evidence keeping and one risk to the existing build are not under control.

**Strengths**
- Iterations grouped into milestones with before and after measures (table at lines 111 to 117).
- Performance measures that improve over time: rows built 8 to 18 of 20 (line 243), hand fixes per row 10 to 5 (line 243) and 3.6 in test 26 (test log, test 26 finding 2), breakpoint time 35 minutes against 78 for the 1200 build (lines 244, 383).
- Test isolation by branch (line 55), and a fix tested on one or two rows before a full run (rec 3, line 363).
- Uncertainties named and carried forward: the hook untested in Cursor (line 328), the stale scratch branch (line 331), the unfinished-row status (line 278).

**Weaknesses an assessor will flag**
- Time is not measured the same way across tests (line 346). There is no single table of time per run, so "improve performance" on time rests on two runs (tests 21 and 26). Token cost, measured once in test 13 (line 230), is not tracked later.
- Evidence of milestone 3 was deleted in a repo clean-up and the session log is not exported ([21], line 560). For a Manage & Control assessor this is a process control gap, not only a citation gap.
- Compatibility risk: in test 26 the agent wrote its own clean-up, read "1200px" as 120 and tried to remove the Desktop breakpoint; Framer refused (test log, test 26 finding 6). Test 21 finding 7 records the same forbidden delete. The recommendation is "Not taken further" and the risk is not in section 3 or section 4. An assessor expects a risk to the existing 1200 build to be controlled or at least listed.
- The author's own prompts asked for steps the skill forbids (test 21 finding 7, test 26 finding 6). This is worth naming as a process lesson rather than leaving it in the appendix.
- Uncommitted work (line 1).

### Analysis-S2

*Analyze software development processes and products in varied environments. Solve problems creatively using basic and advanced concepts independently.*

**Feed up.** Analyse processes and products: root causes, not symptoms, with data. Varied environments: more than one site, tool or setting. Creative problem solving: non-obvious solutions, with alternatives. Basic and advanced concepts: Framer replicas, layout, measurement. Independently: the student's own judgement visible. Plus triangulation across DOT strategies.

**Verdict: mostly shown.** The root-cause work and the use of two sites and several agents are strong; the selection reasoning, the overstated page check and a narrow Field strategy are the weak points.

**Strengths**
- Root-cause analysis before changing code: test 6 reads every layer without editing (line 157), test 10 reads the documentation on replica limits (line 191), test 22 compares two proposed causes (line 292).
- Varied environments: two sites (Towmotive, zeppelin-cat), two agent tools (Cursor, Claude Code), several models (line 349).
- Creative solutions within a hard constraint: hidden extra layers in the 1200 version (line 255), slots for the space between sections (line 303), measuring the published preview (line 306).
- Honest self-critique: the content-difference assumption is named as false (line 348); the checks miss errors (line 347).
- Three DOT strategies (lines 69 to 73) with a triangulation statement (line 75).

**Weaknesses an assessor will flag**
- The Field strategy is one interview with the lead designer, who is also the stakeholder who asked for the three breakpoints (line 45, line 411). Triangulation (line 75) rests on the same person who framed the problem. This is not named in section 4.
- The Library sources [1] to [3] (lines 540 to 542) are read through the Framer MCP with no public link, so the assessor cannot check them.
- Selection choices without reasons: "2 sections chosen arbitrarily" (line 186); the second site is chosen "on purpose" (test log, test 18) without saying why zeppelin-cat.
- The milestone 5 headline (line 117) and the conclusion (line 377) treat "page check passes" as a result, while the check is incomplete (`page-check.json`: `complete: false`), skips section 01 (line 323) and passes a page with overflowing cards (line 372). The analysis of what the check can and cannot see is in the report, but not next to the claim.
- The from-scratch time is an estimate (line 49) that the conclusion uses as a comparison (line 377).

### Advise-S2

*Advice for organizing processes and information for new software: adapt to changes, select from limited approaches, tailor solutions to constraints.*

**Feed up.** Organising processes and information: advice on how the work and its data should be organised. Adapt to changes: advice updated when facts change. Select from limited approaches: options compared on criteria and one chosen. Tailor to constraints: advice fits the stated constraints. Plus the recommendation rules: ranked, traceable, effort, success measure, validated.

**Verdict: partly shown.** The recommendations are evidenced and measurable, and the advice adapts to the expert's input, but the main change of direction is not a ranked, evidenced recommendation and the choice between approaches is thin.

**Strengths**
- Ways of working (recs 1 to 4, lines 359 to 364) advise on organising the process for future features, each with evidence and a success measure. This fits "organizing processes" well.
- Must changes (recs 5 to 8, lines 368 to 373) have priority, effort, evidence with section references and a success measure.
- Adapts to changes: scope and goal changes are dated and reasoned (lines 287, 289); the expert interview changes the order of work (line 355).
- Tailored to constraints: the replica rule (line 94, line 222), the missing fonts (line 271), screenshot size (line 289).
- Should and Could items are kept separate (Appendix C).

**Weaknesses an assessor will flag**
- The biggest piece of advice, "first rebuild the 1200 build from components, then breakpoints at 1920, 1440, 810 and 390" (line 355), has no row: no evidence column, no effort, no success measure, no priority against recs 5 to 8. Line 355 also says recs 5 and 6 "may be solved by the rebuild itself", so the reader cannot tell whether to do the Musts now or wait.
- The four Musts are not ranked among themselves, and nothing shows they were prioritised with the stakeholder (MoSCoW with Fightclub). The expert interview is not used to validate them.
- Recs 1 to 4 have no priority or effort. Rec 1's success measure ("every step that a script can do is in a script", line 361) is not measurable as written.
- Select from limited approaches: the rejected alternatives (lines 97 to 101) are three bullets with no shared criteria. Framer's own agent is ruled out without a trial. A small table (approach, time, repeatability, edit cost, constraint) would show the selection.
- The advice is not positioned against the project plan ("39 - Project plan 2.0", line 43) or the planned component rebuild in two weeks (line 429): which plan item does each recommendation change?

## 6. Ranked improvements

1. **Add the expert's direction as a ranked recommendation row and rank the Musts against it** (lines 355, 368 to 373). Give it evidence (section 7, milestone 5 finding 2), effort, a success measure, and say per Must whether it is done now or after the rebuild. Note that it changes the specification of line 4. DOT: Workshop (prioritisation with the stakeholder, MoSCoW). Outcome: Advise.
2. **Make the page check claim match its file** (lines 117, 297, 377). State the pass rule (each measured section within 4 px of its own slot), that the check is marked incomplete, and that sections 01 and 03 are excluded. Keep "partly supported". DOT: Lab (re-read `page-check.json`). Outcome: Analysis, Realise.
3. **Fix the introduction leftovers and the Towmotive/zeppelin-cat gap** (line 22: 18 vs 26 tests, "an", "left for an expert"; line 26 vs line 390; line 67 as plan in past tense; line 149 overclaim and grammar). Outcome: all.
4. **Name the single-expert, same-stakeholder Field evidence as a limitation, or add a second reviewer** (lines 73, 75, 411). If the five limitations stay fixed, swap it in or fold it into the closest one. DOT: Field (expert interview with a second Framer user) or Showroom (peer review of the built pages). Outcome: Analysis, Advise.
5. **Restore or replace the lost evidence of milestone 3** (reference [21], line 560; [23], line 562). Export the session log excerpt with the numbers of tests 7 to 17, or link the commits that hold the findings files, and say which numbers cannot be checked. DOT: Lab (evidence record). Outcome: Manage & Control, Realise.
6. **Record the risk to the 1200 build and commit the tested code** (test log, test 26 finding 6; line 1). Add the Desktop breakpoint delete attempt as a controlled risk with an action (a safe restart script), and commit the 1 and 2 December changes so the report points to one version. Outcome: Manage & Control.
7. **Turn the rejected alternatives into a short comparison table** (lines 97 to 101) with shared criteria, and state the from-scratch time as an estimate in the conclusion (lines 49, 377). DOT: Library (Framer agent lesson [5]) plus Lab (one short trial of the Framer agent, if feasible). Outcome: Advise, Analysis.
8. **Add a learning outcome evidence map and repeatable script tests.** Five lines under section 7 that point each outcome to sections and tests, and a small automated test of `responsive-patch.mjs` on the saved captures, so "test software components" has a repeatable test. DOT: Lab (unit tests). Outcome: Realise, and easier reading for all four.
