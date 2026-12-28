# Result 04: Alle TowMotive producten
Status: done
Started: 2026-12-27 17:30 CET
Finished: 2026-12-27 17:41 CET
Component: Alle TowMotive producten (KuJgjzdFI)
Primary variant: KuJgjzdFI (template root; single variant, no Tablet or Phone)
Components:
- Arrow link button (lWzwz_2OR) folder Buttons. Properties: Link (link, id P74YgN8PE)
- Product Card (ydtKM2Vyi) folder Cards. Properties: Image (image, dEQbglRCY, default Trekhaak Visual.png), Title (string, abos_jhir, default Trekhaken), Link (link, vLAqtDDjG, passed to the Arrow link button instance)
Last step: 7
Layers: 25 native, 0 code (template 15 including 6 Product Card instances; Product Card 8; Arrow link button 2)
Preview instance: preview 04 (I4mj3EZFh) on /agent-preview (iqhtHWWtw), width 1440. Preview: https://enchanting-whoever-200188--2026-12-27-record-towmotiv-w1vcutgv7.framer.app/agent-preview
Child branch: none (no branchChange reported)
Missing:
- Arrow link button: the font (text/link/poppins-16px-400-24px-0em-none) and blue text colour (rgb(13,110,253)) from the source link are not applied. The button holds no text; its only content is the inline SVG, which is drawn.
- Product Card image altText is one literal value, "Trekhaak Visual.png", on the Card image layer for all six instances. The per-instance alt is held on the image variable (instance control value) but the layer's altText cannot bind to it.
- Card 2 (Elektrisch wegdraaibare trekhaken): the live capture shows the photo dimmed to grey. No overlay appears in cmp-039, cmp-039 nested digests or the card's node tree, so it is not reproduced. The white title sits low on the photo there.
- Linter warning "Text contrast against its background is too low" on Card title text (background: Card body, white). The photo sits behind the text but the linter reads only the white body. Compare shows the title legible on the photo.
- Text style choice: H2 uses text/h2/poppins-56px-700-64-4px-0em-none (iiJ59A8u6). Its duplicate O225fYflZ (-2) is not compared.
- Row (1132 px) is 1 px narrower than its children (wrapper 472 + 661 = 1133 px, from the plan's 448 + 637 text widths and 12 px padding each side). Plan kept; no visible difference in compare.
Checks:
- Height: 1172.11 vs 1172.11 (no difference)
- Typography: line counts match the plan: Title 2, Text 7, Card title "Elektrisch wegdraaibare trekhaken" 3, the other five titles 1. Font and size checked in compare only, not per node; no difference seen.
- Spacing: Content y 128, Row, Cards y 376.11, card columns x 158, 532.66, 907.31 and arrow x 461, 835.66, 1210.31 match the source to 0.4 px. No padding, gap or alignment differs.
- Colour: the paragraph source sits at layout.opacity 0.6. Opacity 0.6 set on the Text n-000130 wrapper (mmogqrk4q); compare matches. The card title is set to white on the node (textColor, nEipsQbhm); the first publish rendered it dark, the fixed publish renders it white, cause not established. The Arrow frame had an unset (white) fill; set to none (fill null) so the red circle sits on the photo without a square.
- Text wrapping: none (line counts equal the plan).
- Overflow: Row n-000128, 1 px (wrapper widths, see Missing). The card grid and the Cards wrapper use the plan's 8 px and 10 px padding and overflow 1124 px grid into 1108 px content, same as the source.
- Clipping: none. Card body clips at radius 16 px; photo at radius 5 px.
Plan: none needed. Plan file: review-runs/record-2026-12-27/towmotive-2/build/plans/plan-cmp-039.json
