# Assessment review: Three breakpoints report

Reviewed file: `report.md` (581 lines), with `test-log.md` (Appendix D) as supporting evidence.
Review date: 2026-12-02. Method: the `assessment-document` skill (structure, Introduction and Background, research question, recommendation, conclusion, learning outcome review, review checklist).
All line numbers refer to `report.md` unless they say `test-log.md`.

Left alone on purpose, as asked: the "What can be found in the report" line (51), the hypothesis sentence (53), text in square brackets (432, 440, 442), quoted words in "- Prompt:" lines, and the sentence "It proofs that this approach is faster then recreation of all the layers." (174). Factual problems in them are listed separately in section 6.

No verdict below is a grade. It says how much evidence an assessor will find for each outcome.

---

## 1. Summary

The report is strong as a record of a prototype that got better step by step. There are 26 dated tests, five milestones with before and after numbers, and many finding → cause → fix chains with references. Limitations are stated openly (section 4). The weak points are the parts an assessor uses to judge the research as a whole:

- There is no research question and no subquestions. The hypothesis is about the Towmotive page (53), but the answer comes from zeppelin-cat (408).
- Two of the four success criteria are never checked (61, 62), and "much longer" (4) has no threshold.
- No expert or designer took part, so there is no triangulation (89–91, 432–442).
- The advice tables have no Effort column and were not ranked with a stakeholder. The advice is not compared with other options, such as the Framer Agent route [5].
- Several numbers in the Conclusion and the milestone table contradict the body or appear nowhere else (section 5 of this review).

| Learning outcome | Verdict |
| --- | --- |
| Realise-S2 | Mostly shown |
| Manage & Control-S2 | Mostly shown |
| Analysis-S2 | Partly shown |
| Advise-S2 | Partly shown |

---

## 2. Structure, Introduction and Background

### Structure

| Expected part (skill) | In the report | Comment |
| --- | --- | --- |
| Document details table | Partly, lines 1–4 | Commit, date, author and requirement only. No project, version, status or intended audience. Line 1 says work is "not committed yet". That is a working note; update it before hand-in. |
| Version control table | Missing | Needed. AI help was used throughout, so list it as a contributor. |
| Table of contents | Missing | The report is 581 lines long with 5 appendices. A TOC helps the assessor. |
| Introduction | Section 1 (47–63) | Present. See checks below. |
| Background | 65–71, as a subsection of section 1 | Present but thin. See checks below. |
| Research question + subquestions | Missing | Only the user story (4) and the hypothesis (53). See section 3 of this review. |
| Methodology (DOT table) | 73–93 | Present. "Expert validation" (89) is not a DOT strategy. Name it Field (Expert interview). No Field or Workshop method that involves the designer. |
| Main content | Sections 2 (analysis) and 3 (milestones) | Good. The milestone format (126–131) works well. |
| Recommendation | Section 5 (384–404) and Appendix C | See section 4 of this review. |
| Conclusion | Section 6 (406–428) | See section 5 of this review. |
| Expert feedback | Section 7 (430–442), empty | Correct to leave empty for the expert. |
| Reflection | Missing | The student must write this. Not drafted here. |
| Glossary | "Words used in this report" (6–45) | Useful and clear. Keep it. |
| Appendices | A–E (444–581) | All are referenced from the body. Good. |

### Introduction checks

- **Purpose (49–53):** the need ("too slow") and the stakeholder (designer) are clear. Missing: the decision this report supports (for example, "adopt the replica method for the next tool version or not"). Also missing: the learning outcomes it should prove. They appear only in section 7 (434–438).
- **Contents (51):** factual problems, listed in section 6. It does not mention section 2 (Methodology) or the appendices (A to E). It says "Section 3 describes each test", but section 3 groups the tests into milestones, and Appendix D describes each test.
- **Related documents:** "39 - Project plan 2.0" (67) has no link. `docs/requirements.md` (45) is linked. `breakpoints-1200-structure-recommendations.md` [22] and `breakpoints-page-assembly.md` [24] are listed in Appendix E but never mentioned in the text. Add a short "Related documents" line to the Introduction.

