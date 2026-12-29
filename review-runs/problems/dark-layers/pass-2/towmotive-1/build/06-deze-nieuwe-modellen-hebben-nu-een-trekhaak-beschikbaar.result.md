# Result 06: Deze nieuwe modellen hebben nu een trekhaak beschikbaar
Status: done
Started: 2026-12-28 17:18:38 CET
Finished: 2026-12-28 17:30 CET
Component: Deze nieuwe modellen hebben nu een trekhaak beschikbaar (BpcdBN6XQ), folder Templates
Primary variant: UACu9kGIf (Section n-000284)
Components:
- Carousel Dot (WADDWoM03) folder Buttons. Properties: none
- Carousel Dot Active (DQe1wRGXp) folder Buttons. Properties: none
- Pill Button Grey (O0mc861Jf) folder Buttons. Properties: Label (MYw3bvEU1, string), Link (p5FqOXYzS, link)
- Carousel Arrow (v2g6MEqJJ) folder Buttons. Properties: variant (enum: Previous vNKSBSGMj, Next Ff8xE0A4J; the inline svg differs per variant)
- Wait used, not created: Product Card (OSQ6yd0q_, brief 04 result). Properties: Image (MmeQ4t_Qq), Title (UilDz2E_G), Link (NxajF562a). Eight instances in Cards n-000300 (width 349.33, height 320)
Preview: preview 06 (IF7mlR3NT) on /agent-preview, branch preview https://enchanting-whoever-200188--2026-12-28-1711-towmotive--ksswzr3eh.framer.app (version 1b4b5a53a). Assemble deletes the page.
Last step: 7
Layers: native all, code none
Missing:
- Carousel Arrow (Next): the compare image shows a partial glyph at the right arrow, not a full chevron. The Next variant's SVG matches cmp-024 markup. Not resolved; open check.
- Product Card alt text: altText is literal on the Product Card (brief 04), so instances cannot carry their own alt. Each card keeps the alt of the component's default image.
- Pill Button Grey link: set through the Link property (Framer rejects link on an instance).
- Previous arrow opacity 0.35, inactive dots opacity 0.2: set on the instances from the digest, not on the component look.
- Spacers: the section's 72px and 16px spacers differ, so they are set as leading padding (Carousel n-000298 padding-top 72px; Button row n-000427 padding-top 16px) instead of the section gap.
- Linter: component variants without an opaque fill (Pill Button Grey variant, template section). Both are transparent in the source.
- Source capture: the live compare shows broken image alt text on the left. This is the capture, not Framer; Framer shows the photos.
Plan: none
Checks:
- Height: 923 vs 923 (bounds), difference 0.
- Typography: none measured as different. Line counts: title 4 (plan 4), paragraph 6 (plan 6), card titles 2,2,2,1,1,1,1,1 (source h5 heights 64,64,64,32,32,32,32,32). Font properties applied through the text style presets; not re-read per property.
- Spacing: all positions within 0.4px of source (section 80/166 padding, row y 80, carousel y 409.63 vs 409.56, row y 729.63 vs 729.56, pill y 789.63 vs 789.56). Card 2 x 544.98 vs 545.33 from source.
- Colour: arrow chevron fill literal #212935 (= color/rgba-33-41-53-1). Other colours from style presets.
- Text wrapping: none.
- Overflow: Cards n-000300 overflows its 1108 box by design (source has no clipping there); the section clips at 1440.
- Clipping: Controls n-000417 clips the dots at 757, as in the source; section clips at 1440.
