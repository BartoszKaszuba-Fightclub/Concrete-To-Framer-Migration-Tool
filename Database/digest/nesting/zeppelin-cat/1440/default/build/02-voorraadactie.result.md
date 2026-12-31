# Result 02: Voorraadactie
Status: done
Started: 2026-12-31T15:04:00+01:00
Finished: 2026-12-31T15:12:34+01:00
Component: Voorraadactie (qHjSuAS6o)
Primary variant: eTteCqRbH
Components:
- Yellow Button (Ri4j1uneZ) folder Buttons. Properties: Label: string (HGKysJKz_), Link: link (Rf5Gnax24)
- Carousel Control (CxkfLdHgU) folder Buttons. Properties: none. Variants: Previous (oUtfPH3Hz), Next (h5gGa0N98)
- Hero Slide Card (lTrf3d1sB) folder Cards. Properties: Image: image (DvblpJcDV), Title: string (BCb79gpD2), Text: string (PDos1jtUT), Button Label: string (WpEwaz4Gj), Button Link: link (j1nLk0n1g)
Last step: 7
Layers: 30 native, 0 code
Missing:
- Build root n-000298 is folded in clip-02 (wrapper-without-effect). Built child n-000299.
- typography.0001 has no tokens.json name. Button label uses digest values ZType-Cn 20px weight 758 line-height 30px colour rgb(11, 11, 11). Framer stored fontWeight 400.
- typography.0002 on cmp-038 has no tokens.json name. Card title uses digest values ZType-Cn 64px weight 668 line-height 64px uppercase colour rgb(254, 254, 254). Framer stored fontWeight 400.
- typography.0003 on cmp-038 has no tokens.json name. Card body uses digest values ZTypeVar 18px weight 400 line-height 27.9px colour rgb(254, 254, 254), preset I95hFlgIN.
- typography.0002 on cmp-007, cmp-008, cmp-043 and cmp-044 has no tokens.json name. Control chrome uses digest values ZType-Cn 20px weight 758 colour rgb(254, 254, 254). The controls draw inline SVG, not that text.
- clip-02 typography.0001, 0003, 0004, 0005, 0010, 0012 and 0016 have no tokens.json name. Named from digest values: 0001 and 0003 and 0004 ZType-Cn 20px weight 758; 0005 and 0012 ZType-Cn 64px weight 668 uppercase; 0010 ZTypeVar 18px weight 400; 0016 ZType-Cn 64px weight 668 colour rgb(35, 35, 35).
- Later slide titles n-000330, n-000346, n-000362 and n-000378 are h2 in the digest. The shared Hero Slide Card title stays h1 from the first slide.
- Plan: n-000313 padding 358.11px 504.69px 40px 40px -> 40px and stackDistribution end because later slides share this card and the first-slide right padding clips later titles.
- Plan: n-000316 width 183.25px -> auto because later labels differ and a 1fr label inside an auto frame collapsed.
- Plan: n-000315 width auto -> 628.27px because auto made later slide text wider than the card.
Checks:
- Height: 1020 vs 1020
- Typography: n-000314 fontWeight 400 vs 668; n-000318 fontWeight 400 vs 758
- Spacing: n-000313 padding 40px vs plan 358.11px 504.69px 40px 40px; n-000316 width 169.16 vs 183.25; n-000315 width 628.27 vs first-slide hug 436.38
- Colour: none
- Text wrapping: n-000379 5 lines vs 4
- Overflow: none
- Clipping: none