### Background checks

| Part | Status | Lines | Comment |
| --- | --- | --- | --- |
| Organisation | Weak | 67 | Says what Fightclub builds, not what Fightclub is or does. Add one sentence, for example about the kind of company and its clients. |
| Problem | Partly supported | 69–71 | The time problem has a number (81 min [6]). The designer's wish (69) has no source: no quote, date or meeting note. The "about four hours" is an estimate (71). That is fine if it stays labelled as one. |
| Project | Present | 67, 69 | Clear. |
| Goal | Partly | 67 | "Looks the same, works on every screen size, easy to edit". It does not say how success is recognised. The success criteria (59–63) do that, so point to them from the Background. |
| Scope | Missing | — | Not stated: home pages only; Towmotive planned, zeppelin-cat added later; three fixed widths; what is out (for example CMS pages or interactions). The site switch is only explained in Limitations (370). |

---

## 3. Research question and subquestions

The report is set up as a hypothesis test (53) with success criteria (59–63). It has no research question and no subquestions. For a realisation document, the skill expects a main question in the form "How does X work … and how can it be improved?", plus 3–5 subquestions. Each subquestion should map to a chapter and to an answer in the Conclusion.

The hypothesis sentence stays as it is. To add a main question and subquestions without changing it, put a small table after the hypothesis. The content already exists. A possible mapping, using only material already in the report:

| # | Possible subquestion | Already answered in |
| --- | --- | --- |
| SQ1 | How do the tablet and phone pages differ from desktop, and what can a Framer replica change? | Section 2 (101–122), milestone 1, milestone 3 finding 2 (247) |
| SQ2 | Which steps can a script do, and which need an AI worker? | Milestone 2, milestone 4, rec. 1 (392) |
| SQ3 | How can the tool check its own result against the live page? | Milestones 3 and 5 |
| SQ4 | How much faster is it than building each width, and at what quality? | 269, 324, 408; success criteria 59–63 |
| SQ5 | What still blocks a complete result? | Section 4, rec. 5–8 |

Then add SQ1–SQ5 to the "Question" column of the DOT table (85–89), and answer each one in the Conclusion (see section 5 of this review). The student should choose the wording.

**Hypothesis versus evidence:** the hypothesis names "the Towmotive home page" (53). The verdict (408) rests on zeppelin-cat.nl. Limitations (370) explains this, but the Conclusion does not. Add one sentence to section 6 saying that the hypothesis was tested on zeppelin-cat instead of Towmotive, and why. Also say what the Towmotive results show on their own (13 of 22 rows, 411).

---

## 4. Recommendation (section 5 and Appendix C)

Strengths:
- Every row has an Evidence column with test, finding and reference numbers (392–404). Traceability is good.
- The Must rows 5–8 have a Success measure, and Appendix C uses Should and Could. That is a MoSCoW start.
- The intro (386) separates ways of working (1–4) from tool changes (5–8).

Against the skill's rules:

