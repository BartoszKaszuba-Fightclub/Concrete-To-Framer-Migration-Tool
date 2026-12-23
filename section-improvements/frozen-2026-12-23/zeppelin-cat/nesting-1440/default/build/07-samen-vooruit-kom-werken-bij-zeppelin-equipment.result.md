# Result 07: Samen vooruit. Kom werken bij Zeppelin Equipment
Status: done
Started: 2026-12-22T15:10:00+01:00
Finished: 2026-12-22T15:14:51+01:00
Component: Samen vooruit. Kom werken bij Zeppelin Equipment (Lp0UURXtl)
Primary variant: OEo_O4thY
Components:
- cmp-016 (vWazPs1Ls) folder Buttons
- Samen vooruit. Kom werken bij Zeppelin Equipment (Lp0UURXtl) folder Templates
Last step: 7
Layers: 14 native, 0 code
Missing:
- n-000313 fontName ZType-Cn rejected: No available font variant matches the requested font settings
- n-000313 fontWeight 758 was not stored after the font rejection
- n-000308 fontName ZType-Cn rejected: No available font variant matches the requested font settings
- n-000308 fontWeight 668 was not stored after the font rejection
- n-000310 text style K5fHm3TkP stores Inter 400 because setup recorded ZTypeVar as missing
- n-000311 paddingTop 44px rejected on ComponentInstanceNode; used wrapper n-000311 pad
- link Onze vacatures: destination status value, kind external, href https://www.zeppelin-cat.nl/nl/werken-bij, reason none, not an inline run; literal href set on n-000311
Plan: n-000313 1fr -> auto because the published label wrapped to 2 lines
Plan: n-000311 162.8px -> auto because the published label needed more than 162.8px
Plan: n-000312 162.8px -> auto because the published label needed more than 162.8px
Plan: n-000308 1fr -> auto because it wrapped to 5 lines, then 1fr again because auto overflowed the column
Checks:
- Height: 1008.08 vs 944 (64.08px over; heading is 5 lines in Inter)
- Typography: n-000308 font Inter vs ZType-Cn, weight 400 vs 668; n-000310 font Inter vs ZTypeVar; n-000313 font Inter vs ZType-Cn, weight 400 vs 758. Size, line-height, letter-spacing, and colour match the run
- Spacing: n-000309 padding 40px 0 0 0 vs plan 0 (spacer before n-000309); n-000311 pad holds the 44px spacer; n-000311 and n-000312 width auto vs plan 162.8px
- Colour: none
- Text wrapping: n-000308 (5 vs 4)
- Overflow: none
- Clipping: none
