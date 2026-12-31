# Build report
Project: Enchanting Whoever
Branch: zeppelin-cat-1440 (utl9dhi26)
Page: Zeppelin Cat | De officiële Caterpillar dealer van Nederland
Breakpoint: 1440 x 8600
Custom code: none
Templates: 10 of 10
Missing:
- 01 Zeppelin CAT: Font Awesome 6 Sharp is not in the project. Nav chevron glyphs n-000066, n-000111, n-000144, n-000183, n-000211, n-000235, n-000253, n-000269 were not drawn. clip-01 typography.0002 stored fontWeight 400 vs 758. Nav labels stored fontWeight 400 vs 700.
- 02 Voorraadactie: Yellow Button and hero title stored fontWeight 400 vs 758 and 668. n-000379 wraps 5 lines vs 4. Plan padding on n-000313 changed so later slides fit.
- 03 Machines die het verschil maken: title n-000398 and card titles stored fontWeight 400 vs 700. Yellow Button labels stored 400 vs 758, so buttons are narrower than the source. Card 2 and card 3 image alts are not bindable per instance.
- 04 Duurzame oplossingen: n-000445 and n-000456 stored fontWeight 400 vs 700. n-000438 overflowX hidden was rejected.
- 05 Meer inzicht: n-000501 stored fontWeight 400 vs 668. n-000487 overflowX hidden was rejected. Second body paragraph n-000504 is not a property.
- 06 Wat vraagt uw bouwplaats: SVG sprite icons n-000529, n-000537, n-000545, n-000553 do not draw. n-000517 stored fontWeight 400 vs 668. Card titles stored 400 vs 700.
- 07 Samen vooruit: n-000570 stored fontWeight 400 vs 668. Wrap point differs: source breaks after WERKEN, published breaks after BIJ.
- 08 Meer dan machines alleen: n-000579 stored fontWeight 400 vs 700. Wrap point differs: source breaks after DAN, published breaks after MACHINES.
- 09 Uw Bouwplaats: n-000600 stored fontWeight 400 vs 700. n-000606 stored 400 vs 758. n-000591 overflowX hidden was rejected.
- 10 Zeppelin Equipment: Font Awesome 6 Brands glyphs n-000819, n-000822, n-000825 are not drawn. Six column headings stay unlinked (#collapse anchors). n-000732 and n-000791 use fill avClKPYsc for a one-sided border. Column headings stored fontWeight 400 vs 600.
- Assembly: consent.json has dialog null and button null, so no dialog and no widget.
- Assembly: template primaries already hold the band fills from n-000294 and n-000558, so no wrap frames.
- Assembly: preview.mjs --page boxes. Every instance y and height differs from brief Bounds by at most 0.53px. No placement fix.
- Assembly: compare parts show the same bands, photos, and colours. Nav chevrons, icon-card SVGs, and footer social glyphs are absent, as the result files record. Headings in 07 and 08 wrap at a different word because stored weight is 400.
Scorecard:
| Metric | Status | Evidence |
| --- | --- | --- |
| M1 Total generation time | met | 30 minutes, Prompt 2026-12-31 14:49 CET to Finished 2026-12-31 15:19 CET, run.md |
| M2 Native component percentage | met | 100%. Result files sum to 448 native layers and 0 code. Page augiA20Il adds breakpoint WQLkyLRf1 and 10 ComponentInstanceNodes, all native. tree.serialize of Home: WebPageNode 1, FrameNode 1, ComponentInstanceNode 10, code 0. |
| M3 Font family | not met | run.md Notes: Font Awesome 6 Pro, Font Awesome 6 Sharp, Font Awesome 6 Brands, and Univers Condensed stored Inter. Result 01, 06, and 10: those glyphs were not drawn. ZTypeVar and ZType-Cn stayed on the other runs. |
| M4 Font size | met | Typography checks in all 10 result files: size matches the run. |
| M5 Font weight | not met | 01 n-000055 400 vs 758, nav 400 vs 700. 02 n-000314 400 vs 668, n-000318 400 vs 758. 03 n-000398 400 vs 700. 04 n-000445 400 vs 700. 05 n-000501 400 vs 668. 06 n-000517 400 vs 668. 07 n-000570 400 vs 668. 08 n-000579 400 vs 700. 09 n-000600 400 vs 700. 10 column headings 400 vs 600. run.md: ZTypeVar and ZType-Cn store weight 400 only. |
| M6 Line-height | met | Typography checks in all 10 result files: line-height matches the run. |
| M7 Letter-spacing | met | Typography checks in all 10 result files: letter-spacing matches the run. |
| M8 Padding | not met | 02 n-000313 padding 40px vs plan 358.11px 504.69px 40px 40px. 03 n-000408 padding 0px 32px 24px 32px vs plan 260.22px 32px 24px 32px. 10 n-000739 padding 24px 173.23px 0px 0px vs plan 0px 173.23px 0px 0px. |
| M9 Margin | not checked | No result file records a margin measurement. |
| M10 Gap | not met | 01 n-000011 gap 0px vs plan 2.67px. 03 n-000401 gap 24px vs plan 0px. 09 n-000598 gap 0px vs plan 24px. Other result files Spacing: none or gap matches the plan. |
| M11 Text colour | met | Colour checks in result files 01 to 09: none. Result 10: text colours match. |
| M12 Fill colour | not met | 01 to 09 Colour: none. 10 n-000732 and n-000791 fill rgb(59, 59, 59) vs source transparent. |
| M13 Border colour | not met | 10 records borderTop 1px solid rgb(59, 59, 59) on n-000732 and n-000791. Those rules were painted as fills. |
| M14 Unintended overflow | met | Overflow: none in results 01, 02, 04 to 10. Result 03: Row n-000396 and Cards n-000401 are 1116px inside Content n-000395 1092px, as in the source. Compare parts 1 to 6 show no extra overflow. |
| M15 Unintended clipping | met | Clipping: none in results 01, 02, 04 to 10. Result 03: Photo n-000403 clips at radius 12px, as in the source. Compare parts 1 to 6 show buttons and last lines inside the bands. |
| M16 Unintended overlap | met | Overlay Zeppelin CAT dH8TtTUoE sits on the hero at y 0 on purpose, Bounds y 0 to 108. Compare parts 1 to 6 show no other overlap. page-boxes.json. |
| M17 Text wrapping | not met | 02 n-000379 5 lines vs 4. 07 n-000570 wrap point differs. 08 n-000579 wrap point differs, confirmed on page-framer-compare-part5.png. |
| M18 Stacking | met | Assemble step 4 page-boxes.json. Overlay dH8TtTUoE y 0 h 107.98. Voorraadactie e1j0GIAcx y 0 h 1020. Machines jUiXDGzQC y 1020 h 818.05. Duurzame dZBtaRaLl y 1838.05 h 1685.22. Inzicht xGXFw4MuY y 3523.27 h 784.09. Vandaag R6Kk0E5r8 y 4307.36 h 1142. Samen b3ygA_nlF y 5449.36 h 944. Machines alleen hahQbIlMG y 6393.36 h 563.17. Oplossing f59iszEON y 6956.53 h 657.63. Footer kmoo3eh0C y 7614.16 h 986.02. Breakpoint WQLkyLRf1 1440 x 8600. Every difference is at most 0.53px. |
