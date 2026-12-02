# Recommendations: decide the structure for all widths when 1200 is built

Status: recommendation for future work. Nothing here is implemented.

## The problem

The pipeline builds the 1200 page first and adds 810 and 390 later as replica variants. A replica can change sizes, padding, gaps, fonts, visibility and the order of children. It cannot add a layer, remove a layer, or move a layer to another parent.

So every structure decision for 810 and 390 is already made when the 1200 build is finished. The 1200 builder does not look at the other widths. When the narrow page needs a layer or a wrapper that 1200 does not have, no breakpoint worker can fix it. Only a change to the 1200 build can.

## Evidence

On the home page, the driver marks 13 of 22 rows (section and width) as `needs-worker` (`Database/breakpoints/home/summary.md`). The blockers, counted over all rows (`summary.json`):

| Blocker | Count | Rows |
| --- | ---: | --- |
| A node exists only at the target width | 53 | 01, 06, 11 at both widths |
| A 1200 node has no single match at the target width | 39 | 01, 02, 05, 07 at both widths; 09 and 11 at 390 |
| A frame has a different number of children | 17 | 01, 02, 05, 06, 07 at both widths; 11 at 390 |
| Wrapper row frames differ | 5 | 05 and 07 at both widths; 11 at 390 |
| Spacer count differs | 4 | 02 at both widths |
| A node changes kind | 2 | 01 at both widths |
| A frame changes layout type | 2 | 05 at both widths |

Two examples:

- Section 02 at 810: at 1200 the cards sit in grid cell wrappers. At 810 the wrappers are gone and the cards need a new order across them. A replica cannot take a card out of its wrapper. The fix tests in that run got closer but never passed.
- Section 01 (the header): 32 blockers at both widths. The narrow header is a different design (a menu button instead of a link row), not a resized 1200 header.

Not every blocker is fatal. 09 at 390 is marked `needs-worker` but passed the 4 px check on the patch list alone (see `docs/component-tests/2026-11-25-three-breakpoints/server-api-test.md`). The blocker list is a warning, not a verdict.

## Recommendations

### 1. Capture all three widths before the sections are defined

Capture 810 and 390 in the collector run, together with 1200, instead of in the breakpoint phase. The collector skill now says "Do not capture a second width". Change that rule.

- The three captures then come from the same page state: same cookies, same content, same moment.
- The section agent and the builder can read the narrow captures before anything is built.

### 2. Run the structure check before the briefs are written

`responsive-patch.mjs` already finds the blockers. Run it in builder setup, after the briefs' build roots are known and before the organism workers start. Write the result into each brief as a short section, "Other widths", in plain rules the worker can follow:

- "Layer X exists only at 390. Build it at 1200 with `visible: false`."
- "Wrapper Y does not exist at 810. Build its children directly in the parent, and get the 1200 look from a grid or stack setting."
- "At 810 these children are in a different order: A, C, B. Keep them in one parent so a replica can reorder them."

The rule behind all three: when widths disagree, build the structure that the most widths can reach with replica changes only. Usually that is the flattest one.

### 3. Treat a component that changes design as its own case

A header that becomes a menu button, or a slider that becomes a list, is not a breakpoint patch. The section agent should mark such a block in `sections-prompt.md`. The builder then builds each design as its own variant of the component in the first place, and the breakpoint phase only checks those variants.

### 4. Add a structure score to the 1200 build report

Report, per section, how many blockers the 1200 structure leaves for 810 and 390. A section with many blockers is a build that will need a person later. This makes the cost visible at build time, when it is cheapest to fix.

### 5. Keep the breakpoint phase as it is for what replicas can do

Sizes, padding, gaps, fonts, visibility and order stay in the breakpoint phase. Recommendations 1 to 4 only move the structure decisions earlier. They do not replace the breakpoint workers.

## What to test first

1. Rebuild sections 02 and 05 at 1200 with the "Other widths" lines in their briefs.
2. Run the breakpoint phase on them.
3. Count the blockers and the cycles per row, and compare with this run: 02 did not pass at 810, and 05 at 810 was 257.75 px too tall on the patch list alone.

A rebuild that drops the blockers to zero and passes both widths shows that the earlier decision works. A rebuild that makes the 1200 result worse shows where the rule needs an exception.
