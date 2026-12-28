# Result 09: Uw partner in Trekhaken
Status: done
Started: 2026-12-27 17:35 CET
Finished: 2026-12-27 17:50 CET
Component: Uw partner in Trekhaken (cIvpFwJ0U), in Templates folder RBZMJa8ng
Primary variant: KCuKkCyIV (Section n-000542)
Components:
- Contact Button (c6pQDxFZQ) folder Buttons. Properties: Label (string, HUDyb3Old)
- Feature Card (uFvT0MmoE) folder Cards. Properties: Title (string, yiezbZzRf), Text (string, npxcxaBSQ), icon as variant enum (variant: Wrench nsTy0oXkw, Key bJ3ibpKLh, Barcode b8DQvgw2H, Truck cpRE1rxHv)
Last step: 7
Layers: 15 native, 0 code (template 7, Feature Card 6, Contact Button 2)
Missing:
- Section background: the digest gives a radial gradient (rgb(33, 41, 53) at 0% 0%, fading to transparent) over rgb(0, 0, 0). Built as the solid black fill only.
- Feature Card link: cmp-087 to cmp-090 have no link (links empty). No link property bound; the brief's link property is not built.
- Contact Button link: a string variable does not resolve on the frame link ("must resolve to link or file"). The href https://towmotive.com/contact is set literally on the frame. The unused string variable "Link" (aG5JqkaqX) stays on the component.
- Feature Card icon: built as a variant enum, not an image property (no image variable type in the docs).
- Feature Card truck icon: 42.5 px wide against 34 px for the other three. Its text column keeps 201 px.
- Feature Card roots hug their content (79.59 px and 55.59 px for the cards with shorter text, 83.19 px in the source). Icons and text positions match the source; the row height matches.
- Linter: white-on-white contrast warnings on Feature Card (the component has no fill, so the linter assumes a white page). Transparent-background warning on the variants. Both expected for transparent cards.
- Preview page: "preview 09" (instance on /agent-preview) remains; assemble removes it.
Checks:
- Height: 617 vs 616.98 (Bounds 6581 to 7198). Diff 0.02 px.
- Typography: none. Title (WIiMDSIcW), text (BBWBK9kG8), card title (unPyBJ8kh), card text (kU1a6a56h), button (HGM2oXzyC) match the run; line counts match (title 1, text 2, card titles 2/1/1/2, card texts 1/2/1/1).
- Spacing: none beyond the card root heights noted above. Section 96/154 padding, content 106.33 and 64 bottom, gap 40, controls 64 top, button padding 13.2/26 match the plan. Positions match the source within 0.02 px.
- Colour: none in the build. Section fill is color/rgba-0-0-0-1; card icons use the literal rgba(227, 6, 19, 1) of color/rgba-227-6-19-1; title and text white.
- Text wrapping: none (line counts equal source). Title and paragraph set to centre alignment from the screenshot.
- Overflow: none
- Clipping: none
