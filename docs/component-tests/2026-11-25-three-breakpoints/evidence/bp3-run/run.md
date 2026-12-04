# Breakpoint run, zeppelin-cat, branch zeppelin-cat-nl-bp3

Times are UTC. A time below comes from `state.json`, a file mtime, or the chat timestamp. `findings.md` is unchanged.

Branch `zeppelin-cat-nl-bp3` (`ub8w69acp`), base `zeppelin-cat-nl` (`f6noi5hv9`). Page `augiA20Il`. Desktop breakpoint `WQLkyLRf1` (1200). Tablet `FusvWvUBg` (810). Phone `w8Fm6mODS` (390).

Preview: https://enchanting-whoever-200188--zeppelin-cat-nl-bp3-ub8w69acp.framer.app

Canvas: https://framer.com/projects/Enchanting-Whoever--B64kxxljgwceYGrBUPBt-g99uS?branch=ub8w69acp&node=augiA20Il

A read on 2026-12-04 at 12:59 UTC, with `changedNodeCount` 0, still shows that branch, Desktop at `1200px` (`isReplica` false, height `8600px`), Tablet `810px`, and Phone `390px`.

## 1. Prompt and skills

The prompt, word for word, 2026-12-04 10:27:

```
delete: Database/breakpoints/zeppelin-cat/

Start a new sub branch from zeppelin branch, named zeppelin-cat-nl-bp3
delete existing breakpoints other than 1200 and then start building breakpoints according to the breakpoint skill
When deleting, remove only replica variants whose width is exactly 810 or 390. Never remove the Desktop (1200) breakpoint or any 1200 layer.
```

Skills read before the work:

- `.cursor/SKILLS/BREAKPOINTS.md`, at the start, and again before close.
- `.cursor/SKILLS/SCREENSHOTS.md`, at the start.
- `.cursor/SKILLS/BREAKPOINT-WORKER.md`, before the ten workers started. Each worker was told to follow that file and `SCREENSHOTS.md`. The 10-390 retry was told the same.

Framer docs read before the branch edits: `references/script/tree-api/part-1.md`, `references/project/replicas/part-1.md`, `skills/breakpoint/part-1.md`, and `skills/component/part-1.md`.

## 2. Times

| Phase | Start | End |
| --- | --- | --- |
| Setup | 10:27, the prompt | 10:34:54, first worker row `01-810` `startedAt` |
| Workers | 10:34:54 | 10:53:33, last of the ten, `04-390` `endedAt` |
| Verify | 10:54:35, `810/02-810-verify.json` | 10:59:14, `10-390` `verifiedAt` |
| 10-390 retry | 11:00, the retry prompt | 11:06:13, `10-390` `endedAt` |
| Page step | 11:07:12, `page-run.js` | 11:09:18, `page-check.json` |
| Close | 11:11:10, `findings.md` | 11:11:10, `state.json` `closedAt` |

`summary.md` was written at 10:32:50 (`state.json` `createdAt`). `page-result.json` was written at 11:07:37. `page-measure.json` was written at 11:09:02, after that result.

No connection failure. No session expired. The shared session `kUxe1a` was still the active session on the read at 12:59. One row was sent back once, `10-390`, after its verify compare. No other worker was restarted.

The cleanup before the workers removed 14 replica variants and did not call `tree.remove` on Desktop. A second read in the same setup found no replica left at width 810 or 390, and Desktop still `1200px`.

## 3. Rows

Unfinished: none. At close, `building` was 0 and `pending` was 0. `state.json` status is `complete`.

15 built, 5 needs-worker. Both widths built: 02, 04, 05, 06, 07, 08, 09. Built at 810 only: 10. Needs-worker at both widths: 01 and 03. Needs-worker at 390 only: 10.

A hand fix is the `FIX` object in the run file, copied into `state.json`. Two rows needed none: `09-810` and `10-810` (`FIX` is `{}`).

| Row | Status | Hand fix |
| --- | --- | --- |
| 01-810 | needs-worker | `n-000008` `zIndex` 2 |
| 01-390 | needs-worker | same key |
| 02-810 | built | `n-000052`, `n-000068` width `1fr`; `n-000084` width `1fr`, font 45 / line 51.13; `n-000116` width `1fr`, font 40 / line 51.13; `n-000117` font 16 / line 27.9 |
| 02-390 | built | widths `1fr` on `n-000052`, `n-000068`, `n-000084`, `n-000116`; smaller font sizes on `n-000068`, `n-000053`, `n-000069`, `n-000100`, `n-000101`, `n-000116`, `n-000117` |
| 03-810 | needs-worker | primary fill `#0b0b0b`; card text frames padded and `stackAlignment` start; title and text widths on the three cards |
| 03-390 | needs-worker | same keys, with the 390 padding and widths |
| 04-810 | built | `n-000183` font 47 / line 51.13; `n-000206` gap 20; two `::after` rules hidden |
| 04-390 | built | `n-000183` font 25 / line 37.27; same gap and hidden rules; three button frames padding `8px 16px`, `stackAlignment` center, `overflow` visible, label font 16 |
| 05-810 | built | `n-000239` width `1fr`, font 42 / line 51.13 |
| 05-390 | built | `n-000239` width `1fr` |
| 06-810 | built | padding on `n-000249`, `n-000274`, `n-000282` |
| 06-390 | built | same padding; `n-000270` width `220px` |
| 07-810 | built | `n-000308` width `1fr`, font 40 / line 51.13 |
| 07-390 | built | `n-000308` width `1fr`, font 26 / line 37.27 |
| 08-810 | built | `n-000317` font 51.13 / line 51.13, `letterSpacing` `-0.09em` |
| 08-390 | built | `n-000317` width `1fr`, same letter spacing |
| 09-810 | built | none |
| 09-390 | built | `n-000338` width `1fr`, font 35 / line 37.27 |
| 10-810 | built | none |
| 10-390 | needs-worker | six footer texts centered (`textAlignment` and `stackAlignment`); six menu rows `stackDistribution` space-between; six chevron frames `visible` true |

