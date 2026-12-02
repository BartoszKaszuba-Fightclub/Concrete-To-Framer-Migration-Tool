# Proposal v2: capture three breakpoints (1200, 810, 390) in one collector run

Changes from v1, after two blind reviews (feasibility, research accuracy): tokens are not an extractor output; the change touches several files, so "one variable" is stated as one variable with its mechanical consequences; metrics C2 and C3 rewritten to match what the outputs contain; E2 re-checked on fresh loads; source wording corrected; the resize-versus-fresh claim downgraded from a result to an assumption.

## Requirement
Produce three breakpoints: 1200 (Desktop), 810 (Tablet), 390 (Mobile). The recreation time must not grow significantly, so no pipeline run per breakpoint.

## Observations in the repo
- O1. One width per run. `scripts/generic-extractor/width.ts:11` ("One capture per run"), `selectCaptureWidth` keeps the first width and warns about the rest (width.ts:15-26), usage text `cli.ts:11-13`.
- O2. Output is already keyed by width: `nestingDir`, `shotDir`, `snapDir` (cli.ts:41-43). The extractor writes structure, consent, computed, components, assets.json, screenshot and snapshot. Tokens come from the separate `scripts/design-tokens/cli.ts`, which reads `structure.json` and keys by `structure.viewport.width` (:61). The digest cli builds the capture id from slug, width and state (`scripts/digest/generate.ts:874`).
- O3. Skills allow one breakpoint: `ORCHESTRATION.md:18`, `BUILDER.md:92`, `LAYOUT.md:11`.
- O4. The build dominates time: M1 = 80 min 46 s (`Database/digest/nesting/home/1200/default/build-report.md`). A capture is seconds.
- O5. `discoverBreakpoints` (browser.js:425-462) records media queries once, on the first page; `structure.json` `metadata.breakpoints.discovered` holds `{media, pixels}` strings and nothing evaluates them.
- O6. There are no repo tests for `scripts/` (`npm test` is `playwright test`; reviewer found no spec files).

## Experiments (towmotive.com, scratch scripts, one session; reproducible from the scratchpad)
- E1 (resize of an open page). `setViewportSize` 1200 to 810 to 390 flipped `matchMedia`, scrollHeight 7829, 10028, 11640, back to 7829. About 0.55 s per resize; first load 2.6 s.
- E2 (fresh loads, checked after review). Document-order element lists differ across widths: first divergence from the 1200 list at index 12 (810) and index 95 (390). Repeats at the same width: 1200 identical, 390 identical, 810 diverged at index 12 between two loads. So node ids from one width cannot be assumed to match another width, and 810 is not fully repeatable in order.
- E3 (resized versus fresh, one run). At 810: 10051 resized vs 9756 fresh. At 390: 11664 vs 11368. About 3% taller when resized. Cause not identified. Which one is the truth is an assumption (fresh load is what a visitor gets).
- E4 (repeatability of fresh loads). Heights across two fresh loads: 7829/7829, 9732/9732, 11368/11368. Earlier fresh 810 gave 9756 (0.25% off 9732).

## Proposed change
Variable: number of widths the collector captures per invocation, one to three. Each extra width is a fresh page, `browser.newPage()` (new context, so no shared cookies and consent runs again), loaded from the URL after the 1200 capture, going through the same consent, settle, extraction, screenshot and asset steps, written to its own `<slug>/<width>/default/`, `Screenshots` and `snapshots` folders. Mechanical consequences, all in `scripts/generic-extractor/`: `width.ts` returns a list; `cli.ts` moves its capture block into a per-width function, updates the usage text, and sets the `breakpoints` metadata (`selectedWidth`, `ignoredWidths`) per capture. Failure policy: if 1200 fails, the run fails and no extra width is attempted; if an extra width fails, the others are kept and the exit code is 1. Tokens are produced afterwards per width by the existing `design-tokens` cli; this test does not change it. Downstream skills are untouched and do not read the 810 and 390 folders.

