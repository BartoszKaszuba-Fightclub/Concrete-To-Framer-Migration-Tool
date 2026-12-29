# Result 04: Alle TowMotive producten
Status: done
Started: 2026-12-28 17:18:39 CET
Finished: 2026-12-28 17:40 CET
Component: Alle TowMotive producten (g_ae9ecDo)
Primary variant: g_ae9ecDo
Components:
- Arrow Circle Link (JbF5Nltpn) folder Buttons. Properties: Link (YuGjtR3EH, link)
- Product Card (OSQ6yd0q_) folder Cards. Properties: Image (MmeQ4t_Qq, image), Title (UilDz2E_G, string), Link (NxajF562a, link)
Preview instance: preview 04 (Zuw0oYQUU) on /agent-preview, preview 04 page is not yet deleted (assemble deletes it)
Last step: 7
Layers: native all, code none
Missing:
- Card Alt text: altText is a literal property, so the five cards 2 to 6 keep the alt "Trekhaak Visual.png" of the first card.
- Title alignment: the capture does not give text-align. Card titles are set to left; the crop was not read for alignment.
- Arrow Circle Link inside Product Card: its link control is bound to the card's link control (NxajF562a). Framer rejects link on a component instance, so the card link is set through the control.
- Elektrisch wegdraaibare trekhaken: the source title is 3 lines and overflows the 320 card. In Framer the third line is still clipped in the compare; not fixed.
- Linter: "Text contrast against its background is too low" on card titles (white on the card root). False positive: the photo is an absolute child, so the linter sees no image.
Plan:
- Plan: n-000143 (cmp-043) 155px -> 1fr because the card titles in cmp-044 to cmp-048 wrap at widths 143 to 254.66px, and Framer wraps "Elektrisch wegdraaibare trekhaken" to 3 lines at 271px, the same count as the source.
- Plan: n-000137 height auto (320 from padding) -> 320px fixed because the source card is 320 tall and the 2-line title would otherwise grow it to 344.
- Plan: n-000136 374.66 instance -> 358.66 painted card centred in a 374.66 grid cell, because the 8px per side is the unpainted wrapper of cmp-043.
- Plan: n-000131 padding 0 8px -> 0 because the note says padding is clamped to 0.
- Plan: n-000137 space-between with gap 116.24 -> space-between without gap, because distributed stacks do not take a gap.
Checks:
- Height: 1172.11 vs 1172.11 (bounds), within 4px.
- Typography: none that differ in the layer text; line counts match (title 2, paragraph 7, card titles 1, 3, 1, 1, 1, 1 as the source).
- Spacing: none beyond the plan changes above.
- Colour: none after the fix (card title white, arrow root transparent).
- Text wrapping: none.
- Overflow: n-000135 grid width 1124 holds 3 cells.
- Clipping: Elektrisch wegdraaibare trekhaken title third line (see Missing).
