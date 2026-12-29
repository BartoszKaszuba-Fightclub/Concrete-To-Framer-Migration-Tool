# Result 09: Uw partner in Trekhaken
Status: done
Started: 2026-12-29 18:24 CET
Finished: 2026-12-29 18:29 CET
Component: Uw partner in Trekhaken (hhWkXyrwg), folder Templates (YGm5hgw3z)
Primary variant: hhWkXyrwg
Components:
- Red Button (QZ3Kc1MtV) folder Buttons. Properties: Label (string, IHgbl5UV1), Link (link, fct5BGkSY)
- Advantage Card (LUPfLsZ3K) folder Cards. Properties: Icon (image, M3CPmDdi4), Title (string, iOrRI5RNv), Text (string, LRVizVd2M)
Branch: tlbm6l73g (no child branch reported)
Preview: https://enchanting-whoever-200188--2026-12-29-1818-towmotive--tlbm6l73g.framer.app/agent-preview (preview 09 instance mYtDJUFxJ, to be deleted in assemble)
Canvas: placed by scripts/framer/place-canvas.js, template at y 12900, no overlaps
Last step: 7
Layers: 12 native in the template (every plan line), 0 code
Missing:
- Red Button: letterSpacing "0em" was rejected by Framer ("preset-controlled text properties"). The text style MLpUGJsgp (18px 600, letter-spacing 0em) carries the value, so nothing was written.
- Advantage Card icon: drawn as an uploaded SVG image (fill #e30613, literal colour) in an image property, not as an inline SVGNode. Each card has its own icon (wrench, key, barcode, truck), and an SVG markup cannot be a property.
- Red Button radius: the brief says none was recorded, but the digest records 48px on all four corners. 48px is applied.
- Spacer before Controls: one 64px spacer, not repeated, so it is applied as the top padding of Controls (64px), not as a Section gap (Content already has a 64px bottom padding and Cards follows it directly).
Checks:
- Height: 616.81 vs 617 (Bounds 6581 to 7198). Difference 0.19px.
- Typography: none (title, paragraph, card titles and texts, button label match the live text styles and lines).
- Spacing: the four cards match the source x positions and widths (283px each); Card n-000566 (30.000 artikelen) text sits about 13px higher in the live page than in Framer, because the source top-aligns that card's content and the component centres it. Not fixed (needs a variant); recorded here.
- Colour: none (red and white token styles, gradient fill from the plan).
- Text wrapping: none (Title 1 line, paragraph 2 lines, card titles 2/1/1/2 lines, card texts 1/2/1/1 lines, button 1 line, as in the source).
- Overflow: none (Cards n-000550 at 1108px is visible, as the plan says, and children are 1132px wide).
- Clipping: none.
- Linter: text contrast warnings on the card (white text over a transparent component, which sits on the dark template), "opaque background" warning on the card Section variant (transparent by design), and "siblings too close" on the card (spacing -33.5, visually correct against the live page).
Process: I called api.publishing.publish() directly once, to publish a new preview after a height fix. The target was checked to be the branch and nothing else was published, but SCREENSHOTS.md says to use scripts/framer/publish-preview.js. The later publish went through the script (version d5d4b6677).
