# Page step: synthesis of codebase.md and architecture.md

Verified against the repo and run data on 2026-12-01 (no Framer calls, no repo edits). "Verified" below means I recomputed it.

## 1. Agreement, disagreement, and what the evidence supports

### Agreed by both, and verified
- **Live arithmetic holds exactly.** From `810/NN.json` and `390/NN.json` (top = `liveTop` or min root y, height = `liveHeight`, sections 02-10, 01 is absolute):
  - 810: sum of heights 7933.61, gaps 208 (02->03), 80 (03->04), 80 (06->07), 80 (07->08), 80 (08->09) = 528. 7933.61 + 528 = 8461.61; last bottom 8461.61; live shot 8462.
  - 390: sum 9116.99 + 528 = 9644.99; live shot 9645. The gaps are the same 208/80/80/80/80 at both widths.
- **The page itself assembled correctly.** Framer page = replica heights + footer at its 1200 height:
  - 810: 982+768+1948+889+617+831+407+476 = 6918; 7902 - 6918 = 984. 390: 7836; 8820 - 7836 = 984.
  - The "984" is a back-computed number from rounded screenshot heights. The real footer is 986 (1200 Bounds 7614-8600, `page-result.json` 10 height 986); codebase.md's fresh rects (05 888, 07 830, 09 476 ...) sum to 6916 + 986 = 7902. So per-section rounding is +-1 px, not a 2 px footer anomaly.
  - Deficit split (use 986): 810: 528 + (1018.69 - 986 = 32.69) = 560.69 vs 560. 390: 528 + 298.38 = 826.38 vs 825. architecture.md's 34.69/300.38 is off by the 2 px above.
- **The old page check could not pass.** Verified in `bp-page-check.mjs`: it sums 01 (absolute) into the page (`:62-63`), compares instance height with `row.check.framer`, and skips the page sum when any row is unbuilt (`known`, `:59-63`, `:77`). With 10 unbuilt, the page sum is never checked.
- **The `getRect` heights in `page-result.json` are the 1200 Bounds** (01 108, 02 1020, 03 818, 04 1685, 05 784, 06 1142, 07 944, 08 563, 09 658, 10 986 = `sections-prompt.md`), identical at 810 and 390. That alone causes every "fail" in `page-check.json`.
- **Root cause of the 528:** the 810/390 target is the content box (`stackOf` single root `0px R 0px L`, `breakpoints.mjs:201`; multi-root stack `:209`), and `bp-check.mjs:73` compares the root with `entry.liveHeight`. The space between sections is owned by nobody.

### Disagreement 1: why `getRect` returned 1200 heights
- codebase.md: stale layout, because `page-run.js` patches (`bp-page.mjs:122-128`) and reads (`:149`) in the same exec. Says a separate read-only exec on the same compound ids returned 810x617 / 390x776 for 06 and summed to 7902/8820.
- architecture.md: `getRect` on compound ids is untrustworthy in general (no probe; cites the old Phone placeholder, `docs/breakpoints-page-assembly.md:38`).
- **Evidence favours codebase.md.** (a) The values are exactly the pre-patch fixed heights, which is what a stale layout returns; a broken compound lookup would more likely return the placeholder. (b) This was the first run that patched `height: auto` (the comment at `bp-page.mjs:123-124` records 06 keeping 1142 before), so pre-patch = 1200 heights. (c) The old Phone placeholder came from a breakpoint created in the same exec, which is also a same-exec effect. (d) codebase.md ran a separate exec and got correct values; I could not re-check that probe (no saved output beyond the c810/c390 crops), so the plan makes the measurement self-verifying: `getRect(breakpoint).height` and the sum of slot rects must equal the page screenshot height, else fall back to the ledger.
- Both agree: never use `getRect` on a component variant (codebase.md saw 200 px / negative x).

