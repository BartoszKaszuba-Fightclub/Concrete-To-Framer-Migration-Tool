# Run 1

Framer branch `solid-fjord` (`bfm5wt8sn`), made from plush-ridge (`yx12hw3c9`). [Open the branch](https://framer.com/projects/Enchanting-Whoever--B64kxxljgwceYGrBUPBt-g99uS?branch=bfm5wt8sn). The desktop variant of section 03 still reads width `1200px` and padding `120px 30px 120px 30px`.

Captures, one each: 810 px from 10:07:46 to 10:07:59 UTC (13 s), 390 px from 10:08:46 to 10:08:59 UTC (13 s). The digest and the patch script then ran once per width, about 3.0 s at 810 and 2.9 s at 390, for all 11 sections together.

A new replica sits 100 px to the left of the leftmost variant. Tablet is at left `-910px`. Phone is at left `-1400px`. The variant root is the replica itself, so its patch was written on the replica id. Every other layer was written on replica id plus primary node id. Where a child was named with the same capture id plus a word, the patch went to the layer whose name is exactly the id.

`getRect` on the two tablet replicas returned height 200. The Framer heights below are the screenshot pixel sizes. The live height is the captured box of the section root. For section 05 it is the bottom of `cmp-051` minus the top of `cmp-049`. Difference is Framer minus live. The limit is 4 px.

Times below are UTC. The gap between a command ending and the next one starting was reading and deciding, kept out of the command clocks.

A second pass built the sections the patch script had marked needs-worker. Each replica got the patch list, plus the one layout change the script had refused. Where the height was off by more than 4 px, one fix was applied inside the replica and the rest was left as recorded. Nodes that exist only at the target width were not inserted. Layers with no capture id in the name were left, and named once under the gaps.

## Results

| Section | Width | Status | Patches | Time | Height Framer | Height live | Difference |
| --- | ---: | --- | ---: | --- | ---: | ---: | ---: |
| 01 TowMotive | 810 | built | 0 | after 12:33:56 | 94 | 94 | 0 |
| 01 TowMotive | 390 | built | 0 | after 12:33:56 | 94 | 94 | 0 |
| 02 Kenniscentrum | 810 | built | 17 | 12:26:11–12:31:52 | 2585 | 1376.28 | +1208.72 |
| 02 Kenniscentrum | 390 | built | 17 | 12:26:11–12:31:52 | 2585 | 1579.88 | +1005.12 |
| 03 Waarom kiest u voor TowMotive? | 810 | patched | 12 | 10:10:01–10:11:49 | 881 | 880.22 | +0.78 |
| 03 Waarom kiest u voor TowMotive? | 390 | patched | 14 | 10:13:32–10:14:02 | 791 | 1034.42 | −243.42 |
| 04 Alle TowMotive producten | 810 | built | 44 | 12:26:11–12:27:17 | 2421 | 2394.47 | +26.53 |
| 04 Alle TowMotive producten | 390 | built | 42 | 12:27:17–12:27:48 | 1683 | 1849.73 | −166.73 |
| 05 Altijd een trekhaak beschikbaar | 810 | built | 13 | 12:30:55 | 900 | 642.25 | +257.75 |
| 05 Altijd een trekhaak beschikbaar | 390 | built | 14 | 12:30:55 | 900 | 1119.13 | −219.13 |
| 06 Nieuwe modellen | 810 | built | 66 | 12:33:14 | 764 | 731.03 | +32.97 |
| 06 Nieuwe modellen | 390 | built | 70 | 12:33:14 | 1642 | 934.7 | +707.3 |
| 07 Binnenkort beschikbaar | 810 | built | 57 | 12:29:31 | 1429 | 1610.63 | −181.63 |
| 07 Binnenkort beschikbaar | 390 | built | 59 | 12:29:31 | 1552 | 1733.86 | −181.86 |
| 08 Klant- en productportal | 810 | patched | 12 | 10:11:49–10:12:31 | 891 | 891 | 0 |
| 08 Klant- en productportal | 390 | patched | 14 | 10:13:32–10:14:02 | 1046 | 1045.2 | +0.80 |
| 09 Uw partner in Trekhaken | 810 | built | 1 | after 12:33:56 | 725 | 581.39 | +143.61 |
| 09 Uw partner in Trekhaken | 390 | built | 1 | after 12:33:56 | 939 | 861.41 | +77.59 |
| 10 Account of contact | 810 | blocked | 0 | 10:13:32–10:14:02 | — | 294.97 | — |
| 10 Account of contact | 390 | blocked | 0 | 10:13:32–10:14:02 | — | 401.14 | — |
| 11 Brieltjenspolder 30 | 810 | built | 24 | 12:30:55 | 956 | 887.56 | +68.44 |
| 11 Brieltjenspolder 30 | 390 | built | 24 | 12:30:55 | 1678 | 1540.23 | +137.77 |

Sections 03 and 08 at 390, and both section 10 variants, share one Framer window, 10:13:32 to 10:14:02. Section 03 at 810 includes one read that wrote nothing: the root has no compound id. The screenshot was back before section 08 started at 10:11:49. Needs-worker rows have no Framer time. They were classified inside the two patch-script commands.

## Screenshots

Section 03 at 810. Heights 881 and 880.22.

| Framer | Live |
| --- | --- |
| ![Section 03 at 810 in Framer](03-810-framer.jpg) | ![Section 03 at 810 on towmotive.com](03-810-live.jpg) |

Section 08 at 810. Heights 891 and 891.

| Framer | Live |
| --- | --- |
| ![Section 08 at 810 in Framer](08-810-framer.jpg) | ![Section 08 at 810 on towmotive.com](08-810-live.jpg) |

Section 03 at 390. Heights 791 and 1034.42. The heading and the intro run off the right edge. The photo and the card are not in the 791 px frame.

| Framer | Live |
| --- | --- |
| ![Section 03 at 390 in Framer](03-390-framer.jpg) | ![Section 03 at 390 on towmotive.com](03-390-live.jpg) |

Section 08 at 390. Heights 1046 and 1045.2.

| Framer | Live |
| --- | --- |
| ![Section 08 at 390 in Framer](08-390-framer.jpg) | ![Section 08 at 390 on towmotive.com](08-390-live.jpg) |

Section 04 at 810, after the title width fix. Heights 2421 and 2394.47.

| Framer | Live |
| --- | --- |
| ![Section 04 at 810 in Framer](04-810-framer.jpg) | ![Section 04 at 810 on towmotive.com](04-810-live.jpg) |

Section 04 at 390. Heights 1683 and 1849.73. The heading and the intro still run off the right edge.

| Framer | Live |
| --- | --- |
| ![Section 04 at 390 in Framer](04-390-framer.jpg) | ![Section 04 at 390 on towmotive.com](04-390-live.jpg) |

Section 07 at 810. Heights 1429 and 1610.63. Section 07 at 390. Heights 1552 and 1733.86. Both are a vertical list of model rows.

| Framer 810 | Live 810 |
| --- | --- |
| ![Section 07 at 810 in Framer](07-810-framer.jpg) | ![Section 07 at 810 on towmotive.com](07-810-live.jpg) |

| Framer 390 | Live 390 |
| --- | --- |
| ![Section 07 at 390 in Framer](07-390-framer.jpg) | ![Section 07 at 390 on towmotive.com](07-390-live.jpg) |

Section 11 at 810. Heights 956 and 887.56. Section 11 at 390. Heights 1678 and 1540.23. The phone footer stacks the four link columns.

| Framer 810 | Live 810 |
| --- | --- |
| ![Section 11 at 810 in Framer](11-810-framer.jpg) | ![Section 11 at 810 on towmotive.com](11-810-live.jpg) |

| Framer 390 | Live 390 |
| --- | --- |
| ![Section 11 at 390 in Framer](11-390-framer.jpg) | ![Section 11 at 390 on towmotive.com](11-390-live.jpg) |

The remaining Framer shots sit beside this file as `01`, `02`, `05`, `06` and `09`, each with a `-live` crop from the same capture.

## Blockers and known gaps

Text styles were removed on the replica before the new font size and line height were written.

- `text/h2/poppins-56px-700-64-4px-0em-none` (`Y3OAmu_PR`) on `n-000110` (section 03, both widths) and `n-000529` (section 08, both widths).
- `text/body/poppins-17-008px-400-28-0132px-0em-none` (`TXHAZZFKW`) on `n-000112` (section 03, both widths) and `n-000530` (section 08, both widths).

Section 10 is patchable in the script (5 patches at 810, 7 at 390). None of its 13 layers has a capture id in the name, so nothing was written. The empty replicas are `gK6Dy3Vme` (810) and `yYCAV_Mb7` (390).

Worker overrides, written on the replica only:

- 02. The layer named `Columns grid` was set to a vertical stack with gap `24px` on `mYNKrQXNM` and `yvf9X9Yrf`. `Title wrap` was set to width `1fr`. Setting `Hero` to `100%` was rejected, because that layer is the variant root.
- 04. `n-000135` was set to a vertical stack, gap `18px`, width `696px` at 810 and `366px` at 390. One later fix set `n-000154` and `n-000155` to width `1fr` on `VTaODckDy` and `RQPWPvoms`, because the card title was cut at `142.92px`.
- 05. The logo cells have no capture id, so `n-000228` itself was not patched. The layers `n-000228 row 1` and `n-000228 row 2` were put back to a horizontal stack after a 4-column grid crushed the marks. Replicas `NLW6fcLRC` and `bZGEwbz4O`.
- 06. `n-000417` was set to a horizontal stack, width `86px` at 810 and `98px` at 390. One later fix set the 390 width to `1fr`. The label stayed one letter per line.
- 07. `n-000446` was set to a vertical stack, width `696px` at 810 and `366px` at 390. `n-000446/row1`, `row2` and `row3` were set to a vertical stack at width `1fr` on `V2LZQkGa7` and `eqBZiwFHk`.
- 09. The layer named `Features` was set to a 2-column grid on `oEjgxU4m7` and to a vertical stack on `cMk6FnHYX`. The four column layers were set to width `1fr`. No capture id matched, so the 24 patches were not written.
- 11. `n-000595` was set to a 2-column grid, width `696px`, on `ClgIKnJge`. At 390 the same layer stayed a vertical stack, from the patch list, on `Oe8s8NgxH`.

What is still off:

- 01 at 390. Height matches. The links run off the right edge. The phone menu nodes (`n-000005`, `n-000006`, `n-000008` through `n-000011`, `n-000018`, `n-000020` through `n-000034`) are not in the component, so no menu was added. Replicas `KfeMqZPJx` (810) and `BEutemnze` (390).
- 02. The two columns now stack, and the section is about 1000 px too tall. The benefit lines are still one letter per layer. The hero title is still cut. Missing capture ids include `n-000055`, `n-000068`, `n-000079` and the photo frame `n-000063`.
- 04 at 810 is 26.53 px taller than the live section. 04 at 390 is 166.73 px shorter, and the heading `Alle TowMotive producten` is cut.
- 05 at 810 is 257.75 px taller, with the BMW mark touching the right edge. 05 at 390 is 219.13 px shorter and shows four marks. The other four stay in the desktop row and fall outside the frame. Missing ids are `n-000229` through `n-000272` and `n-000282`.
- 06 at 810 is 32.97 px taller, with a third card peeking in from the right. 06 at 390 is 707.3 px taller because the button label is one letter per layer. `n-000293` and `n-000424` were not inserted. `n-000425` was not inserted at 390.
- 07 is 181.63 px shorter at 810 and 181.86 px shorter at 390. The list itself is stacked. The negative sibling spacing is on the desktop variant as well, and it was left.
- 09. The features stack, and the heading runs off the right edge at both widths. At 390 the contact button sits outside the frame.
- 11 is 68.44 px taller at 810 and 137.77 px taller at 390. `n-000592` has no capture id, so the root padding was not written. At 390, `n-000668`, `n-000670` and `n-000672` were missing. `n-000660` was not inserted.

## Changes

Old and new are the values read on the replica. A width that was already the breakpoint width was set when the variant was created, then written again because it was in the list.

### 03 at 810, replica `gORVaha0A`, 12 patches, 29 fields

| Layer | Field | Old | New |
| --- | --- | --- | --- |
| n-000105 | width | 810px | 810px |
| n-000105 | padding | 120px 30px 120px 30px | 80px 45px 80px 45px |
| n-000106 | width | 1140px | 720px |
| n-000106 | padding | 0px | 0px 12px 0px 12px |
| n-000106 | stackAlignment | center | start |
| n-000107 | width | 1188px | 696px |
| n-000107 | gap | 0px | 40px |
| n-000107 | stackDirection | horizontal | vertical |
| n-000108 | width | 594px | 696px |
| n-000108 | padding | 51.21px 40px 51.2px 40px | 0px 12px 0px 12px |
| n-000108 | gap | 48px | 40.01px |
| n-000109 | width | 514px | 672px |
| n-000109 | gap | 40px | 32px |
| n-000110 | fontSize | 56px | 32px |
| n-000110 | lineHeight | 64.4px | 36.8px |
| n-000112 | fontSize | 17.008px | 15.008px |
| n-000112 | lineHeight | 28.0132px | 26.0139px |
| n-000113 | width | 514px | 672px |
| n-000113 | padding | 0px 213.98px 0px 0px | 0px 157.48px 0px 0px |
| n-000113 | stackDirection | vertical | horizontal |
| n-000116 | width | 594px | 696px |
| n-000116 | padding | 0px 40px 0px 40px | 0px 12px 120px 12px |
| n-000117 | width | 514px | 672px |
| n-000118 | width | 514px | 672px |
| n-000118 | height | 550px | 320px |
| n-000119 | width | 449px | 583.89px |
| n-000119 | left | 0px | 98.11px |
| n-000119 | top | 440px | 294.39px |
| n-000119 | height | 160px | 136px |

### 08 at 810, replica `EH968relN`, 12 patches, 30 fields

| Layer | Field | Old | New |
| --- | --- | --- | --- |
| n-000524 | width | 810px | 810px |
| n-000524 | padding | 120px 30px 120px 30px | 80px 45px 80px 45px |
| n-000525 | width | 1140px | 720px |
| n-000525 | padding | 0px | 0px 12px 0px 12px |
| n-000525 | stackAlignment | center | start |
| n-000526 | width | 1188px | 696px |
| n-000526 | gap | 0px | 40px |
| n-000526 | stackDirection | horizontal | vertical |
| n-000527 | width | 594px | 696px |
| n-000527 | padding | 33.02px 40px 33.01px 40px | 0px 12px 0px 12px |
| n-000527 | gap | 48px | 39.99px |
| n-000528 | width | 514px | 672px |
| n-000528 | gap | 40px | 32px |
| n-000529 | fontSize | 56px | 32px |
| n-000529 | lineHeight | 64.4px | 36.8px |
| n-000530 | fontSize | 17.008px | 15.008px |
| n-000530 | lineHeight | 28.0132px | 26.0139px |
| n-000531 | width | 514px | 672px |
| n-000531 | padding | 0px 228.48px 0px 0px | 0px 164.68px 0px 0px |
| n-000531 | gap | 11.99px | 12px |
| n-000531 | stackDirection | vertical | horizontal |
| n-000534 | width | 594px | 696px |
| n-000534 | padding | 0px 40px 0px 40px | 0px 12px 120px 12px |
| n-000535 | width | 514px | 672px |
| n-000536 | width | 514px | 672px |
| n-000536 | height | 550px | 320px |
| n-000537 | width | 449px | 523.11px |
| n-000537 | left | 0px | 158.89px |
| n-000537 | top | 440px | 294.39px |
| n-000537 | height | auto | 136px |

### 03 at 390, replica `ngLtNsop0`, 14 patches, 31 fields

| Layer | Field | Old | New |
| --- | --- | --- | --- |
| n-000105 | width | 390px | 390px |
| n-000105 | padding | 120px 30px 120px 30px | 80px 0px 80px 0px |
| n-000106 | width | 1140px | 390px |
| n-000106 | padding | 0px | 0px 12px 0px 12px |
| n-000106 | stackAlignment | center | start |
| n-000107 | width | 1188px | 366px |
| n-000107 | gap | 0px | 40px |
| n-000107 | stackDirection | horizontal | vertical |
| n-000108 | width | 594px | 366px |
| n-000108 | padding | 51.21px 40px 51.2px 40px | 0px 12px 0px 12px |
| n-000108 | gap | 48px | 40px |
| n-000109 | width | 514px | 342px |
| n-000109 | gap | 40px | 32px |
| n-000110 | fontSize | 56px | 32px |
| n-000110 | lineHeight | 64.4px | 36.8px |
| n-000112 | fontSize | 17.008px | 15.008px |
| n-000112 | lineHeight | 28.0132px | 26.0139px |
| n-000113 | width | 514px | 342px |
| n-000113 | padding | 0px 213.98px 0px 0px | 0px |
| n-000113 | gap | 12px | 11.99px |
| n-000114 | width | auto | 1fr |
| n-000115 | width | auto | 1fr |
| n-000116 | width | 594px | 366px |
| n-000116 | padding | 0px 40px 0px 40px | 0px 12px 120px 12px |
| n-000117 | width | 514px | 342px |
| n-000118 | width | 514px | 342px |
| n-000118 | height | 550px | 320px |
| n-000119 | width | 449px | 352px |
| n-000119 | left | 0px | 0px |
| n-000119 | top | 440px | 294.39px |
| n-000119 | height | 160px | 208px |

`n-000113` padding was sent as `0px 0px 0px 0px` and read back as `0px`.

### 08 at 390, replica `oNyLra1uO`, 14 patches, 31 fields

| Layer | Field | Old | New |
| --- | --- | --- | --- |
| n-000524 | width | 390px | 390px |
| n-000524 | padding | 120px 30px 120px 30px | 80px 0px 80px 0px |
| n-000525 | width | 1140px | 390px |
| n-000525 | padding | 0px | 0px 12px 0px 12px |
| n-000525 | stackAlignment | center | start |
| n-000526 | width | 1188px | 366px |
| n-000526 | gap | 0px | 40px |
| n-000526 | stackDirection | horizontal | vertical |
| n-000527 | width | 594px | 366px |
| n-000527 | padding | 33.02px 40px 33.01px 40px | 0px 12px 0px 12px |
| n-000527 | gap | 48px | 40px |
| n-000528 | width | 514px | 342px |
| n-000528 | gap | 40px | 32px |
| n-000529 | fontSize | 56px | 32px |
| n-000529 | lineHeight | 64.4px | 36.8px |
| n-000530 | fontSize | 17.008px | 15.008px |
| n-000530 | lineHeight | 28.0132px | 26.0139px |
| n-000531 | width | 514px | 342px |
| n-000531 | padding | 0px 228.48px 0px 0px | 0px |
| n-000531 | gap | 11.99px | 12px |
| n-000532 | width | auto | 1fr |
| n-000533 | width | auto | 1fr |
| n-000534 | width | 594px | 366px |
| n-000534 | padding | 0px 40px 0px 40px | 0px 12px 120px 12px |
| n-000535 | width | 514px | 342px |
| n-000536 | width | 514px | 342px |
| n-000536 | height | 550px | 320px |
| n-000537 | width | 449px | 352px |
| n-000537 | left | 0px | 0px |
| n-000537 | top | 440px | 294.39px |
| n-000537 | height | auto | 208px |

`n-000531` padding was sent as `0px 0px 0px 0px` and read back as `0px`.
