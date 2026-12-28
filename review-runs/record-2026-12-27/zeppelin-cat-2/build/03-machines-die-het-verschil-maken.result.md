# Result 03: Machines die het verschil maken
Status: done
Started: 2026-12-27 (worker 03, after brief start)
Finished: 2026-12-27 (worker 03, after preview check)
Component: Machines die het verschil maken (ZEwBw9bXh)
Primary variant: NWlkgWjoF
Components:
- Yellow Button (CQm3tr9FB) folder Buttons (TFb4TYkyH). Properties: Label: string (xFBUHDhJE is from the first, discarded build; current ids: tNkc38Sdl), Link: link (H8zXeqMzz)
- Machine Card (VcbzDW_5j) folder Cards (x2M3h6dMy). Properties: Image: image (sx0Vl0aBp), Title: string (S4SHp5KWj), Description: string (C6kx6LPxj), Button label: string (plW_rhldd), Button link: link (fH1TtXUDK)
- Template Machines die het verschil maken (ZEwBw9bXh) folder Templates (mqfJNqUtq), with 3 Machine Card instances (B5owEsWkN, tqXwBVmFq, SELQ0M7CE)
- Preview instance preview 03 (vAkvsae4O) on /agent-preview, breakpoint Y5CggVOsd
Last step: 7
Layers: native count not tallied; all layers are native frames, text, instances and images, 0 code
Missing:
- Machine Card: the digest has no link on the card itself (n-000402, n-000403, n-000408). The brief's "card link" property is not made. Only the button link varies.
- Machine Card: the description text is not in the brief's property list. It is added as the property Description, because the source card holds it and it changes per card.
- Machine Card: the overlay gradient linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.525), rgba(0,0,0,0.7)) on n-000408 is not built. Framer's fill takes only a solid colour or an asset here. The photo is shown without the darkening at its bottom.
- Machine Card: the img alt values (CAT graafmachine middelgroot; BRM00761.webp; CAT D5 Middelgrote bulldozer Malaga 2) are not set on the Image layer. The alt is not placed.
- Yellow Button: label weight 758 (typography-0001, ZType-Cn 20px) is refused by Framer. ZType-Cn has no variable axis, so the label is at weight 400. Source is heavier and the label is about 14 px narrower per button (for example 159 vs 173 px on the first button).
- Text style text/h2/ztype-cn-64px-700-64px-0em-uppercase (KRVf9lxaa, set in setup) is stored as ZType-Cn weight 400, not 700. The headline renders lighter than the source. Not fixed here: the style belongs to setup.
- Text style text/body/ztypevar-32px-700-32px-0em-none (pT3TRkVuQ, used for the card title) is stored as ZTypeVar weight 400, not 700. Same cause. Not fixed here.
- Machine Card: linter warns that the root has no opaque fill (by design: the source card is transparent). The contrast warning on white text is gone once the template band is dark.
Plan:
- n-000402 (unpainted component root, padding 0 12px) -> kept as the root frame 372x450 with padding 0 12px, because the Cards row places each card 372 wide at a 12 px inset.
- n-000408 (Content, padding-top 260.22px, height auto) -> 450px tall, padding 0 32 24, stackDistribution end, because the source overlay is bottom-anchored. On the Wielladers card the title moves up 28 px (source y 1460.33, plan y 1488.33), and every button stays at y 1608 in the source.
- n-000409 Title (width 231px) -> auto, because the title is a property that changes per card.
- n-000411 button (width 213.36px) -> auto (hug the label), because the label is a property that changes per card.
- n-000294 section fill rgb(11,11,11) is the visible colour behind the band. The template root (n-000395's band) is painted with color/rgba-11-11-11-1 (aR_5bO4ET) for that reason. The root fill is an addition the plan does not contain.
Checks:
- Height: 818.05 vs 818 (Bounds y 1020 to 1838). Difference 0.05 px.
- Typography: Title n-000398 (2 lines, matches plan), Text n-000400 (3 lines, matches). Button label weight 758 -> 400 (see Missing). h2 and card title weight 700 -> 400 from setup styles (see Missing).
- Spacing: Wielladers Title y 440.33 and Button y 588.05 match source (1460.33 and 1608 minus card top 1228 plus 208). Card 1 and card 3 match.
- Colour: all text colours white (color/rgba-254-254-254-1) and button colour rgb(11,11,11) match. Button fill rgb(255,204,0) matches.
- Text wrapping: Description line counts match the source per card: Graafmachines 2, Wielladers 3, Bulldozers 2. Title 1 line each. Title n-000398 2 lines. Text n-000400 3 lines.
- Overflow: Row n-000396 and Cards n-000401 are 1116 px wide inside the 1092 px Content (as in source), overflow visible, centred. None other.
- Clipping: Photo frame clips to radius 12 px. No other.
Node ids that differ: none beyond the Missing items above.
