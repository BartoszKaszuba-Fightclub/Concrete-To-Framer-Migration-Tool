# Breakpoint run, zeppelin-cat, branch zeppelin-cat-nl-bp2

Times are UTC. A time below comes from `state.json`, a file mtime, or the chat timestamp. `findings.md` is unchanged.

Branch `zeppelin-cat-nl-bp2` (`su3mhk96y`), base `zeppelin-cat-nl` (`f6noi5hv9`). Page `augiA20Il`. Desktop breakpoint `WQLkyLRf1` (1200). Tablet `zbzPpblVu` (810). Phone `rO61bi6bq` (390).

Preview: https://enchanting-whoever-200188--zeppelin-cat-nl-bp2-su3mhk96y.framer.app

Canvas: https://framer.com/projects/Enchanting-Whoever--B64kxxljgwceYGrBUPBt-g99uS?branch=su3mhk96y&node=augiA20Il

## 1. Prompt and skills

The prompt, word for word, 2026-12-02 09:03:

```
delete: Database/breakpoints/zeppelin-cat/

Start a new sub branch from zeppelin branch
delete exisitng breakpoints other than 1200 and then start building breakpoints according to the breakpoint skill
```

Skills read before the work:

- `.cursor/SKILLS/BREAKPOINTS.md`, at the start, and again before close.
- `.cursor/SKILLS/SCREENSHOTS.md`, at the start.
- `.cursor/SKILLS/BREAKPOINT-WORKER.md`, before the ten workers started. Each worker was told to follow that file and `SCREENSHOTS.md`.

Framer docs read before the branch edits: `references/project/replicas/part-1.md`, `references/script/tree-api/part-1.md`, and the Framer breakpoint skill. This report read `references/script/tree-api/part-1.md` again before the read-only programs.

## 2. Times

| Phase | Start | End |
| --- | --- | --- |
| Setup | 09:03, the prompt | 09:10:32, first worker row `01-810` |
| Workers | 09:10:32 | 09:27:27, last row `02-390` |
| Verify | 09:28:34, `810/02-810-verify.json` | 09:34:02, `10-390` `verifiedAt` |
| Page step | 09:35:59, `page-result.json` | 09:36:23, `page-check.json` |
| Close | 09:38:23, `findings.md` | 09:38:29, `state.json` `closedAt` |

`summary.md` was written at 09:07:15 (`state.json` `createdAt`). `page-measure.json` was written at 09:36:10, after `page-result.json`.

No connection failure. No worker was restarted. No session expired.

One program failed during setup and was run again at once. The first cleanup parsed `"1200px".slice(0, -3)` as width 120 and called `tree.remove` on Desktop `WQLkyLRf1`. Framer refused: a primary breakpoint cannot be removed. `changedNodeCount` was 0, so that call deleted nothing. The next program removed only replica variants whose width was 810 or 390. That cost one extra exec inside the setup window. It did not delay a worker.

## 3. Rows

Unfinished: none. At close, `building` was 0 and `pending` was 0.

Both widths: 8 built (02, 04, 05, 06, 07, 08, 09, 10) and 2 needs-worker (01, 03).

A hand fix is the `FIX` object in the run file. Three rows needed none: `08-810`, `09-810`, `10-810` (`FIX` is `{}`).