| Rule | Status | Where | Fix |
| --- | --- | --- | --- |
| Opening line naming the subquestion(s) answered | Missing | 386 | Add after SQs exist: "These recommendations answer SQ4 and SQ5." |
| **Overall direction** sentence | Missing | 386 | One sentence, for example: keep the replica method and invest in the 1200 build and the checks. Only use claims already in sections 3 and 6. |
| Ranked, not only numbered | Partly | 390–404 | Rows 1–4 have no priority. Rows 5–8 are all "Must" with no order between them. MoSCoW was set by the author alone. Rank with the designer (Requirements prioritization, Workshop). |
| Effort column (advising an organisation) | Missing | 390, 399 | Add Effort (S/M/L or hours) to both tables. |
| Success measure | Missing for 1–4 | 390 | Add a measurable outcome to each way of working. For example, rec. 3: "no full run fails on more than one new cause". |
| Every finding in scope with evidence | Mostly | 392 | Rec. 1 uses "built 8 rows in about 15 minutes (test 5)". Test 5 passed only 3 + 1 sections (207). Say "built" with the pass count, or use other evidence. |
| Positioned against existing plans and solutions | Missing | 115–116, [5] | Framer's own Agent route for breakpoints [5] is in the references but never discussed as an alternative. Project plan 2.0 (67) is not linked to the advice. |
| **Next iteration** subsection | Partly | 386 | Section 5 is all "next steps". A short "Next iteration" paragraph would say what the next test will be: which site, a fresh 1200 build, and 3 runs, as planned in 83. |
| Priority matches assessment importance | Mismatch | 538 | "No expert review" is a Could (Appendix C, rec. 23). Section 2 (91) calls it a gap in triangulation. Consider raising it to Should or Must. |

---

## 5. Conclusion (section 6)

Strengths: there is a clear verdict ("partly supported", 408) with a reason. The changes are ranked by impact (419–426), and the biggest limitation is named (428).

Problems:

1. **No subquestion answers.** The skill expects "SQ1 – …" answers of 2–3 sentences each, and then the main question. Add them once the SQs exist.
2. **Success criteria not evaluated.** Section 1 sets four criteria (60–63). The Conclusion addresses the height criterion and the script/worker count. It does not mention:
   - criterion 2, "Framer's own building blocks, not custom code" (61). It is reported nowhere in the report or the test log.
   - criterion 3, M3–M18 "no more often than desktop" (62). Section 4 (376) says no run checks it. The Conclusion should say this criterion was not tested.
3. **The time comparison uses the wrong baseline.** Line 408 compares 35 min on zeppelin-cat with "about 80 minutes per width [6]". That number comes from the Towmotive desktop build (79). The zeppelin-cat 1200 build took 78 min [25] (269). Use 78 min [25], or state that the baseline comes from the other site. The "from scratch" figure is still an estimate and was never measured. Say so in the sentence.
4. **The user story's limit is not answered.** Line 4 says adding breakpoints "must not make the recreation time much longer". Line 59 sets no time limit. The Conclusion never says whether 78 + 35 min is "much longer" than 78 min. Define a threshold in section 1, or state in the Conclusion that the requirement has no measurable limit.
5. **Facts that appear only in the Conclusion** (skill rule: none allowed):
   - "On Towmotive, 13 of the 22 rows passed at least once over all tests" (411). Not found in the body or in `test-log.md`. Add the count with its source to section 3 or Appendix B.
   - "Section 10 later took 5 minutes for both widths" (412). Not found in the body or in `test-log.md`. Add the source (test 25, [32]?) or remove it. Please check which test this is.
6. **Overclaims.**
   - "Haiku can build sections alone from the skill" (413). Milestone 3 finding 3 (250) and `test-log.md` 401 say these were the two easiest sections. Add that limit.
   - "The method works for whole pages" (411). In the same run two sections were not built, and the checks miss font and icon errors (296, 376). For example: "works for 8 of 10 sections".

---

## 6. Factual notes on the protected text (not rewritten)

- **51:** "improved over 18 tests" conflicts with 26 tests (87, 126, 386). "Section 3 describes each test": section 3 groups them; Appendix D describes each one. The contents list leaves out section 2 and the appendices.
- **53:** the hypothesis names the Towmotive home page, but the verdict uses zeppelin-cat (408). See section 3 of this review.
- **174:** the claim rests on one section, at one width, in one run, with times from the session log (372). `test-log.md` line 43 says about these same numbers that "the two numbers are not a fair comparison", because the desktop build created the layers. The sentence conflicts with the student's own test log. Readers may take it as proof of the hypothesis. Consider adding a qualifier sentence after it, or rely on the test 26 timing instead.

---

## 7. Review checklist

