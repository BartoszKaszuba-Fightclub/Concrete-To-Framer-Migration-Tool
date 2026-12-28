# Result 05: Meer inzicht, meer controle
Status: done
Started: 2026-11-27 15:59 CET
Finished: 2026-11-27 16:16 CET
Component: Meer inzicht, meer controle (ta06Wj8Iy)
Primary variant: spgD66c3b
Last step: 7
Layers: 20 native, 0 code
Missing:
- n-000239 fontName ZType-Cn rejected: No available font variant matches the requested font settings
- n-000245 fontName ZType-Cn rejected: No available font variant matches the requested font settings
- n-000225 overflowX hidden rejected: Invalid value `{ overflowX: "hidden" }`. Expected a value compatible with overflow.
Plan:
- Plan: n-000227 height 784px top 0px -> height 464px top 320px because the source crop shows the stripe graphic scaled to the 768px box width at its natural aspect, sitting on the bottom of that 784px box
- Plan: n-000245 width 1fr -> auto, n-000243 width 150.41px -> auto, n-000244 width 150.41px -> auto because the label wrapped to 2 lines and the source is 1 line
Links:
- Onze services, destination status value, kind external, href https://www.zeppelin-cat.nl/nl/services, anchor is the wrapping frame n-000243 (Xc3mkQWxB), not an inline run
Checks:
- Height: 849 vs 784 (difference 65px)
- Typography: uREV9tHKE (n-000239) font Inter vs ZType-Cn, weight 668 size 64px line-height 64px letter-spacing 0em colour rgba(254, 254, 254) match; qVYWhS7al (n-000245) font Inter vs ZType-Cn, weight 758 size 20px line-height 30px letter-spacing 0em colour rgba(11, 11, 11) match; gQdH44gQQ (n-000241) and QICYaGsIb (n-000242) font Inter vs ZTypeVar via preset ctUCdoGnV, weight 400 size 18px line-height 27.9px letter-spacing 0em colour rgba(254, 254, 254) match
- Spacing: none
- Colour: none
- Text wrapping: uREV9tHKE (n-000239) 3 lines vs 2
- Overflow: none
- Clipping: none
