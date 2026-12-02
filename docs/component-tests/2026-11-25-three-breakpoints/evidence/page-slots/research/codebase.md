# Page step: why the page check measures the wrong thing, and what is really off

Branch probed: zeppelin-cat-nl-no-bp (`za3pvxqso`), page `augiA20Il`, Desktop `WQLkyLRf1`, Tablet `mUvyT3MvV`, Phone `hr0q_SlyO`.
All probes were read-only (`serialize`, `serializeNodes`, `getRect`, `screenshot`; `changedNodeCount: 0` each time).

## 1. Root causes

### RC1. `page-run.js` measures in the same exec that writes, so `getRect` returns the layout from before its own patches
- `scripts/digest/bp-page.mjs:126-128` patches `height: "auto"` (and the variant at :122), then `:149` calls `tree.getRect` on the same nodes in the same program.
- `page-result.json` has 06 = 1142 at both widths, 02 = 1020, 10 = 986... These are exactly the Desktop heights (`getRect` of Desktop children: band 02 1020, 03 818, 04 1685, 05 784, 06 1142, band 07 944, band 08 563, 09 658, 10 986, Contact 108). The replicas had inherited those fixed heights before this run.
- A fresh, read-only exec now returns the real values. For example, Tablet `mUvyT3MvVdPrHMpBaK` (06) is 810×617 and Phone `hr0q_SlyOdPrHMpBaK` is 390×776. Tablet total is 7902 and Phone total is 8820, the same as the screenshots.
- So the screenshot taken at the end of the program sees the new layout, but `getRect` in that program does not. The comment at `bp-page.mjs:144` ("getRect measures the 810 breakpoint; the 390 one is measured from its screenshot") is also out of date: `getRect` works at 390 too, once it reads in a separate exec.
- Side finding: `getRect` on a component *variant* (for example primary `s0tDN0dur`, replica `dE27Qpa2r`) returns nonsense (height 200, negative x). Never use it for variants. The section checks use screenshots, which is correct.

