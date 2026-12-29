# Result 02: Voorraadactie
Status: done
Started: 2026-12-29 18:08 CET
Finished: 2026-12-29 18:16 CET
Component: Voorraadactie (KaXw0d8ji), in Templates (folder A3w7f8kUg)
Primary variant: Nn7PaSZFX
Components:
- Button Primary (mL1Sc2yPt) folder Buttons. Properties: Label: string (do19I3SiF), Link: link (d8mbuTRkP, no default; set per instance)
- Carousel Arrow Button (CihRj6wl_) folder Buttons. Variants: Variant (previous), Next (KxQTSDn1F). Properties: variant (enum)
- Carousel Card (crl6jcjvp) folder Cards. Properties: Heading: string (qatV0SXDw), Text: string (inxmNSBB3), Button label: string (s85Y_4rAs), Button link: link (io9QwGgdZ, no default), Image: image (ZMa1hRsSK)
Last step: 7
Layers: 79 native (boxes file entries, including variant roots and the preview instance), 0 code
Missing:
- Font: ZType-Cn and ZTypeVar load only at weight 400. Headings were 668 and 700, button labels 758. Framer stores 400 for all of them.
- Text transform: source headings and button labels are uppercase (live "VOORRAADACTIE"). No text-transform was set, so Framer shows mixed case.
- Band background: the live band is dark. The template has no background fill, because it sits above the band wrapper (not in this build root), so the Framer preview is white.
- Overflow: plan says Cards overflow visible. Cards 2 to 5 sit at x 1189, 2204, 3219, 4234 (outside the 1440 band). The source clips them at a viewport above this build root. Clip needed at a parent.
- Brief look mismatch, Carousel Arrow Button: the digest gives a transparent fill, a 1px white border (rgb 254) and a white icon. The brief says yellow fill, border colour.0001 and dark text. Built per digest.
- Brief look mismatch, Carousel Card: the digest gives a transparent card fill and no border, radius 16px. The brief says fill colour.0003 and border border.0005. Built per digest. Text colour is white (rgb 254), not colour.0001.
- Brief look mismatch, Button Primary: the border width is 0px on all sides, so no border is drawn. Only radius 6px and yellow fill are set.
- Heading tag: Card title is h1 on all cards. Source cards 2 to 5 are h2.
- Card image alt: the photo alt text is not set on the image variable (alt per instance is not written).
- Card default image: the component default has no image (instance images are set in the template).
- Card button instance width is auto (Framer shows a 200 px placeholder box); its visible Section is 169 to 209 px wide, which is the label hug. Fixed width "fit" is rejected by Framer.
- Text wrapping: Card text of card 2 (Zeppelin Rental) wraps to 5 lines in Framer, 4 in the live crop. Cards 3 to 5 not verified (outside the compare crop).
- Preview: card 2 text is 5 lines vs 4 in live; card 3 heading 2 lines, card 4 heading 3 lines, card 5 heading 2 lines. Source line counts for these not in the brief.
- Arrow Section height 41 vs 40 (1px, within 4px).
- Plan spacers: sizes 48px and 8px differ, so each is a wrapper frame's leading padding (Slot Button n-000388, n-000391), not a parent gap.
- Plan Card width 990.53 used, brief says 991.
Checks:
- Height: 1020 vs 1020 (Bounds). Carousel 752 vs source 752, Row at y 820 (source 820).
- Typography: Card title, Card text, Button label: weight 400 vs 668, 700 and 758 (cannot load). Button label font ZType-Cn 20px line 30px matches. Card title 64px line 64px. Card text 18px line 27.9px.
- Spacing: none beyond the padding of the arrow Section (1px).
- Colour: Card fill and arrow fill differ from brief (see Missing). Button, arrow icon, card text colours match the digest.
- Text wrapping: Card text of card 2 (5 vs 4 lines); others see Missing.
- Overflow: Cards 2 to 5 outside the 1440 band (see Missing).
- Clipping: Card photo clipped by Card frame (radius 16px, overflow clip) as in source.
Preview: https://enchanting-whoever-200188--2026-12-29-1802-zeppelin-c-x3cp70cmm.framer.app/agent-preview (version 761f1de9c). Preview instance "preview 02" (Ue_d2V2Ne) on /agent-preview, Desktop breakpoint ErxYgjHu8.
Child branch: none (all writes on run branch x3cp70cmm).