## Rejected alternatives
- R1. Full pipeline per width: about 3 x 80 min of build (O4); excluded by the developer.
- R2. Resize the 1200 page after capture. Estimated saving about 2 s per width (0.55 s resize against 2.6 s load; consent and settle not measured). Rejected on E3 (3% taller), which is one run; kept as the fallback if fresh pages cost too much.
- R3. Ask the Framer Agent to generate tablet and phone layouts. The Academy lesson (S3) describes UI and prompt routes and a "first pass"; no public API for it was found in those two pages. Not a measurement of the source site.
- R4. Make the 1200 layout fluid and capture nothing else. S3 recommends a flexible primary layout, but it holds no source data for tablet and phone, and the tool builds from measured geometry (commit 67435d0).

## Later tests (one variable each)
1. Builder creates Framer replica variants of the page and organism components from the 810 and 390 captures (S1, S2).
2. A cross-width node matcher (E2).
3. Skill updates that remove the one-breakpoint rules (O3).

## Sources (read this session)
- S1. Framer, project doc "Replicas and Breakpoints" (references/project/replicas/part-1.md), read via the Framer MCP, 2026-11-24. Replica variants inherit from the primary; breakpoints of a WebPageNode are its primary and replica variants; "should normally use these widths: Desktop 1200px, Tablet 810px, Phone 390px"; `tree.createVariant`. The widths come from S1 only. Not on the open web.
- S2. Framer, project doc "Components" (references/project/components/part-1.md), same session. Not on the open web.
- S3. Framer Academy, "Create responsive breakpoints in Framer" (byline Joseph, Apr 27, 2025; page metadata says published Nov 24, 2026) https://www.framer.com/academy/lessons/framer-fundamentals-breakpoints and "Generate responsive breakpoints with the Agent" (byline Justin, Sep 15, 2026; metadata Nov 24, 2026) https://www.framer.com/academy/lessons/making-a-site-responsive-using-agents . Inheritance from the primary, overrides per breakpoint, canvas width is the minimum viewport width, "can generate a first pass", flexible primary first. No pixel widths stated.
- S4. Playwright, Page class, `setViewportSize` https://playwright.dev/docs/api/class-page : "A lot of websites don't expect phones to change size, so you should set the viewport size before navigating to the page." A generic caution; it says nothing about a resized page rendering wrongly. The case for fresh pages rests on E3, not on S4.
- S5. MDN "Using media queries" (modified 2026-09-08) https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries : range comparisons inclusive. MDN "Window: matchMedia()" (modified 2026-11-12) https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia : change event tracks a query starting or stopping to match.

## Measurement plan
Baseline: current command at 1200 only, 3 runs. Test: modified command with 1200, 810, 390, 3 runs. Same URL (https://towmotive.com/), same machine, same day, alternating, `Database` output cleared before each run.
- C1 wall time of the command, including assets: test median at most 60 s above baseline median (under 1.3% of M1).
- C2 reflow validity, per extra width: `structure.json` `viewport.width` equals the target, and the screenshot PNG height at 810 and 390 is greater than at 1200 (E1 to E4 saw 7829 to about 9750 to about 11400).
- C3 repeatability, replacing the old fidelity check: screenshot height at each width within 2% across the 3 runs.
- C4 consent: no consent dialog or overlay in the 810 and 390 screenshots (checked by a person from the screenshots), and `consent.json` present per width.
- C5 isolation of the 1200 capture: the test run's 1200 `structure.json` node count and screenshot height equal the baseline's within 1%, so adding widths did not change the first capture.
Success: C1 to C5 pass in all 3 test runs. Verdict covers Towmotive home only.
Not measured: resize versus fresh fidelity (E3 stays exploratory, one run), sites that vary markup server-side, failure-path behaviour (failure policy implemented but not exercised).

## Risks
Consent may fail at a narrow width and leave partial output; asset folders are duplicated per width (counted in C1); 810 element order was not repeatable (E2), which affects the later matcher, not this test; one site, three runs; nothing consumes the extra captures yet, so this iteration does not deliver Framer output on its own.
