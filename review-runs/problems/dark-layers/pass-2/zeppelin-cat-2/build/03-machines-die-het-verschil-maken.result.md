# Result 03: Machines die het verschil maken
Status: done
Started: 2026-12-28 17:35
Finished: 2026-12-28 17:43
Component: Machines die het verschil maken (qmIqLqBvd), folder Templates (zVw9BVxto)
Primary variant: pGSykJ43W (Section)
Components:
- Product Card (DYH94efSw) folder Cards. Variant Card Q0pZWX8W8, 372 x 450. Properties: Image (jYL3DwCv5, image), Title (apJdIkNJL, string), Body text (ZbGLKcidE, string), Button label (czEFNg9cS, string), Link (bMwTEatZ3, link). Its button is Button Yellow MjtLnaQLg (brief 02): Label epPGbZxSi bound to Button label, Link Bs35NbPdR bound to Link.
- Template instances placed in the Cards row: Card Graafmachines chHzbuSfL, Card Wielladers NjwsWDUnZ, Card Bulldozers HDwRKIx20.
Branch: q0zuu6miq (no child branch; no branchChange reported)
Preview: https://enchanting-whoever-200188--2026-12-28-1711-zeppelin-c-q0zuu6miq.framer.app/agent-preview (instance "preview 03" vX0AW43PG, left in place for assemble to delete)
Last step: 7
Layers: 18 native, 0 code
Missing:
- Weights: ZTypeVar and ZType-Cn read back at 400 only. Heading Machines die het verschil maken is 700 in the capture, card titles are 700, the button label is 758 (set on Button Yellow by brief 02). Built at 400. Not set; needs the bold weights in Framer.
- Card corner radius: the brief says 0, the digest says 12px on the card and its photo (n-000403, n-000408). Built 12px with overflow clipped. Confirm which is right.
- Card width: the brief says card box 372 x 450, and the painted photo is 348 x 450 at x+12 in the source (n-000402 wrapper 372, n-000403 348). Built the Product Card at 372 with 12px side padding, photo 348.
- Image alt: the component default alt is "CAT graafmachine middelgroot" (Graafmachines). Wielladers alt in the digest is "BRM00761.webp" and Bulldozers alt is "CAT D5 Middelgrote bulldozer Malaga 2". Not placed on the instances: the image variable carries only the asset, not its alt.
- Link variable has no default (Framer rejects an initial value for link variables). Each card instance sets its own href: Graafmachines, Wielladers, Bulldozers (digest links on n-000411, n-000423, n-000435).
- Background: the source band is dark, the preview page is white. The white heading and intro look empty on the preview. The linter warns about the transparent Card and Section fills; the source has no fill, so none was set.
Checks:
- Height: 818.05 vs 818 (Bounds)
- Typography: Title n-000398 and card titles built at weight 400 (see Missing). Sizes, families and line-heights match the source.
- Spacing: Plan: n-000408 stackDistribution start, padding 260.22px top -> stackDistribution end, height 450px, padding 0 32px 24px 32px because the Wielladers body wraps to 3 lines in the source (83.67px) and its content starts 27.89px higher. The card-1 positions are unchanged.
- Colour: none on measured layers; the text colour is the white style (color/rgba-254-254-254-1).
- Text wrapping: none. Title 2 lines, intro 3, card bodies 1 title line each, bodies 2, 3, 2 lines, as in the source.
- Overflow: none after the fix. Before the fix Wielladers content reached 478px and clipped its button.
- Clipping: Photo n-000403 overflow clip with radius 12px (see Missing).
