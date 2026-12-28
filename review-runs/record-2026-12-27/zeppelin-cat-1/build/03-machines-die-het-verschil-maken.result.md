# Result 03: Machines die het verschil maken
Status: done
Started: 2026-12-27 21:48 CET
Finished: 2026-12-27 21:52 CET
Component: Machines die het verschil maken (gCTvDzHsN), folder Templates
Primary variant: gCTvDzHsN (the component's root frame is cw_zgLy0P)
Components:
- Yellow Button (xzxCGEM5f) folder Buttons. Properties: Label (string, SaQcR6XFl), Link (link, pVYxTLEJS)
- Machine Card (CwRb2aOHP) folder Cards. Properties: Image (image, rsvZ4nJbW), Title (string, B8HrfTu0y), Text (string, Y3wP9dYGf), Button label (string, ICdv4WGmO), Link (link, hRwFc0oX3)
Last step: 7
Layers: 20 native, 0 code
Branch: jlzwhjumr (no child branch written)
Preview: https://enchanting-whoever-200188--2026-12-27-record-zeppelin-jlzwhjumr.framer.app/agent-preview (instance "preview 03", Rw5yUO8hk, width 1440, on page iLVdMT05_)
Missing:
- Yellow Button label: source ZType-Cn 20px weight 758. The project has ZType-Cn at weight 400 only and no matching text style, so the label is set to ZType-Cn 20px 400. Rendered buttons are narrower than the source: 199.16 vs 213.36 (card 1), 163.25 vs 176.17 (card 2), 164.77 vs 176.97 (card 3).
- Title n-000398 (h2): source ZType-Cn 64px weight 700, uppercase. Stored weight 400 only. ZType-CnBold (700) exists as a separate family and is not used (setup decision). Rendered lighter than the source.
- Machine Card title n-000409: source ZTypeVar 32px weight 700. ZTypeVar is stored at weight 400 only. Rendered 400.
- Machine Card content n-000408: source background-image linear-gradient(rgba(0,0,0,0) → rgba(0,0,0,0.525) → rgba(0,0,0,0.7)) is not set. The tree API has no gradient fill, so the photos are lighter than the source and the card text has low contrast (linter warnings on Machine Card title and text).
- Machine Card image alt: the image layer carries the first card's alt ("CAT graafmachine middelgroot"). The alt of cards 2 and 3 is not set per instance: the alt is not a bindable property here. Card 2 alt in the digest is "BRM00761.webp", card 3 is "CAT D5 Middelgrote bulldozer Malaga 2".
- Brief Contains: no intro paragraph is listed, but the source has one (Text n-000400, "Deze CAT machines worden veel ingezet..."). Built from the plan as a layer under Intro n-000399.
- Brief properties: the brief lists image, title, button label and link. Body text (digest n-000410) also differs per card, so it is a property too (Text).
- Template band fill: section n-000294 paints rgb(11, 11, 11), which is color/rgba-11-11-11-1 (VamceNPLA). It is set on the template root. The linter still reports low contrast in the light canvas theme; the published preview is the real result.
Plan lines:
- Plan: n-000408 padding 260.22px top -> content bottom-anchored (height 450px, distribution end, padding 0 32px 24px) because card 2 has a 3-line body; the source keeps the button 24px above the card bottom and moves the title up 27.9px.
- Plan: n-000402 skip (unpainted root) -> kept as the Machine Card root, 372px wide, padding 0 12px, because the cards row places each card at 372px and the photo at 348px.
- Plan: n-000411 Intro frame (padding 8px 20px) -> padding on the Yellow Button root (same box, one layer less).
- Plan: n-000403 photo height auto -> fixed 450px with overflow clip, because card 2's content would otherwise grow the card to 477.94px.
Checks:
- Height: template 818 (preview 03 measured 818) vs Bounds 818. Content n-000395 658.05 vs 658.
- Typography: n-000398, n-000409 and the Yellow Button label (weight only; see Missing).
- Spacing: none beyond 0.05px. Title y 260.18 vs 260.22; body 280.28 vs 280.33; button 380.0 vs 380; cards row y 208.05 vs 208. Card 2 title y 232.28 vs 232.33 (after the bottom-anchor fix).
- Colour: band fill VamceNPLA. Text colour qs5W1Tfss on card and template text, VamceNPLA on the button label, D0Pm1ev96 button fill. Card gradient missing (see Missing).
- Text wrapping: h2 2 lines (2); intro 3 lines (3); card 1 title 1 line (1), body 2 lines (2); card 2 body 3 lines (3); card 3 body 2 lines (2). Button labels 1 line. No differences.
- Overflow: Row n-000396 1116px inside Content 1092px, as in the source (overflow is visible in both).
- Clipping: Photo n-000403 clips its image and content at 12px radius, as in the source.
