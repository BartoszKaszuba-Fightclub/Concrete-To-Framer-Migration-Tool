# Result 06: Deze nieuwe modellen hebben nu een trekhaak beschikbaar
Status: done
Started: 2026-12-29 13:59 CET
Finished: 2026-12-29 14:20 CET
Component: Deze nieuwe modellen hebben nu een trekhaak beschikbaar (vsabZL0i2), folder Templates (P3KCm0Ila)
Primary variant: vsabZL0i2 (single variant; Section n-000284 is its root frame, Cz5rEKDAt)
Components:
- Text Link Button Dark (CKiWD9yUB) folder Buttons (g44lDmuF5). Properties: none (both sources have no href)
- Round Dark Button (kOn_vfEvV) folder Buttons. Properties: link (hdwtOex1W), no href in source
- Round Black Button (JMiUYwe8z) folder Buttons. Properties: link (LPqUgZDz2), no href in source
- Grey Filled Button (hCJogwUgU) folder Buttons. Properties: label (oUpwy4B4s), link (G3ieGXRYP)
- Model Card (Xfb3gqQd4) folder Cards (UROj9CGWW). Properties: image (y9PIWt8eF), title (KQoW5UxA1), link (ih1YgAqzO)
- Arrow Link Button (IqlpJXX_a) from brief 04, used inside Model Card (instance iuZYpZ6M_), link control iqzAzLlHW bound to the card link
Last step: 7
Layers: 42 native, 0 code
Missing:
- Model Card root: the brief says no radius; the digest (n-000302) measures 16px, so the root has 16px radius and overflow clip.
- Carousel n-000298: the digest records no clipping on n-000298, n-000300 or the folded n-000288, but cards 4 to 8 sit outside the 1108px track. Clip set on the Carousel frame so the three visible cards match the source. Check on the next compare.
- Card photos: the live screenshot shows broken images (alt text); the Framer page shows the uploaded photos. This is a capture difference, not a build difference.
- Card photo alt: stored with the image control value; no read-back of the alt was done.
- Arrow Link Button (brief 04): its red circle is the look of the live page's card arrows; the brief's blue (color/rgba-13-110-253-1) is the text colour of the link, not the drawn circle. Not changed.
- Text Link Button Dark: cmp-024 is the same chevron turned 180 degrees; the right arrow instance is rotated 180deg instead of a second icon.
- Text style applied through textStylePreset worked for all five presets (lQGOMEDaE, DfvYRCKvS, Yq01f3XQa, SrtbEZlkO); the tag is set in a separate patch.
- Linter: "Text contrast against its background is too low" on the card title (white on the white card root). The photo sits behind it and the linter does not see it.
Checks:
- Height: 923 vs 923 (diff 0.06)
- Typography: title 4 lines and paragraph 6 lines match the plan; card titles now wrap in the live positions.
- Spacing: Carousel top padding 72px and button wrap top padding 16px carry the two section spacers (sizes differ, so each goes on its child). Cards x positions differ from source by up to 0.35px (gap 29.99px).
- Colour: none beyond the colour styles used.
- Text wrapping: Title n-000294 4 lines, Text n-000297 6 lines, Grey label 1 line.
- Overflow: Row n-000291 is 1132px in a 1108px wrap, centred (x 154) as in the source.
- Clipping: Section n-000284 and Controls n-000417 clip; Carousel n-000298 clip added (see Missing).
Plan:
- n-000310 width 1fr -> 245.33px because the screenshot showed the title running under the arrow, and the live crop wraps at about 245px.
- n-000291 cross offset (-12px, row wider than its 1108px box) handled by a centred 1108px wrapper, as the plan note says.
Evidence: preview https://enchanting-whoever-200188--2026-12-29-1353-towmotive--tgnqc4cra.framer.app/agent-preview (publish b461a4bc8, branch tgnqc4cra). Boxes and compare are in /tmp/claude-1000/s/515602139429/scratchpad/builds/p4-towmotive-1/w06/ (06-boxes.json, 06-framer-compare.png).