`10-390` was closed `built` by its first worker in 1 cycle. The verify compare then failed visual question 7: the footer links were left-aligned where the live page centers them. The retry closed the row `needs-worker` at cycle 2. The height check on that retry was still PASS, difference -0.02, and the seven visual answers were yes. The note names empty frames `n-000353`, `n-000383`, `n-000401`, `n-000414`, `n-000434` and `n-000456`. The chevron is a Font Awesome `::before` glyph, not a layer and not in `extraLayers`.

## 4. Verify

Close verifies a row only when its status is `built`. `BREAKPOINTS.md` says: run `NN-W-run.js` unchanged, save `NN-W-verify.json`, then `bp-check.mjs --verify`. That step was run for the 16 rows that were `built` when verify started, including `10-390` before the retry. Each of those has `verified: "pass"` in `state.json`. `01-810`, `01-390`, `03-810`, and `03-390` have no verify file and no `verified` field.

The 16 height lines, from the verify checks:

| Row | Live | Framer | Difference |
| --- | ---: | ---: | ---: |
| 02-810 | 981.92 | 982 | 0.08 |
| 02-390 | 1009.98 | 1010 | 0.02 |
| 04-810 | 1947.52 | 1947.83 | 0.31 |
| 04-390 | 2441.38 | 2441.94 | 0.56 |
| 05-810 | 888.47 | 888.53 | 0.06 |
| 05-390 | 847.44 | 847.59 | 0.15 |
| 06-810 | 616.23 | 616.28 | 0.05 |
| 06-390 | 776.67 | 776.73 | 0.06 |
| 07-810 | 990.83 | 990.78 | -0.05 |
| 07-390 | 964.7 | 964.83 | 0.13 |
| 08-810 | 486.14 | 486.38 | 0.24 |
| 08-390 | 732.67 | 733.03 | 0.36 |
| 09-810 | 475.81 | 475.97 | 0.16 |
| 09-390 | 531.77 | 531.97 | 0.2 |
| 10-810 | 1018.69 | 1018.7 | 0.01 |
| 10-390 | 1284.38 | 1284.36 | -0.02 |

The compare images for those 16 were opened, in parts where `bp-check` printed parts. Fifteen of them were yes on all seven visual questions. `10-390` was no on question 7, which is why it was sent back. The retry did not write a new `10-390-verify.json`. The file on disk, and `verifiedAt` 10:59:14, are the check from before the alignment fix.

`bp-check` never printed a height for section 01. It looks up plan id `n-000012`, and that layer is hidden on the replica. The header that shows is the extra layers. The same message was returned at 810 and at 390.

## 5. Page check and hook

Command: `node scripts/digest/bp-check.mjs --slug zeppelin-cat --page --out Database/breakpoints/zeppelin-cat`

Recorded in `page-check.json` at 11:09:18. Verdict: `pass` true, `complete` false. Mode `measured` (the published preview). Tolerance 4. `fails` is empty. `sectionCompares` is empty at both widths. `widened` on the close `page-run` was empty.

Preview: https://enchanting-whoever-200188--zeppelin-cat-nl-bp3-ub8w69acp.framer.app version `37a7f8255`.

Width 810, breakpoint `FusvWvUBg`. Live page 8462. Framer page 8224. Framer sections add up to 8224.47. Live slots add up to 8461.61.

| Section | Row | Variant on the page | Live h | Framer h | dH | step |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| 02 | built | `flnQtMAgz` | 981.92 | 982 | 0.08 | 0 |
| 01 | needs-worker | `nWSmkhlHx` | 100 | not measured | | |
| 03 | needs-worker | `fG8F4CWlg` | 1056 | 818 | -238 | 0 |
| 04 | built | `aJDLogCOr` | 1947.52 | 1947.83 | 0.31 | 0 |
| 05 | built | `s6QRhtcMq` | 888.47 | 888.53 | 0.06 | 0 |
| 06 | built | `cvGA_3riK` | 616.23 | 616.28 | 0.05 | 0 |
| 07 | built | `kCq8mMm6Z` | 990.83 | 990.78 | -0.05 | 0 |
| 08 | built | `cGK1Q3lgq` | 486.14 | 486.38 | 0.24 | 0 |
| 09 | built | `bgOdDGZFY` | 475.81 | 475.97 | 0.16 | 0 |
| 10 | built | `ENNeTSR0b` | 1018.69 | 1018.7 | 0.01 | 0 |

