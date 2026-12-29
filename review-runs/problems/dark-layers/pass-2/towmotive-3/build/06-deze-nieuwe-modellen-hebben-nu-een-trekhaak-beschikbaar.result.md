# Result 06: Deze nieuwe modellen hebben nu een trekhaak beschikbaar
Status: done
Started: 2026-12-29 12:46 CET
Finished: 2026-12-29 12:55 CET
Component: Deze nieuwe modellen hebben nu een trekhaak beschikbaar (HfPdeLBFF), in Templates
Primary variant: HfPdeLBFF
Components:
- Outline Button (gLQkrz3dq) folder Buttons. Properties: link (link, m5MvFtzv1). Label: none (see Missing).
- Round Arrow Button Dark (m2Urg7fPS) folder Buttons. Properties: link (link, pA2V1iwjT)
- Round Arrow Button Black (xx4JzFggS) folder Buttons. Properties: link (link, TsrSKeSJ8)
- Pill Button Grey (jyDqEI7XX) folder Buttons. Properties: label (string, CiUHoCPEL), link (link, iUcdBVIRh)
- Used from brief 04 (Wait): Product Card (dR47RRciH), 8 instances in Cards n-000300. Properties set per instance: heading (string, Hne3Zino1), image (responsiveimage, btwjgByFg, with the digest alt), link (link, uf5lFFSAy). Link Button (gfgGtc6sg) is not placed here: it sits inside Product Card.
Last step: 7
Layers: 24 native, 0 code (template 18, components 6)
Branch: tkqxmz741 (no child branch was created). Branch preview published with publish-preview.js: https://enchanting-whoever-200188--2026-12-29-1241-towmotive--tkqxmz741.framer.app (version 6cda79907). Nothing published beyond the branch preview.
Missing:
- Outline Button label (text): not created. cmp-017 and cmp-024 have no label text (labelNodes empty), so the brief's label property has no source.
- Outline Button icon colour: an SVG node cannot take a fill (Framer rejects it), so the colour is written as a literal in the markup, fill="rgb(33, 41, 53)" (the value of colour style color/rgba-33-41-53-1).
- Next arrow n-000424: built as an instance of Outline Button rotated 180deg, not from its own chevron-right markup (cmp-024). The two chevrons are the same path mirrored, so the rotation gives the same shape. Verified only by the compare picture, not measured separately.
- Product Card width: brief 04 built Product Card for a 374.66 px card (photo 358.66 px, 8 px padding each side). This template places it at 349.33 px (plan). Result: the photo is 359 px wide inside a 349 px card on all 8 instances, and it starts 8 px right of the source (framer x 174, live x 166). Owner is brief 04. Not edited here.
- Product Card title weight: the component's title uses weight 900 (brief 04 note). The live crop looks lighter. Inherited, not changed here.
- Live capture shows alt text in place of the 8 photos, so the photos cannot be compared with the live picture.
- Card titles: the first three wrap to 2 lines in the preview, as in the live crop. The source line counts of the other five were not checked.
Plan:
- n-000284 spacers: 72px before n-000298 and 16px before n-000427 differ, so each is leading padding of its child. The 72px is the Carousel's top padding (Carousel box 436 px instead of 364 px; cards at y 409.63, source 409.56). The 16px is the top padding of a wrapper frame "Button row n-000427" (1108 px wide, left aligned) around the pill, because an instance cannot take padding.
- n-000284 children have cross-axis offsets (Row n-000291 is 24 px wider than the 1108 px box, offset -12). Section alignment is set to center, so the Row is centred (x 154, as the source). The Carousel and button row keep offset 0.
Checks:
- Height: 922.94 (boxes 923) vs 923 (difference 0)
- Typography: title n-000294 preset CUWHFydvg (56 px, 700, 64.4 px) and text n-000297 preset zGYKgbNzu (17.008 px, 400, 28.0132 px) applied with their colours. Pill label preset V1BGOg8Wz with colour white. Card titles: see Missing (owner brief 04).
- Spacing: dots n-000418 to n-000423 at y 761.63 vs source 762.56 (1 px high). The controls row and pill match within 1 px.
- Colour: pill fill and border colour color/rgba-108-117-125-1, text white. Paragraph opacity 0.6 set on the text layer (source opacity 0.6). Dots n-000419 to n-000423 opacity 0.2 (source 0.2). Outline prev opacity 0.35 (source 0.35). No other colour difference found.
- Text wrapping: n-000294 4 lines (source 4). n-000297 6 lines (source 6). n-000427 1 line (source 1). Card titles: see Missing.
- Overflow: photos (n-000138 in each card) 359 px in a 349 px card, all 8 instances (see Missing).
- Clipping: section n-000284 clips (overflow hidden, source clipping hidden) and the controls frame n-000417 clips (source hidden). Cards n-000300 is not clipped (source has no clipping). The 8 cards extend past the section and are cut at its edge, as in the source (Nio ES9 cut at 1440).
Custom code: none
