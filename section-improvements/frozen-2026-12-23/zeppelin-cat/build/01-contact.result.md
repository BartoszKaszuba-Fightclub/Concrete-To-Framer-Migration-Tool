# Result 01: Contact
Status: done
Started: 2026-12-22T15:10:00+01:00
Finished: 2026-12-22T15:14:13+01:00
Component: Contact (DZXWhyO5e)
Primary variant: j4NMFxghr
Components:
- cmp-001 (pFDZslJUb) folder Buttons
- Contact (DZXWhyO5e) folder Templates
Last step: 7
Layers: 16 native, 0 code
Missing:
- n-000025 fontName ZType-Cn rejected: No available font variant matches the requested font settings. Framer stored Inter.
- n-000025 fontWeight 758 stored as 800
- n-000013-text, n-000015-text, n-000017-text preset C5fKd6feV stores Inter, source ZType-Cn
- n-000012 after, n-000014 after preset HUXBi497V stores Inter, source ZType-Cn
- Link: Over ons, destination status value, kind external, href https://www.zeppelin-cat.nl/nl/over-ons, reason none, wrapping frame n-000013, not an inline run
- Link: Locaties, destination status value, kind external, href https://www.zeppelin-cat.nl/nl/locaties, reason none, wrapping frame n-000015, not an inline run
- Link: Nieuws, destination status value, kind external, href https://www.zeppelin-cat.nl/nl/nieuws, reason none, wrapping frame n-000017, not an inline run
- Link: Contact, destination status value, kind external, href https://www.zeppelin-cat.nl/nl/contact, reason none, wrapping frame n-000023, not an inline run
- Plan: n-000012 direction vertical padding 0px 2.67px 0px 0px -> horizontal padding 0 because the screenshot shows the ::after pipe to the right of Over ons
- Plan: n-000014 direction vertical padding 0px 2.67px 0px 0px -> horizontal padding 0 because the screenshot shows the ::after pipe to the right of Locaties
- Plan: Contact roots stacked vertically -> absolute at measured offsets because the three links share y 12 and the button sits at y 56, and a vertical stack cannot equal Bounds height 108
- Plan: n-000013-text, n-000015-text, n-000017-text, n-000025-text width 1fr -> auto because Inter wrapped past plan lines 1
Checks:
- Height: 108 vs 108
- Typography: n-000013-text font Inter vs ZType-Cn; n-000015-text font Inter vs ZType-Cn; n-000017-text font Inter vs ZType-Cn; n-000025-text font Inter vs ZType-Cn, weight 800 vs 758; n-000012 after font Inter vs ZType-Cn; n-000014 after font Inter vs ZType-Cn
- Spacing: n-000012 width 112.27 vs 87.33; n-000013 width 109.27 vs 84.66; n-000014 width 108.47 vs 84.44; n-000015 width 105.47 vs 81.77; n-000016 width 97.27 vs 75.2; n-000017 width 97.27 vs 75.2; n-000023 width 95.2 vs 83.02
- Colour: none
- Text wrapping: none
- Overflow: n-000012 overlaps n-000014; n-000014 overlaps n-000016; n-000016 extends past source right edge 1274
- Clipping: none