### 7.1 Reason and evidence

- The Introduction and Background gaps are in section 2 of this review.
- **Evidence claimed but not shown:** tests 7–17 rest on "Claude Code session log … (not exported)" [21] (568). This includes the key milestone 3 measure "0 to 4 of 4, in 8 minutes" (224) and the Appendix A rows at 464–469. Parts of tests 20, 23 and 24 also rely on unexported logs ([27] 574, [31] 578). The Haiku findings files were deleted (378). Export the session log, or the relevant parts, as an evidence file and link it. Otherwise milestone 3 cannot be checked.
- **Problem statement source:** the designer's wish (69) has no record.
- **Sources collected but not used in the text:** [4], [5], [15], [17], [20], [22] and [24] are cited only inside Appendix E. [5] is an alternative approach (Framer Agent), and the report should discuss it in "Rejected alternatives" (113–116). The others can be cited where they support a sentence, or removed.
- **Selection criteria:** "The goal was chosen arbitrarily" (211). Assessors will flag this. `test-log.md` 357 gives a better reason: test whether a small model can follow the skill. Use that reason here.
- **Single strategy and person:** all evidence is Lab and Library, run and judged by the student and AI agents. Section 2 (91) and section 4 (382) name this, which is good. It is still the largest gap for every outcome.

### 7.2 Contradictions

| Lines | Conflict | Suggested fix |
| --- | --- | --- |
| 51 vs 87, 126 | 18 tests vs 26 tests | Author's own line. Flagged only. |
| 79 vs 370 | "Baseline … is run once per test run" vs "all on the same 1200 build" | Change 79 to past tense and describe what happened: one 1200 build per site, re-used. |
| 83 vs 370–371 | "3 test runs, each starting with a fresh desktop build" vs one run from start to close, from an existing build | Keep 83 as the plan, add "(not met, see section 4)". |
| 142 vs 324, 411 | Milestone 5 "One section still shows its desktop version" vs test 26 "Two sections stayed on their 1200 versions" | Write "one section in test 25, two in test 26". |
| 141 vs 274–276 | "18 of 20" as the result vs 16 in test 26 | Add "(16 in test 26, see below)" or use the range 16–18. |
| 184, 392, 412 vs 207 | "an agent built 8 rows in about 15 minutes" vs "test 5 passed 3 of 11 at 810 and 1 at 390" | Say "built 8 rows, of which 4 passed". |
| 269 vs `test-log.md` 629 | "35 minutes for 18 built rows" vs "35 minutes for 20 rows" | Align. The work covered 20 rows, of which 18 were built. |
| 322 vs 408 | "page check passed" while "the page is about 238 px short" | Explain in one sentence that the page check checks built sections against their slots, and a needs-worker section is not counted. Otherwise a reader sees a failing page reported as passing. |
| 408 vs 79, 269 | Towmotive baseline [6] used for a zeppelin-cat result | See section 5 point 3 of this review. |
| 59 vs 4 | "No time limit is set" vs "must not make the recreation time much longer" | Define the limit, or say the requirement was not measured. |
| 59 | "A short trial run in Framer will measure the time first" is future tense, but the trial run happened (test 1) | Past tense with the date (2026-11-25). |

### 7.3 Leftovers and polish

- Line 1: "not committed yet". Update at hand-in.
- Line 89: "Expert validation" as a strategy name. Use Field.
- Lines 435–438: the learning outcome texts are paraphrased. Assessors compare against the official wording, so quote them word for word.
- Line 211: "after test 11 I narrowed the goal" is placed under milestone 3, which starts at test 8. Fine, but say that tests 8–11 came before the goal change.
- Line 233: "after 4 fix cycles". The stop rule (228) allows at most 2 cycles per approach. Say that this was 2 approaches × 2 cycles, or check the number.
- Line 580: trailing space at the end of the line. Minor.
- No AI-sounding filler found. The plain style is consistent with the glossary.

### 7.4 Framing for grading

