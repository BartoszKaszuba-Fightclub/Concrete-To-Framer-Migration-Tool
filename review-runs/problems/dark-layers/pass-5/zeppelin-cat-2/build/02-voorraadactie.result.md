# Result 02: Voorraadactie
Status: done
Started: 2026-12-29 18:25 CET
Finished: 2026-12-29 18:31 CET
Component: Voorraadactie (kOPyjxI3S)
Primary variant: plaJx0U2J (template root, width 1440, fill KOgxYWlmm)
Components:
- CTA Button (Snbylp6sp) folder Buttons. Properties: Label: string (oV_dXFr8D), Link: link (teZzfjSib)
- Carousel Arrow Button (lHbgPfPQa) folder Buttons. Variants: primary bC20oe6L4 (previous chevron), Next ejBgbWpYg (next chevron). Properties: variant control ($control__variant), none else
- Carousel Slide Card (PLY2n8BEM) folder Cards. Properties: Image: image (okaZso_tP), Heading: string (pNkGoccdq), Text: string (w4yq7fNtf), Button label: string (hec0Bph5c), Button link: link (RswRtH1FO). The card's CTA Button instance (qSKZE1e5k) takes its label and link from these properties.
Last step: 7
Layers: 30 native, 0 code (CTA Button 3, Carousel Arrow Button 6, Carousel Slide Card 6, Voorraadactie 15)
Preview: https://enchanting-whoever-200188--2026-12-29-1818-zeppelin-c-n5n4fel5j.framer.app/agent-preview (branch preview, version 069fa1b28). Instance "preview 02" is sR2bo7Bel on the Desktop breakpoint of the preview page.
Child branch: none (writes stayed on n5n4fel5j)
Missing:
- CTA label text style: digest typography-0001 is not in tokens.json. Set fields directly on the label: ZType-Cn 20px, line height 30px, weight 400 (source 758 reads back as 400; Framer ZType-Cn has 400 only). Result: label text narrower than source (CTA width 169 vs 183 on slide 1, 160 to 210 on the others).
- Card heading weight: source 668 (ZType-Cn 64px) reads back as 400.
- Card heading tag: slide 1 is h1, slides 2 to 5 are h2 in source. The component uses h1 for every slide.
- Card text colour: brief lists rgba-33-37-41 next to rgba-254-254-254. The visible glyphs are only rgba-254-254-254 (MePKlX0L9). rgba-33-37-41 is on hidden source nodes, so it is not used.
- Card button label: added as a card property (Button label) because the labels differ per slide. The brief's property list did not include it.
- Slide-change variants (TEMPLATE.md part B step 5): not built. The five slides sit side by side in the Cards row (overflow visible, as in the plan). The previous and next arrows have no tap, so slides do not change.
- Plan: n-000387 (Shape) and n-000386 (Decoration) have no fill line in the plan. Digest fills used: rgba-255-204-0-1 on the shape and rgba-231-231-231-1 on the decoration, both radius 2px. Missing from the plan, so the plan script should give solid fills too.
- Band background rgba-11-11-11-1 (node n-000294, outside the build root) set as the template root fill so the arrows and text are visible. This is not in the build root.
- Arrow spacing: the plan's leading padding (48px before prev, 8px before next) is set on a wrapper frame around each arrow instance, not on the instance.
- Carousel root clips at the template root (overflow clip on Voorraadactie). The plan's Cards row stays overflow visible.
- Text wrapping (Framer lines vs source screenshot): slide 2 title 1 line (source 1), slide 3 title 3 lines (source 1), slide 4 title 3 lines, slide 5 title 2 lines. Slide texts: Framer 1/5/3/4/6 lines per slide. Source line counts for slides 2 to 5 are not in the plan and were not checked; slide 2 is 4 lines in the source screenshot, Framer 5.
- Layer name: the CTA in every slide is named "Button Bekijk de prijslijst" (name from the first instance).
- Card photos: uploaded from Database/digest/nesting/zeppelin-cat/1440/default/assets/ (Designer_2.png, rental_cat_zeppelin_rental_caterpillar_testimonial.jpg, asset.jpg, asset-2.jpg, asset-3.jpg).
Checks:
- Height: 1021 vs 1020 (1 px, under 4 px)
- Typography: CTA label weight (758 vs 400); card heading weight (668 vs 400)
- Spacing: none (arrow height 41 vs 40 from the 1px top padding plus border; within 4 px)
- Colour: none (after the fill fixes)
- Text wrapping: card titles slide 3 (3 lines), slide 4 (3 lines), slide 5 (2 lines); slide texts 5/3/4/6 lines (see Missing)
- Overflow: none
- Clipping: cards 2 to 5 are clipped at the 1440 template edge by the template root; not clipped at the Cards row (visible)
