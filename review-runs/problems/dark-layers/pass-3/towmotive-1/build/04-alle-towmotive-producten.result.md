# Result 04: Alle TowMotive producten
Status: done
Started: 2026-12-29 13:09 CET
Finished: 2026-12-29 13:15 CET
Component: Alle TowMotive producten (zBtBzHk_t)
Primary variant: zBtBzHk_t
Components:
- Arrow Button (fdfViPiMa) folder Buttons. Properties: link (link, bound to the frame)
- Product Card (XTzlat8ZA) folder Cards. Properties: title (string, HImV2e305), image (image, NGvaNpkEW), link (link, kxElR7M2X)
Last step: 7
Layers: 17 native, 0 code (plus 6 Product Card instances in the grid, and the preview 04 instance on the preview page)
Missing:
- Product Card title weight: the brief says 900; the digest runs in the cards are 700. Built 700 (text/h5/poppins-28px-700-32px-0em-none, HgHvLGqcD). Re-check the brief if 900 was intended.
- Card link moved: the digest puts the link on the arrow only. The link now sits on the whole card frame (property link), and the arrow instance has no link of its own, so no link is nested in a link.
- Product Card title wrapper added: "Title wrapper n-000143" (254.66 px, 8 px bottom padding), needed for the bottom alignment the source shows.
- Arrow Button font: no text layer; the arrow's svg colours are literal (#E30613 and white), per SVG.md.
- Card title width differs per instance (text wraps to 1 to 3 lines, as in the source).
Plan: n-000143 width 155px -> 254.66px because the Elektrisch title box in the source is 254.66 px wide and 3 lines (cmp-044 n-000156); the title is bottom-aligned with an 8 px gap below it, and the card is a fixed 320 px high.
Plan: n-000137 height auto -> 320px because the source card is 320 px high with overflow clipped (every instance in cmp-039 is 320 px high).
Checks:
- Height: 1172.11 vs 1172.11 (0 px difference)
- Typography: n-000143 (Product Card title) weight 700 vs brief 900, see Missing; all other nodes match the run (checked against the boxes file and the compare image)
- Spacing: none (line counts match: n-000129 2 lines, n-000130 7 lines, n-000143 1 to 3 lines by instance)
- Colour: none (colour styles via tokens: fills xhIBLufqj, N8OiTHLBD; text JCVLtouqT, xhIBLufqj)
- Text wrapping: none (Elektrisch card title 3 lines, matching source)
- Overflow: none
- Clipping: none (card and photo overflow clip, radius 16 px and 5 px)
- Preview: preview 04 instance on the agent preview page (yoIGgs_R8), URL https://enchanting-whoever-200188--2026-12-29-1304-towmotive--um6tvr76u.framer.app/agent-preview
- Child branch: none (no branchChange reported)
