# Result 06: Wat vraagt uw bouwplaats vandaag?
Status: done
Started: 2026-12-31 15:04:57 CET
Finished: 2026-12-31 15:08:49 CET
Component: Wat vraagt uw bouwplaats vandaag? (NVR95G6Rr)
Primary variant: rljRKQkgY
Components:
- Icon Card (QZZ2VprDR) folder Cards. Properties: icon: string (sfoEHnH_t), heading: string (efDqzQgRi), text: string (zRmUN_6Jb)
- Wat vraagt uw bouwplaats vandaag? (NVR95G6Rr) folder Templates. Properties: none
Last step: 7
Layers: 22 native, 0 code
Missing:
- Brief look line said transparent fill, text rgb(33, 37, 41), radius 0px. Digest cards have fill rgb(11, 11, 11), text rgb(255, 204, 0), radius 12px. Built from the digest.
- n-000529, n-000537, n-000545, n-000553: digest SVG markup is a use href with no path data. Icons do not draw.
- icon property sfoEHnH_t is a string and is not bound to the SVG layer.
- n-000529 overflow clip rejected: Cannot apply overflow to SVGNode.
- n-000508 overflowX hidden / overflowY auto: Framer rejected overflowX. overflow hidden was stored.
- n-000517 fontWeight 668 stored as 400. ZType-Cn in this project has weight 400 only.
- n-000530, n-000538, n-000546, n-000554 fontWeight 700 stored as 400. Preset Czshc7odz stores ZTypeVar weight 400.
- cmp-036 typography.0004 named from digest values: ZType-Cn 64px 668 64px uppercase rgb(33, 37, 41).
- cmp-036 typography.0002 and cmp-058 to cmp-061 typography.0002 named from digest values: ZTypeVar, colour rgb(255, 204, 0) on svg nodes. No visible text uses that ref.
- Nested typography refs cmp-054 (0002, 0004), cmp-055 (0001), cmp-057 (0002) were not built. Those digests are nested.
- Links: none in the digest.
Plan: n-000510 768px x 1142px at top 0px -> 768px x 470px at top 672px because the screenshot showed the decoration at the bottom, not stretched over the heading.
Plan: n-000528 width 260px -> 1fr because the fourth instance is 1068px wide and the title Advies op maat is one line.
Checks:
- Height: 1142 vs 1142
- Typography: n-000517 fontWeight 400 vs 668; n-000530 n-000538 n-000546 n-000554 fontWeight 400 vs 700
- Spacing: none
- Colour: none
- Text wrapping: none
- Overflow: none
- Clipping: none
