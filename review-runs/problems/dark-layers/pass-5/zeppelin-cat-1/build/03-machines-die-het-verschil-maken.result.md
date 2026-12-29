# Result 03: Machines die het verschil maken
Status: done
Started: 2026-12-29 18:10 CET
Finished: 2026-12-29 18:30 CET
Component: Machines die het verschil maken (fpSFHYvQW), folder Templates (A3w7f8kUg)
Primary variant: ijk85s53S
Components:
- Machine Card (yIoGdHfjB) folder Cards (KBpcgJFTd). Properties: Heading (string, saTIILXnN), Description (string, knkqxNWsI), Image (image, gtRygKq4s), Button label (string, adt2QUtF0), Link (link, FvynVFL5k). Contains Button Primary (mL1Sc2yPt, owner brief 02) bound to label and link
- Instances in the template: Card Graafmachines n-000402 (X5vOhsRLl), Card Wielladers n-000414 (H44S04W6a), Card Bulldozers n-000426 (UEOZo8RZt)
- Preview instance: preview 03 (YBJ2e5pAz) on /agent-preview, Desktop breakpoint ErxYgjHu8, kept for assembly
Last step: 7
Layers: 52 native, 0 code
Missing:
- Band background: the live band is dark (about #0b0b0b). This root has no fill (the digest gives transparent for n-000395), so the Framer preview is white and the title and intro text are white on white. The same happened in brief 02. Assembly must paint the band.
- Font weight: ZTypeVar and ZType-Cn load only at 400. The heading (700), card titles (700) and button labels (758) render lighter. Button Primary is 199 px wide against 213 px in the source (card 1), which follows from the label weight.
- Card look, brief vs digest: the brief gives a yellow card fill, border border.0005 and text colour colour.0001 (11,11,11). The digest gives a transparent card, no border and white text (254). Built per digest. The yellow belongs to the button.
- Card paint vs Carousel Card (brief 02): Carousel Card has radius 16 px; Machine Card photo has radius 12 px, transparent fill and no border. Left as built.
- Card alt: the Image layer alt "CAT graafmachine middelgroot" is fixed on the component. Cards 2 and 3 have no alt property. Digest alts: card 2 "BRM00761.webp" (the filename), card 3 "CAT D5 Middelgrote bulldozer Malaga 2".
- Heading alignment: the plan asks for text-align (widthNote) and the capture does not give it. The heading and description are left-aligned (stack start), not checked against the crop.
- Added property: Description (text) is not in the brief list. The leading space in the heading text (" Graafmachines ") is trimmed.
- Linter (advisory): "Component variants should usually have an opaque background fill" on the card root and the template root. Both are transparent in the source.
Plan: none fixed (the card photo sits at left 12 px inside a 372 px card box, as the digest measures; the plan's first line is the painted child).
Checks:
- Height: 818 vs 818 (Bounds). Difference 0.
- Typography: heading and card titles 700 and button labels 758 stored at 400 (font). Title 64px line 64px and intro 18px line 27.9px match.
- Spacing: none beyond the button width (199 vs 213) caused by the weight.
- Colour: text 254 and button colours match the digest. Card fill and border differ from the brief (see Missing).
- Text wrapping: title 2 vs 2, intro 3 vs 3, card 1 description 2 vs 2 (source 2), card 2 description 3 vs 3 (live 3), card 3 description 2 vs 2, card headings 1 line each.
- Overflow: none. Row 1116 px in Content 1092 px is the plan's visible overflow.
- Clipping: card photo clipped at radius 12 px as in the source.
- Placement: place-canvas run, no overlaps; Machines template at canvas y 13020.
Preview: https://enchanting-whoever-200188--2026-12-29-1802-zeppelin-c-x3cp70cmm.framer.app/agent-preview (version 50f865eed, branch preview only)
Measure: scratch /tmp/claude-1000/s/091190198750/scratchpad/builds/p5-zeppelin-cat-1/w03/03-boxes.json and 03-framer-compare.png
Child branch: none (all writes on run branch x3cp70cmm)
