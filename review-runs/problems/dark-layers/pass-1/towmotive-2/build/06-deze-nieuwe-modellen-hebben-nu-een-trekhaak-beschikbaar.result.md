# Result 06: Deze nieuwe modellen hebben nu een trekhaak beschikbaar
Status: done
Started: 2026-12-28 16:11 CET
Finished: 2026-12-28 16:18 CET
Component: Deze nieuwe modellen hebben nu een trekhaak beschikbaar (qoNMsd3xZ), in Templates (TwT5pVRCy)
Primary variant: qoNMsd3xZ (section frame MLySNqcwZ, n-000284)
Components:
- Dot Button (w25YIYeYj) folder Buttons (X8o0fgov7). Properties: none
- Dot Button Dark (vy7Pzvkbe) folder Buttons. Properties: none
- Icon Button Small (Yw8t86l_v) folder Buttons. Properties: none
- Pill Button Grey (xNZQ1RPjQ) folder Buttons. Properties: label (string, $control__sdY9rC_GD), link (link, $control__a9ViqQrt0)
- Product Card (GpZdlLyDU) folder Cards, from brief 04 (Wait, status done). Used 8 times: Properties: image (RlJU6_dK4), heading (Z_W3q3DK2), link (slR55HRfM)
Last step: 7
Layers: 9 native (section, row, title, paragraph, carousel, cards, arrow row, controls, pill wrapper), 0 code; 17 component instances (8 Product Card, 6 dots, 2 Icon Button Small, 1 Pill Button Grey)
Plans: review-runs/builds/2026-12-28-1551-towmotive-2/plans/plan-cmp-040.json, plan-cmp-017.json, plan-cmp-019.json, plan-cmp-018.json, plan-cmp-025.json
Preview: https://enchanting-whoever-200188--2026-12-28-1551-towmotive--uiu3t6kae.framer.app/agent-preview (instance "preview 06", k2JMn5JLZ, still on the page; assemble deletes it)
Child branch: none
Missing:
- Link Button (brief 04, cmp-009 to cmp-016) is not placed in this template: the 40 by 40 arrows sit inside each Product Card, which brief 04 owns.
- Pill link variable: Framer rejects an initial value on a link variable, so it has no default; the href is set on the instance control and on the wrapper's link property.
- Right carousel arrow (n-000424, cmp-024): its source glyph is chevron-right, while Icon Button Small draws chevron-left. Placed as the same instance rotated 180 degrees.
- Product Card backgrounds: Framer shows the component's grey fill; the live capture shows white with image alt text (the live images did not load). Owned by brief 04.
Plan lines:
- Plan: n-000291 padding 0px 12px -> 0px because the title sits at x 166 in the source (the 12 px row padding is in the box, not the content). Row width 1108 px.
- Plan: the 16 px spacer before n-000427 is the leading padding of the pill wrapper, since an instance has no padding. The 72 px spacer before n-000298 is the carousel's own top padding.
Checks:
- Height: 923 vs 923 (Bounds y 3867 to 4790)
- Typography: none (title KhGfaRO97 56 px/700/64.4; paragraph pYTU6z7iS 17.008 px/400/28.01; pill bodu92RVn 18 px/600/27)
- Spacing: none after the row fix (title x 166, paragraph x 732, arrows x 595 and 833, dots x 709 to 771, pill x 166, y 789.6)
- Colour: none on the layers; paragraph opacity 0.6, left arrow 0.35, inactive dots 0.2 (from layout.opacity)
- Text wrapping: none (title 4 lines, paragraph 6 lines, pill 1 line)
- Overflow: the eight cards extend past the 1108 px carousel by design (cards frame visible, clipped by the section, as in the source)
- Clipping: section and controls frame hidden, as effects.clipping says
