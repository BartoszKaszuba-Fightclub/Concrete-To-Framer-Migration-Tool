# Result 03: Machines die het verschil maken
Status: done
Started: 2026-12-28 17:17 CET
Finished: 2026-12-28 (after the branch preview publish, version 1f30a7ff6)
Component: Machines die het verschil maken (M4NQB2bZD), in Templates (folder ref entity-ref-M4NQB2bZD)
Primary variant: M4NQB2bZD (no variants)
Components:
- Card (ZQxfwcDkw) from brief 02, folder Cards. Used as instance x3 in Cards n-000401 (lcARJs8mG). Properties set: title, text, image (with alt), buttonLabel, link
Last step: 7
Child branch: none reported
Preview: https://enchanting-whoever-200188--2026-12-28-1711-zeppelin-c-p2omiv1zq.framer.app/agent-preview, instance "preview 03" (YFnI7urds) on page YebK7VH0m, width 1440
Layers: all native (frames, text, instances); code 0 (Custom code: none)
Plans: review-runs/builds/2026-12-28-1711-zeppelin-cat-1/plans/plan-clip-02.json
Build root: n-000395 (y 1020 to 1678 in the source, plus 160px bottom padding to Bounds end 1838)
Missing:
- Band background rgb(11,11,11) (colour style Ui_AvPfWX) is not on the template. It comes from section n-000294, outside build root n-000395. The assembly phase must place it on the band. Until then the linter reports low contrast on the white text.
- Card visual does not match the source. Compare (03-framer-compare.png): the owner's Card (ZQxfwcDkw) renders its title in uppercase and clips it ("GRAAFMACHI"); the body text and the button do not show; its photo block is 600px high where the source card is 450px. This is brief 02's component and was not changed.
- Card title font weight: inherited from brief 02's Card (ZType-Cn weight not applied, see result 02).
- Card link: the source card has no href of its own; the only link is the button. The card's link property was set to the button href (the same decision as brief 02). Needs a decision.
- Card text: the source body text is 2 lines in each card; the Framer card text reads 1 line.
- Card buttonLabel: an extra property of the owner's Card, set to the button label of each card.
- Card 3 image: digest asset DEF_Header_beeld.webp (asset.0008) is used as the source of the bulldozer photo, as in the digest.
Checks:
- Height: 818.05 vs 818 (Bounds 1020 to 1838; preview 03 measured at y 1020)
- Typography: title n-000398 uses text/h2/ztype-cn-64px-700-64px-0em-uppercase (oD83S8Qg7); intro n-000400 uses text/body/ztypevar-18px-400-27-9px-0em-none (G7laJJtQJ). Both match the source sizes. Card title and text come from the owner's Card; see Missing.
- Spacing: Title n-000397 x 162, Intro n-000399 x 720, Cards n-000401 y 208.05 relative to the template top, all as in the plan. Cards at x 162, 534, 906 (pitch 372), as in the source.
- Colour: title and intro use colour style xls0H5cSq (rgb 254,254,254), as in the source. Band colour not on the template; see Missing.
- Text wrapping: Title n-000398 2 lines (source 2); Text n-000400 3 lines (source 3); card text n-000315 1 line (source 2); see Missing.
- Overflow: Content n-000395 (1092 wide) holds Row n-000396 and Cards n-000401 (1116 wide), overflow visible, as in the source (children reach 12px outside).
- Clipping: none on the template; the owner's Card clips its own content (as its own look).
