# Result 06: Deze nieuwe modellen hebben nu een trekhaak beschikbaar
Status: done
Started: 2026-12-28 17:32 CET
Finished: 2026-12-28 17:40 CET
Component: Deze nieuwe modellen hebben nu een trekhaak beschikbaar (XTA2446fY), folder Templates
Primary variant: XTA2446fY
Components:
- Carousel Arrow Button (LCHv3CSxh) folder Buttons. Properties: none
- Carousel Dot Button Slate (MHkW1kskb) folder Buttons. Properties: none
- Carousel Dot Button Black (N_ouG3E05) folder Buttons. Properties: none
- Partner Login Button (DZYfp9zMQ) folder Buttons. Properties: label (string, eZ_aZk7h7), link (link, LY9tzhLmD)
- Waited on, placed 8x: Product Card (uv6n73t2i, brief 04 result done). Properties: image (), title (), link ()
- Not placed: Text Link Button (VTPjyr6ZZ, brief 04). No node of this template's plan uses it.
Last step: 6
Layers: all native, 0 code
Preview: instance "preview 06" (uL0edadNy) on /agent-preview, kept for assemble. Branch preview: https://enchanting-whoever-200188--2026-12-28-1711-towmotive--ikf88j3m2.framer.app
Child branch: none
Missing:
- Carousel Arrow Button: the brief lists no property for the icon. The next arrow (cmp-024) is the same component, rotated 180 degrees on its instance (n-000424). The chevron-right path is the mirror of chevron-left, so this matches.
- Carousel Dot Button Slate and Black: the brief says radius none. The digest (n-000418, n-000419 to n-000423) says 50%, a circle. Built 50%. The brief should be corrected.
- Partner Login Button: the brief says radius none. The digest (n-000427) says 48px with a 2px solid border. Built 48px. The brief should be corrected.
- Instance opacity, not a component property: prev arrow n-000415 at 0.35, next arrow n-000424 at 1, Black dots n-000419 to n-000423 at 0.2, Slate dot n-000418 at 1. Paragraph text n-000297 at 0.6 on its layer.
- Button row n-000427: the 16px spacer is a wrapper frame's top padding, because an instance cannot take leading padding.
- Arrow icon text style text/button/poppins-16px is not applied: the arrow has no glyphs. Dot fonts are not applied (no glyphs).
- Product Card photos carry the Product Card's grey overlay (brief 04 component). The live side of the compare shows broken image placeholders, so the photos are not compared with the live crop.
- Card width: the plan uses 349.33 px per instance. Brief 04 paints the card at 358.66 px. Built 349.33 px. The eight cards run past the Cards frame as in the source, and the Section clips them at 1440 px.
Checks:
- Height: 923 vs 923 (Bounds 3867 to 4790)
- Typography: none (heading 4 lines, paragraph 6 lines, button label 1 line, all as the plan)
- Spacing: Row n-000291 changed, see the Plan line below. Otherwise none.
- Colour: none (paragraph opacity 0.6 set, as the source)
- Text wrapping: none
- Overflow: Cards n-000300 intentionally overflows, as in the source
- Clipping: none (Section n-000284 and Controls n-000417 clip, as the source)
Plan: n-000291 padding 0px 12px 0px 12px and width 1132px -> padding 0px and width 1108px because the source puts the title at x 166 and the paragraph at x 732, and the built row put them at 178 and 744.