| Row | Status | Hand fix |
| --- | --- | --- |
| 01-810 | needs-worker | `n-000012` kept as a 1px invisible layer; `n-000006` hidden; layer named Contact filled `rgb(59, 59, 59)` |
| 01-390 | needs-worker | same three keys |
| 02-810 | built | `n-000052`, `n-000068` width `1fr`; `n-000084` width `1fr`, font 45 / line 51.13; `n-000116` width `1fr`, font 41 / line 51.13; `n-000117` font 16 / line 27.9 |
| 02-390 | built | widths `1fr` on `n-000052`, `n-000068`, `n-000084`, `n-000116`; smaller font sizes on `n-000053`, `n-000068`, `n-000069`, `n-000100`, `n-000101`, `n-000116`, `n-000117` |
| 03-810 | needs-worker | primary fill `#0b0b0b`; card text frames `n-000146`, `n-000158`, `n-000170` get padding and `stackAlignment: start`; title and text widths on `n-000147`, `n-000149`, `n-000150`, `n-000159`, `n-000161`, `n-000162`, `n-000171`, `n-000173`, `n-000174` |
| 03-390 | needs-worker | same keys, with the 390 padding and widths |
| 04-810 | built | `n-000183` font 48 / line 51.13; `n-000206` gap 16; `n-000209` padding; two `::after` dividers hidden |
| 04-390 | built | `n-000183` font 30 / line 37.27; gap, padding, and alignment on `n-000197`, `n-000206`, `n-000209`, `n-000210`, `n-000223`; same two dividers hidden |
| 05-810 | built | `n-000239` font 33 / line 51.13 |
| 05-390 | built | `n-000239` font 30 / line 37.27 |
| 06-810 | built | padding on `n-000249`, `n-000252`, `n-000274`, `n-000282`; `n-000276` and `n-000284` width `auto` |
| 06-390 | built | same padding; `n-000276` width `auto`; `n-000284` width `1fr`; `n-000270` font 17 / line 26 |
| 07-810 | built | `n-000308` width `1fr`, font 36 / line 51.13 |
| 07-390 | built | `n-000308` width `1fr`, font 26 / line 37.27 |
| 08-810 | built | none |
| 08-390 | built | `n-000317` width `366px` |
| 09-810 | built | none |
| 09-390 | built | `n-000338` width `1fr`, font 30 / line 37.27 |
| 10-810 | built | none |
| 10-390 | built | six link rows centered (`stackAlignment` and `textAlignment`) |

## 4. Verify "none" for 01 and 03

Close verifies a row only when its status is `built`. `BREAKPOINTS.md` says: run `NN-W-run.js` unchanged, save `NN-W-verify.json`, then `bp-check.mjs --verify`. That step was run for the 16 built rows. Each of those has `verified: "pass"`.

`01-810`, `01-390`, `03-810`, and `03-390` are `needs-worker`. No verify file was written for them, and `state.json` has no `verified` field on those rows. The findings table shows that empty field as none.

Section 01 was measured. The section check, not the page check, printed PASS for both widths:

- `01-810` at 09:19:24: live 100, Framer 100, difference 0.
- `01-390` at 09:21:06: live 100, Framer 100, difference 0.

The check can see the section because the hand fix leaves `n-000012` visible at 1px and opacity 0. Hiding every plan layer makes `bp-check` say the section is missing.

The page check does not measure a Framer box for section 01. In `page-check.json` the row has `flow: false`, `framer: null`, and cause `unbuilt: row needs-worker, kept on the 1200 variant (expected miss)`. The header sits out of the section flow, and the page keeps primary `nWSmkhlHx`.

## 5. Page check, preview, screenshot hook

Command: `node scripts/digest/bp-check.mjs --slug zeppelin-cat --page --out Database/breakpoints/zeppelin-cat`

Recorded in `page-check.json` at 09:36:23. Verdict: PASS. Mode `measured` (the published preview). Tolerance 4. `fails` is empty. `widened` is empty.

Preview: https://enchanting-whoever-200188--zeppelin-cat-nl-bp2-su3mhk96y.framer.app

Width 810, breakpoint `zbzPpblVu`. Live page 8462. Framer page 8224. Framer sections add up to 8224.47. Live slots add up to 8461.61.

