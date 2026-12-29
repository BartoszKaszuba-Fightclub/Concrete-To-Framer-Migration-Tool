# Result 02: Voorraadactie
Status: done
Started: 2026-12-29 13:26 CET
Finished: 2026-12-29 13:32 CET
Component: Voorraadactie (vX8vLJhjM), folder Templates, primary variant tWt1Kf6SY
Primary variant: tWt1Kf6SY
Components:
- Button CTA (ajursLMCT) folder Buttons. Properties: Label (string), Link (link)
- Button Arrow (wBmQAU1Ap) folder Buttons. Properties: none
- Stock Carousel Card (imqYfjgnN) folder Cards. Properties: Image (image), Heading (string), Text (string), Button label (string), Button link (link)
Last step: 6
Layers: native (count not taken), 0 code
Missing:
- Button CTA text: source weight 758, built 400 (Framer weight limit). Button text 169.16 px wide in card 1 against source 183.25 px.
- Font typography.0001 has no name in tokens.json, so no text style preset is applied to any layer. All text is literal (ZType-Cn 20px, lh 30px).
- Button Arrow look differs from the brief: source is transparent fill, 1px white border (colour rgb 254,254,254), white chevron icon. Built the measured look, not yellow fill and dark text. Brief border border.0002 not used.
- Button CTA: brief names border border.0003; source border width is 0px on all sides, so no border is built.
- Card heading: source weight 668, built 400 (Framer weight limit). Card 1 heading is h1 in source; built as h2 (component tag cannot differ per instance).
- Previous and next variant taps are not built. The brief asks for them; the five cards sit in a row at their captured x positions and do not move.
- Card paragraph (Text) is a property in addition to the brief list (heading, image, button label, link), because it differs per card.
- Carousel clipping: set overflow clip on Carousel n-000299 by hand. Digest effects were empty; the screenshot shows the clip.
- Card button links are set as literal strings on each card instance from the digest hrefs. Arrow links are '#' and carry none.
- Colour ids in the digests do not match the brief mapping (colour.0001 and colour.0002 differ per digest). Colours were matched by computed RGB to color/rgba-* style names.
- Card 2 to 5 button y differs from source (766 to 830 vs source) because heading wrap follows the 400 weight.
- Layout after the last fix (arrow fill cleared) was measured in boxes but not visually re-checked in compare.
Checks:
- Height: 1020 vs 1020 (preview 02, boxes file 02-boxes.json)
- Typography: n-000316/n-000318 (CTA text weight 758 to 400, width 183.25 to 169.16); n-000314 (heading weight 668 to 400)
- Spacing: card 2 to 5 button y shifts (wrap); CTA width as above
- Colour: none (fills and text matched by RGB to style names)
- Text wrapping: n-000314 heading wrap follows weight; n-000315 paragraph single line in preview
- Overflow: none
- Clipping: n-000299 clip set by hand (see Missing)
