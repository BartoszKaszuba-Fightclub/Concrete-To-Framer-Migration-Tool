# Result 04: Alle TowMotive producten
Status: done
Started: 2026-12-28 17:32 CET
Finished: 2026-12-28 17:38 CET
Component: Alle TowMotive producten (Qie31JyGH), folder Templates
Primary variant: Qie31JyGH
Components:
- Text Link Button (VTPjyr6ZZ) folder Buttons. Properties: label (string, var PquDTp5_F, not exposed), link (link, $control__rTE72lkf2)
- Product Card (uv6n73t2i) folder Cards. Properties: image ($control__SvvwpHn4l, responsiveimage), title ($control__dregCysOE, string), link ($control__Z2CzIOm6f, link)
- Instances in template grid: Card Trekhaken kUJxxuqLm, Card Elektrisch wegdraaibare trekhaken bA0Q7ASzI, Card Kabelsets F75D24Hx_, Card Fietsendragers BvG3q7sby, Card Dakdragers gf1Ht1Sw_, Card Bagageboxen O7uBsi0AK
- Preview instance on /agent-preview: preview 04 (DPtsdY6Jm), kept for assemble
Branch: 2026-12-28-1711-towmotive-2 (ikf88j3m2). No child branch. Preview: https://enchanting-whoever-200188--2026-12-28-1711-towmotive--ikf88j3m2.framer.app
Last step: 7
Layers: 0 code, all native
Missing:
- Brief look of Product Card does not match the painted card. The brief's transparent fill and 16 px font come from the unpainted wrapper n-000136. The painted card n-000137 has a white fill (colour white), a 16 px radius, and white h5 titles (text/h5/poppins-28px-700-32px-0em-none). Built to the painted card. Brief to be corrected.
- Text Link Button label: all six sources (cmp-002 to cmp-007) have empty label text; the visible part is the 40 px red arrow svg. The label variable exists but no text layer is bound and it is not a control.
- Product Card link sits on the card root, so the whole card is clickable. In the source only the arrow `a` (n-000147 and others) carries the href. The arrow instance inside the card has no link of its own, to avoid nested links.
- Dakdragers_visual.png is 20,611,791 bytes, over the 20 MB upload limit. Uploaded a resized copy: 1400 x 1400 PNG (3,442,470 bytes) from the 3500 x 3500 source, at Database-independent scratch path /tmp/claude-1000/s/515602139429/scratchpad/builds/p2-towmotive-2/w04/img/Dakdragers_visual-1400.png. Framer image asset: https://framerusercontent.com/images/sY2qVbhsRWjQ0mXiDyVIQnSAuVY.png
- Linter: white title on white root background (Product Card n-000137 root fill). The photo covers it at runtime; no visual defect on the compare.
Plan: n-000135 instance width 374.66 -> 358.66 because the painted card is 358.66 wide and sits 8 px inset in its 374.66 cell (centred).
Plan: n-000131 padding 0 8 -> none because the centred card already gives the 8 px inset.
Plan: n-000143 Card title width 155 -> 254.66 because the source wraps Elektrisch wegdraaibare trekhaken to 3 lines at 254.66 px and other titles run longer than 155 px.
Plan: n-000137 button in stack with gap 116.24 -> absolute at left 294.65 top 256 because the source pins the arrow at x 294.65 for every card.
Checks:
- Height: 1172.11 vs 1172 (difference 0.11 px, within 4 px)
- Typography: none (h2 and p presets match; card titles use text/h5 preset)
- Spacing: none after fixes
- Colour: none (paragraph wrapper n-000130 opacity 0.6 applied, matching the source)
- Text wrapping: none (h2 2 lines, paragraph 7 lines, card titles as in source)
- Overflow: none
- Clipping: none (card root overflow clip, radius 16 px)
