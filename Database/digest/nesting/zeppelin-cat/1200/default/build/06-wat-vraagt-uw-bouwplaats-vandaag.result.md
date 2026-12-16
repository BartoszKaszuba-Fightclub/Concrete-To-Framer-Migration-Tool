# Result 06: Wat vraagt uw bouwplaats vandaag?
Status: done
Started: 2026-11-27 15:59 CET
Finished: 2026-11-27 16:14 CET
Component: Wat vraagt uw bouwplaats vandaag? (WzGqj_2Ki)
Primary variant: s0tDN0dur
Last step: 7
Layers: 51 native, 0 code
Missing:
- n-000255 fontName ZType-Cn rejected: No available font variant matches the requested font settings. Stored fontName Inter.
- n-000255 fontWeight 668 stored as 700.
- ZTypeVar is not available. Text styles text/h2/ztypevar-40px-700-40px-0em-none (zXoovx6VF), text/body/ztypevar-16px-400-26px-0em-none (BvHNMg1dO) and text/body/ztypevar-18px-400-27-9px-0em-none-2 (XZTqRT58u) store fontName Inter.
- n-000246 overflowX hidden rejected: Invalid value. overflowY auto was not applied.
- overflow hidden rejected on SVGNode n-000267, n-000275, n-000283, n-000291.
- n-000267, n-000275, n-000283 and n-000291 markup is a sprite use with no path (Add-Circle-Bold, Alarm-Bell-Ring, Alert-Bell-Notification-2, Alert-Octagon-1). The icons do not paint. Clearing the SVG fill was rejected.
- n-000247 height null rejected. Height stayed 1142px, with top 0 and bottom 0.
- Plan: n-000248 768px×1142px at left 432px top 0px -> 778px×470px at left 422px bottom 0px because the screenshot shows the stripe graphic at its natural size on the bottom-right edge.
- Plan: n-000290 padding 0px 707.09px 0px 0px -> 0px because that right padding wrapped "Advies op maat" onto two lines and the screenshot shows one left-aligned line.
- Plan: n-000292 width 1fr -> auto because it wrapped to 2 lines against lines 1. Width auto on n-000255 overflowed the column and overlapped n-000258, so that width was put back to 1fr.
Checks:
- Height: 1206 vs 1142
- Typography: n-000255 fontName Inter vs ZType-Cn, fontWeight 700 vs 668; n-000258, n-000268, n-000270, n-000276, n-000278, n-000284, n-000286, n-000292, n-000294 fontName Inter vs ZTypeVar. Size, line-height, letter-spacing and colour match the run.
- Spacing: n-000290 padding 0px vs plan 0px 707.09px 0px 0px
- Colour: none
- Text wrapping: n-000255 4 lines vs 3
- Overflow: none
- Clipping: none
