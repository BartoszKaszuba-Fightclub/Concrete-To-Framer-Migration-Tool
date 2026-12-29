# Result 02: Voorraadactie
Status: done
Started: 2026-12-29 13:10 CET
Finished: 2026-12-29 13:27 CET
Component: Voorraadactie (wrOQ9p24T), folder Templates (ANusMeTGm)
Primary variant: none (the template has one variant, its Section n-000294 is the root)
Components:
- Button Yellow (JDsWCJT4x) folder Buttons. Properties: Label (string, NH5DBvm7I), Link (link, XXn_aVudi)
- Button Outline (pwvEvaFxj) folder Buttons. Properties: none (the digest href is "#", so no link)
- Slide Card (JgnUfoJF8) folder Cards. Properties: image (responsiveimage, ZPaDYTrAW), heading (string, xe_D8fUCe), text (string, Se5T6jAZv), buttonLabel (string, Swd9t_gJH), link (link, ke2nF6obv)
Preview instance: preview 02 (TQn7OCeZ4) on /agent-preview, width 1440. Preview URL: https://enchanting-whoever-200188--2026-12-29-1304-zeppelin-c-cwwlhdxzs.framer.app
Child branch: none (no branchChange in any write)
Last step: 7
Layers: 27 native, 0 code
Plan lines:
- Plan: n-000304 height auto -> 600px because each slide is 600 px high in the source and the photo fills it
- Plan: n-000313 padding-right 504.69px -> 322.26px because the body text of slides 2 to 5 sits in a 628.27 px column (card 1 alone is narrower)
- Plan: n-000315 width auto -> 1fr because the body text of slides 2 to 5 wraps to several lines (auto ran card 2 as one 1878 px line)
- Plan: n-000318 width 1fr -> auto because the Button Yellow label hugs its text and has no parent width to fill
Missing:
- Font weight: the project has only weight 400 for ZType-Cn. Button label is 758 in the source (Framer 400). Card titles are 668 (card 1) and 700 (cards 2 to 5), stored as 400.
- Button Yellow width: 169 to 209 px in Framer against 183 px in the source, because of the weight gap.
- SVG colour: the SVGNode rejects textColor, so the arrow icon uses the literal rgb(254, 254, 254) in its markup, equal to color/rgba-254-254-254-1.
- Brightness(0.4) filter on slides 2 to 5 (source dims inactive slides): not in the plan, not built.
- Card titles on slides 4 and 5 wrap to 3 and 2 lines (source 2 and 1), and slide 5 body wraps to 5 lines (source 4). Cause: weight gap.
- Slide content of slides 2 to 5 is taller than the 600 px card (683, 628, 784, 776 px), so the Button Yellow of those slides sits partly or fully outside the clipped card. Cause: weight gap.
- Prev/next labels (::after "prev" and "next") are not drawn; they hold no visible text.
- Carousel behaviour (slide taps) is not built: the brief asks for no variants.
- Compare: Framer preview page has a white background, so the white arrows and grey decoration do not show the source's dark band. The arrows are present at x 1178 and 1226, y 820, matching the source.
Checks:
- Height: 1020 vs 1020 (Bounds 0 to 1020)
- Typography: n-000314 (weight 668/700 vs 400), n-000316 and n-000318 (758 vs 400, all Button Yellow instances)
- Spacing: n-000304 and n-000313 and n-000315 (plan lines above)
- Colour: svg colour literal (see Missing); no other differences measured
- Text wrapping: n-000314 on slides 4 and 5 (3 vs 2, 2 vs 1 lines); n-000315 on slide 5 (5 vs 4 lines)
- Overflow: Cards n-000302 children run past the row; the source does too (slides 1 to 5 at x 174 to 4234)
- Clipping: slides 2 to 5 Content taller than the 600 px card; buttons of slides 2 to 5 clipped by the card
