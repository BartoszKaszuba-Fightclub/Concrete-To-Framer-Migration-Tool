# Result 04: Alle TowMotive producten
Status: done
Started: 2026-12-28 15:56:26 CET
Finished: 2026-12-28 16:02:19 CET
Component: Alle TowMotive producten (li5fMeDvS), folder Templates
Primary variant: WIqRq_VNd
Components:
- Link Arrow Button (j6_KQv7Yd) folder Buttons. Properties: link (link, fCnrHSvkx)
- Product Card (Tj9FKMSO0) folder Cards. Properties: title (string, J1cDzebJB), link (link, YlBcRz8KR), image (responsiveimage, XzQrWVEyT)
Preview instance: preview 04 (MUDgdJIQP) on /agent-preview, width 1440
Branch: 2026-12-28-1551-towmotive-1 (utza7ip51). No child branch.
Last step: 7
Layers: 17 native, 0 code (template and components; the 6 card instances and preview instance not counted)
Missing:
- Link Arrow Button: no label property. Its look is an icon only (cmp-002 to cmp-007 have an empty label), so the brief's label property was not made.
- Product Card title font: brief named text/link/poppins-16px-400-24px-0em-none-2. Digest gives the title as h5 28px, weight 700 (strong inside it 900, rendered lighter on the live site). Used text/h5/poppins-28px-700-32px-0em-none (mPMSXp8pj).
- Product Card colours: brief named text colour rgba-33-37-41 and root border rgba-33-37-41. Digest gives title colour white (rgb 255,255,255) over the photo and no border (border 0px). Used white (Ezz9htQIS), no border, card fill white (Ezz9htQIS) under the photo.
- Product Card wrapper: a frame "Title n-000141 wrapper" (254.66px wide, bottom padding 8px) was added around the title, because the title sits 8px above the card bottom on the live site. The plan's text column is skipped; this wrapper is the same element.
- Link Arrow Button root frame fill set to none (transparent). Without it a white square shows behind the icon.
- Template text n-000130: opacity 0.6 set (digest layout.opacity 0.6; the live paragraph is grey).
- Card photo default: first occurrence (Trekhaak Visual.png) set as the Image variable default. Other five photos are set on their instances.
- Images uploaded: Trekhaak_Visual.png, Elektrisch_wegdraaibare_trekhaken.webp, kabelsets.webp, stappenplan-foto-6-optie4.jpg, Dakdragers_visual.png, Bagagebox_Visual.png (from Database/digest/nesting/towmotive/1440/default/assets/).
Plan: n-000131 padding 0px 8px 0px 8px -> 0px because the grid n-000135 is 1124px wide, same as its parent; 8px would push the grid 16px outside its box, as the plan note says.
Plan: card instances n-000136..n-000201 width 374.66px -> 358.66px inside grid columns of 374.66px, centred (gridItemHorizontalAlignment center), because the source card (n-000137) is 358.66px wide and sits 8px in from its cell.
Plan: card title n-000143 width 154.41px hug -> auto with maxWidth 254.66px, distribution space-between with no gap; the source title column varies per card (Elektrisch wraps at 254.66px, Kabelsets is 142.92px), and the button is pinned to the right edge (x 270.67 from card inner left) in all six sources.
Plan: Product Card title wrapper width 254.66px (not auto): auto collapsed to 19px and wrapped each letter.
Custom code: none.
Checks:
- Height: 1172.11 vs 1172.11 (Bounds 1795.09 to 2967.2, height 1172.11)
- Typography: title n-000129 and text n-000130 line counts match (2 and 7). Card title n-000143 line counts match the source for all six cards (1, 3, 1, 1, 1, 1). Framer glyph widths are within 0 to 6px of the source (Fietsendragers 217.83 vs 217.81; Kabelsets 142.92 vs 142.92).
- Spacing: Content x 158, Row y 128 and Cards y 376.11 match the source; card x 165.84 vs source 166.02 (0.2px); button x 460.84 vs 460.67 (0.17px).
- Colour: n-000130 paragraph opacity 0.6 added; card title white vs source white.
- Text wrapping: none (after the title width fix; before it, n-000143 wrapped to 2 lines for Trekhaken and 5 lines for Elektrisch).
- Overflow: linter reports "Text contrast against its background is too low" on the card title (white on white). False positive: the linter does not sample the photo under the 40% overlay. Visual compare shows readable text.
- Clipping: none (card has overflow clip; photo and overlay stay inside the 16px radius).
