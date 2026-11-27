**Commit:** not recorded yet
**Date:** 2026-11-25
**Author:** not recorded yet
**Related requirement or research question:** As a designer I want the tool to produce 3 breakpoints: 1200 px (Desktop), 810 px (Tablet) and 390 px (Mobile). Adding them must not make the recreation time much longer.

## Introduction

Fightclub is building a tool that moves websites from Concrete CMS into Framer. The tool is part of the Concrete-to-Framer migration project (see 39 - Project plan 2.0). The goal is a copy that looks the same, works on every screen size and stays easy to edit.

Lead designer Jasper Peters wished for three screen sizes in every copy: desktop (1200 px), tablet (810 px) and phone (390 px). Today the tool builds desktop only [7]. This research and experiment looks for an easy way to add the other two sizes. They are called breakpoints.

Time is the problem. One full build takes about 81 minutes [6]. Building each size from scratch would take about four hours (estimate: three times the measured time [6]).

This report covers the research and the plan for a prototype. It has not been tested in Framer yet. Sections 3 to 7 are empty until the test runs.

## 1. Assumption and hypothesis

**Why this test?** The designer wants three breakpoints. Building each one from scratch is too slow.

**Assumption:** Tablet and phone differ from desktop mostly in size, spacing and direction. They do not differ in content. So a list of changes on top of the finished desktop build should be enough. Evidence: on the Towmotive home page, 676 of 676 elements could be found again at 810 px and at 390 px. About 80% of them change size or position [11, E6]. We did not check content changes, so that part of the assumption is untested.

**Hypothesis:** This test was conducted to investigate whether adding tablet and phone as a script-made list of changes on top of the finished desktop build would add both breakpoints much faster than building each one from scratch, for the Towmotive home page.

**Variable under test:** How the extra breakpoints are built.

**Also changed (confounds):** The desktop build gets one new rule so it saves a map of which page element became which Framer layer. The test needs this map. It is listed here so it is not hidden.

**Success criterion:** No time limit is set. A short trial run in Framer will measure the time first. Quality is checked in each run:
- Each section is as tall as on the source page at the same width, within 4 px [9]. Tablet and phone sections are taller than desktop on the source too, so we compare with the source at that width, not with desktop.
- Every layer is a native Framer layer (no code).
- The quality checks M3 to M18 fail no more often than they do on the desktop build of the same run [6].
- We report how many sections the script handled alone and how many still needed an AI worker.

## 2. Methodology

### Approach and prototype

The research used experiments on real captures of towmotive.com [11] [12] [13], plus Framer's own documentation [1] [2] [3]. The solution is not built yet. The plan is to prototype it, run it on a Framer branch and judge the result against the desktop build.

**Baseline:** the existing desktop build of the same site and project (80 min 46 s in the latest report [6]). Run it once per test run.

**Comparable?** Same site (towmotive.com), same Framer project, same skills. Each run uses a new Framer branch. The only differences are the variable under test and the map rule above.

**Number of runs (required):** 3 test runs planned. Each starts with a fresh desktop build. A short trial run comes first. It is not part of the verdict.

| DOT strategy | Method | Question | Application and evidence |
| --- | --- | --- | --- |
| Lab | Experiments on real captures, then a prototype test | Do the tablet and phone pages differ from desktop in a way a script can express? Does the prototype build them faster and well? | Experiments done (see below), data in `research/`. Prototype test planned. |
| Library | Reading Framer documentation and lessons | How does Framer store breakpoints? Which widths? What can a replica change? | Done. Sources in the appendix. |
| Expert validation | Expert review | Is the approach sound and the result good enough for designers? | Planned. Expert not chosen yet. See section 7. |

**Triangulation:** Not yet available. The experiments and the Framer documentation agree, but no expert review exists. This is a gap.

DOT framework: ictresearchmethods.nl.

## Analysis of the research

This part explains the solution and what the research found. Numbers in square brackets point to the appendix.

### What will be built

A script reads the finished desktop build and the captured tablet and phone pages. It finds what differs and writes a list of changes. A Framer step applies the list. Only the sections the list cannot express go back to an AI worker.

### How it works

1. **Capture.** The existing collector saves the page at 810 px and at 390 px. It takes about 13 seconds per size. No code change. Today it saves one width per run [10], so it is run twice more.
2. **Plan.** The existing plan script turns each capture into layout values: width, height, spacing, direction [8].
3. **Match.** Each element has a stable address in the page, called a selector. The script uses it to find the same element at every size.
4. **Compare.** For each element, the script compares the desktop values with the tablet or phone values. Only the differences go into the list. Each difference points to a Framer layer through the saved map.
5. **Apply.** In Framer, tablet and phone are replica variants. A replica is a linked copy of the desktop version. It only stores what is different [1]. A Framer step applies the list to the replica.
6. **Fall back.** A replica cannot get new wrappers or moved children [1]. If a section needs that, the list marks it "needs worker". An AI worker builds that section.
7. **Check.** The existing quality checks compare each section with the source screenshot at that size [9].

