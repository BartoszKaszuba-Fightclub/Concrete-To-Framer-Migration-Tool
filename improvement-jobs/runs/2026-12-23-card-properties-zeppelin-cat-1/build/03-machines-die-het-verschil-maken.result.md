# Result 03: Machines die het verschil maken
Status: done
Started: 2026-12-23T15:00:00+01:00
Finished: 2026-12-23T15:04:28+01:00
Component: Machines die het verschil maken (QD5aMDMrS)
Primary variant: kdaO4GI8W
Components:
- Machine Button (jGIp0VaTf) folder Buttons. Properties: Label: string (k1UZjWgg7), Href: link (w7qJhmYRx)
- Machine Card (TXiXF7dV9) folder Cards. Properties: Image: image (R0sdsEgrE), Title: string (Ty3WYuHN2), Body: string (Cb_bGgXPa), Button Label: string (tjocROmrN), Href: link (tjtN82gB2)
- Machines die het verschil maken (QD5aMDMrS) folder Templates. Properties: none
Last step: 7
Layers: 15 native, 0 code
Missing:
- Brief Create sources cmp-037, cmp-038, cmp-039 and build root n-000133 are not in this band. Built clip-02 n-000395 and cards n-000402, n-000414, n-000426. Buttons cmp-009, cmp-010, cmp-011 match the brief.
- Font ZType-Cn missing. Heading n-000398 and button label n-000413 keep Inter. Do not substitute.
- Font ZTypeVar missing. Card titles n-000409, card body n-000410, and intro n-000400 keep Inter. Do not substitute.
- Button label weight 758 stored as 800 on Inter.
- Heading n-000398 href none. Card buttons: Bekijk graafmachines, status value, kind external, href https://www.zeppelin-cat.nl/nl/modellen/graafmachines, not an inline run; href is the Machine Card Href property, passed to Machine Button.
- Bekijk wielladers, status value, kind external, href https://www.zeppelin-cat.nl/nl/modellen/wielladers, not an inline run; href is the Machine Card Href property.
- Bekijk bulldozers, status value, kind external, href https://www.zeppelin-cat.nl/nl/modellen/bulldozers, not an inline run; href is the Machine Card Href property.
- Body is a Machine Card property so the three instances keep their own copy. The brief named Image, title, button label, and href.
Plan: n-000398 width 1fr -> auto because Inter wrapped the heading past 2 lines. Auto made the published heading 1201.5 px wide and it covered the intro. Width restored to 1fr.
Plan: n-000413 width 1fr -> auto because 1fr inside the hug button wrapped the label to one glyph per line.
Plan: n-000411 width 213.36px -> auto so each button hugs its label.
Plan: n-000408 padding 260.22px 32px 24px 32px -> 32px 32px 24px 32px with distribution end, because Wielladers body is 3 lines and the first-card top padding would clip that instance.
Plan: n-000401 gap 0px and instance width 372px -> gap 24px, padding 0px 12px, instance width 348px, because the unpainted 12px card column was skipped.
Checks:
- Height: 882 vs 818
- Typography: n-000398 font Inter vs ZType-Cn; n-000400 font Inter vs ZTypeVar; n-000409 font Inter vs ZTypeVar; n-000410 font Inter vs ZTypeVar; n-000413 font Inter vs ZType-Cn, weight 800 vs 758. Size, line-height, letter-spacing, and colour match.
- Spacing: n-000396 height 192 vs 128; n-000398 height 192 vs 128; n-000401 y 272 vs 208. Card padding, gap, and alignment follow the one-component overlay. Button widths 254.02 / 207.38 / 209.27 vs 213.36 / 176.17 / 176.97 because Inter is wider than ZType-Cn.
- Colour: none. Band fill rgb(11, 11, 11) from ancestor n-000294. Card yellow, ink, paper, and 180deg overlay match.
- Text wrapping: n-000398 3 vs 2
- Overflow: none after heading width was restored to 1fr
- Clipping: none
Preview: https://enchanting-whoever-200188--card-properties-zeppelin-c-sy7d4xl31.framer.app/agent-preview
Boxes: .scratch/card-properties-2026-12-23/zeppelin-cat/w03/03-boxes.json
Compare: .scratch/card-properties-2026-12-23/zeppelin-cat/w03/03-framer-compare.png
