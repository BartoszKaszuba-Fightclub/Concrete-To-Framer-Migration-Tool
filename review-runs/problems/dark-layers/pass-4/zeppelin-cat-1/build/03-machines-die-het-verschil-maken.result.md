# Result 03: Machines die het verschil maken
Status: done
Started: 2026-12-29 13:58 CET
Finished: 2026-12-29 14:09 CET
Component: Machines die het verschil maken (Ugbo_5fDk), folder Templates. Preview instance "preview 03" (vBtlBHdDx) on /agent-preview, Desktop 1440. Preview: https://enchanting-whoever-200188--2026-12-29-1353-zeppelin-c-syqpj5mny.framer.app (version 469864200)
Primary variant: Ugbo_5fDk (no variants)
Components:
- Category Card (PuvTeEnSI) folder Cards. Properties: Title (string, KbtXTONEA), Text (string, fu2llJbwi), Image (image, wx0XhFNnI), Button label (string, QfRlzHjmg), Button link (link, U8nJ1XCYv)
- Yellow Button (meZxAKgB7) from brief 02, in Wait, placed inside each Category Card as "Button Bekijk graafmachines n-000411". Label (ahVOMZdgf) bound to Button label, Link (aqBKSa0HK) bound to Button link
Last step: 7
Child branch: none. All writes stayed on syqpj5mny.
Layers: 14 native, 0 code (template 8, card 6), plus 4 instances (3 Category Card, 1 Yellow Button in the card component) and the preview instance. Custom code: none.
Missing:
- Brief colour for Category Card text is color/rgba-11-11-11-1. The digest says rgb(254, 254, 254) (color/rgba-254-254-254-1, Db2uzU4lD) on all three cards, and 11-11-11 is only the button label. Built white from the digest.
- Brief lists a card-level link property. The digest has no card-level link, only the button link. Only Button link is created.
- Title weight: ZTypeVar 700 is not available in Framer (stored at 400). n-000398 (h2) and n-000409 (card titles, 32px) render lighter than the source. Text style applied at 400.
- Alt: altText is not a property. The component carries the alt of card 1 only. Cards 2 and 3 have no alt. The digest alt for card 2 is the file name "BRM00761.webp", copied as recorded.
- Card 2 text n-000410 wraps to 3 lines. Source also wraps to 3 lines, so no mismatch.
- Button label weight 758 (ZType-Cn) is not available. Inherited from the Yellow Button in brief 02.
- Linter: text contrast on the card title and text is a false positive. The gradient is sampled without the photo behind it.
- Linter: "Component variants should usually have an opaque background fill" on the Category Card root. Kept transparent per the brief (fill none); the band colour behind it is correct.
- Band fill: template root fill is OmBphbsi9 (color/rgba-11-11-11-1), from section n-000294 in clip-02. It is not in the plan.
Plan: n-000402 width 372px -> component root 372px with padding 0px 12px because the photo n-000403 (348px) sits 12px inside the measured 372px box in the source, and the card instances need that box. The plan's componentRoot n-000403 stays 348px inside it.
Plan: n-000395 height auto -> 818px with padding 0px 174px 160px 174px because Bounds y 1020 to 1838 is 818px and the content ends at y 1678 (658px), so bottom padding is 160px.
Checks:
- Height: component height 818 vs Bounds 818 (no difference).
- Typography: n-000398 (h2) and n-000409 (card title) render at weight 400 vs source 700 (font weight not available). Button label weight 758 is in brief 02.
- Spacing: none beyond 1px. Intro text n-000400 top 28.28 vs source 28.33; card and button boxes match.
- Colour: none after the white text fix. Band fill matches section n-000294.
- Text wrapping: n-000398 2 lines (plan 2), n-000400 3 lines (plan 3), n-000409 1 line, n-000410 2 lines on card 1 and 3 and 3 lines on card 2 (matches source).
- Overflow: Row n-000396 and Cards n-000401 are 1116px inside Content 1092px, as in the source (12px each side). Visible in compare.
- Clipping: Photo n-000403 clipped with radius 12px, matching source.