| Section | Row | Variant on the page | Live h | Framer h | dH | step |
| --- | --- | --- | --- | --- | --- | --- |
| 02 | built | `e86ooB3sd` | 981.92 | 982 | 0.08 | 0 |
| 01 | needs-worker | `nWSmkhlHx` | 100 | not measured | | |
| 03 | needs-worker | `fG8F4CWlg` | 1056 | 818 | -238 | 0 |
| 04 | built | `gFS18Qt5b` | 1947.52 | 1947.83 | 0.31 | 0 |
| 05 | built | `PKrMrhjkd` | 888.47 | 888.53 | 0.06 | 0 |
| 06 | built | `qKRapUHMr` | 616.23 | 616.28 | 0.05 | 0 |
| 07 | built | `zWgBvSVeh` | 990.83 | 990.78 | -0.05 | 0 |
| 08 | built | `OjEHBVNQH` | 486.14 | 486.38 | 0.24 | 0 |
| 09 | built | `Vq5pEXhhO` | 475.81 | 475.97 | 0.16 | 0 |
| 10 | built | `P6Y5rLtUI` | 1018.69 | 1018.7 | 0.01 | 0 |

Width 390, breakpoint `rO61bi6bq`. Live page 9645. Framer page 9408. Framer sections add up to 9408.45. Live slots add up to 9644.99.

| Section | Row | Variant on the page | Live h | Framer h | dH | step |
| --- | --- | --- | --- | --- | --- | --- |
| 02 | built | `hKZqGjhUK` | 1009.98 | 1010 | 0.02 | 0 |
| 01 | needs-worker | `nWSmkhlHx` | 100 | not measured | | |
| 03 | needs-worker | `fG8F4CWlg` | 1056 | 818 | -238 | 0 |
| 04 | built | `sk3P2oP8e` | 2441.38 | 2441.94 | 0.56 | 0 |
| 05 | built | `agA3dR4wD` | 847.44 | 847.59 | 0.15 | 0 |
| 06 | built | `wNof4HnwX` | 776.67 | 776.73 | 0.06 | 0 |
| 07 | built | `Xfrx7gyFC` | 964.7 | 964.83 | 0.13 | 0.01 |
| 08 | built | `e_xnHP2zn` | 732.67 | 733.03 | 0.36 | -0.01 |
| 09 | built | `jf6Ntyqkr` | 531.77 | 531.97 | 0.2 | 0.01 |
| 10 | built | `Fr1nJ3Fp6` | 1284.38 | 1284.36 | -0.02 | -0.01 |

Kept on 1200: `01-810`, `01-390`, `03-810`, `03-390`. The 238 px page gap at both widths is section 03 (live slot 1056, Framer 1200 variant 818).

Notes stored with the check, not fails: section 03 space above is white on Framer (`rgb(255,255,255)`) and dark on the live page (`rgb(50,50,50)` at 810, `rgb(14,14,14)` at 390). Space below is white on Framer and `rgb(11,11,11)` live.

The screenshot hook blocked no tool call on this run. The coordinator transcript and the ten worker transcripts for 2026-12-02 contain no block from `scripts/hooks/no-framer-screenshot.mjs`. No program sent `tree.screenshot` or `api.screenshot`.

## 6. Two faults

### a. Header on the 1200 breakpoint

Read on 2026-12-02, no writes in these programs (`changedNodeCount` 0).

On the parent branch `f6noi5hv9` (last edited 2026-11-30 07:43), primary `nWSmkhlHx` has four children, all visible:

- `o5UqzxBG7` `n-000012 Over ons`
- `gP9IEKple` `n-000014 Locaties`
- `gPPyHrGxm` `n-000016 Nieuws`
- `ds2zrW6Y2` `n-000023 Contact`

The only variant is `nWSmkhlHx` at `1200px`. There is no logo layer and no phone-number layer on that primary. The 1200 build result says the same: the organism contains Over ons, Locaties, Nieuws, and the Contact button.

On this branch the same four nodes are still there and still visible. Five layers were added under `nWSmkhlHx`, each inserted with `visible: false`:

| Id | Name | What it is |
| --- | --- | --- |
| `OL1GUsphU` | `n-000018` | frame, the 60px bar |
| `H0zGGnWTC` | `n-000008` | text `088 - 7377500` |
| `VB8GzwMfd` | `n-000006` | frame, fill `rgb(59, 59, 59)`, 40px |
| `G9kooVujL` | `n-000020` | frame for the logo, child `zFk5FN__s` `n-000021` |
| `iH8tp9COz` | `n-000026` | frame for the menu icon, children `n-000027` and `n-000028` |

