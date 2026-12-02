# Page step: alternative architectures and verification

Scope: the page step that puts the 810/390 replicas on the page and checks the result (zeppelin-cat run of 2026-12-01).
Repo files were not changed. The Framer project was not opened: zeppelin-cat may have a test running on it (memory rule), and opening a separate probe project for `read_docs` was refused by the permission classifier. Framer facts below come from the public docs (URLs given), the repo's own probe notes, and arithmetic on the saved run data.

## 0. What the run data actually says (read this first)

The current diagnosis ("the variant switch does not stick", "the instance or band is a fixed size") does not fit the numbers. The Framer page height is **exactly** the sum of the checked replica heights plus a 984 px footer, at both widths:

| | 02 | 03 | 04 | 05 | 06 | 07 | 08 | 09 | 10 (kept on 1200) | Sum | Framer screenshot |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 810 replica | 982 | 768 | 1948 | 889 | 617 | 831 | 407 | 476 | 984 | **7902** | **7902** |
| 390 replica | 1010 | 768 | 2442 | 848 | 777 | 805 | 654 | 532 | 984 | **8820** | **8820** |

Sources: replica heights are in `Database/breakpoints/zeppelin-cat/findings.md` (table "Last bp-check"), and the screenshot heights are in `page-check.json` (`framerHeight`). Section 01 is absolute (contact bar, `build/run.md:81`), so it is not in the stack. The 1200 footer slot is 7614 to 8600, which is 986 px (`sections-prompt.md:68`).

Conclusions:

1. **The variants stick and the instances hug their replica.** If an instance had kept its 1200 height, the page would be at least 8600 px.
2. **`tree.getRect` on a compound breakpoint id (`<bp><instance>`) is not trustworthy.** It returned the 1200 slot heights (02 = 1020, 03 = 818 … exactly the 1200 Bounds in `sections-prompt.md:20-62`) at both widths. Earlier, at 390, it returned a −100/200×200 placeholder (`docs/breakpoints-page-assembly.md:38`). The page check failed every section because of this measurement (`bp-page.mjs:149`, `bp-page-check.mjs:67-68`). The page itself was not at fault.
3. **The real deficit is fully accounted for:** live minus Framer is 8462 − 7902 = 560 at 810, which is 528 + 34.69. At 390 it is 9645 − 8820 = 825, which is 528 + 300.38.
   - **528 px = the inter-section spacing on the live page.** It is identical at both widths: 208 above the section 03 cards, plus 80 each before 04, 07, 08 and 09. I computed this from the live root `y`/`height` in `810/NN.json` and `390/NN.json`. At 810: 02 ends at 981.92 and the 03 cards start at 1189.92. 03 ends at 1957.92 and 04 starts at 2037.92. 06 ends at 5490.14 and 07 starts at 5570.14. Live 810 page = Σ section heights (02–10) + 528 = 8461.6, which matches the 8462 px screenshot.
   - **34.69 / 300.38 = section 10**, the unbuilt footer. The fixed 984 is its 1200 height, against 1018.69 live at 810 and 1284.38 live at 390.
4. **Root cause of the 528:** the row check measures a section by its *component root box*. Only multi-root absolute sections are measured by their *band*. The rule is at `scripts/digest/breakpoints.mjs:149-152`: `box = rows.length > 1 && s.absoluteRoots ? band(s, w) : null`, and otherwise the root height. At 1200 the bands tile the page (Bounds are contiguous, `sections-prompt.md:14-68`), because the fixed instance heights include the band insets. At 810/390 the target excludes them. The workers then patch the replica down to the root box (for example 03-810 sets the overlay padding to reach 768 rather than the 848 slot). So every row passes in isolation, and the page loses the spacing. Part of the 208 px slot above 03 also holds live content: the compare image shows the heading "Machines die het verschil maken" on a black band, and the Framer side has a white gap there (`page-810-compare.png`, column 2). The build files do not contain this heading (grep of `1200/default/build/*` found no match). It needs a look at 1200 too.

So the page step needs no new assembly mechanism. Two things need to change: the **unit of measurement** (slot, not root box) and the **measurement instrument** (not `getRect`).

## 1. Framer facts that constrain the options

