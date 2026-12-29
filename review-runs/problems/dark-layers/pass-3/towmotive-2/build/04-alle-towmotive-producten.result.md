# Result 04: Alle TowMotive producten
Status: done
Started: 2026-12-29 13:24:22 CET
Finished: 2026-12-29 13:30:33 CET
Component: Alle TowMotive producten (PH2BNUmDA)
Primary variant: PH2BNUmDA
Components:
- Arrow Button (pOgpDnOCy) folder Buttons (GDUtv1iCY). Properties: Link (link, wXMiVErkr). Arrow svg fixed inside (pxNsowpTh).
- Product Card (aH9Jleq9p) folder Cards (tgo7kxjjE). Properties: Title (string, riVJOHnLN), Image (image, cH8S3Qlty), Arrow link (link, zg47mT2Zd). Arrow Button instance inside (UyClXAV0s).
Last step: 7
Layers: all native (0 code). Template instances: 6 Product Card, 1 Arrow Button per card.
Missing:
- Arrow Button has a stray string variable "Link" (nXzNXPgNo). It was created by mistake before the link variable (wXMiVErkr) was added. Its type was not changed or removed, and it is unused.
- Product Card has no card-level link property. The digest has no card-level anchor (only the arrow href per card), so the brief's "link (card href)" was not created.
- Arrow svg SVGNode reports fill rgba(0,0,0,1) by default. Its markup sets the literal colours (#E30613, white), so no colour style is applied to the node.
- Template section is transparent (as in source). Linter warns "component variants should have an opaque background"; not changed.
- Linter warns about white title on white card (title at Product Card). The photo is bound through the image variable and the linter does not treat it as background. The compare image shows the photo behind the title.
Plan: n-000137 (Card) plan distribution space-between, alignment start, padding 256px top -> vertical stack, distribution end, padding 0 24 32 24, height 320px, because the source title bottom sits 32px above the card bottom for every card (1-line 256px top, 3-line 192px top). The arrow is absolute at left 294.65px, top 256px.
Plan: n-000138 Card title width 155px -> 270.65px, because 155px wraps Elektrisch wegdraaibare trekhaken to 4 lines (source 3). Other titles then stay 1 line.
Plan: n-000136 card instance width 374.66px -> 358.66px centred in the 374.66px grid column (gridItemHorizontalAlignment center), because the source visible card is 358.66px inset 8px in each cell.
Checks:
- Height: 1172.11 vs 1172 (diff 0.11px, within 4px)
- Typography: none (title h2 2 lines, paragraph 7 lines, card titles 1/3/1/1/1/1 lines match the source)
- Spacing: none beyond the Plan lines above
- Colour: none checked by value; the compare image matches colours visually
- Text wrapping: none (card title, paragraph and heading line counts match the source)
- Overflow: none
- Clipping: none (card clips to 16px radius, as in source)
