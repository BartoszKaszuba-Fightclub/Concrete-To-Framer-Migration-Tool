# Proposal v4 (supersedes the change, mapping, metric and risk parts of v3; v3 observations, experiments and sources stay unless corrected here)

## Corrections after the second blind review
- C1. Layer names do NOT reliably carry the capture id. Read-only check of all 11 organisms on branch plush-ridge: about 432 of 675 layers (64%) have an `n-######` prefix. Per organism: 03 25/25, 04 84/84, 08 28/28, 05 18/52, 02 28/68, 06 107/119, 07 83/103, 11 59/108, 01 0/32, 10 0/13, 09 0/43. Workers rename layers. v3 O4 was true for one component only.
- C2. Structure is not identical across widths. Compared by selector for clip-02 and clip-03: DOM parents never change (0 of 676), but `rowFrames` (synthetic wrapper frames the builder inserts) appear 4 times at 1200 in clip-03 and 0 times at 810 and 390; `absoluteChildren` differs on 16 nodes; stack direction differs on 10 (810) and 9 (390); `layout` kind differs on 3 and 2; 5 nodes in clip-02 exist only at 1200. A replica cannot remove or reparent descendants (S1). Stack direction, padding, gap, size, visibility are patchable; row-frame removal and children moving between wrappers are not.
- C3. Component digest ids are not stable across widths (124 digests at 1200, 122 at 810, 123 at 390; only 26 cmp ids keep the same root). Organism boundaries must come from the 1200 build and its briefs; only clip-01 to clip-04 line up across widths. Matching is by selector, not by cmp id.
- C4. U1 stays unverified: S2 covers only the primary breakpoint's instance. Cite S2 for that only.
- C5. T1 (20 min) is a target with no basis. Setup was 9 min and assembly 13 min in the 1200 run (O2), so two breakpoints at 20 min total is not credible without evidence. Replace with a measured comparison plus a threshold set after a spike run.
- C6. 627 layers in the 11 result files (631 in the scorecard includes 4 page-level layers). M1 80:46 runs from the prompt at 15:05, including 14 min before Started 15:19.
- C7. Selector match held on one capture pair per width. 810 element order differed between two fresh loads (E2). S5 and S6 dropped: not used for any choice.
- C8. The digest cli needs `--viewport <w>x<h>` or it falls back to 1200; `digest/cli.ts --all` and `layout-plan.mjs` ran with exit 0 on the 810 and 390 captures (reviewer, clip-02 and clip-03 only). Hero padding at 810 shows a clamp artifact (`padding: 0 0 16px 582px`, n-000058): the patch needs a sanity cap.

## Proposed change (revised)
One variable: how extra breakpoints are built (script patch of the finished 1200 build, with a worker fallback, versus a rebuild per width). Enablers that exist only to make the variable testable are listed, not hidden:
1. Layer map (enabler). `ORGANISM.md` gets one rule: write `layers.json` next to the result file, one entry per built layer, capture node id to Framer node id. Replaces name matching (C1).
2. Capture, digest and plan per width with the existing scripts (`extract:generic --widths <w>`, `digest/cli.ts --viewport <w>x900`, `layout-plan.mjs`), driven by one small script.
3. New script `scripts/digest/responsive-patch.mjs`: match nodes by selector, diff plan(target) against plan(1200), emit per organism a patch file in terms of layers.json ids, classified `patchable` or `needs-worker` (row frames, absolute-children changes, layout-kind changes, nodes only at one width).
4. New builder phase "responsive": per organism create replica variants (`tree.createVariant`, S1), apply `patchable` diffs through compound ids (S1), start a worker only for `needs-worker` organisms; set each page-replica instance to the matching component variant (U1, spike first); report.
5. Edit the one-breakpoint rules (`BUILDER.md:92`, `LAYOUT.md` lines 19 and 42, `ORCHESTRATION.md:18`, and the one-plan assumptions in `GEOMETRY.md` and `ORGANISM.md`).

## Measurement (revised)
- Before the test: one spike run on a Framer branch to check U1 and to set the time threshold from data (patch time per organism). The spike is not part of the verdict.
- T1 time to add both breakpoints (from the start of the responsive phase, captures included, to the report). Reported per run; threshold set after the spike. Comparison point: setup 9 min, workers 25 + 16 min, assembly 13 min of the 1200 run (a full rebuild per width is estimated from these, not measured).
- T2 geometry: component height at 810 and 390 within 4 px of the source crop (the existing check threshold) and placed band y within 4 px.
- T3 native layers 100%.
- T4 M3 to M18 per breakpoint, failures counted against the 1200 build's own (M12 not met there).
- T5 share of organisms handled by patch alone versus needing a worker (from the classification, measured per run); share of the 19 hidden and 8 shown nodes that match in Framer.
Runs: 3 test runs, new Framer branch each, same site and project; one 1200 build per run by the existing pipeline. Verdict covers Towmotive home only.

## Risks (unverified)
U1 replica instance variant swap; the share of organisms that need a worker (the classification decides the speed-up); createVariant on a component root needs non-overlapping `left`; layers.json adds a worker rule that changes the 1200 build; one site, one capture pair.
