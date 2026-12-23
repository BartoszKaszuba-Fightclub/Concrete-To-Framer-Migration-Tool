# Result 06: Wat vraagt uw bouwplaats vandaag?
Status: done
Started: 2026-12-22 15:10:42 CET
Finished: 2026-12-22 15:15:45 CET
Component: Wat vraagt uw bouwplaats vandaag? (F6xfn2GQs)
Primary variant: queMUUAmh
Components:
- Wat vraagt uw bouwplaats vandaag? (F6xfn2GQs) folder Templates
Last step: 7
Layers: 51 native, 0 code
Missing:
- n-000255 fontName ZType-Cn weight 668: Framer refused ZType-Cn and stored Inter 400
- Text styles for ZTypeVar and ZType-Cn stored Inter 400; card titles are 40px weight 400 instead of ZTypeVar 700
- n-000267, n-000275, n-000283, n-000291: digest SVG markup is a use href with no path data
- n-000246 overflowX hidden / overflowY auto: Framer rejected overflowX; overflow hidden was stored
- SVG overflow and fill cannot be applied on SVGNode
- Links: none in the digest
Plan: n-000252/row1 alignment start -> end because the screenshot showed the intro sitting on the heading baseline
Plan: n-000248 768px x 1142px -> 768px x 470px at top 672px because the decoration stretched over the heading
Plan: n-000292 width 1fr -> auto because Inter wrapped Advies op maat onto 2 lines
Checks:
- Height: 1206 vs 1142
- Typography: n-000255 font Inter vs ZType-Cn, weight 400 vs 668; n-000268 n-000276 n-000284 n-000292 font Inter vs ZTypeVar, weight 400 vs 700; n-000258 n-000270 n-000278 n-000286 n-000294 font Inter vs ZTypeVar
- Spacing: n-000252/row1 height 256 vs 192 because the heading is 4 lines; n-000256 y 304.38 vs source offset 80.44 from the heading top
- Colour: none
- Text wrapping: n-000255 (4 vs 3)
- Overflow: none
- Clipping: none