### Disagreement 2: which section owns each gap
- codebase.md: 03 top 208 / bottom 80, 07 80 / 80, 08 bottom 80, all others 0.
- architecture.md: says "follow the 1200 Bounds", but its T1/T4 expectations give 208 to 02 and 80 to 06 (slot 06 = 696.23). That contradicts its own rule.
- **Verified 1200 insets** (Bounds vs 1200 content box from `structure.json`): 02 188/160, 03 **208/160**, 04 0/0, 05 0/0, 06 0/0, 07 **160.23/159.77**, 08 0/**159.53**, 09 0/0, 10 63.92/64.08. So 06 has no inset (codebase right); 07 owns 06->07; 03 owns 03->04; 08 owns 08->09.
- 02->03: both sides have a 1200 inset, but 02's 810/390 target is already a band (`liveTop` 0, `band()` at `breakpoints.mjs:108-116` ends it at 03's content top minus 03's 1200 inset 208 = 981.92). So the 208 belongs to 03. codebase.md's "both -> split by 1200 ratio" would wrongly give ~90 px to 02. Use the rule in 2b.1.
- Note the 1200 insets (160) are not the 810/390 gaps (80). The padding must come from the gap measured at that width, not be copied from 1200. A naive generalisation of `band()` to every section (architecture Option A/B) breaks here: 06's band bottom would be 07 content top - 160.23 = 5409.91, above 06's own bottom 5490.14.

### Other points
- Section 03 white fill and the missing heading "Machines die het verschil maken": grep of the 1200 build finds no such heading. Both agents flag it; it is a 1200-build gap, not a breakpoint fault. codebase.md's white-fill claim is from its probe; the findings.md visual answer ("white gap between the machine cards") is consistent.
- `tree.screenshot(<bp><instance>)`: codebase.md reports it works (06 810x617); architecture.md says untested. Retest in T2; do not depend on it for pass/fail.
- `bp-page.mjs:99` breakpoint height patch outside try (architecture): adopt.

## 2. Combined plan

### 2a. Page measurement and check (test now, read-only on `za3pvxqso`, plus offline)
1. **`scripts/digest/bp-page.mjs`, program text**
   - Delete step 5's `getRect` loop (`:144-151`). Keep the `$control__variant` read-back (serialize is not layout).
   - Wrap `tree.patch(bps[w], { height: "auto" })` (`:99`) in try, push to `errors`.
   - Record per section `band` = parent FrameNode id under Desktop if any, else the instance (needed by the reader).
   - Optional: place Phone at Tablet right + 200 (linter "Ground nodes overlap").
2. **New generated `page-measure.js`** (written by `bp-page.mjs` next to `page-run.js`; read-only; its own exec after `page-run.js`; safe on any branch). Per width (and 1200): `getRect(breakpoint)`, per section `serializeNodes([inst, band], depth 0, attributeFilter variant/width/height/minHeight/padding/gap/fill/position/visible)` and `getRect` of both; one `tree.screenshot(breakpoint)`. Per-section shots behind `--shots NN,NN` only (cost). Result saved as `<out>/page-measure.json`.
3. **`scripts/digest/bp-page-check.mjs`** (rewrite `pageCheck`). Inputs: `page-result.json`, `page-measure.json` (optional), `state.json`, `W/NN.json`, live and Framer page shots.
   - Live slot per flow section from `NN.json` (`slot` once 2b lands, else content box + gap rule of 2b.1 computed locally). Skip absolute sections (instance `position: absolute`, from measure, or a section whose 1200 Bounds start at 0 and overlap the next: 01) for drift.
   - Framer per section: `rect` from `page-measure.json` when its self-check passes (sum of flow slot rects == `getRect(bp).height` == shot height, +-1 px per section); otherwise the **ledger** (architecture Option A): expected = `row.check.framer` for built rows, 986 (fixed 1200 height) for kept rows, cumulative sum = top.
   - Per section: `dH = framer.h - live.slot.h`, `dTop`, `step = dTop - prev.dTop`. Cause, first match: wrong variant; unbuilt (kept 1200, "expected miss"); fixed px height/minHeight on instance or band; width != W; instance rect vs `row.check.framer` > tol (renders differently on page); band adds padding/gap; **gap lost** (dH ~ -owned gap, name owner and px); otherwise height differs.
   - Page pass = every built flow section |dH| <= tol and |step| <= tol, plus the ledger invariant. Unbuilt rows are reported, never block the verdict of others. Drop `known`.
   - Outputs: `page-check.json` one record per section x width `{num,w,variant,want,live:{top,h},framer:{top,h,w},dH,dTop,step,cause}`; `page-W-compare.png` with a labelled 1 px line at each live and Framer slot top; per-section `page-W-NN-compare.png` (live slot crop vs Framer crop cut from the page shot at the ledger top; no extra Framer call).
   - Expected **today** on the existing run (before 2b), both widths: 02, 04, 05, 06, 09 pass (|dH| <= 1, step 0); 03 dH -288 "gap lost: 208 above, 80 below, owned by 03"; 07 dH -160 "80 above, 80 below, owned by 07"; 08 dH -80 "80 below, owned by 08"; 10 unbuilt -32.69 (810) / -298.38 (390); cumulative dTop at 10 = -528. Totals 7902/8820 equal the shots.
4. **`bp-state.mjs`**: none required; `setPage` stores the new verdict object. Update the `--close` message text only if field names change.

### 2b. Slot targets (needs re-running rows 03, 07, 08 at 810 and 390 on a scratch child branch)
1. **`scripts/digest/breakpoints.mjs`**: new `slotsAt(w)` before the per-section loop.
   - For each flow section in order: box = `band(s,w)` if it is a band section (multi-root absolute, as `:149`), else `contentBox` (same box that gives `liveHeight` now).
   - For each consecutive pair A, B: `gap = B.top - A.bottom` (ignore < 0.5). Owner rule: B takes `min(gap, B.inset1200Top)` when `B.inset1200Top >= 1` (inset from `s.bounds` and `contentBox(s,1200)`), A takes the rest. That mirrors `band()`'s convention. If A is a band, its bottom already includes its inset, so B owns the gap. If neither side has an inset, A owns it and the entry gets a note "gap owner guessed".
   - Entry gets `padTop`, `padBottom`, and `liveTop = top - padTop`, `liveHeight = content + padTop + padBottom`, plus `contentHeight` for reports. Warn when Σ slot heights != live page height (from the live screenshot) by > 1 px.
   - `stackOf` (`:201`, `:209`) takes `padTop/padBottom`: `padding: ${padTop}px R ${padBottom}px L`. Band sections (`box`) are unchanged.
   - Keep the FIX carry-over (`:166`). Checked: no FIX in 03/07/08 touches the root padding (03's FIX is on card overlays n-000146/158/170), so FIX will not override the new padding.
   - Expected pads (both widths): 03 208/80, 07 80/80, 08 0/80, all others 0/0. Expected slot heights: 810: 03 1056, 07 990.83, 08 486.14; 390: 03 1056, 07 964.7, 08 732.67. Σ slots 02-10 = 8461.61 (810), 9644.99 (390).
2. **`scripts/digest/bp-check.mjs`**: no logic change needed, since root `L` (`:73`) and crop `top` (`:52`, `:112`) already read `entry.liveHeight`/`entry.liveTop`. Add `contentHeight` and `padTop/padBottom` to the printed line and `check.json` so a worker sees "slot 1056 = 768 + 208 + 80". Block rows unchanged.
3. Re-run `breakpoints.mjs`, then the 03, 07, 08 rows (both widths) through a worker or a direct run+check, then verify. `state.json` must drop their old `verified` (re-open the rows via `bp-state.mjs`).
   - Expected section checks: 03 Framer 1056, 07 991/965, 08 486/733, +-1.
   - Expected page after `page-run.js` + `page-measure.js` + check: 810 page 8430 (7902 + 528) vs live 8462, remaining -32.69 all in 10; 390 page 9348 vs 9645, remaining -298.38 in 10. All built sections step 0.
   - 03's 208 top band will be the primary fill. If it is white and live is black with the heading, the visual check fails "no extra empty band": record as a 1200-build gap (missing heading, fill), optionally FIX the replica root fill to rgb(11,11,11) like 02-810's `name:` fill fix.
   - Risk: a primary whose layout is not a stack ignores padding (`:378` guards `layout === "stack"`). 03/07/08 are stacks today; if not, the run program must fall back to `height: <slot>px` and say so.

## 3. Skill text

`.cursor/SKILLS/BREAKPOINTS.md`, phase close step 3:
- 3.2: run `page-run.js`, save `page-result.json`. Then run `page-measure.js` in a **separate** exec, unchanged, save `page-measure.json`. Never measure in the program that writes.
- 3.3: the check reports per section and width with a cause; the page total must equal the sum of slots; unbuilt rows are expected misses and do not fail other sections.
- 3.4: open only per-section compares of failing sections, plus the page compare. Add visual question "background matches" for the page.
- 3.5: copy the cause column into findings.md. "gap lost" means re-run the owner row after `breakpoints.mjs`, not a page fix.
- Rules: `page-measure.js` is read-only and may be re-run at any time. Do not use `getRect` in a program that patches, nor on a component variant.
- Findings table: add "slot (content + pads)" next to the live height.

`.cursor/SKILLS/BREAKPOINT-WORKER.md`:
- Step 2: the live height of a section is its **slot**: content plus the space above/below it owns on the page (`padTop`/`padBottom` in `NN.json`). The run program sets that as the primary's top/bottom padding; do not remove it to make the root hug the content.
- Fix table "taller/shorter" row: if the root differs by exactly the pad, the primary padding was overridden; restore it, do not change content.
- Visual check: the padding band must have the live colour (catches 03 white vs black).

## 4. Test plan

- **T0 offline (now, no Framer).** Run the new `bp-page-check.mjs` in ledger mode on the saved `page-result.json` + `state.json` + `NN.json`. Pass: per-section results equal 2a.3 expectations; Σ per-section dH = -560.69 / -826.38 within +-9 px (rounding); every failing row names exactly one cause; no built row fails for a measurement reason.
- **T0b offline slot maths.** Run `slotsAt` on existing `NN.json`. Pass: pads exactly as 2b.1; Σ slots = 8461.61 / 9644.99 within 1 px; no "owner guessed" note.
- **T1 read-only Framer (now, `za3pvxqso`; only after confirming no test is running on zeppelin-cat, per the isolation rule).** Run `page-measure.js` twice. Pass: `changedNodeCount` 0; `getRect(bp)` = 7902 / 8820 = shot heights; Σ flow slot rects = same +-9; 06 = 617 / 776-777; two runs identical. If this fails, the check must fall back to the ledger automatically, and RC1 is reclassified as "getRect on compound ids unreliable".
- **T2 instrument probe (same exec as T1, `--shots 03,06`).** Pass: per-section shot heights = rect heights +-1. Otherwise keep page-shot cropping only.
- **T3 slot rows (scratch child branch of `za3pvxqso`, made by the user or coordinator; never `za3pvxqso` or main).** Regenerate with 2b, re-run 03, 07, 08 at both widths. Pass: each row PASS against its slot height (2b.1 numbers); unchanged rows' regenerated programs differ only in nothing (diff the 02/04/05/06/09 run.js files: no change).
- **T4 page on the scratch branch.** `page-run.js`, then `page-measure.js`, then the check. Pass: built sections |dH| <= 4 and step 0; page 8430 +-9 (810) and 9348 +-9 (390); only 10 reported (unbuilt); re-running `page-run.js` gives `created: []` and identical measure.

## 5. Leave out, and why
- **Publishing a branch deployment to measure the DOM (architecture Option C).** Needs explicit user approval, the component-test skill forbids it, and the URL is shareable. Offer it later as a one-off acceptance check.
- **Workers checking in page context (Option D).** Re-introduces branch contention on the page node; low value once rows check slots.
- **Restructuring the page (Option E).** Replicas cannot insert/re-parent; the current one-stack pattern is shown to work.
- **The interim "patch padding on the variant from `page-run.js`" (codebase 3a interim).** Section checks would disagree with the component.
- **Splitting a shared gap by the 1200 ratio.** Wrong for 02->03 (see 1); use the next-section-inset rule.
- **NCC/SSIM segmentation of the page shot (architecture T3).** Nice to have; the ledger plus `page-measure.js` already locate sections. Revisit if the ledger invariant ever fails.
- **Building section 10 and the 03 heading.** Separate work (worker row; 1200 build). Log them, do not fold them into this fix.
- **Naming instances `s02`...** Only pays off with the DOM check; skip until Option C is approved.