- Page breakpoints are variants of the Desktop frame. Edits made on Desktop flow down, and an edit on Tablet or Phone is an override for that breakpoint only ([Breakpoint Variant](https://www.framer.com/dictionary/breakpoint-variant), Framer's "making a site responsive using agents" lesson). A compound id `<bp><node>` addresses the override (`docs/breakpoints-page-assembly.md:32`).
- Instance variant per breakpoint goes through `$control__variant` with a variant **id** (`docs/breakpoints-page-assembly.md:33`). This run confirmed it stuck (the readback `variant` equals `want` for all 18 rows, `page-result.json`).
- Fit/auto height on an instance in a vertical stack with gap 0 makes the page height the plain sum of the children. The 7902/8820 arithmetic above confirms this.
- A replica (variant or breakpoint) can patch, hide and reorder layers. It cannot insert or re-parent them. Content that lives *between* sections (band headings, band fills) therefore has to exist on Desktop already.
- The breakpoint height patch was rejected once, with "put it on a child section" (`docs/component-tests/2026-12-01-framer-agent-capabilities/report.md:208-210`). `bp-page.mjs:99` patches it outside a try. It passed this run, but it is fragile.
- Publishing: on a branch, `publish()` "updates the branch deployment without affecting production" and returns the hostnames ([publish reference](https://www.framer.com/developers/reference/plugins-publish), [Server API reference](https://www.framer.com/developers/server-api-reference)). `getPublishInfo()` exposes `staging/production.currentPageUrl` ([Working with Sites](https://www.framer.com/developers/site)). The capability probe saw publish target `branch` and no preview address before any publish (`capabilities report.md:183`). Publishing was never tried, and the component-test skill forbids it without the user's approval.
- `tree.screenshot(node)` is the instrument the row check already trusts. Screenshots are 1x, so the image height is the rendered height (`bp-check.mjs:11`). Whether it works on a compound breakpoint id is **untested**. It does work on a whole breakpoint (`bp-page.mjs:153`).

## 2. Options

### Option A: Slot ledger plus screenshot segmentation (no new Framer calls)

**How.** Define every section's live target as its **slot** at each width: from where its band starts to where the next band starts. This generalises the existing `band()` (`breakpoints.mjs:108-116`) to every section, not only multi-root ones. The 1200 Bounds already define the slots, and `band()` already maps them to 810/390 with the same insets. The page check then becomes a ledger:
- `expected_i = replica height_i` (from `state.json`, the checked value) or the fixed 1200 height for a kept row;
- `cum_i = Σ expected_j for j < i` (Framer top of section i on the page);
- invariant: `page screenshot height == Σ expected_i` (±1 px per section). This proves the stack is gap 0, every variant hugged, and nothing is fixed. It held exactly this run;
- per section: `Δ_i = expected_i − live slot_i` and `drift_i = cum_i − live slot top_i`. A section fails when |Δ_i| > tol, with the cause "slot spacing missing", "content missing", or "unbuilt (kept 1200)". Drift shows where alignment is lost.
- Crops: cut `[cum_i, cum_i+expected_i)` from the Framer page shot and `[slot top_i, slot bottom_i)` from the live shot, and put them side by side, one compare per section. Optionally confirm `cum_i` by locating the replica's own verify screenshot in the page shot with a 1-D normalised cross-correlation along y. Both images come from the same renderer, so the peak is sharp. Sharp is already a dependency candidate. `pixelmatch` or SSIM on the paired crops gives a visual score.

**Fixes.** The false FAIL from `getRect`. It gives per-section pass/fail with a cause, and it uses the one screenshot the page program already returns.
**Cost.** Zero extra Framer calls. Local Node only (Playwright is already used for compares). About 80 lines in `bp-page-check.mjs`. Drop the `getRect` loop (`bp-page.mjs:147-151`).
**Risks.** It assumes a gap-0 vertical stack. The invariant detects a violation and then falls back to "page-level FAIL, cause unknown". Absolute overlays (01, consent) are outside the ledger. The slot boundary convention (which section owns a gap) must follow the 1200 Bounds, or the blame lands on the neighbour.

### Option B: Make the slot the build target (fix the cause at row level)

**How.** Same slot definition as A, but used in `breakpoints.mjs` as each row's `liveHeight`/`liveTop`, so `bp-check.mjs` compares the replica root against the slot. The 1200 component root already spans the slot (fixed instance heights equal the Bounds), so a worker meets the slot by patching the root's top and bottom padding. It no longer collapses the root to the content box. Band fills that sit on page wrappers (`run.md:82`, the three wrapper frames) need a per-breakpoint padding patch in `page-run.js`, or need to move into the component at 1200 (LAYOUT.md:20 currently wraps because "an instance cannot take a fill"; a component's root frame can).
**Fixes.** The 528 px at its source. Sections then pass in isolation *and* line up, because Σ slots equals the live page by construction.
**Cost.** A change in `breakpoints.mjs` (about 10 lines). Rows must be re-run, roughly one cycle each, since most are a padding change. The wrapper change touches the 1200 builder (LAYOUT.md:20), so it is a later run.
**Risks.** Content in a gap (the 03 heading) cannot be made by padding. It shows up as a blocked/extra-layer row, which is correct and truthful. Ownership of a gap between two sections must be deterministic (use 1200 Bounds).

### Option C: Verify on a published branch deployment (DOM truth)

**How.** After the page program runs, `publish()` on the run branch. The docs say a branch publish does not affect production. Read the hostname from the result or from `getPublishInfo()`. Open it in Playwright at 810 and 390 with the same capture code as the live site (`scripts/generic-extractor/cli.ts:52`). Give each instance a stable layer name (`s02`…`s10`); Framer emits it as `data-framer-name`, so `getBoundingClientRect()` per section gives y and height. Diff against the live structure per section. The same extractor on both sides could even diff whole layout trees.
**Fixes.** Measures exactly what a visitor gets: real fonts, real media queries, real hydration. No editor quirks (`getRect`, Phone placeholder).
**Cost.** One publish plus polling `getDeployment()` until it is optimised (tens of seconds), then local Playwright. Cheap in tokens.
**Risks.** Publishing is an action that needs explicit user approval and is banned by the current test skill. The branch-deploy URL is reachable by anyone who has it. Behaviour on this plan is unprobed (`capabilities report.md:184, 276`). The published DOM hides non-matching breakpoints with CSS, so section lookup must take the visible node. Best used as a final acceptance check, not inside the loop.

### Option D: Workers verify in page context (remove the separate page step)

**How.** Create Tablet/Phone page breakpoints in phase "open". Each worker, after its replica passes, switches its own `<bp><instance>` to the replica and screenshots that compound node, or the page breakpoint, and checks its slot (Option A's ledger for one section).
**Fixes.** It finds integration errors while the worker still has context to fix them.
**Cost.** One more exec plus screenshot per row cycle. Parallel workers write the same page breakpoints, which brings back branch contention (children branches are merged at close, `BREAKPOINTS.md:59`).
**Risks.** Merge conflicts on the page node. A worker's page result depends on the neighbours being built. Low value once Option B makes the row check slot-true.

### Option E: Restructure the page (rejected)

- *One responsive component for the whole page, or sections as plain frames edited directly on the page breakpoints.* Page breakpoints have the same replica limits (no insert or re-parent), so this gains nothing. It also loses the per-section isolation the workers rely on.
- *Per-breakpoint separate instances* (hide the 1200 instance and show an 810-only instance). Inserting is not allowed in a breakpoint. It would also need hidden instances on Desktop and doubles the layers.
- The current shape (one stack, one instance per section, `$control__variant` per breakpoint) is Framer's standard pattern and is shown to work here (section 0).

## 3. Recommendation

Adopt **A now** and **B next**, and keep **C** as an optional acceptance gate that needs the user's approval.

- A turns the page check truthful at zero Framer cost. On this run it would report: 03/06/07/08 short by about 80, the 02/03 boundary short by 208 (plus the missing heading), 10 unbuilt, and 04/05/09 pass. It would also confirm that the page itself assembled correctly. That is the "per-section pass/fail with cause" the task asks for.
- B removes the cause, so the page step is pure bookkeeping again. Σ slots = live page height is true by construction, so the page check becomes a regression test, not a discovery tool.
- C answers "does the visitor see this" and does not need the editor-only `getRect`. Run it once per site after B, when the user approves branch publishing.

Borrow these even if nothing else is adopted:
1. Stop using `getRect` on compound breakpoint ids, for measurement and for placement (`bp-page.mjs:95,149`). Use screenshot heights and the stack sum.
2. Add the invariant "page screenshot height == Σ chosen heights" to `bp-page-check.mjs`. It removes the need for `known` (`:62-63`, currently the check is skipped whenever any row is unbuilt; use the kept row's fixed 1200 height instead).
3. Report per-section `drift` (cumulative y offset vs live), not only height. A late section that is "wrong" is usually innocent.
4. Wrap `tree.patch(bps[w], {height:"auto"})` in try (`bp-page.mjs:99`); Framer has rejected it once.
5. Name instances (`s02`…) so screenshots, DOM and logs share one key.

## 4. Test plan (Option A, then B)

**T1. Offline replay (no Framer, deterministic).** Implement the ledger in a scratch copy of `bp-page-check.mjs` and run it on the saved `page-result.json` and `state.json`.
- Expect: invariant holds (Σ = 7902 / 8820, Δ ≤ 9 px), and the per-section Δ sum equals the page deficit (−560 at 810, −825 at 390) within 2 px.
- Expect at 810: 04, 05, 09 pass. 06, 07, 08 fail by about −80 ("slot spacing"). 02/03 fail by −208 and −80. 10 fails as "unbuilt" by −34.69. At 390 the same, with 10 at −300.38.
- Pass criterion: every failing row names one cause, and no built row fails for a measurement reason.

**T2. Instrument check (one read-only exec, only after confirming no test is running on zeppelin-cat).** On branch `za3pvxqso`, in one program: `tree.screenshot` and `tree.getRect` for `mUvyT3MvV`+`dPrHMpBaK` (06), `mUvyT3MvV`+`anDORQgDX` (04), and the `hr0q_SlyO` versions.
- Expect: screenshot heights 617/1948 and 777/2442. getRect returns 1142/1685 (1200 values) or a placeholder.
- If the screenshot heights match, the ledger can use per-instance shots as a second witness. If they do not, the ledger stays the only instrument. No patch, insert or remove.

**T3. Segmentation accuracy (local).** Locate each replica's verify screenshot (`810/NN-810-verify.json` shot URLs) inside the 810 page screenshot by 1-D NCC.
- Expect: peaks at y equal to `cum_i` ±1 px.
- Make per-section side-by-side crops and pixelmatch/SSIM scores. 04/05/09 should score high. 03 should show the missing black heading band.

**T4. Option B on two rows (child branch of the run branch, never main).** Re-target 06-810 and 03-810 to slot heights (696.23, 848) and let one worker cycle patch root padding. Re-run the page program and T1.
- Expect: Δ for 06 → 0 ±4. 03 → Δ −0 for padding, with the heading reported as blocked/extra layer.
- Page deficit drops by about 160 (from −560 to about −400).

**T5 (optional, needs the user's explicit OK to publish a branch deployment).** `publish()` on the child branch, then read the branch hostname. Use Playwright at 810/390 to take `getBoundingClientRect` of `[data-framer-name^="s"]`.
- Expect y and height per section within 4 px of the ledger. If yes, the ledger is validated against the real site, and C can stay an occasional acceptance check.

## Sources
- Run data: `Database/breakpoints/zeppelin-cat/{findings.md, page-check.json, page-result.json, page-810-compare.png, 810/NN.json, 390/NN.json}`; `Database/digest/nesting/zeppelin-cat/1200/default/{sections-prompt.md:14-68, build/run.md:80-84}`.
- Code: `scripts/digest/bp-page.mjs:95,99,123-129,144-151`; `scripts/digest/bp-page-check.mjs:59-78`; `scripts/digest/breakpoints.mjs:94-116,149-152`; `scripts/digest/bp-check.mjs:11,50-52`; `.cursor/SKILLS/BUILDER/LAYOUT.md:19-20`; `.cursor/SKILLS/BREAKPOINTS.md:61-66`.
- Repo probes: `docs/breakpoints-page-assembly.md:31-38`; `docs/component-tests/2026-12-01-framer-agent-capabilities/report.md:183-184,208-210`.
- Framer: https://www.framer.com/dictionary/breakpoint-variant ; https://www.framer.com/developers/reference/plugins-publish ; https://www.framer.com/developers/server-api-reference ; https://www.framer.com/developers/site ; https://www.framer.com/help/articles/staging-and-versions/ ; https://www.framer.com/dictionary/branch-preview
- Framer `read_docs` was not read (no session could be opened; see the top note). Before you build on it, check the compound-id `screenshot` behaviour with T2.
