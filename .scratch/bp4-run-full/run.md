# Breakpoint run, zeppelin-cat, branch zeppelin-cat-nl-bp4

Times are UTC. A time below comes from `state.json`, a file mtime, or the chat timestamp. `findings.md` is unchanged.

Branch `zeppelin-cat-nl-bp4` (`feo8701mb`), base `zeppelin-cat-nl` (`f6noi5hv9`). Page `augiA20Il`. Desktop breakpoint `WQLkyLRf1` (1200). Tablet `Cf3O4r6pY` (810). Phone `q5dFqJFDK` (390).

Preview: https://enchanting-whoever-200188--zeppelin-cat-nl-bp4-feo8701mb.framer.app

Canvas: https://framer.com/projects/Enchanting-Whoever--B64kxxljgwceYGrBUPBt-g99uS?branch=feo8701mb&node=augiA20Il

A read on 2026-12-04 at 14:04 UTC, with `changedNodeCount` 0, still shows that branch, Desktop at `1200px` (`isReplica` false, height `8600px`), Tablet `810px`, and Phone `390px`.

## 1. Prompt and skills

The prompt, word for word, 2026-12-04 13:22:

```
delete: Database/breakpoints/zeppelin-cat/

Start a new sub branch from zeppelin branch, named zeppelin-cat-nl-bp4
delete existing breakpoints other than 1200 and then start building breakpoints according to the breakpoint skill
When deleting, remove only replica variants whose width is exactly 810 or 390. Never remove the Desktop (1200) breakpoint or any 1200 layer.
```

Skills read before the work:

- `.cursor/SKILLS/BREAKPOINTS.md`, at the start, and again before close.
- `.cursor/SKILLS/SCREENSHOTS.md`, at the start.
- `.cursor/SKILLS/BREAKPOINT-WORKER.md`, before the ten workers started. Each worker was told to follow that file and `SCREENSHOTS.md`. The 04 retry was told the same.

Framer docs read before the branch edits: `references/script/tree-api/part-1.md`, `references/project/replicas/part-1.md`, `skills/breakpoint/part-1.md`, and `skills/component/part-1.md`.

## 2. Times

| Phase | Start | End |
| --- | --- | --- |
| Setup | 13:22, the prompt | 13:26:28, first worker row `01-810` `startedAt` |
| Workers | 13:26:28 | 13:41:19, `02-390` `endedAt` |
| Verify | 13:43:37, `02-810` `verifiedAt` | 13:48:25, `10-390` `verifiedAt` |
| 04 retry | 13:48, the retry prompt | 13:55:25, `04-390` `endedAt` |
| Page step | 13:57:01, `page-run.js` | 14:00:35, `page-check.json` |
| Close | 14:02:06, `findings.md` | 14:02:06, `state.json` `closedAt` |

`summary.md` was written at 13:24:25 (`state.json` `createdAt`). `page-result.json` was written at 13:57:20. `page-measure.json` was written at 14:00:23, after that result. The second verify of section 04 is `04-810` `verifiedAt` 13:56:06 and `04-390` `verifiedAt` 13:56:33.

Section 04 was the last of the ten to close. The retry rewrote its `endedAt`, so the first close of 04 is not stored. Every row was already `built` or `needs-worker` before `02-810` `verifiedAt` 13:43:37. `02-390` at 13:41:19 is the last `endedAt` the retry did not replace.

No connection failure. No session expired. The shared session `Jt1yMG` was still the active session on the read at 14:04. One section was sent back once, 04, after its verify compare. No other worker was restarted.

The cleanup before the workers removed 14 replica variants and did not call `tree.remove` on Desktop. A second read in the same setup found no replica left at width 810 or 390, and Desktop still `1200px`. The first cleanup exec had reported `changedNodeCount` 0.

## 3. Rows

Unfinished: none. At close, `building` was 0 and `pending` was 0. `state.json` status is `complete`.

16 built, 4 needs-worker. Both widths built: 02, 04, 05, 06, 07, 08, 09, 10. Needs-worker at both widths: 01 and 03.

A hand fix is the `FIX` object in the run file, copied into `state.json`. Six rows needed none (`FIX` is `{}`): `01-810`, `01-390`, `05-390`, `08-810`, `09-810`, `10-810`.

