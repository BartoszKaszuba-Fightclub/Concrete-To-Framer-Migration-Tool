# Proposal v3: build the 810 and 390 breakpoints as Framer replica variants from a script-generated patch on top of the finished 1200 build

Repo: /Users/bartosz/Documents/Concrete-To-Framer-Migration-Tool (branch builder-flow, same commit as main, 0d627e5). Framer test project: Enchanting Whoever (B64kxxljgwceYGrBUPBt).

## Requirement
The tool produces three Framer breakpoints: Desktop 1200, Tablet 810, Phone 390. Adding the extra breakpoints must not cost anything like a full pipeline run per width. The result must be buildable in Framer so it can be tested.

## What changed since v2 (learned, kept)
v2 proposed capture-only and was rejected: nothing to test in Framer. v2 findings still hold and are reused: fresh load differs from a resized page (E3), node order is unstable across widths (E2), widths come from Framer's docs (S1). New in v3: capture needs no code change, node matching works on the extractor's `selector`, and layer names in the built Framer file carry the capture node id.

## Observations
- O1. The collector already captures any one width. I ran `npm run extract:generic -- https://towmotive.com/ --widths 810 --slug home --out <scratch>` and the same at 390: both exit 0, together 26 s wall time including npm and tsx start-up. Output: `<out>/digest/nesting/home/<width>/default/` with structure.json, computed.json, assets and others. `scripts/generic-extractor/width.ts:11` ("One capture per run") only limits one invocation. Orchestration (`.cursor/SKILLS/ORCHESTRATION.md:18`) says "Do not ask about breakpoints".
- O2. Where the 80 min 46 s (M1, `Database/digest/nesting/home/1200/default/build-report.md`) goes, from `build/run.md` and the 11 result files: prompt to start 15:05 to 15:19; setup 15:19 to 15:28 (9 min); organism workers in two waves, wave 1 about 15:30 to 15:55 (limit 6 at once, longest is organism 06 with 119 layers, 25 min), wave 2 15:56 to 16:12 (16 min); assembly 16:12 to 16:25 (13 min). Workers are LLM agents: 631 layers built, longest organisms about 0.2 min per layer.
- O3. Workers do not decide frame geometry themselves. `.cursor/SKILLS/BUILDER/GEOMETRY.md` has them build each frame with "the plan's values exactly" from `node scripts/digest/layout-plan.mjs <digest.json>` (deterministic script: `layout`, `direction`, `padding`, `gap`, `distribution`, `alignment`, `width`, `height`, `absoluteChildren`, text `width` and `lines`). The LLM part is mostly insertion, styles, content, SVG, links and checking.
- O4. Built layers carry the capture node id in their name. Read-only check on the old run branch plush-ridge (yx12hw3c9), component USa4hn04D (organism 03): primary variant `v47wPgfXA` is named "n-000105 Section", children "n-000106 Container", "n-000107 Row", "n-000108 Copy column". One component checked. The component has one variant (`$variants`), the page home has one breakpoint "Desktop" (`WQLkyLRf1`, `$breakpoints`).
- O5. Skills forbid the second breakpoint: `.cursor/SKILLS/BUILDER/BUILDER.md:92` ("Do not add a second breakpoint"), `LAYOUT.md:11,42` (one breakpoint width).
- O6. No repo tests for `scripts/` (`npm test` is `playwright test`, no spec files).

## Experiments (towmotive.com, one session, scratch scripts; captures in the session scratchpad, repo `Database` untouched)
- E1, E3 (v2). Resized page versus fresh load at the same width: about 3% taller when resized (810: 10051 vs 9756; 390: 11664 vs 11368), cause unknown. Existing collector loads fresh.
- E2 (v2, fresh loads). Raw DOM element order differs across widths: first divergence from the 1200 list at index 12 (810) and 95 (390); one 810 repeat also diverged.
- E5 (new). Extractor nodes matched across widths by `selector` in structure.json, only selectors unique in both captures: 810 matched 676 of 676 base nodes (100%), 1 target-only node; 390 matched 676 of 676, 2 target-only nodes; 0 base-only nodes. So the extractor's `n-` ids shift but `selector` is a stable key on this page.
- E6 (new). Of the 676 matched nodes: width or height changed for 433 (810) and 472 (390); position relative to the parent changed for 295 and 312; either changed for 530 (78%) and 565 (84%); unchanged 146 and 111. Font-size or line-height changed on 23 (810) and 35 (390) nodes. Became hidden: 19 and 19. Became visible: 8 and 8. So the diff is large but regular: about 4/5 of nodes change geometry, about 1/20 change typography, about 1/25 change visibility.

## Proposed change (one variable: how extra breakpoints are built)
Extra breakpoints are derived by script from the 1200 build instead of built from scratch by workers. Steps:
1. Capture 810 and 390 with the existing collector (two more collector calls, about 13 s each, O1), then run digest and `layout-plan.mjs` per width (existing scripts; run for 810/390 not yet tried).
2. New script (one file under `scripts/digest/`) matches nodes across widths by `selector`, compares the plan at 1200 with the plan at the target width, and writes one patch file per organism: for each matched node, only the attributes that differ (sizes, stack direction, padding, gap, distribution, alignment, text width, font size and line-height, visible), keyed by the capture id (layer name prefix, O4). Nodes visible only at the target width are listed as `insert-hidden` for the primary variant.
3. New builder phase "responsive" in the skills: create replica variants with `tree.createVariant(primary, id, { gesture: null, left, width })` for each organism component and for the page breakpoint (Tablet 810, Phone 390) (S1), apply each patch as one `exec` program per organism through the compound id `${replicaId}${primaryNodeId}` (S1), set each page-replica instance to the matching component variant (S2), check each organism at its width against the source crop with the existing M-checks, and write the result into `build-report.md`.
4. Edit the one-breakpoint rules in BUILDER.md, LAYOUT.md and ORCHESTRATION.md so the phase may run when 810 and 390 captures exist.
Mechanical consequence: a new script, three skill-file edits, one new skill file (the phase). The capture code is not changed.