### What the research found

- **Capture is cheap.** The existing collector saved 810 px and 390 px in about 13 seconds each [11, O1]. The 80-minute build time comes from AI workers building sections [6] [11, O2].
- **Elements can be matched.** The selector found 676 of 676 elements at both widths [11, E5]. One capture pair per width, so this is not yet repeated.
- **Most elements change size.** About 78% (810 px) and 84% (390 px) change size or position. 19 elements disappear and 8 appear [11, E6].
- **Resizing a page is not the same as loading it fresh.** A resized page was about 3% taller, one run, cause unknown [13, E3]. The collector already loads fresh pages.
- **Element names are not reliable.** Only about 64% of Framer layers kept the page's element id in their name, because workers rename layers [12, C1]. This is why the map is needed.
- **Structure can differ.** The desktop build adds wrapper frames that tablet and phone do not have [12, C2]. Replicas cannot remove them [1]. Those sections need a worker.

### Proposed change

The one variable is how extra breakpoints are built. The change has five parts:
1. The desktop build saves the layer map.
2. A small script captures and plans each width with existing tools.
3. A new script writes the list of changes.
4. A new builder step applies the list in Framer.
5. The old rules "one breakpoint only" are removed [7].

### Rejected alternatives

- **Run the whole pipeline per width.** About four hours, estimated as three times the measured 81 minutes [6]. The developer ruled it out.
- **Capture only, no Framer step.** Nothing to test in Framer. Rejected after review.
- **Let AI workers rebuild each width.** Still slow, and a content edit has to be made three times.
- **Ask the Framer Agent to generate breakpoints.** No public API found in the two lessons read [4] [5], and the result is a guess rather than the source site's real layout.
- **Make the desktop layout fluid only.** No tablet or phone data.

### Still unknown

- A page's tablet or phone breakpoint may not be able to switch its section to the matching variant. Framer's docs only cover the desktop one [2]. The trial run will check this.
- How many sections need a worker decides the real speed-up. It is unknown until the plans exist for all sections.
- One site and one capture pair. The result covers the Towmotive home page only.

## 3. Results

Only the trial run (spike) exists so far. It is not part of the verdict. Full test runs: not yet filled.

### Trial run: one section at phone width (390 px)

**What was done.** One section ("Waarom kiest u voor TowMotive?", 25 layers) was built at 390 px as a Framer replica of the finished desktop section. A new Framer branch was used, so the desktop build is untouched. Files: [`evidence/spike-1/`](evidence/spike-1/) [14].

**Result.** The script found 17 layers, 13 with changes and no blockers. The section is 1035 px tall in Framer. The source page is 1034 px tall at 390 px. The limit is 4 px [9]. The layout looked right in the screenshot.

**What the script missed.** Four fixes were made by hand:
1. Font sizes are not in the layout plan. The heading went from 56 to 32 px and the intro from 17 to 15 px.
2. Text style presets block font changes. The preset was removed on the replica only.
3. Text that wraps to a second line needs its row to fill the width. One row was cut off until this was set.
4. Framer renames the new replica after the program ends, so patching needs a second program.

**Time.** The agent's Framer work took about 1 minute: from creating the Framer branch (16:00:18) to the last screenshot (16:01:18). The whole trial, from the Git branch to the last step, took about 2.5 minutes. The 390 px capture itself took about 13 seconds. These times come from the session log, not from a controlled measurement [14]. They cover one section of 25 layers. They include the four hand fixes. The desktop build of the same section took 15 minutes (15:30 to 15:45) [6], but it created the layers, so the two numbers are not a fair comparison. The time for all sections is not known yet.

**Not tested.** The page-level breakpoint, the other sections, 810 px, and the share of sections that need an AI worker.

### Patch script and second trial run

**What changed.** Two changes were made after the first trial, both from the lead developer's ideas. The new script [`responsive-patch.mjs`](../../../scripts/digest/responsive-patch.mjs) [15] now also compares font size and line height. The layout plan [8] gets one new rule for phone and tablet captures: a one-line box as wide as its parent fills the parent. The desktop plan is unchanged, because the rule only runs below 1200 px.

**What the patch looks like.** The script writes a list of changes per section and marks it "patchable" or "needs-worker" [15]. Two entries from the list for section 03 at 390 px:

```json
{ "node": "n-000110", "tag": "h2", "set": { "fontSize": "32px", "lineHeight": "36.8px" } }
{ "node": "n-000114", "tag": "a",  "set": { "width": "1fr" } }
```

