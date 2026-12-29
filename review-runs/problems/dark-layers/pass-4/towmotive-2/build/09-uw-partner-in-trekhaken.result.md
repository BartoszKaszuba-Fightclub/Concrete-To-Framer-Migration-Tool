# Result 09: Uw partner in Trekhaken
Status: done
Started: 2026-12-29 14:12 CET (setup done 14:11:59; first plan written 14:14)
Finished: 2026-12-29 14:18 CET
Component: Uw partner in Trekhaken (onjcIGolA), in Templates (ref entity-ref-onjcIGolA)
Primary variant: onjcIGolA
Components:
- Red Fill Button (NBKnsM48u) folder Buttons (ref entity-ref-NBKnsM48u). Properties: label (string, nBzZWDrEj), link (link, Sb9IaO33z)
- Benefit Card (lVEpOi7EE) folder Cards (ref entity-ref-lVEpOi7EE). Properties: title (string, rK1Pb27RC), text (string, etNSjau1j); icon not bound (see Missing)
Last step: 7
Layers: 15 native, 0 code; 5 component instances in the template (4 Benefit Card, 1 Red Fill Button)
Missing:
- Benefit Card icon (SVG) property: Framer refuses an svg variable type ("Expected a supported variable type"). All four instances show the icon of card 1 (wrench, digest cmp-087 n-000555). Cards 2 to 4 need their icons: key (cmp-088 n-000562), barcode (cmp-089 n-000569), truck (cmp-090 n-000576), from their boundary.markup.
- Icon colour: the markup uses fill="rgb(227, 6, 19)" as a literal, because currentColor paints black. This equals colour style aFQWZ8a1a.
- Card box border border-0002: widths are 0px and the style is none, so no border is set.
- Linter: the Benefit Card variant has no opaque fill. This is intended: the source card box is transparent.
- Spacer n-000581: the single 64px spacer is applied as the top padding of Controls n-000581, not as a parent gap.
- Child branch: none. The session was not switched.
Checks:
- Height: 616.81 vs 617 (Bounds 6581 to 7198). Difference 0.19px.
- Typography: none differ. Button, title, paragraph, card title and card text use presets EjtzOpDnt, d2cgDqAjC, dsh33Lg4u, rznJ5Do2u and eoknL2sjg.
- Spacing: none differ after the fixes (controls moved to the section, card instances fixed at 83.19px).
- Colour: none differ on text (white) or button fill (aFQWZ8a1a). Card and frame fills are cleared; the section keeps the plan's radial gradient.
- Text wrapping: none. Line counts match the plan (title 1, paragraph 2, card titles 2/1/1/2, card texts 1/2/1/1).
- Overflow: none recorded.
- Clipping: none recorded.
Measurements: boxes /tmp/claude-1000/s/515602139429/scratchpad/builds/p4-towmotive-2/w09/09-boxes.json; compare /tmp/claude-1000/s/515602139429/scratchpad/builds/p4-towmotive-2/w09/09-framer-compare.png
Preview: https://enchanting-whoever-200188--2026-12-29-1408-towmotive--z4g1wnaia.framer.app/agent-preview (version 3159c22ce)
Plans: review-runs/builds/2026-12-29-1408-towmotive-2/plans/plan-cmp-038.json, plan-cmp-027.json, plan-cmp-087.json
