# Result 03: Machines die het verschil maken
Status: done
Started: 2026-12-29 13:10 CET
Finished: 2026-12-29 13:19 CET
Component: Machines die het verschil maken (m6BgcWCha), folder Templates (ANusMeTGm)
Primary variant: none (the template has one variant, its Root n-000395 is the root)
Components:
- Machine Card (ZMisUWkfT) folder Cards (ref entity-ref-ZMisUWkfT). Properties: Heading (string, fljKaQZnL), Text (string, fBhlMm2jh), Image (image, J74kWo80Q), Button label (string, zl31wSYsU), Link (link, BcSMh9yKf)
- Button Yellow (JDsWCJT4x) from brief 02, placed inside Machine Card, label bound to zl31wSYsU, link bound to BcSMh9yKf
Preview instance: preview 03 (h56inDR2r) on /agent-preview, width 1440. Preview URL: https://enchanting-whoever-200188--2026-12-29-1304-zeppelin-c-cwwlhdxzs.framer.app
Child branch: none (no branchChange in any write)
Last step: 7
Layers: about 16 native, 0 code
Missing:
- Alt text of cards 2 and 3: altText takes no variable, so the Machine Card image carries the alt of card 1 (CAT graafmachine middelgroot) on all three instances. Cards 2 and 3 should read BRM00761.webp and CAT D5 Middelgrote bulldozer Malaga 2.
- Font weight: ZTypeVar and ZType-Cn have only weight 400 in the project. Card headings (32px 700) and the title (ZType-Cn 64px 700) are stored at 400, so they look lighter than the source.
- Button Yellow width: instances are 199.16, 163.25 and 164.77 px against 213.36 px in the plan, because the label weight is 400 in Framer against 758 in the source (same cause as brief 02).
- Card 2 body text: "Hoge productiviteit met maximaal comfort voor de machinist." wraps to 3 lines in Framer against 2 in the source. Card 2 is 478 px tall against 450, so Content n-000395 measures 686 px against 658 px. Cause: glyph widths of the font.
- Machine Card root has no fill, as the brief says. The linter asks for an opaque fill on component variants; this is kept on purpose.
- Linter contrast warnings on the card heading and body remain: the linter does not sample the absolute Image layer. The compare shows the text on the photo.
Checks:
- Height: 818 vs 818 (Bounds 1020 to 1838)
- Typography: n-000398 (title weight 400 vs 700), n-000409 and n-000410 on the cards (heading weight 400 vs 700), n-000318 (button label 400 vs 758, from brief 02)
- Spacing: Title, Intro, Cards and card photo positions match the source within 0.1 px (y 208.05 vs 208, card 372 x 450). Card 2 button sits 28 px lower because its body has 3 lines.
- Colour: none. Text tokens match (254,254,254); band fill is colour style wpe5TtBuM (rgb 11,11,11) from section n-000294.
- Text wrapping: card 2 body n-000410 (3 lines vs 2)
- Overflow: none beyond the source. Row n-000396 (1116 px) and Cards n-000401 (1116 px) are wider than their 1092 px Content, as in the source.
- Clipping: none. Photo n-000403 clips to radius 12 and overflow hidden as the source does.