| Row | Status | Hand fix |
| --- | --- | --- |
| 01-810 | needs-worker | none |
| 01-390 | needs-worker | none |
| 02-810 | built | `n-000052`, `n-000068` width `1fr`; `n-000084` width `1fr`, font 45 / line 51.13; `n-000116` width `1fr`, font 40 / line 51.13; `n-000117` font 16 / line 27.9 |
| 02-390 | built | widths `1fr` on the five card titles and bodies; smaller font sizes on `n-000052`, `n-000068`, `n-000100`, `n-000116`, `n-000053`, `n-000069`, `n-000085`, `n-000101`, `n-000117` |
| 03-810 | needs-worker | primary fill `#0b0b0b`; card text frames padded and `stackAlignment` start; title and text widths on the three cards |
| 03-390 | needs-worker | same keys, with the 390 padding and widths |
| 04-810 | built | `n-000183` width `1fr`, Fira Sans Extra Condensed, font 51.13 / line 51.13; `n-000206` gap 20; two `::after` rules hidden |
| 04-390 | built | `n-000183` width `1fr`, same font, size 37.27 / line 37.27; same gap and hidden rules; three button frames padding `8px 12px`, `stackAlignment` center, label width `auto` |
| 05-810 | built | `n-000239` font 42 / line 51.13 |
| 05-390 | built | none |
| 06-810 | built | padding `0` on `n-000274` and `n-000282`; `n-000249` padding `56px 12px 80px 12px` |
| 06-390 | built | same padding; `n-000269` padding `0px 32px 0px 0px` |
| 07-810 | built | `n-000308` width `1fr`, Fira Sans Extra Condensed, font 51.13 / line 51.13 |
| 07-390 | built | `n-000308` width `1fr`, same font, size 37.27 / line 37.27 |
| 08-810 | built | none |
| 08-390 | built | `n-000317` width `100%`, font 35 / line 37.27 |
| 09-810 | built | none |
| 09-390 | built | `n-000338` font 33 / line 37.27 |
| 10-810 | built | none |
| 10-390 | built | six footer frames `stackAlignment` center; six link texts width `1fr` and `textAlignment` center |

`04-810` and `04-390` were closed `built` by the first worker. The verify compare then failed visual question 6: a 1 px line crossed the card body text on the Framer side. The retry hid `name:n-000187::after` and `name:n-000200::after`, closed both rows `built` again (cycles 6 and 3), and the height checks stayed PASS. The second verify answered yes on all seven questions. The verify files on disk are that second check.

`01` stopped because `n-000010`, the 15 px phone icon, is not in `extraLayers`. `03` stopped because heading `n-000136` and paragraph `n-000138` sit in `n-000134`, outside component `QxolGIy3o` and not in `extraLayers`. Both heights on the 03 replicas passed (live 1056, Framer 1056).

## 4. Verify

Close verifies a row only when its status is `built`. `BREAKPOINTS.md` says: run `NN-W-run.js` unchanged, save `NN-W-verify.json`, then `bp-check.mjs --verify`. That step was run for all 16 built rows. Each of those has `verified: "pass"` in `state.json`. `01-810`, `01-390`, `03-810`, and `03-390` have no verify file and no `verified` field.

The 16 height lines, from the verify checks. Section 04 is the second verify, after the line was hidden:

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

The compare images for those 16 were opened, in parts where `bp-check` printed parts. Fourteen were yes on all seven visual questions on the first pass. `04-810` and `04-390` were no on question 6, which is why that section was sent back. The retry overwrote `04-810-verify.json` and `04-390-verify.json`. The files on disk, and `verifiedAt` 13:56:06 and 13:56:33, are the check after the line was hidden. Those second compares were yes on all seven questions.

`bp-check` never printed a height for section 01. It looks up plan id `n-000012`, and that layer is hidden on the replica. The header that shows is the extra layers. The same message was returned at 810 and at 390.

## 5. Page check and hook

Command: `node scripts/digest/bp-check.mjs --slug zeppelin-cat --page --out Database/breakpoints/zeppelin-cat`

Recorded in `page-check.json` at 14:00:35. Verdict: `pass` true, `complete` false. Mode `measured` (the published preview). Tolerance 4. `fails` is empty. `sectionCompares` is empty at both widths. `widened` on the close `page-run` was empty.

Preview: https://enchanting-whoever-200188--zeppelin-cat-nl-bp4-feo8701mb.framer.app version `2c8fefd37`.

Width 810, breakpoint `Cf3O4r6pY`. Live page 8462. Framer page 8224. Framer sections add up to 8224.47. Live slots add up to 8461.61.

| Section | Row | Variant on the page | Live h | Framer h | dH | step |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| 02 | built | `EAreplDQ6` | 981.92 | 982 | 0.08 | 0 |
| 01 | needs-worker | `nWSmkhlHx` | 100 | not measured | | |
| 03 | needs-worker | `fG8F4CWlg` | 1056 | 818 | -238 | 0 |
| 04 | built | `SM8EIlsLZ` | 1947.52 | 1947.83 | 0.31 | 0 |
| 05 | built | `PGk0WoXOA` | 888.47 | 888.53 | 0.06 | 0 |
| 06 | built | `wZWjreiw2` | 616.23 | 616.28 | 0.05 | 0 |
| 07 | built | `dSNWqBr01` | 990.83 | 990.78 | -0.05 | 0 |
| 08 | built | `zNVmZblfu` | 486.14 | 486.38 | 0.24 | 0 |
| 09 | built | `G6KJQQRyF` | 475.81 | 475.97 | 0.16 | 0 |
| 10 | built | `NKPuWwlx0` | 1018.69 | 1018.7 | 0.01 | 0 |

