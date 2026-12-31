# Result 05: Meer inzicht, meer controle
Status: done
Started: 2026-12-31T15:04:00+01:00
Finished: 2026-12-31T15:15:17+01:00
Component: Meer inzicht, meer controle (kI89xUHb2)
Primary variant: k_5yiQYhE
Components:
- Media Split (h1aUps2lX) folder Cards. Properties: image: image (IBnzCwkfy), title: string (Hski_8JHv), text: string (sDWI316Te), button label: string (gF3RtFdKY), button link: link (WWNaEXBXr)
- Meer inzicht, meer controle (kI89xUHb2) folder Templates. Properties: none
Last step: 7
Layers: 13 native, 0 code
Missing:
- cmp-035 and cmp-052 typography.0001: digest names ZType-Cn 20px weight 758 line-height 30px colour rgb(11, 11, 11); tokens.json has no entry. Yellow Button owns that look. Published weight 400 vs 758.
- cmp-035 and cmp-052 typography.0002: digest names ZType-Cn 64px weight 668 line-height 64px uppercase colour rgb(254, 254, 254); tokens.json has no entry. Layer uses those digest values. Framer stored fontWeight 400.
- cmp-015 typography.0001: same as typography.0001 above; Yellow Button owner brief 02.
- Brief names one text property; digest has two body paragraphs. n-000503 binds to text. n-000504 stays the captured second paragraph.
- n-000487 overflowX hidden and overflowY auto rejected: Framer expected a value compatible with overflow. Overflow stays visible.
- n-000505 paddingTop 44px rejected on ComponentInstanceNode. Spacer 44px placed as paddingBottom on Content n-000502.
- Plan: n-000501 width 1fr -> 500px because ZType-Cn weight 400 kept MEER on the first line; the crop wraps after the comma.
- Link n-000505: label "Onze services", destination value, kind external, href https://www.zeppelin-cat.nl/nl/services, not an inline run. Set on Media Split button link, passed to Yellow Button.
Checks:
- Height: 784.09 vs 784
- Typography: n-000501 fontWeight 400 vs 668. n-000318 fontWeight 400 vs 758. Other checked runs match font, size, line-height, letter-spacing, and colour.
- Spacing: n-000501 width 500 vs plan 534. Other checked padding, gap, and alignment match the plan.
- Colour: none
- Text wrapping: none
- Overflow: none
- Clipping: none
