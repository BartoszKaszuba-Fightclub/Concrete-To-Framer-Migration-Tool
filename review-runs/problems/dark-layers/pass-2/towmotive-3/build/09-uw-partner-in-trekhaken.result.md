# Result 09: Uw partner in Trekhaken
Status: done
Started: 2026-12-29 12:47 CET
Finished: 2026-12-29 12:52 CET
Component: Uw partner in Trekhaken (H2fg50HYi)
Primary variant: yogorbgPx (Section)
Components:
- Pill Button Red (tCK4uuPCO) folder Buttons (K9DHi4uWo). Properties: Label (string, qAxJi0zXL)
- Benefit Card (o_JhF2gYa) folder Cards (S9qJVj6o5). Properties: Heading (string, Iw_wgL_LC), Text (string, T7KbFqDhj)
Last step: 7
Layers: 15 native, 0 code, 5 instances
Missing:
- Card icons 2 to 4 are not set: all four cards show the wrench (cmp-087). The card component has one fixed SVG and no icon property, and no documented API sets an SVG per instance. Cards 2, 3 and 4 need an icon property or variants.
- Card 4 icon (cmp-090) is 42.5px wide, the card component's icon column is 34px, so card 4 text sits 8px left of the source (x 1073 vs 1081).
- Benefit Card border rgb(255, 255, 255) from the brief not set: the digest paints no border on the card (all widths 0px).
- Typography of icon node typography.0001 (34px, 400, 51px) matches no text style and is not applied: the svg has no glyph.
- Link property not created on Pill Button Red or Benefit Card: no card digest has a link, and the button link was not checked against the digest.
- cmp-086 was not built as plain layers, as the brief asks: its button n-000583 is the cmp-027 component (radius 48px, not 0). The brief says radius 0, which fits only the wrappers n-000580 to n-000582. The plan places the Pill Button Red instance instead, to keep one component per look.
- Plan deviations: card icon column hugs its icon and the row uses gap 24px with start distribution, not space-between with a fixed 34px column (needed for the 42.5px icon). The single 64px spacer is the top padding of Controls, not the parent gap, because a parent gap would also add 64px between the header and the cards.
- The linter warns that the Benefit Card has no opaque fill. The card is transparent on purpose; the template sits on the dark gradient.
Checks:
- Height: 617 vs 617 (preview 09, /agent-preview, 1440 px, boxes 09-boxes.json)
- Typography: none (text lines match the digest for every text layer)
- Spacing: none (positions within 1px of the source, x 154 to 1003 for cards)
- Colour: none checked against the run; icon fill rgba(227, 6, 19, 1) literal
- Text wrapping: none (title 1, paragraph 2, card headings 2/1/1/2, card bodies 1/2/1/1, button 1 line, all equal to digests)
- Overflow: none
- Clipping: none
