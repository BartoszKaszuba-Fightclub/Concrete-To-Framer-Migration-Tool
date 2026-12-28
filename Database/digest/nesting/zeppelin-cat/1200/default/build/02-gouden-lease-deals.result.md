# Result 02: Gouden Lease Deals
Status: done
Started: 2026-11-27 15:59 CET
Finished: 2026-11-27 16:18 CET
Component: Gouden Lease Deals (jNlXy6gyK)
Primary variant: Y5zcciOdx
Last step: 7
Layers: 63 native, 0 code
Missing:
- fontName ZType-Cn was rejected on n-000052 and the button labels n-000056, n-000072, n-000088, n-000104, n-000120 (No available font variant matches the requested font settings). Framer stored Inter.
- Text styles text/h2/ztype-cn-64px-700-64px-0em-uppercase (In6Q9erS5) and text/body/ztypevar-18px-400-27-9px-0em-none (ctUCdoGnV) read back fontName Inter. The source families are ZType-Cn and ZTypeVar.
- fontWeight 668 on n-000052 read back 700. fontWeight 758 on the button labels read back 800.
- SVGNode fill and overflow were rejected. The path fill in the markup is rgb(254, 254, 254), the same value as color/rgba-254-254-254-1. The node fill property stayed rgba(0, 0, 0, 1).
- No variants. The five slides do not share a box and each has opacity 1, so the variant rule does not apply. Previous and next href is #, so link.href stays empty and there is no variant tap.
- cmp-007 and cmp-035 are the same previous control at x 1058, y 820. cmp-008 and cmp-036 are the same next control at x 1106, y 820. Both copies are in the component.
- Link Bekijk het aanbod, status value, kind external, href https://www.zeppelin-cat.nl/nl/nieuws/gouden-deals, on frame n-000054, not an inline run.
- Link Bekijk het aanbod, status value, kind external, href https://www.zeppelin-cat.nl/verhuur, on frame n-000070, not an inline run.
- Link Check de voorwaarden, status value, kind external, href https://www.zeppelin-cat.nl/ambassador-club, on frame n-000086, not an inline run.
- Link Meer informatie, status value, kind external, href https://www.zeppelin-cat.nl/nl/services/CAT-Central, on frame n-000102, not an inline run.
- Link Meer informatie, status value, kind external, href https://www.zeppelin-cat.nl/nl/services/servicebelofte, on frame n-000118, not an inline run.
- Link previous, status value, kind anchor, href #, on n-000126. link.href left empty.
- Link next, status value, kind anchor, href #, on n-000129. link.href left empty.
Plan: build roots placed absolute at their measured x and y, because the screenshot shows one card and a peek of the next. A vertical stack of the five 600px slides would not fit the 1020px band.
Plan: n-000052 width 578px -> auto because the heading wrapped to 2 lines. It is 1 line.
Plan: n-000068 width 464px -> auto because the heading wrapped. It is 1 line.
Plan: n-000084 width 1fr -> auto. It is 1 line.
Plan: n-000116 width 1fr -> auto. It is 1 line.
Plan: n-000056, n-000072, n-000088, n-000104, n-000120 width 1fr -> auto, and their button frames width -> auto, because the labels wrapped to 2 lines. Each label is 1 line.
Plan: n-000100 width 1fr kept. Width auto clipped the heading, so the plan width stayed.
Plan: n-000117 width 629px kept. Width auto clipped the paragraph, so the plan width stayed.
Checks:
- Height: 1020 vs 1020. The component screenshot is 1200×1020. The card pixels run from y 187 to y 787.
- Typography: n-000052 fontName Inter vs ZType-Cn, fontWeight 700 vs 668. Button labels fontName Inter vs ZType-Cn, fontWeight 800 vs 758. h2 preset In6Q9erS5 and body preset ctUCdoGnV fontName Inter vs ZType-Cn and ZTypeVar. Size, line-height, letter-spacing, and colour match the run.
- Spacing: n-000054, n-000055, n-000070, n-000071, n-000086, n-000087, n-000102, n-000103, n-000118, n-000119 width auto vs the plan px widths, so the labels stay one line. Overlay padding, gap 32px, and alignment start match the plan on the read-back.
- Colour: none. Fills use the colour tokens. The overlay gradient read back as linear-gradient(0deg, rgb(0, 0, 0) 0%, rgba(0, 0, 0, 0.12) 50%, rgba(0, 0, 0, 0.06) 100%).
- Text wrapping: n-000069 3 lines vs plan 4. n-000100 3 lines vs plan 2. n-000117 5 lines vs plan 4. The other text layers match their plan line counts.
- Overflow: none
- Clipping: none
