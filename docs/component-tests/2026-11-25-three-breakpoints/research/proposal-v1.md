# Proposal: capture three breakpoints (1200, 810, 390) without running the pipeline three times

Repo: /Users/bartosz/Documents/Concrete-To-Framer-Migration-Tool (branch builder-flow, same commit as main, 0d627e5)

## Requirement
As a designer I want the tool to produce 3 breakpoints: 1200px (Desktop), 810px (Tablet), 390px (Mobile).
Constraint from the developer: do not extend recreation time significantly, so no full pipeline run per breakpoint.

## Where the pipeline stands (observations)
- O1. The collector captures one width per run. `scripts/generic-extractor/width.ts:11` says "One capture per run", and `selectCaptureWidth` ignores every width after the first with a warning (width.ts:15-26). `scripts/generic-extractor/cli.ts:11-13` repeats this in the usage text.
- O2. Capture output is already keyed by width: `Database/digest/nesting/<slug>/<width>/default/`, `Database/Screenshots/<slug>/<width>/default/`, `Database/digest/tokens/<slug>/<width>/` (cli.ts:41-43; `scripts/design-tokens/cli.ts:61`).
- O3. Skills forbid more than one breakpoint: `.cursor/SKILLS/ORCHESTRATION.md:18` ("Do not ask about breakpoints"), `.cursor/SKILLS/BUILDER/BUILDER.md:92` ("Do not add a second breakpoint"), `.cursor/SKILLS/BUILDER/LAYOUT.md:11,42` (one breakpoint width).
- O4. The slow part is the build, not the capture. The latest report `Database/digest/nesting/home/1200/default/build-report.md` has M1 = 80 min 46 s (run.md: Prompt 15:05, Finished 16:25). A capture is seconds.
- O5. The extractor already reads the page's media queries (`discoverBreakpoints`, browser.js:425-462) and stores them, but never captures at those widths.

## Experiments run during research (scratch scripts, not in the repo)
Target https://towmotive.com/ , Playwright from node_modules, one run each.
- E1. Resizing an open 1200 page with `page.setViewportSize` to 810 then 390: `window.innerWidth` matched, `matchMedia("(max-width: 991px)")` flipped to true at 810, `matchMedia("(max-width: 575px)")` true at 390, scrollHeight 7829 -> 10028 -> 11640, and back to 7829 at 1200. Each resize took about 0.55 s. Initial load took 2.6 s.
- E2. DOM node count changed with width: 1321 at 1200, 1322 at 810, 1323 at 390. The first position where the document-order element list diverges from the 1200 list is index 1042 at 810 (a swiper-pagination-bullet appears where a swiper-button-next was) and index 95 at 390 (cookie dialog nodes). So node ids assigned by document order are not stable across widths.
- E3. A freshly loaded page at the target width versus the 1200 page resized to that width: at 810 scrollHeight 9756 (fresh) versus 10051 (resized); at 390 11368 versus 11664. Node counts equal (1322 and 1323), images 17 versus 19. The resized page is about 3% taller. Cause not identified.

## Proposed change (one variable)
The collector captures three widths in one invocation. After the 1200 capture, it opens a fresh page in the same browser at 810 and at 390, loads the same URL, runs the same consent, settle, extraction and screenshot steps, and writes each result into its own `<slug>/<width>/default/` folder (and tokens folder). No resize of the 1200 page. Nothing downstream changes in this iteration: no section agent, builder or Framer step reads the 810 or 390 folders yet.

Why fresh pages and not resize: E3 shows a 3% height difference for the resized page; Playwright documentation advises setting the viewport before navigating (summary of the setViewportSize section, see S4).

Cost estimate: about 2.6 s load plus consent and settle plus extraction per extra width, so seconds, against an 80 min 46 s build (M1).

## Not in this iteration (later tests, each one variable)
1. Builder reads the 810 and 390 captures and creates Framer replica variants of the page breakpoint and of each organism component, patching only the attributes that differ (Framer replica rules, S1, S2).
2. A cross-width node matcher, because E2 shows document-order ids shift.
3. Updating the skills that currently forbid a second breakpoint (O3).

