# Result 09: Uw partner in Trekhaken
Status: done
Started: 2026-12-28 16:09 CET (approximate: first file of this worker)
Finished: 2026-12-28 16:20 CET (approximate)
Component: Uw partner in Trekhaken (AB2R1BIC7), folder Templates (TwT5pVRCy)
Primary variant: AB2R1BIC7
Components:
- Pill Button Red (Uvm0sXt59) folder Buttons (X8o0fgov7). Properties: Label (string, sOSF_GJkw), Link (link, ZSjaeaTvZ)
- Feature Card (Bf3mqdL_p) folder Cards (GLj1GjmKB). Properties: Image or icon (image, H669xC4Y7), Title (string, FJGR70qka), Text (string, ClF1nZtxB), Link (link, D9XZBOWVZ)
Branch: 2026-12-28-1551-towmotive-2 (uiu3t6kae). No child branch.
Preview: https://enchanting-whoever-200188--2026-12-28-1551-towmotive--uiu3t6kae.framer.app/agent-preview (instance "preview 09", CHdRnBYuT, width 1440, published with scripts/framer/publish-preview.js, version a89e320d3)
Last step: 7
Layers: 20 native, 0 code
Missing:
- Section background: the source has a radial-gradient (rgb(33, 41, 53) at 20% from the top-left corner, to transparent) over the black fill. Only the flat black fill is set (colour style color/rgba-0-0-0-1, XX_zih6nq). The gradient is not drawn.
- Card 4 (Voor 15:30 besteld) icon: the source svg is 42.5 x 34 px. It is drawn in the 34 x 34 icon box of the Feature Card, so it is 8.5 px narrower than the source. The text column keeps the source position.
- Feature Card link: no href in the digests for the four cards, so the Link property stays empty on all instances.
- Feature Card icon: the svg markup has its fill set to the literal #e30613 (colour style color/rgba-227-6-19-1, EseQqacza), because currentColor does not resolve in an image fill. The svg is uploaded through create_upload_url and set as the Image or icon property.
- Linter (isolated card, placeholder sizes): "Text contrast ... too low" for the white card text on white, and "Component variants should usually have an opaque background" on the Feature Card root. Both come from the card being measured alone. The card fill is transparent as the brief says, and on the template it sits on the black section. The "siblings too close, spacing -33.5" warning on the card row is also placeholder-only: the measured positions match the source.
Plan:
- n-000552 (card root, cmp-087) height auto -> 83.19px because the source shows all four cards at 83.19 px, and cards 2 and 3 were shorter in Framer. The text column (n-000556) height is 100% so its text stays top-aligned, as in the source crop.
- n-000542 spacer 64px before n-000581 -> top padding 64px of Controls n-000581 (not a parent gap), because it is the only spacer and a parent gap would also add space between the other children.
- n-000558 alignment is left (the card text) and n-000547/n-000549 are centred. Both were read from the screenshot crop as the widthNote asks.
Checks:
- Height: 616.81 vs 617 (Bounds y 6581 to 7198). Difference 0.19 px, under 4 px.
- Typography: none differ. Every text layer uses the preset named in framer-api.md (VWr52BY4g, qNkbmGLAD, JdFzJX4AH, MEIHj6gQa, bodu92RVn). Checked visually in the compare image.
- Spacing: none differ by more than 0.5 px (for example Icon n-000555 y 343.69 vs source 343.75; button y 467.63 vs source 467.61).
- Colour: none differ on the layers. Section fill black; paragraph opacity 0.6; button fill red #e30613 with border 2px solid red and radius 48px; card text white.
- Text wrapping: none. Line counts: title 1 (plan 1), paragraph 2 (plan 2), card 1 title 2 and text 1 (plan 2 and 1), card 4 title 2 (source 2), card 3 title 1 (source 1), card 2 text 2 (source crop shows 2 lines). Button label 1.
- Overflow: Cards n-000550 (1108 px) holds the 1132 px row n-000551, as the plan notes. This is the source overhang, not a new overflow.
- Clipping: none.