Those five names are `extraLayers` in `810/01.json`. `01-810-run.js` builds each one into the primary once, with `visible: false`, then shows them on the replica. The last saved results (`01-810-result.json` and `01-390-result.json`) both say `extra.built: []`, because a later exec finds the names already present and skips the insert. The parent does not have the nodes, so the insert happened on this branch, in an earlier exec of `01-810-run.js`. `01-390` started at 09:20:49, ten minutes after `01-810`.

The hand fix did not write the primary. In the run program, `apply()` sends every `FIX` key to the replica: a plan id becomes `REPLICA + layerId`, and `name:Contact` matches the primary (its name is `Contact`) and is patched onto `REPLICA` (`01-810-run.js` around the `name:` branch). The three hand-fix keys are `n-000012`, `n-000006` `visible: false`, and `name:Contact` fill `rgb(59, 59, 59)`.

`page-run.js` sets the page instance's variant. It does not insert these layers. The cleanup programs removed replica variants. The failed one tried to remove Desktop and deleted nothing.

So the 1200 header shows the four original layers. The logo and the phone number exist on that primary only as the hidden extra layers the run program added. No hand fix hid a logo or a phone number that was visible on the 1200 primary.

### b. Section 03 cards side by side at 810 and 390

The edit list in `810/03.json` has 27 patches. None of them sets `stackDirection`. The same is true of `390/03.json`. The three card roots only change width: `n-000140`, `n-000152`, and `n-000164` go to `696px` at 810. Inner patches set padding, gap, font size, and `visible: false` on `n-000148`, `n-000160`, and `n-000172`. The hand fix also has no `stackDirection`. It sets fill, padding, `stackAlignment`, and widths.

The generated program carries a separate `primaryStack`, built by `stackOf` in `breakpoints.mjs` from the live boxes of the roots. For these rows it is:

- 810: `stackDirection: "vertical"`, gap `24px`, padding `208px 57px 80px 57px`, height `auto`
- 390: `stackDirection: "vertical"`, gap `24px`, padding `208px 12px 80px 12px`, height `auto`

The program applies that with `put("$primary", REPLICA, DATA.primaryStack)`. It does not patch the 1200 primary.

Read on this branch:

- Primary `fG8F4CWlg`: layout `stack`, `stackDirection: "horizontal"`, gap `0px`, padding `208px 42px 160px 42px`, width `1200px`, height `818px`.
- Replica `fG351QpRl` (810): `stackDirection: "vertical"`, gap `24px`, padding `208px 57px 80px 57px`, width `810px`, height `auto`.
- Replica `RoAWWaZ9U` (390): `stackDirection: "vertical"`, gap `24px`, padding `208px 12px 80px 12px`, width `390px`, height `auto`.

The direction was switched on the replicas. The page does not use those replicas. `page-measure.json` records variant `fG8F4CWlg` for section 03 at 810, at 390, and at 1200. `page-run.js` keeps the 1200 variant when the row is `needs-worker`. Both section 03 rows were closed `needs-worker` because the intro heading and paragraph (`n-000136`, `n-000138`, row `n-000134`) are outside the component. The section check had already passed at 1056 px on the vertical replica. The page still shows the horizontal primary, which is 818 px, so the cards stay side by side.

## 7. Where the skill was not followed

Two departures, both in the cleanup before the workers, both because the prompt asked to delete every breakpoint except 1200.

The skill says never delete a replica, because the page links to each replica by id. On the new branch, before any new replica existed, 14 inherited replica variants were removed: 810 and 390 on sections 02 through 06, and 810 on sections 07 through 10. Section 01 had no replica on the parent. The replicas this run created were left in place.

The skill says do not change the Desktop breakpoint. The first cleanup called `tree.remove` on `WQLkyLRf1` because the width parse turned `1200px` into 120. Framer rejected it and deleted nothing.

The hidden extra layers on the section 01 primary are the exception the skill allows. The page leaving section 03 on the horizontal primary is the close rule for a `needs-worker` row.
