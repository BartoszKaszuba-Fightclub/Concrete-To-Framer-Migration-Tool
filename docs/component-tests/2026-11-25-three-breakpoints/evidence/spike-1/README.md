# Spike 1: section 03 at 390 px (one run, not part of the verdict)

Date 2026-11-25. Site towmotive.com. Section: organism 03 (component USa4hn04D, primary v47wPgfXA).
Framer branch `spike-390-section-03` (acnrhdxdx), made from plush-ridge (yx12hw3c9). Git branch `component-test/three-breakpoints-spike`.

Steps: collector at 390 (13 s) -> digest with the same root selector -> `layout-plan.mjs` for both widths -> `patch.py` diff -> replica variant (`tree.createVariant`) -> patches through compound ids.

Result:
- Plan diff: 17 layers, 13 changed, 0 blockers. See `patch-03-390.json`.
- Replica variant created and patched: works (answers U1 only for a component variant on its own, not the page instance; not tested).
- Section height in Framer 1035 px, source at 390 px 1034 px (limit 4 px). Screenshot: `framer-390-section-03.jpg`.

Gaps found (the plan diff did not carry them, added by hand):
1. Font size and line height are not in the plan. Heading 56 -> 32 px, intro 17.008 -> 15.008 px. Taken from the digest styles.
2. Text style presets block font changes. The preset had to be removed on the replica (`textStylePreset: null`).
3. `lines` changes (1 -> 2) mean the text row must fill its parent. Row 121 had width auto and clipped; set row and text to `1fr`.
4. Replica id is renamed after the program ends (`phone390sec03` became `VDfUXiFdj`); patch in a second program.
Not done: page-level breakpoint, other sections, other widths, timing. One section, one run.
