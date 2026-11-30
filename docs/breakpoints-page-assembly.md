# Page breakpoints: putting the 810 and 390 variants on the page

Status: built on 2026-11-30. `bp-page.mjs`, `bp-page-check.mjs` (through `bp-check.mjs --page`), the close rule in `bp-state.mjs`, and step 3 of phase "close" in `BREAKPOINTS.md`. Tested on Framer branch `fix-test-10-04`. Not yet tested in a full pipeline run.

## What was built

- `scripts/digest/bp-page.mjs --slug <slug> --out <out>` writes `<out>/page-run.js`. The branch comes from `run.md`. The component and the primary variant come from each `NN-*.result.md`. The status and the replica id come from `state.json`. The program finds the page through the placed instances, so it needs no page id.
- When a `built` row has no replica id, or the id is gone, the program looks for one replica named after the width (`810`), then one replica at that width. When it finds several, it keeps the 1200 variant, and the page check fails on that row.
- `bp-check.mjs --page` writes `page-check.json` and `page-W-compare.png` and stores the verdict as `page` in `state.json`. `bp-state.mjs --close` refuses until the page check has run. A failed page check does not block close; it goes into `findings.md`.
- `breakpoints.mjs` now names a new replica `810` or `390` and finds it by that name first.

## Test of the built scripts

Run on `fix-test-10-04` with a hand-made `state.json`: sections 01, 02, 03, 06 and 08 were `built` with replica ids, 09 was `built` without ids, and the others were `needs-worker`.

- The program found the Tablet and Phone breakpoints from the first test and created none. It set their height to auto. The page is now 9709 px at 810 and 10262 px at 390, so nothing is clipped.
- Every `built` row showed its replica. Every other row showed the 1200 variant.
- 09 at 390 was found by width (one replica). 09 at 810 had four replicas at 810, so it stayed on 1200, and the check failed on that row as intended.
- The navigation got width 100% at both widths.
- A test with a wrong replica height (870 against 880) failed the check as intended. The compare images were made.
- The program cost one exec call with two screenshots. The check ran locally.

## The gap

The breakpoint phase builds an 810 and a 390 replica variant for each section component. Nothing puts them on the page. The home page has only its Desktop breakpoint, so a visitor on a phone still sees the 1200 components.

## What the test showed

One exec program added the page breakpoints and switched five placed section instances to their variants. Findings:

1. `tree.createVariant(<Desktop id>, …, { gesture: null, name: "Tablet", width: "810px", left })` makes a page breakpoint. Framer sets the media ranges itself: Desktop `min-width: 1200px`, Tablet 810 to 1199.98, Phone up to 809.98.
2. A placed instance in a page breakpoint has the compound id `<breakpoint id><instance id>`. Patching it changes only that breakpoint.
3. The instance switches variant through `$control__variant`. The value must be the variant **id**. A variant name is refused with "Expected one of <ids>". So variant names do not matter for this step, but replica ids must stay stable.
4. The run program keeps replica ids stable: it finds the replica, calls `resetOverrides`, and patches again. The Server API route deletes and re-creates the replica, so it would break the page link on every run. This is one more reason to keep the MCP route, or to keep the replica in the Server API runner as `server-api-test.md` proposes.
5. The worker already records the final replica id with `bp-state.mjs --replica <id>`, so `state.json` holds every id the page step needs.
6. The Desktop breakpoint has a fixed height (8116 px), because `LAYOUT.md` sets it to the end y of the last section. The new breakpoints inherit it. At 810 the sections grow, the footer lands at y 9107, and Framer warns that it is clipped. The page breakpoints need `height: "auto"`.
7. The navigation is an absolute instance with `width: "1200px"`. At 810 and 390 it sticks out of the breakpoint. It needs `width: "100%"` on the replica instances, and it has no narrow variant of its own.
8. `getRect` measures instances in the Tablet breakpoint. In the Phone breakpoint it returns a placeholder (x -100, 200 by 200). The 390 page must be checked with a screenshot.

## Design: one script, one program, no worker

The page step is bookkeeping, not design. Every value it needs is already on disk, so a script can write the program, the same way `breakpoints.mjs` writes the run programs.

### New script `scripts/digest/bp-page.mjs --slug <slug> --out <out>`

It reads:

- `<out>/state.json`: per section and width, the status and the replica id.
- `build/NN-*.result.md`: the component id per section (the line `Component: … (id)` that `breakpoints.mjs` already parses).
- `run.md` of the build: the branch id. The program finds the page and its Desktop breakpoint through the placed instances.

It writes `<out>/page-run.js`, one exec program that:

1. Stops unless the active branch is the run branch.
2. Reads the page's `$breakpoints`. It creates Tablet (810) and Phone (390) from Desktop only when they are missing, so a second run changes nothing.
3. Sets `height: "auto"` on Tablet and Phone.
4. For each placed instance whose component has a `built` row, patches `<breakpoint id><instance id>` with `$control__variant: <replica id>`.
5. Leaves an instance on the 1200 variant when its row is `needs-worker`, and lists it.
6. Sets `width: "100%"` on each absolute instance with a fixed pixel width in Tablet and Phone.
7. Returns the Tablet instance rects and one screenshot per page breakpoint.

### Check

`bp-check.mjs` gets a page mode. It compares the Tablet and Phone page screenshots with the 810 and 390 captures, section by section, using the section heights from `structure.json`. That is the same 4 px rule as the row check.

### Who runs it

The breakpoint coordinator, in phase "close", after it verifies the rows and before it writes `findings.md`. The coordinator runs on haiku. The cost is two exec calls and one compare image, against about 2 minutes and tens of thousands of tokens per section for an agent. No worker is needed, and nothing else on the page changes.

### Small changes elsewhere

- `breakpoints.mjs`: give the replica a name in `createVariant` (`name: "810"` or `"390"`). Today Framer names them "Variant 2" and "Variant 3", which makes the canvas and the variant menu hard to read. The page step itself uses ids.
- `BREAKPOINTS.md` "close": add the page step, and add a "Page" table (breakpoint, sections switched, sections left on 1200, check result) to `findings.md`.
- `ORCHESTRATION.md` "Report": quote that table.

## Left on the branch after the test

- Tablet breakpoint `uSfVUmBqQ` and Phone breakpoint `SBjyC_rl1` on the home page (`augiA20Il`), both with height auto.
- Sections 01, 02, 03, 06 and 08 at both widths, and 09 at 390, show older replicas named "Variant 2" and "Variant 3". Those were not checked rows. The other sections show their 1200 variant at 810 and 390.
- The navigation instance has width 100% in Tablet and Phone.
- Several components hold duplicate `bp-api-*` replicas from the Server API test (for example four 810 replicas on `XRkgKUOxn`). A real run needs a clean branch, as `BUILDER.md` says.
