# Result 09: Uw partner in Trekhaken
Status: done
Started: 2026-12-28 17:28 CET
Finished: 2026-12-28 17:38 CET
Component: Uw partner in Trekhaken (KoQjcE6Dj)
Primary variant: KoQjcE6Dj
Components:
- Red CTA Button (eczRrDMZd) folder Buttons. Properties: label (string, CbNUdzM4d), link (link, e9SzTfEPW)
- Feature Card (JfDvF3gdd) folder Cards. Properties: icon (image, e9KGl3Pnr), title (string, wszUnLXFF), text (string, OhG9BRFgK)
Last step: 7
Layers: 53 native, 0 code
Missing:
- Red CTA Button radius: the brief says none, the digest n-000583 says 48px on all corners. Built 48px (digest). Brief to be checked.
- Feature Card: the brief asks for an image property "image (icon)". Built as an image variable (icon) on a 34 px frame, with the four icons uploaded as SVG files (currentColor replaced by #e30613). The inline SVG node cannot take a variable: Framer rejects a binding on SVGNode.svg ("Expected a string").
- Card n-000576 (truck): the source icon box is 42.5 x 34 px, built 34 x 34 px. The text of that card sits 8 px left of the source. One icon property cannot change its width.
- Feature Card: the component's background is transparent, so the linter warns that a variant should have an opaque fill. This is expected: the source card has no fill.
- Feature Card: the linter reports the icon column and the text column as too close (spacing -33.5). The measured boxes show no overlap.
- The text layers Title n-000547 and Text n-000549 are centred from the screenshot crop (widthNote).
Checks:
- Height: 616.81 vs 617 (Bounds 6581 to 7198). Difference 0.19 px.
- Typography: none (all text layers use the run's style preset, line counts match: title 1, paragraph 2, card titles 2/1/1/2, card texts 1/2/1/1, button label 1)
- Spacing: Controls n-000581 has the 64 px spacer as its top padding (plan spacer rule). Card wrapper and text columns: text column height 100% and instance height 83.19 px, so the cards match the source's stretched row. Otherwise none (Content n-000544 height 224.44 vs 224.42; Cards 83.19; Controls 117.38; button x 615.08 vs 615.09).
- Colour: none. Paragraph n-000549 opacity 0.6 on the text layer (no wrapper in plan).
- Text wrapping: none
- Overflow: n-000550 children extend 12 px outside its box, as the plan notes. effects.clipping is empty, so overflow is visible.
- Clipping: none
Notes:
- Plans: review-runs/builds/2026-12-28-1711-towmotive-2/plans/plan-cmp-038.json, plan-cmp-027.json, plan-cmp-087.json
- Preview: https://enchanting-whoever-200188--2026-12-28-1711-towmotive--ikf88j3m2.framer.app/agent-preview (version d4fd987d4)
- Preview instance: "preview 09" (KrhZj4UjP) on /agent-preview. Kept for assemble to remove.
- Compare image: /tmp/claude-1000/s/515602139429/scratchpad/builds/p2-towmotive-2/w09/09-framer-compare.png
- Shared branch: ikf88j3m2. No child branch created. Other workers' components (Text Link Button, Product Card, etc.) are on the branch and were not touched.
