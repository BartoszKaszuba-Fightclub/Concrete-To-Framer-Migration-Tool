# Result 09: Uw partner in Trekhaken
Status: done
Started: 2026-12-28 17:20:34 CET
Finished: 2026-12-28 17:22:41 CET
Component: Uw partner in Trekhaken (J_P35_RUH), folder Templates
Primary variant: J_P35_RUH
Components:
- Pill Button Red (lOK29UKp5) folder Buttons. Properties: Label (string, cIXit04TE), Link (link, L0TpSLqBw)
- Feature Card (rm7SiZPt_) folder Cards. Properties: Title (string, p1EcX5w_K), Text (string, g47UoRhx8). Icon: no property (see Missing)
Last step: 7
Layers: 20 native, 0 code. Custom code: none
Missing:
- Icon (inline svg) property: SVGNode.svg takes a literal string only, so no property binds it. Feature Card holds the wrench of cmp-087 as its literal icon, and all four card instances show the wrench. Still needed on cards 2 to 4: key (cmp-088, n-000562), barcode (cmp-089, n-000569), truck (cmp-090, n-000576). The compare image confirms the wrench on all four.
- Feature Card fill is transparent, so the linter warns that a variant should have an opaque fill. Kept, as the brief specifies.
- Feature Card title uses text/h2/poppins-24px-700-27-6px-0em-none (Qog5T82Du), the style of the run. The brief named the body style for the component.
- Card 2 instance (n-000559) is 79.59 px high, not 83.19, because its title is one line. Its icon sits 1.8 px higher than the source.
- The 64 px spacer before Controls n-000581 is the top padding of Controls, not a gap on Section. The plan's one spacer sits before one child, so a parent gap would also add space between Content and Cards.
- Border was set as the string "2px solid var(--token-J1uAeIeg6)" after the compare. The compare was taken before this write. Same red as the fill, so no visible change is expected; not re-measured.
Checks:
- Height: 617 vs 617 (Section n-000542 measured 617)
- Typography: line counts match the plan on every text layer (Title 1, Text 2, card titles 2/1/1/2, card texts 1/2/1/1). Fonts and colours not measured numerically; the compare image shows the same type and colour apart from the icons.
- Spacing: Content n-000544 224.44 vs 224.42 (0.02 px). Card 2 as above.
- Colour: none seen on the compare image.
- Text wrapping: none. Card 2 text wraps to 2 lines, as in the source.
- Overflow: none
- Clipping: none
