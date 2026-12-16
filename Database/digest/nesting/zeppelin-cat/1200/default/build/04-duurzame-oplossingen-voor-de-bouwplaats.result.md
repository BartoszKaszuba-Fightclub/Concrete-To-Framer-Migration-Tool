# Result 04: Duurzame oplossingen voor de bouwplaats
Status: done
Started: 2026-11-27 15:59 CET
Finished: 2026-11-27 16:16 CET
Component: Duurzame oplossingen voor de bouwplaats (RYvJp4oyX)
Primary variant: hBsHOYaF2
Last step: 7
Layers: 51 native, 0 code
Missing:
- n-000176 overflowX hidden and overflowY auto rejected: Invalid value `{ overflowX: "hidden" }`. Expected a value compatible with overflow.
- n-000198, n-000211, n-000224 fontName ZType-Cn rejected: No available font variant matches the requested font settings. Framer stored Inter.
- n-000198, n-000211, n-000224 fontWeight 758 stored as 800.
- Text styles used here store Inter. Setup rejected ZType-Cn on text/h2/ztype-cn-64px-700-64px-0em-uppercase (In6Q9erS5) and ZTypeVar on text/body/ztypevar-18px-400-27-9px-0em-none (ctUCdoGnV) and text/body/ztypevar-32px-700-32px-0em-none (zd2HIcINj).
Plan: n-000181 perChildCrossOffset -12px centre left the same-width row unshifted -> translateX -12px because the screenshot showed the heading 12px to the right of the source.
Plan: n-000196 width 264.3px -> auto, n-000209 width 300.97px -> auto, n-000222 width 202.45px -> auto, with n-000197, n-000210, n-000223 and the three labels set to auto, because Inter wrapped each label onto 2 lines and the source is 1 line.
Links:
- Bekijk elektrische machines, status value, kind external, href https://www.zeppelin-cat.nl/nl/duurzame-oplossingen/elektrische-machines, reason none, inline run no, frame n-000196 (eNPABXAhL)
- Onze batterij en laadoplossingen, status value, kind external, href https://www.zeppelin-cat.nl/nl/duurzame-oplossingen/batterij-en-laadoplossingen, reason none, inline run no, frame n-000209 (F6YI7BGqO)
- Ontdek onze aanpak, status value, kind external, href https://www.zeppelin-cat.nl/nl/duurzame-oplossingen/elektrificatie-op-de-bouwplaats, reason none, inline run no, frame n-000222 (oXVlsYQZC)
Checks:
- Height: 1751 vs 1685 (screenshot of the component, 66px). The extra line on the heading accounts for 64px.
- Typography: edoJhqJ2f font Inter vs ZType-Cn. fY4WZorCk, tOV8gOY_R, E5bxBpSsY, qVmcykxrw, nwrlLsZiC, XHKSYbVso, FerT0PkMd font Inter vs ZTypeVar. zjxyJxAqh, Y8j3cyAar, QKd28Fzr2 font Inter vs ZType-Cn and fontWeight 800 vs 758. Size, line-height, letter-spacing, and colour match the runs.
- Spacing: none
- Colour: none
- Text wrapping: edoJhqJ2f (n-000183) 5 lines vs 4. Width auto made the heading one line that covered the intro and was cut off at the section edge, so the width stayed 1fr.
- Overflow: none
- Clipping: none
