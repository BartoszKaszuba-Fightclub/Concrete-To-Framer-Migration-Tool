# Result 06: Wat vraagt uw bouwplaats vandaag?
Status: done
Started: 2026-12-22T16:10:00+01:00
Finished: 2026-12-22T16:16:00+01:00
Component: Wat vraagt uw bouwplaats vandaag? (rvgKAss00)
Primary variant: qhoPL95Kd
Components:
- Feature Card (q9sV9GNlU) folder Cards
- Wat vraagt uw bouwplaats vandaag? (rvgKAss00) folder Templates
Last step: 7
Layers: 19 native, 0 code
Missing:
- Font ZType-Cn missing. Heading n-000255 keeps captured size 64px, line-height 64px, letter-spacing 0em, uppercase, and colour. fontName ZType-Cn was rejected. Weight 668 was rejected; the layer stores 700.
- Font ZTypeVar missing. Card title and body keep captured size, weight, line-height, and colour through presets qS7Vin5MZ and h_YeLNHfK.
- Font ZTypeVar missing. Copy n-000258 keeps captured size, weight, line-height, and colour through preset bkUmbUGiA.
- Card title n-000268 fontWeight 700 rejected while preset qS7Vin5MZ is set. The preset stores fontWeight 400.
- Overflow n-000246 overflowX hidden rejected. Root overflow is hidden.
- Plan: n-000252/row1 alignment start -> end because the screenshot crop shows the copy bottom-aligned with the heading.
- Plan: n-000248 768px x 1142px -> 768px x 470px at top 672px because the screenshot crop shows the decoration at its natural 778 x 470 size on the bottom-right.
- Plan: n-000266 width 260px -> 1fr so the last card title stays one line at instance width 1068px. The first three cards still wrap inside 260px of content.
Checks:
- Height: 1206 vs 1142
- Typography: n-000255 font ZType-Cn vs Inter, weight 668 vs 700. n-000268 font ZTypeVar vs Inter, weight 700 vs 400. n-000270 font ZTypeVar vs Inter. n-000258 font ZTypeVar vs Inter.
- Spacing: none remaining after the row1 alignment fix. Cards sit 64px lower because the heading is 256px tall instead of 192px.
- Colour: none
- Text wrapping: n-000255 4 lines vs 3
- Overflow: none
- Clipping: none
Preview: https://enchanting-whoever-200188--clean-layers-zeppelin-cat--csqb8mv57.framer.app/agent-preview
Boxes: .scratch/clean-layers-zeppelin-cat/w06/06-boxes.json
Compare: .scratch/clean-layers-zeppelin-cat/w06/06-framer-compare.png
