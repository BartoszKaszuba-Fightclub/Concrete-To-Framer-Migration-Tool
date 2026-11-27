# Run 2

Framer branch `pastel-vista` (`wu6kdwgi6`), made from plush-ridge (`yx12hw3c9`) at 16:32:22 UTC. [Open the branch](https://framer.com/projects/Enchanting-Whoever--B64kxxljgwceYGrBUPBt-g99uS?branch=wu6kdwgi6). Main and plush-ridge were not written.

Capture and the script: 16:29:05 to 16:29:36 UTC. The script wrote `Database/breakpoints/home`. Those programs pair each 1200 root with the digest file of the same name. Component ids are reassigned on every capture, so that pairing is the wrong section for 03 through 10. The programs that were run are copies in `.scratch/run-2/programs`, rebuilt with `responsive-patch.mjs` pointed at the digest whose root has the same selector. `scripts/` was not edited.

A row is built only when a screenshot was measured after the last edit. Height passes when Framer minus live is within 4 px. Live height is the selector-matched box. For section 05 it is the span of the three roots.

Total so far: 16:29:05 to 16:44:34 UTC. Fourteen rows are not built.

## Results

| Section | Width | Script status | Method | Matched | Applied | Framer | Live | Difference | Result | Screenshot |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 01 TowMotive | 810 | needs-worker | program, then hand | 20 | 11 | 94 | 94 | 0 | pass | 01-810-framer.jpg |
| 01 TowMotive | 390 | needs-worker | not run |  |  |  | 94 |  | not built |  |
| 02 Kenniscentrum en distributeur van premium trekhaken en draagsystemen | 810 | needs-worker | not run |  |  |  | 1376.28 |  | not built |  |
| 02 Kenniscentrum en distributeur van premium trekhaken en draagsystemen | 390 | needs-worker | not run |  |  |  | 1579.88 |  | not built |  |
| 03 Waarom kiest u voor TowMotive? | 810 | patchable | program, then hand | 12 | 10 | 881 | 880.22 | +0.78 | pass | 03-810-framer.jpg |
| 03 Waarom kiest u voor TowMotive? | 390 | patchable | program, then hand | 12 | 12 | 1035 | 1034.42 | +0.58 | pass | 03-390-framer.jpg |
| 04 Alle TowMotive producten | 810 | patchable | not run |  |  |  | 2394.47 |  | not built |  |
| 04 Alle TowMotive producten | 390 | patchable | not run |  |  |  | 1849.73 |  | not built |  |
| 05 Altijd een trekhaak beschikbaar | 810 | needs-worker | not run |  |  |  | 642.25 |  | not built |  |
| 05 Altijd een trekhaak beschikbaar | 390 | needs-worker | not run |  |  |  | 1119.13 |  | not built |  |
| 06 Deze nieuwe modellen hebben nu een trekhaak beschikbaar | 810 | needs-worker | not run |  |  |  | 731.03 |  | not built |  |
| 06 Deze nieuwe modellen hebben nu een trekhaak beschikbaar | 390 | needs-worker | not run |  |  |  | 934.7 |  | not built |  |
| 07 Deze trekhaken zijn binnenkort beschikbaar | 810 | needs-worker | not run |  |  |  | 1610.63 |  | not built |  |
| 07 Deze trekhaken zijn binnenkort beschikbaar | 390 | needs-worker | not run |  |  |  | 1733.86 |  | not built |  |
| 08 Het klant- en productportal van TowMotive | 810 | patchable | program, then hand | 12 | 10 | 891 | 891 | 0 | pass | 08-810-framer.jpg |
| 08 Het klant- en productportal van TowMotive | 390 | patchable | program, then hand | 12 | 12 | 1471 | 1045.2 | +425.8 | fail | 08-390-framer.jpg |
| 09 Uw partner in Trekhaken | 810 | patchable | program, then hand | 41 | 26 | 663 | 581.39 | +81.61 | fail | 09-810-framer.jpg |
| 09 Uw partner in Trekhaken | 390 | needs-worker | not run |  |  |  | 861.41 |  | not built |  |
| 10 Maak direct een account aan. Of neem contact op | 810 | patchable | program | 7 | 5 | 295 | 294.97 | +0.03 | pass | 10-810-framer.jpg |
| 10 Maak direct een account aan. Of neem contact op | 390 | patchable | program | 7 | 7 | 1104 | 401.14 | +702.86 | fail | 10-390-framer.jpg |
| 11 Brieltjenspolder 30 | 810 | needs-worker | not run |  |  |  | 887.56 |  | not built |  |
| 11 Brieltjenspolder 30 | 390 | needs-worker | not run |  |  |  | 1540.23 |  | not built |  |

Times, UTC, from the first command of the row to the screenshot that was measured:

- 01 at 810: 16:33:10 to 16:38:52
- 03 at 810 and 390: 16:37:37 to 16:40:59
- 08 at 810 and 390: 16:39:33 to 16:40:59
- 10 at 810 and 390: 16:42:19 to 16:42:42
- 09 at 810: 16:43:47 to 16:44:28

The other replicas were created at 16:36:49 and left unpatched. Their ids are `sGGRWR_TW` (01 at 390), `tumb0nx5V` and `NakkMnkGm` (02), `Co7abtbTW` and `C2qMATaH5` (04), `NVWEln_Gi` and `FFEr1uAI8` (05), `ouXfFKT_y` and `IMsGXyfd7` (06), `lhTFie09g` and `tbVRi_orc` (07), `MTOhejQDm` (09 at 390), `MoueAOjwy` and `ZO9ABiMQf` (11).

## Error types

`fontSize` on a frame. Section 01 at 810. The walk stored the wrapping frame for `n-000036`, `n-000038` and `n-000040`. Framer refused the font size. The later copies map that id to the inner text node when the frame has one text child.

Button labels drawn as one letter per line. Sections 08 at 390, 10 at 390, and 09 at 810 before the hand edit. The label is a stack of characters. A narrow width or a vertical stack turns the word into a column and adds hundreds of pixels.

Phone text cut off on the right. Section 03 at 390. The height is inside 4 px. The heading, the intro, the buttons and the card are still clipped. That clip was not fixed.

## Bugs

The script's digest pairing. Repro: 1200 `cmp-036.json` is root `n-000105`, selector `html > body > div:nth-of-type(3) > main > div:nth-of-type(1)`, y 1005, height 790. The 810 file of the same name is root `n-000543`, y 8779, height 581. The same selector at 810 is `n-000105` in `cmp-034.json`. The copies call `responsive-patch.mjs` with that digest. `scripts/digest/breakpoints.mjs` was not changed.

Width as a number. Repro: `createVariant` with `width: 810` returned `Invalid value { width: 810 }. Expected a CSS size.` and the new variant overlapped the primary. The 01 tablet variant was then set to `810px`. Every later create call uses `"810px"` or `"390px"`.

A plan leaf that is a frame in Framer. Repro: `n-000118` on section 03 is named `n-000118 Portal image` and stayed at height `550px`. The patch asked for `320px`. The walk skipped it because the plan kind is `leaf` and the node is a frame. Writing `320px` brought section 03 at 810 from 1111 to 881, and section 08 at 810 from 1121 to 891. The same write was applied to `n-000536`.

## What was not done

Sections 02, 04, 05, 06, 07 and 11 at both widths, section 01 at 390, and section 09 at 390. The replicas exist. The patch programs were not run, so there is no measurement and no screenshot.

The tablet nav passes the height check. The live bar is a logo, an account icon and a menu icon. The replica has the logo and the account icon. The menu icon is not in the component, and a replica cannot gain a layer. It was not added.

Section 09 at 810 is 81.61 px taller than the live section after the contact button was put back on one line. That gap was left.

Section 08 at 390 and section 10 at 390 were left with the letter-stacked buttons. A search for a layer named `n-000590` or `n-000591` found nothing, because those plan ids are not the layer names.
