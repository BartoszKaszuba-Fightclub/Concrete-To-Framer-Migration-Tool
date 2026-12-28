# Fix patterns

One line per refusal or trick: `- <what> → <what worked> (<component>)`.


- width "1fr" on a component's Desktop root → refused "Expected a fixed pixel size on ground or variant-root nodes"; use the box width in px (Feature Card)
- Variant placed on a page whose primary breakpoint is Desktop → linter "Component variant does not match its breakpoint"; needs its own breakpoint (Feature Card)
- borderWidth 0px with borderColor still set → linter "Border is incomplete" stays; not resolved (Feature Card)
- Basis wrapper with maxWidth 90% left on a text stack → text width 90% of the card (box 234 instead of 260 at 1440); cleared with maxWidth null (Feature Card)
- Narrow fallback font wraps a heading to fewer lines than the source; heights come out short at 810 and 390 → upload the source font, not a layout hack (Feature Card)
- aspectRatio 1.33 left on the copied wrapper → image frame height follows the ratio (474 at 1920 instead of 366); set aspectRatio null on the primary, replicas follow (News Card A2)
- Button copied as absolute (bottom right) → in a Tablet or Phone variant, position relative alone shifts it by -width/2; resetOverrides on the layer, then patch position relative and width 1fr (News Card A2)
- Extract size with no text style (28.49 px at 810) → textStylePreset null plus fontName, fontWeight, fontSize and lineHeight in one patch; accepted by Framer (News Card A2)
- Linter "Ground nodes overlap" after createVariant → place each variant root with left and top (cookbook 12); cleared (News Card A2)