Width 390, breakpoint `q5dFqJFDK`. Live page 9645. Framer page 9408. Framer sections add up to 9408.45. Live slots add up to 9644.99.

| Section | Row | Variant on the page | Live h | Framer h | dH | step |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| 02 | built | `CweRAr1L8` | 1009.98 | 1010 | 0.02 | 0 |
| 01 | needs-worker | `nWSmkhlHx` | 100 | not measured | | |
| 03 | needs-worker | `fG8F4CWlg` | 1056 | 818 | -238 | 0 |
| 04 | built | `qH98dJg1C` | 2441.38 | 2441.94 | 0.56 | 0 |
| 05 | built | `QT2vIR8eR` | 847.44 | 847.59 | 0.15 | 0 |
| 06 | built | `f58c30jjM` | 776.67 | 776.73 | 0.06 | 0 |
| 07 | built | `rGfMpJ7hr` | 964.7 | 964.83 | 0.13 | 0.01 |
| 08 | built | `JyO1oesBJ` | 732.67 | 733.03 | 0.36 | -0.01 |
| 09 | built | `Nv8kSjn5I` | 531.77 | 531.97 | 0.2 | 0.01 |
| 10 | built | `ghQTleBGR` | 1284.38 | 1284.36 | -0.02 | -0.01 |

Kept on 1200: `01-810`, `01-390`, `03-810`, `03-390`. At both widths the page is 238 px short, all of it section 03 (live slot 1056, Framer 1200 variant 818).

Notes stored with the check, not fails: section 03 space above is white on Framer (`rgb(255,255,255)`) and dark on the live page (`rgb(50,50,50)` at 810, `rgb(14,14,14)` at 390). Space below is white on Framer and `rgb(11,11,11)` live.

The page compare parts were opened top to bottom: six at 810, seven at 390. For the built sections the seven visual answers were yes. Section 03 on the page is the horizontal 1200 variant, so the cards stay side by side and the band above them is white. The read at 14:04 shows primary `fG8F4CWlg` still `stackDirection` horizontal, height `818px`. The page does not use the 03 replicas because both rows are `needs-worker`.

The screenshot hook blocked no tool call on this run. A search of the coordinator transcript and the worker transcripts found no deny from `scripts/hooks/no-framer-screenshot.mjs`. No program sent `tree.screenshot` or `api.screenshot`. Pictures came from `bp-check`, which writes compare files through `scripts/framer/preview.mjs`.

## 6. Where the skill was not followed

The prompt asked to delete the breakpoints other than 1200, and named the safe set: replica variants whose width is exactly 810 or 390. `BREAKPOINTS.md` says never delete a replica, because the page links to each replica by id. On the new branch, before any new replica existed, 14 inherited replica variants were removed. They were the 810 and 390 variants of sections 02, 03, 04, 05 and 06, and the 810 variants of sections 07, 08, 09 and 10. Section 01 had no replica on the parent. The parent page had only Desktop, so no Tablet or Phone breakpoint was removed. The replicas this run created were left in place.

The width test was `/^(\d+)px$/`, so `"1200px"` is 1200. A node was removed only when `$isReplica` was true and the parsed width was 810 or 390, or it was a gesture whose `$inheritsFrom` was one of those and whose own width was not 1200. No gesture was in the removed list. Desktop `WQLkyLRf1` was read as `1200px` before any remove, and it was still there after. The read at 14:04 shows the same.

`page-measure.json` was written from the measure exec's variant and size attributes, with the band fills the check uses. It is not a byte copy of the tool envelope. The page check then measured the published preview with Playwright and replaced the canvas rects. `page-check.json` records mode `measured`.

The first `page-run.js`, during setup, tried to set `$control__variant` to the 1200 primary on every pending row. Framer rejected those 20 patches. The program's own `errors` array was empty. Tablet `Cf3O4r6pY` and Phone `q5dFqJFDK` were created (`created` was `[810, 390]`), and the preview was published. The close `page-run.js` set the built variants. Its `errors` array was empty, `created` was `[]`, and `changedNodeCount` was 5.

The hidden extra layers on the section 01 primary are the exception the skill allows. The read at 14:04 shows them on `nWSmkhlHx` with `visible` false: `n-000018`, `n-000008`, `n-000006`, `n-000020`, `n-000026`. The page leaving sections 01 and 03 on the 1200 variant is the close rule for a `needs-worker` row.
