# Result 09: Uw partner in Trekhaken
Status: done
Started: 2026-12-27 17:30 CET
Finished: 2026-12-27 17:41 CET
Component: Uw partner in Trekhaken (SqKbrJWzP)
Primary variant: SqKbrJWzP
Components:
- Pill button red (VM5Sg1VA8) folder Buttons. Properties: Label (string, nM9b_irpv), Link (link, vI_8rHbwu)
- USP Card (u0xNeX_Kt) folder Cards. Properties: Icon (image, ZvaDkG6vT), Title (string, j1EtZWHtx), Text (string, Tc_Z4V6D4)
Last step: 7
Layers: all native (no code layers). Template: 1 section, 2 content text layers, 3 frames, 4 USP Card instances, 1 Pill button instance. Pill button: 1 frame, 1 label. USP Card: 4 frames (root, icon column, icon, text column), 2 text layers.
Missing:
- Section n-000542: source background is a radial gradient over black. Built as the black colour token only (color/rgba-0-0-0-1). The gradient is not built.
- USP Card icon: the source icon is inline SVG. Built as an image property (SVG data URL asset) with the colour written literally as #e30613, not as inline SVG markup.
- Plan deviations (line per fix):
  - Plan: n-000581 spacer 64px -> Controls frame top padding 64px because one spacer differs from the parent gap rule (Section gap 0).
  - Plan: n-000554 icon column width 34px -> auto, because the truck icon (n-000576) is 42.5 px wide in the source (fit-image height 34 px).
  - Plan: n-000556 text column 201px -> 1fr with gap 24px, so card 4 text is 192.5 px wide as in source.
  - Plan: n-000581 box height includes the 64px top padding (source box is 53.38 px; button position matches).
- Card root height is auto. Source root is 83.19 px for all four cards; instances measure 83.19, 79.59, 55.59, 83.19. Child positions match the source.
- Transparent card fill: the linter warns about the transparent background of USP Card on the canvas. Expected, since the source card sits on the dark section.
- swiper-icons font not used (no layer in this template).
Checks:
- Height: 617 vs 617 (Bounds 6581 to 7198; source 616.98)
- Typography: none seen in the compare image; per-node read-back not done for the template text
- Spacing: Card 2 root 79.59 vs 83.19 and card 3 root 55.59 vs 83.19 (child positions match; see Missing)
- Colour: none seen in the compare image
- Text wrapping: none. Line counts match the source: Title 1, paragraph 2, card titles 2/1/1/2, card texts 1/2/1/1
- Overflow: none
- Clipping: none