## Rejected alternatives
- R1. Run the whole pipeline once per width. Rejected by the developer's constraint and by O4: about 3 x 80 min of build time.
- R2. Resize the same page after the 1200 capture. Cheaper by about 2 s per width but E3 shows a 3% height difference from a fresh load. Kept as a fallback if the fresh-page run time is larger than expected.
- R3. Let the Framer Agent generate the tablet and phone layouts from the desktop. The Framer Academy lesson (S3) describes a UI and prompt route ("Generate", breakpoint skill); neither page mentions a public API for it, and the result is an inferred layout, not the source site's layout.
- R4. Make the 1200 layout fluid and add no tablet or phone data. Framer's guidance says fluid sizing covers many widths (S3), but the requirement is the source site's tablet and mobile appearance and the tool measures geometry (commit 67435d0 "Build layout from measured geometry").

## Sources (read in this session)
- S1. Framer, "Replicas and Breakpoints" project doc, read through the Framer MCP `read_docs` (references/project/replicas/part-1.md), project session on Enchanting Whoever, read 2026-11-24. Claims: replica variants inherit from the primary variant and only differing attributes are patched; in a WebPageNode the primary and replica variants are the breakpoints; "New ... Breakpoints should normally use these widths: Desktop 1200px, Tablet 810px, Phone 390px"; created with `tree.createVariant`.
- S2. Framer, "Components" project doc (references/project/components/part-1.md), same session. Claims: a ComponentNode has primary and replica variants as its visual variants; instances are inserted with `tree.insert("ComponentInstanceNode")`.
- S3. Framer Academy, "Create responsive breakpoints in Framer" (lesson by Joseph, byline Apr 27, 2025) https://www.framer.com/academy/lessons/framer-fundamentals-breakpoints and "Generate responsive breakpoints with the Agent" (lesson by Justin, Sep 15, 2026) https://www.framer.com/academy/lessons/making-a-site-responsive-using-agents. Claims: breakpoints inherit from the primary; smaller-breakpoint edits are overrides; the canvas width is the minimum viewport width at which that breakpoint becomes active; no default pixel widths stated; no public API for breakpoint generation mentioned.
- S4. Playwright (Microsoft), Page class docs https://playwright.dev/docs/api/class-page . The setViewportSize section was not read verbatim. Only the waitForFunction example (resize then wait for window.innerWidth) was read verbatim. The "set the viewport before navigating" advice comes from a summary of the page.
- S5. Mozilla MDN, "Using media queries" (last modified 2026-09-08) https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries : range comparisons are inclusive. "Window: matchMedia() method" (last modified 2026-11-12) https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia : change event tracks a query matching or not matching.

## Measurement plan
Variable under test: capture mode, one width versus three widths via fresh pages.
Baseline: `npm run extract:generic -- https://towmotive.com/` at 1200 (current behaviour), 3 runs, same day, same machine.
Test: the modified command with widths 1200, 810, 390, 3 runs, same day, same machine, alternating baseline and test runs.
Metrics and thresholds:
- C1 capture wall time: the test adds at most 60 s over the baseline median (under 1.3% of M1).
- C2 reflow validity: for each extra width, `capture.viewport.width` equals the width, the screenshot height differs from the 1200 height, and `breakpoints.discovered` media queries at that width evaluate as expected. All 3 runs pass.
- C3 fidelity control: for each extra width, the capture's document height is within 1% of an independent fresh-load measurement taken in the same run.
- C4 stability: across the 3 runs, the height at each width varies by less than 2%, so differences can be told from chance.
- C5 consent: no consent dialog or overlay is present in the 810 and 390 screenshots (E2 shows cookie nodes appearing at 390).
Success criterion: C1, C2, C3 and C5 pass in all 3 test runs and C4 holds. One site, one page: the verdict cannot generalise beyond Towmotive home.

## Risks
- Cookie dialog may reappear per width (E2).
- Sites that decide the layout in JavaScript at load are handled by the fresh page; sites that serve different markup per width (user agent or server side) are not tested.
- One site only.
- Output of the extra widths is not consumed by anything yet, so the designer's Framer output is not delivered by this iteration.