- Section 7 is empty and Reflection is missing. Both need the student's or the expert's own input; nothing is drafted here.
- Subquestions are missing, so no chapter or conclusion answer can be mapped (section 3 of this review).
- Learning outcomes are only named in section 7. Name them in the Introduction too (purpose).

---

## 8. Learning outcome review

Requirement mapping: the report has one user story (4) and 18 measurable requirements M1–M18 (45). Only the height check (an ORGANISM rule [9]) is used per row. M3–M18 were scored once, on 8 rows (376, [26]). Realise covers the user story. No outcome part is supported by M1–M18 evidence beyond that one scoring.

Shared research-approach feed up for all four outcomes:
- **Triangulation:** conclusions rest on more than one DOT strategy. Status: Lab and Library only, no Field or Workshop (89–91). Not met.
- **Traceability:** finding → requirement → design decision → recommendation. Status: finding → fix → test is strong (each milestone's "Findings and recommendations"). The link to a requirement (M-number or success criterion) is mostly missing.

### 8.1 Realise-S2: Mostly shown

*Develop and test software components according to specifications, address requirements, handle unpredictability, integrate smoothly with existing ICT infrastructure, select methods to resolve issues.*

Why: components were built and tested against a stated spec over 26 dated tests, and they fit into the existing pipeline. Two of the four spec criteria were never tested, and evidence for tests 7–17 is not in the repository.

| Part | What an assessor expects | Evidence | Status |
| --- | --- | --- | --- |
| Develop and test components per specification | Named components, a spec, and test results against it | Scripts `responsive-patch.mjs`, `breakpoints.mjs`, `bp-check.mjs`, `bp-extra.mjs`, `bp-page*.mjs`, `preview.mjs` (Appendix A 457–484); spec 59–63; results 136–142 | Shown for height. Not shown for criteria 61–62 |
| Address requirements | Each requirement checked | User story (4); height criterion met (322); M3–M18 not run (376) | Partly |
| Handle unpredictability | Failures met and dealt with | Invalid Image (306, 314); connection loss (303); canvas vs published differences (343); stale scratch branch (356) | Shown |
| Integrate with existing ICT infrastructure | Works with existing tools and systems | Re-uses the capture tool and plan script (105–106); builds on the 1200 build; Framer branches, Cursor and Claude Code, Playwright (331); hook untested in Cursor (353) | Mostly |
| Select methods to resolve issues | Choices between options with a reason | Test 22 compared two causes (317); replica rule → hidden extra layers (247, 280); screenshots → Playwright (314) | Shown |

**Strengths:** Appendix A (453–484) maps every fix to a file and a test that shows it works. Programs are repeatable (230, 424). Before/after measures per milestone (136–142). An independent code review (317, [30]).

**Weaknesses an assessor will flag:**
- The spec is not fully tested: "Framer's own building blocks" (61) is never reported, and M3–M18 (62) are not run (376). An assessor expects every acceptance criterion to have a result, even "not tested".
- Every built zeppelin-cat row needed hand fixes (375). The assessor will ask how much of the result the components produce on their own. Lines 268 and 414 give part of the answer; bring it into the Conclusion.
- The test evidence for milestone 3 is in an unexported session log [21] (568), and the agents' findings files were deleted (378).
- The planned 3 fresh runs (83) did not happen (370–371). This is named, which is good, but repeatability rests on one run from start to close.

### 8.2 Manage & Control-S2: Mostly shown

*Oversee software development, improve performance, ensure compatibility with existing systems, deal with uncertainties when needed.*

Why: the iterative process is well controlled and documented. Scope and goal changes are recorded with reasons, and performance is measured per milestone. Planning artefacts, a version history and a timing method are missing.

| Part | What an assessor expects | Evidence | Status |
| --- | --- | --- | --- |
| Oversee development | A planned process, tracking, decisions with dates | 26 numbered and dated tests (126–142); Appendix B (486–516); branches per test (81) | Mostly. No version control table, no planning against Project plan 2.0 |
| Improve performance | Measured before and after | Rows built 8 → 18 (268); hand fixes per row 10 → 5 (268); script-only rows 0 → 5; time 35 min vs 78 (269); token cost (255, 252) | Shown, but times often come from the session log (372) |
| Ensure compatibility with existing systems | Checked against existing pipeline and tools | Builds on the 1200 build and the existing capture/plan; Cursor and Claude Code both used; publishing limited to branch previews (314) | Mostly. Cursor hook untested (353, 380) |
| Deal with uncertainties | Unknowns named, then resolved or managed | "Still unknown" list with later answers (118–122); scope change (312); goal change (314); limitations (368–382) | Shown |

**Strengths:** the "Still unknown" list (118–122) is followed up with "Answered later". The scope and goal changes (312, 314) are dated and give reasons. Limitations are honest and specific (368–382).

**Weaknesses an assessor will flag:**
- "The goal was chosen arbitrarily" (211). Control means that goals have reasons. A better reason exists in `test-log.md` 357.
- No consistent timing method. Some times are from session logs, some from run files, and test 18 took 65 hours of mostly waiting (372). The assessor expects one way to time a run.
- The method changed between tests (373), and there is no version history of the tool (which tool version ran which test). The commits are named only in [21] and line 1.
- No Reflection section. Manage & Control is often supported by the student's own reflection on how the process was steered. The student must write it.

### 8.3 Analysis-S2: Partly shown

*Analyze software development processes and products in varied environments. Solve problems creatively using basic and advanced concepts independently.*

Why: the product and its failures are analysed in depth and with creative fixes, across two sites and several agents. The problem itself, the research question and the alternatives are barely analysed, and every analysis comes from one strategy.

| Part | What an assessor expects | Evidence | Status |
| --- | --- | --- | --- |
| Analyse processes and products | Current state described with dated evidence; causes found | Diagnosis tests: test 6 read-only (182), test 10 docs (216), test 22 two causes (317); section 2 (95–122) | Mostly for the product. The current process (how designers make breakpoints today) is not analysed |
| Varied environments | More than one context | Two sites (Towmotive, zeppelin-cat), five agents or models (374), canvas vs published preview (343) | Shown |
| Solve problems creatively | Non-obvious solutions | Hidden extra layers in the 1200 version (247, 280); slots as padding (328); Playwright instead of Framer screenshots (331) | Shown |
| Basic and advanced concepts | Theory or concepts applied to the core problem | Framer replicas and inheritance [1]; diffing two layout plans (107–108) | Partly. The concepts are named but not tied to a research question |
| Independently | Own choices | The student framed, built, tested and judged everything | Shown, but also a limitation (single person) |

**Strengths:** the milestone findings form clear cause chains, for example file-name pairing → wrong sections → selector pairing (188), and canvas vs published heading (343). The "Rejected alternatives" section exists (113–116).

**Weaknesses an assessor will flag:**
- No research question or subquestions. The analysis follows the tests and has no stated questions to answer (section 3 of this review).
- The problem is not verified. The designer's wish (69) has no source, and the "four hours" (71) is an estimate.
- Alternatives are analysed in two lines (115–116). Framer's own Agent route [5] is in the references and not analysed.
- The analysis of the earlier experiments sits in `research/proposal-v1..v4.md` [11]–[13]. The report gives one line (87). An assessor reading only the report sees little of this analysis.
- Triangulation is missing (91). The checks used to judge success miss font, icon and alignment errors (376), which weakens the analysis of "passes".

### 8.4 Advise-S2: Partly shown

*Advice for organizing processes and information for new software: adapt to changes, select from limited approaches, tailor solutions to constraints.*

Why: there is traceable advice for both the process (rec. 1–4) and the tool (rec. 5–8 and Appendix C). It is not ranked with a stakeholder, has no Effort column, is not compared with other approaches, and is not validated.

| Part | What an assessor expects | Evidence | Status |
| --- | --- | --- | --- |
| Advice on organising processes and information | Recommendations about how to work and how data flows | Rec. 1–4 on ways of working (390–395); rec. 5–8 and Appendix C on the tool (399–404, 522–538) | Shown |
| Adapt to changes | Advice that changed as findings changed | Scope and goal changes (312, 314); "Answered later" (120–121) | Shown in the process; the advice itself has no history |
| Select from limited approaches | Options compared with criteria, choice explained | Two rejected alternatives (115–116), no criteria; Framer Agent [5] not considered | Weak |
| Tailor solutions to constraints | Advice fitted to the organisation's limits (time, cost, tools, people) | Token cost (255); replica rule (247); missing fonts (296); publishing only to a private preview (314, 381) | Partly. Not linked to Fightclub's own constraints or Project plan 2.0 |

**Strengths:** each recommendation has an Evidence column with test and reference numbers (392–404). The Must rows have success measures. Carried-out vs open advice is separated (Appendix A vs C).

**Weaknesses an assessor will flag:**
- No Effort column, no ranking within Must, no ranking for rec. 1–4. MoSCoW was set by the student alone, not with the designer or the team.
- No "Overall direction" sentence, and no opening line linking the advice to a question.
- The advice is not positioned against existing plans (Project plan 2.0, 67) or other solutions (Framer Agent [5]).
- The advice is not validated with the stakeholder who asked for it (Jasper Peters, 69). Expert validation is "planned" (89), and in Appendix C it is only a Could (538).

### 8.5 Feed forward (most impact first)

1. **Hold an expert or designer review and record it** (Field: Expert interview). Show the test 26 result to the lead designer, record the session (date, questions, answers) in an evidence file, and fill section 7 from it. This adds triangulation for all four outcomes, gives the problem statement (69) a source, and validates the advice. The student and expert write the content.
2. **Evaluate all success criteria and define the time limit** (Lab: Non-functional test / Benchmark test). Run M3–M18 and the "no custom code" check on the test 26 rows. Set a measurable limit for "much longer" (4, 59). Report each criterion as met, not met or not tested in the Conclusion.
3. **Add a research question and 3–5 subquestions** (structure, mapped in the DOT table). Map them to sections 2–5 and answer each in the Conclusion. Explain the Towmotive → zeppelin-cat switch in the Conclusion.
4. **Complete the advice** (Workshop: Requirements prioritization; Library: Available product analysis). Add Effort, an Overall direction line and a ranking made with the designer. Compare the method with the Framer Agent route [5] in "Rejected alternatives".
5. **Fix contradictions and expose evidence.** Correct the items in section 7.2. Add sources for "13 of 22" (411) and "5 minutes" (412). Export the session log behind [21] so milestone 3 can be checked.

---

## 9. Before handing over (skill checklist)

| Check | Result |
| --- | --- |
| Introduction states purpose and contents; Background covers organisation, problem, project, goal | Partly: organisation thin, problem unsourced, scope missing, contents list inaccurate (51) |
| Every subquestion maps to a chapter and is answered in the Conclusion | Fails: no subquestions |
| No fact in Recommendation or Conclusion that is not elsewhere | Fails: 411 ("13 of the 22"), 412 ("5 minutes") |
| Every evidence claim has a working reference | Mostly: every relative link resolves on disk. [21] and parts of [27] and [31] point to logs that were not exported |
| No table row outside its table; no empty headings | Passes |
| Version control row for AI-assisted changes | Fails: no version control table |

**Needs the student's input:** the version number and status; the reflection; the expert session; the source of the designer's wish; the sources of the two Conclusion numbers (411, 412); whether "4 fix cycles" (233) is right; the wording of the subquestions.

I can apply the fixes that do not need new facts: the structure tables, the contradiction fixes in 7.2, the Recommendation framing lines, and the tense fixes.
