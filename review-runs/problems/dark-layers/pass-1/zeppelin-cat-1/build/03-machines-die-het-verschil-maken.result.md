# Result 03: Machines die het verschil maken
Status: done
Started: 15:57
Finished: 16:12
Component: Machines die het verschil maken (AYcV3nRhH), in Templates (sev3Pg8uR)
Primary variant: G7crEon2H
Components:
- Grid Card (HgLDvJZdx) folder Cards. Properties: Title (string, V87pQCAwt), Text (string, zDzf0Ir9k), Image (image, hMe0czQsD), Button label (string, DLPdRIV4e), Link (link, V8VPo5f_9)
- Used from brief 02 (Wait): Yellow Button (LPOBd5LXU), inside Grid Card, Label $control__LFeuQj6Zr and Link $control__l8l1piOnP
Last step: 7
Layers: 14 native, 0 code (plus 1 Yellow Button instance in Grid Card, and 3 Grid Card instances in the template)
Preview: instance lYAgzAYm_ "preview 03" on /agent-preview (gZCy59Ww8), width 1440. Last publish of the branch preview: 8a01016e3. Branch: kxfnef43y, no child branch.
Custom code: none
Missing:
- Font weight: ZTypeVar and ZType-Cn have only weight 400 here. The h2 (ZType-Cn 700, n-000398) reads 400. Card titles (ZTypeVar 700, n-000409 in each card) read 400. Button labels (ZType-Cn 758, n-000318) read 400, so each button is about 14 px narrower than the source (199 vs 213 px for the first card).
- Alt text: the image frame's alt is the first occurrence's ("CAT graafmachine middelgroot") and is literal on the component. Cards 2 and 3 cannot carry their own alt: Wielladers "BRM00761.webp" and Bulldozers "CAT D5 Middelgrote bulldozer Malaga 2" (digest alts, cmp-046 and cmp-047).
- Link on the card: the source links only the button. The Grid Card's wrapping frame has the link property bound (TOKENGEN step 6), because the link control is not exposed otherwise. The card wrapper therefore carries the same href as its button. Per-card wrapper link is a deviation from the source.
- Title row: the source intro text (n-000400, 3 lines) is also built. It is not in the brief's Contains but is kept by the plan.
- Grid Card root has no fill (the source is transparent). The linter warns "opaque background fill" on that root; left as is.
Checks:
- Height: 818.05 vs 818 (0.05 px)
- Typography: n-000398 (weight 700 -> 400), n-000409 in each card (weight 700 -> 400), n-000318 in each card (weight 758 -> 400). All families, sizes and line heights match.
- Spacing: n-000318 width 159 vs 173 and button width 199 vs 213 (first card). Follows from the weight gap. Card and row positions match within 0.1 px.
- Colour: none (band and text colours match on the compare image).
- Text wrapping: none. Line counts match the source: n-000398 2, n-000400 3, card 1 title 1 / body 2, card 2 body 3, card 3 body 2.
- Overflow: none
- Clipping: none beyond the photo card's clip (n-000403, overflow clip, radius 12).
Plan:
- Plan: n-000408 padding 260.22px 32px 24px 32px, height auto -> padding 0px 32px 24px 32px, height 450px, distribution end, because the source bottom-aligns the content (card 2 title at y 1460.33 against 1488.22 on card 1, with a 3-line body). Measured after the fix: card 2 title 1460.33, button 1608.05.
- Plan: n-000403 componentRoot (348 px) -> Grid Card root 372 x 450 with padding 0 12px, because the brief and the template's row (n-000401, 3 x 372) use 372 px. Photo card kept at 348 x 450 inside.
- Plan: root n-000395 fill (transparent) -> template root fill color/rgba-11-11-11-1 (xsTLJhIu4), the section band rgb(11,11,11) of n-000294. Without it the white title and intro sat on white on the first measure.
