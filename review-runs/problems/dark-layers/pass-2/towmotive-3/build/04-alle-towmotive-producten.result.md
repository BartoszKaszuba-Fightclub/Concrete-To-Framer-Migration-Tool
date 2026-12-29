# Result 04: Alle TowMotive producten
Status: done
Started: 2026-12-29 12:46 CET
Finished: 2026-12-29 12:53 CET
Component: Alle TowMotive producten (Git8IeNsj), in Templates
Primary variant: Git8IeNsj
Components:
- Link Button (gfgGtc6sg) folder Buttons. Properties: link (link, doN33b9md)
- Product Card (dR47RRciH) folder Cards. Properties: heading (string, Hne3Zino1), image (image, btwjgByFg), link (link, uf5lFFSAy)
Last step: 7
Layers: 24 native (Link Button 2, Product Card 7 including its arrow instance, template 15 including its 6 card instances), 0 code
Missing:
- Button label (text) not created: the six button digests (cmp-002 to cmp-007) have an empty label, so no property was created.
- Card text (text) not created: the six card digests (cmp-043 to cmp-048) have no body text; the only text is the heading.
- Product Card look differs from the brief: the brief says fill transparent, border rgb(33,37,41), radius 0. Digest n-000137 has fill rgb(255,255,255), radius 16px, border width 0px (colour rgba(0,0,0,0.176)). Built per the digest. The brief's values match the unpainted root n-000136, not the visible card.
- Link Button: the SVG node cannot take a fill (Framer rejects it); its default black fill is not painted. The colours are in the markup (#E30613 and white).
- Opened an extra Framer session (0O8For) at the start by mistake. Not used.
Plan:
- n-000136 (skip, unpainted root) kept as the Product Card root, 374.66 x 320, padding 0 8px, because the grid cell is 374.66 and the card sits 8px in from each side.
- n-000143 width 155px -> 1fr, with a bottom-8px wrapper and a 16px gap to the button, because cmp-044's title wraps at 254.66px to 3 lines and the card is bottom-aligned (title and button end at y 296).
- Card height 320px fixed (plan auto) for the same reason: cmp-044 wraps to 3 lines.
- n-000129 text 448px inside a 472px wrapper (border box 471.66), so the heading wraps to 2 lines; n-000130 text 637px inside a 661px wrapper (box 660.33).
Checks:
- Height: 1172.11 vs 1172.11 (difference 0)
- Typography: n-000144 (card title run) built at text/body/poppins-28px-900-32px-0em-none, the digest value 900. The live crop looks lighter; kept the digest value, not checked against a second source.
- Spacing: none beyond the Plan lines above.
- Colour: none. The fills, the arrow and the overlay match the digest.
- Text wrapping: n-000129 2 lines (source 2); n-000130 7 lines (source 7); card titles 1, 3, 1, 1, 1, 1 lines (source per digest).
- Overflow: none.
- Clipping: none (photos and cards clip at their radius).
- Linter: white card title on white card background (photo not sampled) "contrast too low" warning, expected because the photo is an image fill.