Width 390, breakpoint `w8Fm6mODS`. Live page 9645. Framer page 9110. Framer sections add up to 9110.11. Live slots add up to 9644.99.

| Section | Row | Variant on the page | Live h | Framer h | dH | step |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| 02 | built | `x2Z5r43or` | 1009.98 | 1010 | 0.02 | 0 |
| 01 | needs-worker | `nWSmkhlHx` | 100 | not measured | | |
| 03 | needs-worker | `fG8F4CWlg` | 1056 | 818 | -238 | 0 |
| 04 | built | `pYLOcz2AT` | 2441.38 | 2441.94 | 0.56 | 0 |
| 05 | built | `mW0APejWE` | 847.44 | 847.59 | 0.15 | 0 |
| 06 | built | `yC5NG9ftt` | 776.67 | 776.73 | 0.06 | 0 |
| 07 | built | `vcPESx18l` | 964.7 | 964.83 | 0.13 | 0.01 |
| 08 | built | `yRCCOUpyW` | 732.67 | 733.03 | 0.36 | -0.01 |
| 09 | built | `Jlo2Q8Ho1` | 531.77 | 531.97 | 0.2 | 0.01 |
| 10 | needs-worker | `vNm98GQ6J` | 1284.38 | 986.02 | -298.36 | -0.01 |

Kept on 1200: `01-810`, `01-390`, `03-810`, `03-390`, `10-390`. At 810 the page is 238 px short, all of it section 03 (live slot 1056, Framer 1200 variant 818). At 390 the page is 535 px short: 238 from section 03 and 298 from section 10 (live slot 1284.38, Framer 1200 variant 986.02).

Notes stored with the check, not fails: section 03 space above is white on Framer (`rgb(255,255,255)`) and dark on the live page (`rgb(50,50,50)` at 810, `rgb(14,14,14)` at 390). Space below is white on Framer and `rgb(11,11,11)` live.

The page compare parts were opened top to bottom: six at 810, seven at 390. For the built sections the seven visual answers were yes. Section 03 on the page is the horizontal 1200 variant, so the cards stay side by side and the band above them is white. The read at 12:59 shows primary `fG8F4CWlg` still `stackDirection` horizontal, height `818px`, and replicas `KjKpC9yas` (810) and `g7DRWC8lV` (390) vertical with height `auto`. The page does not use those replicas because both rows are `needs-worker`.

The screenshot hook blocked no tool call on this run. A search of the coordinator transcript and the worker transcripts for 2026-12-04 found no deny from `scripts/hooks/no-framer-screenshot.mjs`. No program sent `tree.screenshot` or `api.screenshot`. Pictures came from `bp-check`, which writes compare files through `scripts/framer/preview.mjs`.

## 6. Where the skill was not followed

The prompt asked to delete the breakpoints other than 1200, and named the safe set: replica variants whose width is exactly 810 or 390. `BREAKPOINTS.md` says never delete a replica, because the page links to each replica by id. On the new branch, before any new replica existed, 14 inherited replica variants were removed. They were the 810 and 390 variants of sections 02, 03, 04, 05 and 06, and the 810 variants of sections 07, 08, 09 and 10. Section 01 had no replica on the parent. The parent page had only Desktop, so no Tablet or Phone breakpoint was removed. The replicas this run created were left in place.

The width test was `/^(\d+)px$/`, so `"1200px"` is 1200. A node was removed only when `$isReplica` was true and the parsed width was 810 or 390, or it was a gesture whose `$inheritsFrom` was one of those and whose own width was not 1200. No gesture was in the removed list. Desktop `WQLkyLRf1` was read as `1200px` before any remove, and it was still there after. The read at 12:59 shows the same.

`page-measure.json` was written from that exec's result, with the variant, size attributes and band fills the check uses. It is not a byte copy of the tool envelope. The page check then measured the published preview with Playwright and replaced the canvas rects. `page-check.json` records mode `measured`.

The first `page-run.js`, during setup, tried to set `$control__variant` to the 1200 primary on every pending row. Framer rejected those 20 patches. The program's own `errors` array was empty. Tablet `FusvWvUBg` and Phone `w8Fm6mODS` were created, and the preview was published. The close `page-run.js` set the built variants. Its `errors` array was empty and `changedNodeCount` was 6.

The hidden extra layers on the section 01 primary are the exception the skill allows. The read at 12:59 shows them on `nWSmkhlHx` with `visible` false: `n-000018`, `n-000008`, `n-000006`, `n-000020`, `n-000026`. The four original links stay visible: Over ons, Locaties, Nieuws, Contact. The page leaving sections 01, 03 and 10-390 on the 1200 variant is the close rule for a `needs-worker` row.