## Rejected alternatives
- R1. Full pipeline per width: about 3 x 80 min (O2). Excluded by the developer.
- R2. Capture-only iteration (v2): not testable in Framer.
- R3. Let workers rebuild each width from its own plan (same workers, new width). Keeps the LLM insertion work for every width: wave times of 25 and 16 min (O2) repeat. No inheritance, so a content edit must be made three times.
- R4. Framer Agent "Generate" breakpoints (S3). The lessons describe UI and prompt routes and a "first pass"; no public API was found in those two pages; result is inferred, not measured from the source site.
- R5. Fluid 1200 layout only: no tablet or phone data.

## Sources (read this session)
- S1. Framer project doc "Replicas and Breakpoints" (references/project/replicas/part-1.md), via the Framer MCP, 2026-11-24. Replica variants inherit the primary; only differing attributes are patched; replica descendants are patched through the compound id; never insert into a replica or move a replica descendant to a new parent, only reorder inside its parent; hide with `visible`; "should normally use these widths: Desktop 1200px, Tablet 810px, Phone 390px"; `tree.createVariant`.
- S2. Framer project doc "Components" (references/project/components/part-1.md): a ComponentNode's primary and replica variants are its visual variants; on a page breakpoint's instance the variant is set through the variant control id (`$control__<id>`) with the matching enum option id.
- S3. Framer Academy, "Create responsive breakpoints in Framer" (byline Joseph, Apr 27, 2025; page metadata Nov 24, 2026) https://www.framer.com/academy/lessons/framer-fundamentals-breakpoints and "Generate responsive breakpoints with the Agent" (byline Justin, Sep 15, 2026) https://www.framer.com/academy/lessons/making-a-site-responsive-using-agents : inheritance from the primary, overrides per breakpoint, canvas width is the minimum viewport width, "can generate a first pass". No pixel widths.
- S4. Framer project doc "Script Tree API" (references/script/tree-api/part-1.md): `createVariant`, `resetOverrides`, `remove` ("Replica descendants ... are hidden instead"), `serialize`, `getRect`, `screenshot`.
- S5. Playwright Page docs https://playwright.dev/docs/api/class-page, `setViewportSize`: generic caution to set the viewport before navigating. Not the basis for any choice here.
- S6. MDN "Using media queries" (modified 2026-09-08): range comparisons inclusive. Used for the 810 boundary: a page with `max-width: 810px` rules applies them at 810 exactly.

## Measurement plan
Metric family: the existing scorecard M1 to M18 (`Database/digest/nesting/home/1200/default/build-report.md`), reported per breakpoint, plus time.
- T1 added build time for the two extra breakpoints, measured from the start of the responsive phase (captures included) to the report. Threshold: at most 20 min in total, against about 2 x 80 min for R1/R3 (O2). The 20 min threshold is a target chosen from the 25 min of the slowest worker wave and is not yet derived from data.
- T2 geometry per organism and breakpoint: component height at 810 and 390 within 4 px of the source crop band height at that width (the 4 px threshold the existing check uses, ORGANISM.md "Check"), and `getRect` of each placed band within 4 px of the captured y.
- T3 native layers: no code node added (M2 stays 100%).
- T4 typography, spacing, colour, overflow, clipping, overlap, wrapping (M3 to M18) per extra breakpoint: count of failing items compared with the 1200 build's own failures (M12 not met in the 1200 run).
- T5 hidden or shown nodes: of the 19 nodes that become hidden and 8 that become visible in the capture, how many match in the Framer result.
Baseline: the existing 1200 build (M1 80 min 46 s, `home` and a second report `nl` M1 not recorded) is the baseline for time and for M3 to M18 quality. No baseline exists for how fast a full rebuild of 810 or 390 would be; it is estimated from the 1200 run, not measured. Runs: 3 test runs (new branch each run), same site, same project, new branch per run; the 1200 build is rebuilt once at the start of each run by the existing pipeline (not timed against the test). Verdict only for Towmotive home.

## Risks and unknowns (unverified)
- U1. Whether a page replica's instance can be switched to a component replica variant through the variant control. The docs say so for the primary breakpoint; replicas are not shown in the docs read. Needs a spike in Framer on a branch.
- U2. Structure differences. Replica descendants cannot be inserted or reparented (S1). `rowFrames` and wrapping frames in the plan may differ across widths; those cases must go to `insert-hidden` or the builder falls back to a worker for that organism. Count of such cases unknown until the 810/390 plans exist.
- U3. Text styles may restrict per-node font size; Framer text styles may carry their own breakpoint values. Not read (a WebSearch snippet mentioned it; no page read).
- U4. Whether the 1200 layer names always carry the id (one component checked).
- U5. 810 element order was not repeatable between two loads (E2); matching by selector held on one capture pair only, not across repeated captures.
- U6. One site, one page. M12 in the 1200 build is already not met.
