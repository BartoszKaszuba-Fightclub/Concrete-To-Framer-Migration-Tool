# Result 03: Machines die het verschil maken
Status: done
Started: 2026-12-31 15:04:56 CET
Finished: 2026-12-31 15:17:26 CET
Component: Machines die het verschil maken (Td32THXEm)
Primary variant: TsjyqRx6x
Components:
- Machine Card (RF5gOxHB5) folder Cards. Properties: Image: image (dTdgP3BjQ), Title: string (x91CFVPS7), Text: string (Tnl8T9WP5), Button label: string (xS5KjQrmy), Button link: link (fL5h1Yugb)
- Yellow Button (Ri4j1uneZ) folder Buttons. Properties: Label: string (HGKysJKz_), Link: link (Rf5Gnax24)
Last step: 7
Layers: 17 native, 0 code
Missing:
- typography.0001 on clip-02, cmp-009 to cmp-011, and cmp-045 to cmp-047 has no tokens.json name. Named from digest values: ZType-Cn 20px weight 758 line-height 30px colour rgb(11, 11, 11). The Yellow Button owner recorded that Framer stored weight 400.
- typography.0003, 0004, 0005, 0010, 0012 and 0016 on clip-02 have no tokens.json name. Named from digest values. Those runs are not on this template.
- Title n-000398: source ZType-Cn 64px weight 700 uppercase. Framer stored weight 400.
- Machine Card title n-000409: source ZTypeVar 32px weight 700. Framer stored weight 400.
- Yellow Button label: source weight 758. Stored weight 400. Rendered buttons are narrower than the source: 199.16 vs 213.36, 163.25 vs 176.17, 164.77 vs 176.97.
- Machine Card image alt stays the first card alt "CAT graafmachine middelgroot". Card 2 alt "BRM00761.webp" and card 3 alt "CAT D5 Middelgrote bulldozer Malaga 2" are not bindable per instance.
- Link n-000411: label Bekijk graafmachines, destination value, kind external, href https://www.zeppelin-cat.nl/nl/modellen/graafmachines, not an inline run.
- Link n-000423: label Bekijk wielladers, destination value, kind external, href https://www.zeppelin-cat.nl/nl/modellen/wielladers, not an inline run.
- Link n-000435: label Bekijk bulldozers, destination value, kind external, href https://www.zeppelin-cat.nl/nl/modellen/bulldozers, not an inline run.
- Plan: n-000409 width 231px -> auto because the published title wrapped to 2 lines against plan lines 1.
- Plan: n-000408 padding 260.22px 32px 24px 32px -> height 450px, distribution end, padding 0px 32px 24px 32px because card 2 has a 3-line body and the source keeps the button 24px above the card bottom.
- Plan: n-000403 height auto -> 450px with overflow clip because the photo keeps its 450px height.
- Plan: n-000402 skip unpainted root, instance 372px -> instance 348px, Cards n-000401 padding 0px 12px 0px 12px and gap 24px, because a 372px instance stretched the 348px photo and left a strip on the right. The painted cards then sit at x 174, 546 and 918, as in the source.
Checks:
- Height: 818.05 vs 818
- Typography: n-000398 fontWeight 400 vs 700; n-000409 fontWeight 400 vs 700; Yellow Button label fontWeight 400 vs 758. Font, size, line-height, letter-spacing and colour match the runs.
- Spacing: n-000401 padding 0px 12px 0px 12px vs plan 0px, gap 24px vs plan 0px; n-000408 padding 0px 32px 24px 32px vs plan 260.22px 32px 24px 32px; n-000409 width 249.22 vs plan 231. Other plan padding, gap and alignment match.
- Colour: none. Band fill rgb(11, 11, 11). Text rgb(254, 254, 254). Card overlay gradient is on Content n-000408.
- Text wrapping: none. Title 2, intro 3, card titles 1, card 1 body 2, card 2 body 3, card 3 body 2.
- Overflow: Row n-000396 and Cards n-000401 are 1116px inside Content n-000395 1092px, as in the source. Overflow is visible.
- Clipping: Photo n-000403 clips the image at radius 12px, as in the source.
