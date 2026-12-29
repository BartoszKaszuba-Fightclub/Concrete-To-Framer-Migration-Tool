# Result 02: Voorraadactie
Status: done
Started: 2026-12-29 13:59 CET
Finished: 2026-12-29 14:08 CET
Component: Voorraadactie (NJ89brolz), in Templates; root tTeh_GvCu. Preview instance "preview 02" cQDEFZxp6 on /agent-preview, Desktop 1440. Preview: https://enchanting-whoever-200188--2026-12-29-1353-zeppelin-c-syqpj5mny.framer.app (version 5431e5bc2)
Primary variant: NJ89brolz (no variants)
Components:
- Yellow Button (meZxAKgB7) folder Buttons. Properties: Label (string, ahVOMZdgf), Link (link, aqBKSa0HK)
- Arrow Button (VLa2D_nhJ) folder Buttons. Properties: Icon (image, g4nwgjSQV)
- Carousel Card (nUpbnUnLW) folder Cards. Properties: Image (image, bIr9Jezwo), Title (string, RjmOjgDvq), Text (string, UZ90WtLHI), Button label (string, GVWq4SWiO), Button link (link, zHTOwHXre)
Last step: 7
Child branch: none. All writes stayed on syqpj5mny.
Layers: 19 native, 0 code. Instances not counted: 3 Yellow Button in cards are inside Carousel Card; 5 Carousel Card, 2 Arrow Button in the template. Custom code: none.
Missing:
- Brief said Carousel Card text colour rgba-11-11-11 and radius 0px. Digest says text is white rgba-254-254-254 on a black gradient, radius 16px. Built from the digest.
- Build root n-000298 is a folded wrapper (wrapper-without-effect) in clip-02. The kept root is n-000299 (1092 px carousel frame). Built n-000299.
- Weights: ZType-Cn 758 (button) and 668/700 (titles) and ZTypeVar stored at 400 only. Button label is 129 px wide against 143 px in the source, and titles are lighter.
- Tag: Card title is h1 on the component. Cards 2-5 are h2 in the digest. Tag cannot be set per instance.
- Alt: only card 1 alt "Designer (2).png" is set. altText is not a property, so cards 2-5 have no alt.
- Icon: the arrow icons are uploaded SVG files bound to the Icon image property, not inline SVG nodes. Framer has no per-instance svg property. Markup kept literal; fill literal rgba(254, 254, 254, 1).
- Card-level link: the digest has no card-level link. Only the button link is bound.
- Arrow links are "#" in the digest. No link set.
- Yellow Button width is auto (plan 183.25 px fixed) so other labels fit.
- Template root fill is OmBphbsi9 (section n-000294 fill, rgb 11,11,11). Not in the plan.
- Structural frames (Lead n-000388, Lead n-000391) carry the spacer padding of 48 px and 8 px. Spacers are not layers.
- Linter: text contrast on white card text is a false positive. It samples the gradient without the photo.
Plan: n-000313 padding 40px 504.69px 40px 40px -> 40px because the source text columns of cards 2-5 are 628-910 px wide (card 1 alone shows 446).
Plan: n-000315 width auto -> 635.5px because the other four cards' paragraphs wrap in the source (4, 2, 3, 4 lines in a 628.27 px column). No single width matches all five cards.
Checks:
- Height: 1020 vs 1020
- Typography: n-000318 and n-000314 weights 758, 668 and 700 vs 400 in Framer (font weight missing in project); n-000318 width 129 vs 143 px
- Spacing: none beyond the padding change above
- Colour: none
- Text wrapping: n-000315 card 2 is 3 lines, source 4. Cards 1, 3, 4, 5 match (card 5 is 4 lines at 635.5 px; 628 px gave 5). n-000314 all cards match.
- Overflow: Cards n-000302 (5 x 990 px in 1092 px) overflows as in the source
- Clipping: none needed
