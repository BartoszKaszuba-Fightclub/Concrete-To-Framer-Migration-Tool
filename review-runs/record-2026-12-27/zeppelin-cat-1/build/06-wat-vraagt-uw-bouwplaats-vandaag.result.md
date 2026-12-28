# Result 06: Wat vraagt uw bouwplaats vandaag?
Status: done
Started: 2026-12-27 21:47 CET
Finished: 2026-12-27 (after preview version 2b6a4e2cf)
Component: Wat vraagt uw bouwplaats vandaag? (db4kIHdcy), folder Templates
Primary variant: db4kIHdcy (no variants)
Components:
- Feature Card (im1BRDIIB) folder Cards. Properties: Title (string, $control__nnjUN7VOC), Text (string, $control__moh3Ts7rv)
- Feature Card Wide (JyFWwlq7k) folder Cards. Properties: Title (string, $control__Iw3Kb0y9W), Text (string, $control__XCBxh_m0d)
Preview instance: preview 06 (qqg4kEIn9) on /agent-preview, width 1440
Child branch: none
Last step: 7
Layers: 23 native (template 9, instances 4, two card components 10), 0 code
Missing:
- Icons, all four cards: each icon is a `<use href>` to an external Streamline sprite (Add-Circle-Bold, Alarm-Bell-Ring, Alert-Bell-Notification-2, Alert-Octagon-1, all under /packages/enorm_blackbox/.../icons/). The capture has no copy and the markup has no path data. The 56x56 logo frames are empty and no icon property exists. Nothing substituted.
- Feature Card look: the brief's values do not match cmp-058. The visible card is n-000526 (fill rgb(11,11,11), colour style VamceNPLA), not the transparent n-000525 wrapper. Title and text are yellow (D0Pm1ev96), not rgb(33,37,41). Body is 16px/26px (C2rQXYSlZ), not 18px/27.9px. Title is 40px (kxfjcoHB1). Corner radius 12px. Built from the digest.
- Feature Card Wide: cmp-061 has a different layout (1068x210, one-line title and text). Built as a second component, not as a variant.
- Title n-000517: source weight 668 (ZType-Cn 64px). Framer stores ZType-Cn at 400 only. No text style matches, so the preset is unset. Set font ZType-Cn 64px, lh 64px, letter-spacing 0em, uppercase, colour TWO85U31g. Weight 400 is shown instead of 668.
- Card titles (kxfjcoHB1): source weight 700, stored 400 (font gap, same as brief 03).
- Decoration n-000510: the background SVG has no background-size or position in the digest. Shape is 768x470 at y 672 (the SVG's natural height, bottom aligned). Stripe alignment is close but not exact.
Checks:
- Height: 1142 vs 1142 (preview 06, measured by scripts/framer/preview.mjs)
- Typography: n-000517 weight 668 vs 400; card titles weight 700 vs 400 (see Missing)
- Spacing: none. Cards 2 and 3 have two-line titles, so they measured 302px. Feature Card now has minHeight 316px, and all four cards measure 316 / 210 px.
- Colour: none. Compare image checked after the fixes.
- Text wrapping: none. Line counts match plan: n-000517 3, n-000520 4, card titles 3/2/2, card texts 2/3/3, wide title 1, wide text 1.
- Overflow: none
- Clipping: none
