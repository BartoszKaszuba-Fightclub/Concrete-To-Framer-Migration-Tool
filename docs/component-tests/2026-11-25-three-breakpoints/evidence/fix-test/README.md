# Fix test (2026-11-26, not part of the verdict)

Framer branch `fix-test-sweep` (`dm3en7h96`), made from `solid-fjord` (`bfm5wt8sn`). Nothing on `solid-fjord`, `plush-ridge` or main was changed.
The Framer-side snippets are in [`apply-snippets.js`](apply-snippets.js). The script change is in [`responsive-patch.mjs`](../../../../../scripts/digest/responsive-patch.mjs).

## Checks on the existing replicas

| Check | Result |
| --- | --- |
| Section 03 at 390, replica `ngLtNsop0` (run 1 said 791 vs 1034.42) | The replica now renders 1035 px tall, 0.58 px from the live 1034.42. Only the cut-off list row is left. Screenshot [`03-390-recheck.jpg`](03-390-recheck.jpg). The run-1 screenshot still shows the 56 px heading, so it was taken before the font change showed, or of another state. The cause is not known. |
| Section 04 at 390, before | 1683 px against 1849.73. Layers `n-000129-wrap` (471.66 px) and `n-000130-wrap` (660.33 px) are wider than the 366 px frame. They have a capture id plus `-wrap` in the name, so no patch reached them. |

## Fix 2: overflow sweep

Walk the replica. A layer wider than its parent's inner width gets width `1fr`.

| Section | Before | After | Live | Difference after |
| --- | --- | --- | --- | --- |
| 04 at 390 | 1683 | 1850 | 1849.73 | +0.27 |

Screenshots: [`04-390-before.jpg`](04-390-before.jpg), [`04-390-after-sweep.jpg`](04-390-after-sweep.jpg).
On 09 at 390 the sweep alone made the heading one letter per line ([`09-390-sweep-only.jpg`](09-390-sweep-only.jpg)). The wrapper has 94 px side padding from the desktop build, and nothing removed it. The sweep needs the patch list to run first.

## Fix 1: find layers by position

Section 09 has layers named `Content`, `Intro wrap`, `Intro pad` and so on. None has a capture id, so run 1 wrote nothing.
The resolver walks the Framer layer tree and the plan tree together. It matched 40 of 41 layers. The extra childless `Spacer` frame was skipped, and the `a` link (a text node in the plan, a button frame in Framer) was accepted as a frame with a text child.
All 24 entries of the patch list landed on a new replica, at 390 and at 810.

## Fix 3: stack to grid in the patch list

At 810, `n-000551` is a grid in the source. The script used to refuse it. It now writes `layout: "grid"` and `gridColumnCount: 2`. The 2 x 2 feature grid then renders as on the live page.

## Result for section 09 (new replicas `AxqiDFafS` at 390 and `vimg3IvEd` at 810)

| Width | Run 1 | Fix test | Live |
| --- | --- | --- | --- |
| 810 | 725 | 677 | 581.39 |
| 390 | 939 | 929 | 861.41 |

Screenshots: [`09-390-after-fixes.jpg`](09-390-after-fixes.jpg), [`09-810-after-fixes.jpg`](09-810-after-fixes.jpg). Live: [`../run-1/09-390-live.jpg`](../run-1/09-390-live.jpg), [`../run-1/09-810-live.jpg`](../run-1/09-810-live.jpg).

Still wrong in 09:
- Heading and intro are centred. The live page is left aligned at both widths. The capture does not hold `text-align` (see `layout-plan.mjs`, `widthNote`).
- The button "Neem contact op" is not visible at 390. Not diagnosed.
- Both heights are too tall (+95.6 at 810, +67.6 at 390). The primary layer tree has two siblings with a spacing of -200 px, which the linter flags. It comes from the 1200 build.

## Script statuses after the change (22 section-width rows)

Run on the same captures as run 1. Patchable: 03, 04, 08, 09, 10 at 810 and 03, 04, 08, 10 at 390, plus the logo roots `cmp-049` and `cmp-051` at both widths. Before the change: 03, 08 and 10 only.
Still needs-worker: 01, 02, 06, 07, 11, `cmp-050` of section 05, and 09 at 390 (`n-000582` has no single match).
Files: [`patch-09-810-new.json`](patch-09-810-new.json), [`patch-04-390-new.json`](patch-04-390-new.json).