The full list has 14 entries and no blockers, so the section is "patchable" [16].

**Result of the second run.** The list was applied to a new replica on a new Framer branch with no hand fixes, except that the text style is removed from the two text layers that change size (planned, tested later). The heading and intro have the right size. Both buttons fill the width. The section is 1035 px tall, the source is 1034 px [16].

**Still wrong.** The first list item ("Een zorgvuldig geselecteerde productselectie") is still cut off on the right. The plan says its row should fill the width, but the desktop build made that row hug its text. The patch only changes what differs between the two plans, so it misses this. The fix belongs in the desktop build or in a check that compares the plan with the built layers.

**Not tested.** The same as in the first trial: page breakpoint, other sections, 810 px, timing for all sections.

## 4. Limitations

Not yet filled.

## 5. Recommendations

Not yet filled.

## 6. Conclusion

Not yet filled.

## 7. Expert validation

**Expert / role / date:** [To be completed by the expert]

**Relevant learning outcome(s):** [Only those this test claims to support]

**Feedback and evidence:** [Expert input, referring to specific results or artefacts]

**Suggested improvement:** [Expert input]

## Appendix: References

Research files and experiment scripts: [`research/`](research/) (proposals v1 to v4 and scripts).

1. Framer, "Replicas and Breakpoints", project documentation, read 2026-11-24 through the Framer MCP. No public link found. Supports: replicas inherit from the primary, only differences are patched, descendants can't be inserted or moved, widths 1200 / 810 / 390.
2. Framer, "Components", project documentation, read 2026-11-24 through the Framer MCP. No public link found. Supports: how component variants are set on an instance (primary breakpoint only).
3. Framer, "Script Tree API", project documentation, read 2026-11-24 through the Framer MCP. No public link found. Supports: creating variants, hiding replica layers.
4. Framer Academy (Joseph, 27 Apr 2025), "Create responsive breakpoints in Framer": https://www.framer.com/academy/lessons/framer-fundamentals-breakpoints . Supports: breakpoints inherit from the primary.
5. Framer Academy (Justin, 15 Sep 2026), "Generate responsive breakpoints with the Agent": https://www.framer.com/academy/lessons/making-a-site-responsive-using-agents . Supports: the Agent route gives a first pass, with no API mentioned.
6. Build report of the latest desktop run: [`build-report.md`](../../../Database/digest/nesting/home/1200/default/build-report.md) and `build/run.md` next to it. Supports: build time of 80 min 46 s (M1), where the time goes.
7. Pipeline rules for one breakpoint: [`BUILDER.md` line 92](../../../.cursor/SKILLS/BUILDER/BUILDER.md), [`LAYOUT.md`](../../../.cursor/SKILLS/BUILDER/LAYOUT.md), [`ORCHESTRATION.md` line 18](../../../.cursor/SKILLS/ORCHESTRATION.md). Supports: the tool builds desktop only today.
8. Layout plan script and its rules: [`layout-plan.mjs`](../../../scripts/digest/layout-plan.mjs) and [`GEOMETRY.md`](../../../.cursor/SKILLS/BUILDER/GEOMETRY.md). Supports: what values the plan holds.
9. Section check rules: [`ORGANISM.md` line 29](../../../.cursor/SKILLS/BUILDER/ORGANISM.md). Supports: the 4 px height limit.
10. Collector width rule: [`width.ts` line 11](../../../scripts/generic-extractor/width.ts). Supports: one width per run.
11. Own experiments on towmotive.com, 2026-11-24 and 2026-11-25: [`research/proposal-v3.md`](research/proposal-v3.md) (O1, O2, E5, E6), scripts in [`research/scripts/`](research/scripts/). Single capture pair per width, one site.
12. Own review of the built desktop layers and the digests across widths: [`research/proposal-v4.md`](research/proposal-v4.md) (C1, C2). One earlier Framer branch and two sections were compared, so this is a small sample.
13. Own resize vs fresh page test: [`research/proposal-v2.md`](research/proposal-v2.md) (E3). One run.
14. Own trial run, 2026-11-25: [`evidence/spike-1/README.md`](evidence/spike-1/README.md), patch file, script and screenshot. One section, one width, one run. Times are from the session log.
15. Patch script written for this test: [`scripts/digest/responsive-patch.mjs`](../../../scripts/digest/responsive-patch.mjs) and the fill rule in [`layout-plan.mjs`](../../../scripts/digest/layout-plan.mjs). Not yet run on other sections.
16. Own second trial run, 2026-11-26: [`evidence/spike-2/`](evidence/spike-2/) (patch file and screenshot). One section, one width, one run.
