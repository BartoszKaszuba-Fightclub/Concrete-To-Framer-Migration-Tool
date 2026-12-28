# Result 03: Machines die het verschil maken
Status: done
Started: 2026-12-28 16:16 CET
Finished: 2026-12-28 16:25 CET
Component: Machines die het verschil maken (e1rsZqvPh), in Templates (Q8XlADnen)
Primary variant: Ty10mb3rZ
Components:
- Machine Card (toVrR46yh) folder Cards. Properties: Title (string, wYzIG2rYa), Body text (string, XY2S9AXtZ), Button label (string, lQfwNJv_k), Link (link, tZPP1jHfd), Image (image, JmFwh0Pcl)
- Template instances: Machine Card x3 (KpTowm6re, KtG0MaXrC, ve6LYU5Fs), each with its own Title, Body text, Button label, Link and Image values
- Yellow Button (MN7lvXPFw, owner brief 02) placed inside Machine Card, label bound to Button label
Child branch: none (writes stayed on p3tz0jyj7)
Last step: 7
Layers: 19 native, 0 code
Missing:
- Yellow Button label and button widths are 14 px narrower than the source (199.16 vs 213.36 px on card 1). The owner's component: not edited here.
- Heading h2 "Machines die het verschil maken" looks lighter in the compare image than the source. Weight 700 was not checked against the built text style (sevG3Uuay). Not fixed.
- Alt text: altText is a plain layer property, so only card 1 carries its captured alt ("CAT graafmachine middelgroot"). Cards 2 and 3 keep the card 1 alt. Their captured alts are "BRM00761.webp" and "CAT D5 Middelgrote bulldozer Malaga 2".
- Yellow Button (brief 02) has a leftover string variable "Link" (xCY1ysbjL) that its link does not use. Owner's component: not edited here.
Plan lines:
- Plan: n-000408 padding 260.22px top -> bottom-anchored content (height 450px, distribution end) because card 2 (cmp-046) title sits at 232.33 px from the card top, not 260.22.
- Plan: n-000402 (unpainted card root, 372 px) kept as a transparent 372 px frame with 12 px side padding, because the Cards row places 372 px instances and the painted child is 348 px. The plan had skipped it.
- Plan: n-000396 title row and n-000401 card row kept at 1116 px inside the 1092 px content, as the plan says (negative margins in the source).
Checks:
- Height: 818.05 vs 818 (Bounds 1020 to 1838). Difference 0.05 px.
- Typography: n-000398 heading weight to check (see Missing). Body and title text styles matched the run in the boxes: n-000400 3 lines, n-000410 2 lines (card 1), 3 lines (card 2), 2 lines (card 3); titles 1 line.
- Spacing: card text and button y offsets match the source within 0.1 px (title 260.18 vs 260.22; body 308.18 vs 308.22; button 380 vs 380). Card x positions 162, 534, 906 match the source.
- Colour: section band fill set to color/rgba-11-11-11-1 (n-000294 fill). Card text colour color/rgba-254-254-254-1. No other differences.
- Text wrapping: line counts match the plan for every text node (n-000398 2, n-000400 3, n-000409 1, n-000410 2 or 3).
- Overflow: n-000396 and n-000401 are 1116 px inside a 1092 px content box, as in the source, not clipped.
- Clipping: Photo n-000403 clips (radius 12 px, overflow clip) as in the source.
Measure: preview https://enchanting-whoever-200188--2026-12-28-1551-zeppelin-c-p3tz0jyj7.framer.app/agent-preview, preview 03 instance. Compare image: /tmp/claude-1000/s/515602139429/scratchpad/builds/p1-zeppelin-cat-2/w03/03-framer-compare.png
