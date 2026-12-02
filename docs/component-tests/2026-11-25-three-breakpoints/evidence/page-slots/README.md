# Page slots: why the page check failed every section, and the fix (1 December)

Branch for the test: `bp-slot-test` (`olvzzv98v`), made from the run branch `zeppelin-cat-nl-no-bp` (`za3pvxqso`). The run branch and main were not written to. Only read-only measure programs ran on `za3pvxqso`.

## Cause
- The page program measured in the same exec that wrote. Framer returned the layout from before the writes, so every section read its 1200 height (`before/` vs the real page).
- Each replica was checked against its content box only. The 528 px of space between sections (208 above 03, then 80 before 04, 07, 08 and 09, same at 810 and 390) belonged to no section, so the assembled page was 528 px short.

## Fix
- `breakpoints.mjs` `slotPads`: each gap goes to one neighbour as top or bottom padding of its replica primary. Result: 03 208/80, 07 80/80, 08 0/80, all others none. Live slots add up to the live page: 8461.61 (810), 9644.99 (390).
- `bp-page.mjs`: `page-run.js` only writes; new read-only `page-measure.js` runs in its own exec. `getRect` there is relative to the parent, so a section in a band frame adds the band's top.
- `bp-page-check.mjs`: per section and width, `dH` against the live slot, `step` (space before, so a lost gap is blamed once), a cause, the colour of the owned space, and per-section crops.
- `bp-state.mjs`: a row whose live height changes is reopened; close refuses a check made against an old height.

## Results
| | 810 Framer / live | 390 Framer / live |
| --- | --- | --- |
| Before (run branch) | 7902 / 8462 | 8820 / 9645 |
| After (scratch branch, rows 03, 07, 08 re-run unchanged) | 8430 / 8462 | 9348 / 9645 |

- After: every built section within 1 px for height and step at both widths. The rest is section 10 (unbuilt, kept on 1200): -32.69 at 810, -298.38 at 390.
- Rows 03, 07 and 08 passed their own check at the new slot height: 1056, 991/965, 487/734.
- Page check verdict after: FAIL, only because the 208/80 px space of 03 is white on Framer and dark live. The 1200 build lacks the black band and the heading "Machines die het verschil maken". That is a 1200-build gap.
- 08 at 810: the headline "MEER DAN MACHINES ALLEEN" runs past the right edge (Inter instead of ZType). The height check cannot see it.

## Files
- `research/`: the codebase proposal, the architecture proposal, and the synthesis that picked the plan.
- `before/`: the new check on the old run, ledger and measured (steps -208, -80 ×4), and the measure.
- `after/`: the re-run rows (`NN.json`, result and check), `page-result.json`, `page-measure.json`, `page-check.json`, compare images.
- `after/page-check-fault-band-padding.json`: a measure edited to give 07's band frame 100 px padding at 810. The check fails and names the band frame.

## Independent review
A separate agent reviewed the code. Fixed after the review:
1. A missing, stale or self-contradicting measure fell back to the ledger, which repeats the row checks and always passed. Now the page fails as "not measured"; a contradicting measure is still used and fails with the size no section explains.
2. A section with no live box at a width was never checked. Now it fails when Framer shows it.
3. Re-running `breakpoints.mjs` left rows "built" with a check against the old height, and close still completed. Now those rows reopen.
4. A padding patch on a single-root section replaced the slot padding. Now the owned space is added to that padding.
5. Owned space was dropped silently when no stack could be built. Now the run result names it under `refused`.
6. A wrong colour in owned space was only a note. Now it fails a built row.
9. The measure is stale when older than a row check or a section file, not only the page program.

Still open:
- 7: a band section's band edges use the 1200 insets. When the gap shrinks at a narrower width, a band section can overlap its neighbour and push it out of the flow. Not seen on zeppelin-cat (02 is the only band section and its gap is the same).
- 8: a section that overlaps the one above by more than 1 px is treated as out of the flow, and gets only a variant check.