### RC2. The replicas are content boxes, but the page needs slot boxes: the space between sections is lost
- At 1200, the vertical space between live sections sits inside the component primary as padding. Examples: 03 `fG8F4CWlg` has padding `208px 42px 160px 42px`, 07 `Zuf_H9Vxk` has `160.23px 42px 159.77px 42px`, 08 `EiSro7Qfp` has `0.23px 0px 159.53px 42px`. 06 and 10 have no vertical gap to own.
- At 810 and 390, `breakpoints.mjs:194-201` (`stackOf`) gives every one-root replica `padding: 0px R 0px L`, `height: auto`. That is "the primary hugs it": the replica equals the live *root box* only. `liveHeight` and the section check (`bp-check.mjs:73`, root = `entry.liveHeight`) compare that content box. So each section check passes, but nothing owns the gaps between live section boxes.
- Live gaps from `<out>/W/NN.json` (`liveTop`/`roots[].live.y` + `liveHeight`). They are the same at 810 and 390:
  - 02→03: 208 (the "Machines die het verschil maken" heading area; that heading is not in any Framer component, and the 1200 build only kept its space as 03's 208px top padding)
  - 03→04: 80
  - 06→07: 80
  - 07→08: 80
  - 08→09: 80
  - Total: 528.

### RC3. The old check's expectations are wrong even with correct measurements
- `bp-page-check.mjs:62-63` counts the *absolute* Contact section (01, `position: absolute`, overlays 02) in the page sum. On the live page too, 02 starts at y=0 under the header.
- It compares instance height with the replica's checked height (`row.check.framer`). That only proves the variant renders as in isolation. It cannot see lost gaps, a band frame's padding or fill, or position drift.
- The page sum check is skipped when any row is unbuilt (`known=false`). So with section 10 unbuilt, nothing about the page is ever checked.

## 2. What actually differs per section (fresh probe vs live captures)

Columns: Framer top/height from `getRect` of the breakpoint's direct child (band frame or instance). Live top/height from `NN.json`. dTop is cumulative drift.

| Sec | 810 Framer | 810 live | dH | dTop | 390 Framer | 390 live | dH | dTop |
|---|---|---|---|---|---|---|---|---|
| 01 abs | 0/100 | 0/100 | 0 | 0 | 0/100 | 0/100 | 0 | 0 |
| 02 band | 0/982 | 0/981.92 | 0 | 0 | 0/1010 | 0/1009.98 | 0 | 0 |
| 03 | 982/768 | 1189.92/768 | 0 | **-208** | 1010/768 | 1217.98/768 | 0 | **-208** |
| 04 | 1750/1948 | 2037.92/1947.52 | 0 | **-288** | 1778/2442 | 2065.98/2441.38 | 0 | **-288** |
| 05 | 3698/888 | 3985.44/888.47 | 0 | -287 | 4220/848 | 4507.36/847.44 | 0 | -287 |
| 06 | 4586/617 | 4873.91/616.23 | 0 | -288 | 5068/776 | 5354.8/776.67 | 0 | -287 |
| 07 band | 5203/830 | 5570.14/830.83 | 0 | **-367** | 5844/805 | 6211.47/804.7 | 0 | **-367** |
| 08 band | 6033/407 | 6480.97/406.14 | 0 | **-448** | 6649/653 | 7096.17/652.67 | 0 | **-447** |
| 09 | 6440/476 | 6967.11/475.81 | 0 | **-527** | 7302/532 | 7828.84/531.77 | 0 | **-527** |
| 10 (1200) | 6916/986 | 7442.92/1018.69 | **-33** | -527 | 7834/986 | 8360.61/1284.38 | **-298** | -527 |
| page | 7902 | 8462 | -560 | | 8820 | 9645 | -825 | |

What the table shows:
- Every built section (01–09) renders at its replica's height (±1 px) and full width (810/390) on the page. All instances have `height: auto`, `width: 100%` and the right `$control__variant`. All band frames have `height: auto` and `padding: 0`.
- All of the page difference is the 528 px of lost gaps (RC2) plus section 10. The drift steps sit exactly at those gaps: 208 above 03, 80 below 03, 80 above 07, 80 below 07, 80 below 08. Each gap goes to the side whose 1200 primary has the vertical padding.
- Section 10 renders as the 1200 variant (fixed content, columns cut) at 986, which is 33 px short at 810 and 298 px short at 390.
- Seen on the compare images and the live pixels: 03 has fill `#FFFFFF` (primary `fG8F4CWlg`), but live is rgb(11,11,11) at 1200 and 810. This is a 1200-build colour bug. Height checks cannot see it, and the visual answers missed it ("white gap between the machine cards").
- Probe: `tree.screenshot(<breakpointId><instanceId>)` works for a section inside a page breakpoint. 06 at 810 gave 810×617, and 03 at 390 gave a 390-wide image. So per-section Framer crops of the assembled page are possible.
- Minor: Tablet and Phone both sit at `left: 1400px`. That is where the "Ground nodes overlap each other" linter error comes from.

## 3. Proposed fix

### 3a. `breakpoints.mjs`: replicas own their slot (fixes the page), and the section check measures the slot
For each width, after all `NN.json` entries exist, compute the live slots in page order, leaving out absolute sections (sections whose 1200 instance is `position: absolute`, from the build result or the page serialize; 01 here):
```js
// content box per flow section: top = liveTop ?? min(root.live.y), bottom = top + liveHeight
// gap between consecutive flow sections A, B = B.top - A.bottom (> 0.5 px)
// owner from the 1200 primary's vertical padding (read once from the build result / a read-only probe):
//   A.padBottom1200 > 0 && B.padTop1200 == 0 -> A owns it; the reverse -> B; both -> split by the 1200 ratio;
//   neither -> A (bottom) and note "gap owner guessed".
entry.slot = { padTop, padBottom, top: top - padTop, height: liveHeight + padTop + padBottom }
```
- `stackOf` (`breakpoints.mjs:201` and :209) writes `padding: ${padTop}px R ${padBottom}px L` instead of `0px R 0px L`.
- `bp-check.mjs` root row: `L = [width, entry.slot ? entry.slot.height : entry.liveHeight]`. The live crop starts at `entry.slot.top` (`bp-check.mjs:52`, `:112`).
- Block rows stay as they are (they are inside the padding).
- Expected at 810: 03 208/80, 07 80/80, 08 0/80, and all others 0/0. Sum 528, which equals the measured drift.
- Rows that already passed must be re-run once. The program keeps the FIX; only the root padding changes.

Interim option, without rebuilding replicas: `page-run.js` patches only the replica *variant's* root `paddingTop/paddingBottom`. This is not recommended: the section check would then disagree with the component.

### 3b. `bp-page.mjs`: split into a writer and a separate reader
- `page-run.js` keeps steps 1–4 (breakpoints, variant, height auto, widen), plus a fix for Phone `left` (tablet right + 200) to clear the linter error. Delete step 5. It returns `{page, desktop, breakpoints, created, sections:[{num, instance, band, primary, 810:{node, want, why}, ...}], kept, widened, errors}`.
  - `band` = the direct child of the breakpoint that holds the instance (`par.id` when it is a FrameNode under the breakpoint, else the instance).
- New `page-measure.js`, generated by the same script. It is read-only and runs in its own exec after `page-run.js`. It is also safe to run on any branch. Sketch:
```js
const flow = [] // per width, per section, in Desktop child order
for (const w of [1200, ...DATA.widths]) {
  const bp = w === 1200 ? DESK : bps[w], pre = w === 1200 ? "" : bp
  const page = await tree.getRect(bp)
  for (const s of DATA.sections) {
    const inst = pre + s.instance, slot = pre + s.slotNode   // slotNode = band frame or instance in Desktop
    const [ia, sa] = await tree.serializeNodes([inst, slot], { depth: 0, attributeFilter:
      ["$control__variant","width","height","minHeight","maxHeight","padding","gap","fill","position","visible"] })
    flow.push({ num: s.num, w, inst: { ...pick(ia), rect: await tree.getRect(inst) },
                slot: { ...pick(sa), rect: await tree.getRect(slot) } })
  }
}
const shots = {} // one per breakpoint plus one per slot node per width (skip 1200 unless --desktop)
```
  - Screenshots: 10 sections × 2 widths = 20 per-section shots plus 2 page shots. Return URLs only. The node script fetches them, so the agent never views 20 images.

### 3c. `bp-page-check.mjs`: a per-section slot check with a cause
Inputs: `page-result.json` (from the writer), `page-measure.json` (from the reader), `state.json`, `W/NN.json` (live slots from 3a, or the content box plus gaps when `slot` is missing), the live screenshots, and `row.check.framer`.

Per width and per flow section, in order:
1. `dTop = framer.slot.rect.y - live.slot.top`. `step = dTop - prev.dTop` is the drift this section adds. Only `step` is blamed, so one lost gap is not reported as 7 failures.
2. `dH = framer.slot.rect.height - live.slot.height`. Also `dW = rect.width - W`.
3. Cause, the first test that holds:
   - `variant != want`: **wrong variant** (row, replica id).
   - row not `built`: **unbuilt, kept 1200**. Expected `dH = framer - live` is shown, not failed twice.
   - `inst.height` or `slot.height` in px, or `minHeight` set: **fixed height on instance/band** (give the node id).
   - `inst.width` not 100%/1fr or `rect.width != W`: **fixed width on instance/band**.
   - `inst.rect.height` vs `row.check.framer` > tol: **replica renders differently on the page** (inherited width, fill, a 1200 override on the instance).
   - `slot.rect.height - inst.rect.height` ≠ 0, or band padding/gap ≠ 0: **band frame adds space** (padding/gap value).
   - `step` ≈ the live gap above/below with dH ≈ -gap: **gap between sections lost**: "N px above/below, owned at 1200 by NN's padding" (computed with the same owner rule as 3a).
   - `|dH| > tol` otherwise: **section height differs** (use the per-section compare).
4. Background: sample the median colour of a 20 px strip inside the slot's top and bottom (padding area) in the per-section Framer shot and in the live crop. If the ΔE is large: **background differs** (catches 03 white vs black).
5. Absolute sections (01) are checked for height and width only, not for drift.
6. Page totals: breakpoint `getRect` height == page screenshot height (a sanity check that the measure is fresh) and vs the live page height. Pass/fail per width does not depend on every row being built. Unbuilt rows are reported as "expected miss", and the page passes when every *built* section has `|dH| ≤ tol` and `|step| ≤ tol`.

Outputs:
- `page-check.json` with one record per section and width: `{num, w, variant, want, live:{top,h}, framer:{top,h,w}, dH, dTop, step, cause, nodes}`.
- `page-W-NN-compare.png`: a live crop of the slot next to the per-section Framer shot, like `bp-check.mjs:107-123`.
- `page-W-compare.png`: as now, but with a 1 px line at every live and Framer slot top, labelled NN, so drift is visible.
- The console prints one table per width like the one in section 2.

### 3d. `BREAKPOINTS.md` phase close, step 3
- 3.2: "Run `page-run.js`, save to `page-result.json`. Then run `page-measure.js` in a **separate** exec without changing it, and save to `page-measure.json`. Do not measure in the program that writes."
- 3.3: the check now reports per section and width with a cause. Unbuilt rows are expected misses.
- 3.4: open the per-section compares of failing sections only. Add an 8th visual question: "background matches".
- 3.5: findings take the cause column verbatim. A "gap lost" cause means: re-run the section rows after 3a, not a page fix.
- Rules: `page-measure.js` is read-only and may be re-run at any time.

## 4. How to test
1. **No write needed (today):** generate `page-measure.js` and run it on `za3pvxqso`. It is read-only; the probes above are the same calls. Run the new `bp-page-check.mjs` on it before 3a. Expected:
   - 01–09: dH within 1 px at both widths.
   - Causes: "gap lost 208 above 03 (03 top padding)", "80 below 03", "80 above 07", "80 below 07", "80 below 08".
   - 10: unbuilt, -33 / -298.
   - 03: background differs.
   - Page totals 7902/8820 equal the shots.
   Keep this as a fixture: `page-result.json` + `page-measure.json` + `NN.json` lets the check be re-run offline.
2. **Unit test of the 3a slot maths offline:** run the slot computation on the existing `810/NN.json` and `390/NN.json` plus the 1200 primary paddings above. The expected pads are those in 3a. `sum(slot heights of 02–10) == live page height` (8461.6 / 9644.99) is the self-check; put it in `breakpoints.mjs` as a warning.
3. **With writes: use a scratch branch**, for example created from `za3pvxqso` by the user or by a coordinator, never `za3pvxqso` itself or main.
   - Regenerate the run programs (3a), and re-run the 03, 07 and 08 rows at both widths. Only their root padding changes, and their section checks must pass on the slot height.
   - Run `page-run.js` + `page-measure.js` + the check.
   - Expected: built sections have step 0; the only remaining miss is section 10; the page is 8462−(1018.69−986)≈8429 at 810.
4. Regression: on the second run of `page-run.js`, `created` is empty and the values are unchanged. Running `page-measure.js` twice gives identical numbers.

## 5. Risks and open questions
- RC1 is inferred, not documented: `getRect` in the writing exec returned the Desktop heights, and a later read-only exec returned the new ones. If Framer settles layout asynchronously, a separate exec is the safe fix. An `await` or sleep inside the same exec is not guaranteed.
- Gap ownership rule: the 1200 primary padding decides it. When neither side has padding (the gap was a band frame's fixed height, or the space sits between components), the guess may put the colour on the wrong side. The background test in 3c.4 will flag that. Long term, `breakpoints.mjs` could read the gap's colour from the live screenshot to pick the owner.
- The heading "Machines die het verschil maken" is not built at any width; 03's top padding only reserves its space. That is a 1200-build gap (a section the segmentation dropped), not a breakpoint problem, and should be logged against the 1200 build. The same goes for 03's white fill.
- Section 10 stays a known miss until a worker builds it. The check must not let it mask other sections (handled by `step`).
- 20 extra screenshots per page check cost time on the shared session. Option: per-section shots only for sections that fail the numeric check (a second, targeted `page-measure.js --shots 03,10`).
- Re-running 03/07/08 changes replicas that have already been verified. The verify step must run again for them, and `state.json` must not keep the old `verified`.
- Absolute-section detection depends on the Desktop `position`. A section that is sticky or absolute only at one width would need the per-width value from the serialize.
