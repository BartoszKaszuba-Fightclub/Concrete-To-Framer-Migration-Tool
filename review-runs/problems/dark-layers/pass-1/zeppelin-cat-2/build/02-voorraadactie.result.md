# Result 02: Voorraadactie
Status: done
Started: 2026-12-28 16:15 CET
Finished: 2026-12-28 16:20 CET
Component: Voorraadactie (iZJfDhEKi), in Templates (folder Q8XlADnen)
Primary variant: FvQNXOiP7
Components:
- Yellow Button (MN7lvXPFw) folder Buttons (IIRSxoeO0). Properties: label (text, O0SCL2I5k), link (link, r0940Vpef)
- Carousel Arrow Button (wnwQJBIyB) folder Buttons (IIRSxoeO0). Properties: link (link, utb4jKNGG). Direction is not a property: prev and next are the same component, next is rotated 180deg on its instance
- Carousel Card (g1qPMJ9ms) folder Cards (pVJYU_M5E). Properties: heading (text, kR6p6wd0d), body (text, ApZXasIBv), buttonLabel (text, SIUpMQHxk), link (link, R_qRhJ27Y)
Last step: 7
Layers: not counted (all layers native, no code component)
Missing:
- Carousel Card photo: no image property exists in the component (the variable types offer no image), so the Photo layer has no fill and all five cards show no photo. The asset paths are Designer_2.png, rental_cat_zeppelin_rental_caterpillar_testimonial.jpg, asset.jpg, asset-2.jpg, asset-3.jpg under Database/digest/nesting/zeppelin-cat/1440/default/assets/
- Heading tag: no tag property. Card 1 (cmp-038) is h1 at weight 668 in the source. It is built as h2 at weight 700 (text style sevG3Uuay), so it differs.
- Heading weight 668 (card 1): no text style matches. Not set.
- Arrow link href "#": rejected by Framer (must be a page path before the hash). The link on both arrows is unset.
- Arrow direction: no enum property. Next is rotated 180deg on the instance. The hidden label is set as ariaLabel (prev, next).
- Yellow Button font: ZType-Cn 20px weight 758 line-height 30px has no matching text style in framer-api.md. Set from the run's values.
- Carousel Card heading and body text styles: the h2 uses style sevG3Uuay. The body uses run values, not a text style.
- Carousel Card gradient: set as the Content frame fill from the digest (linear-gradient). Framer accepted it. Not verified as a native gradient.
- Arrow border colour: set as a literal rgb(254, 254, 254) string, not the colour style color/rgba-254-254-254-1.
- Arrow svg colour: literal rgb(254, 254, 254) inside the svg markup, as CONTENT-STYLES requires.
- Carousel Arrow padding: the source has padding 1px top and left and 10px inside, with a 40px box. Built as padding 9px with a 1px border inside, so the svg fits exactly.
- Prev arrow opacity 0.35 is set on the prev instance (from n-000388 layout.opacity). Next has opacity 1.
- Row spacers: 48px before the prev arrow and 8px before the next arrow. Framer has no margin on instances, so each arrow sits in a wrapper frame with the leading padding (Button n-000388 wrap, Button n-000391 wrap).
- Template root has overflow clip at 1440, so the cards beyond the viewport are hidden. The source does not show this as a style; it is the cut the viewport makes.
- Cards folder contains an earlier reference toVrR46yh that this run did not create. Not touched.
- Yellow Button and label widths: built label is 129.16 px wide and the button 169.16 px, against source 143.25 px and 183.25 px (ZType-Cn metric difference in Framer). Not fixed.
- Preview check: the frame is 1440 x 1020, the same as the Bounds, so the component height matches. The published page shows the dark band, the cards, the decoration bar and both arrows at the source x positions (1178 and 1226). No photo.
Checks:
- Height: 1020 vs 1020 (preview 02 measured 1440 x 1020 at y 0).
- Typography: Yellow Button label width 129.16 px vs 143.25 px source (metric). Card 1 heading weight 700 vs 668. Other font, size and line-height values match the run.
- Spacing: none beyond the Yellow Button width difference above. Arrow positions 1178 and 1226 match the source.
- Colour: none beyond the literal border and svg colours above. Yellow Button fill and text colour match the source tokens. The band fill is color/rgba-11-11-11-1.
- Text wrapping: card 2 body text wraps the same way as the source in the compare image. No line-count differences were measured by the tool, because the boxes file does not carry line counts for the card 2 to 5 texts.
- Overflow: Carousel n-000299 and Cards n-000302 keep overflow visible, as in the source. The second card starts at x 1189 as in the source.
- Clipping: the template root is clipped at 1440 px. Carousel Card keeps its radius 16px and overflow clip.
Notes:
- Framer child branch: none. Every write stayed on p3tz0jyj7.
- Preview: https://enchanting-whoever-200188--2026-12-28-1551-zeppelin-c-p3tz0jyj7.framer.app/agent-preview (version cac29a264).
- Compare image: /tmp/claude-1000/s/515602139429/scratchpad/builds/p1-zeppelin-cat-2/w02/02-framer-compare.png
- Boxes: /tmp/claude-1000/s/515602139429/scratchpad/builds/p1-zeppelin-cat-2/w02/02-boxes.json
- Plans: review-runs/builds/2026-12-28-1551-zeppelin-cat-2/plans/plan-clip-02.json, plan-cmp-002.json, plan-cmp-007.json, plan-cmp-038.json
- The preview page instance "preview 02" (PbHojIySy) stays on /agent-preview until assemble deletes it.
