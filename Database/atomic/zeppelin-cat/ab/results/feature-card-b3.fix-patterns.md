# Fix patterns

One line per refusal or trick: `- <what> → <what worked> (<component>)`.


- width "1fr" on a component's Desktop root → refused "Expected a fixed pixel size on ground or variant-root nodes"; use the box width in px (Feature Card)
- Variant placed on a page whose primary breakpoint is Desktop → linter "Component variant does not match its breakpoint"; needs its own breakpoint (Feature Card)
- borderWidth 0px with borderColor still set → linter "Border is incomplete" stays; not resolved (Feature Card)
- Basis wrapper with maxWidth 90% left on a text stack → text width 90% of the card (box 234 instead of 260 at 1440); cleared with maxWidth null (Feature Card)
- Narrow fallback font wraps a heading to fewer lines than the source; heights come out short at 810 and 390 → upload the source font, not a layout hack (Feature Card)
- `borderRadius` on a frame → refused "`borderRadius` is not a supported property"; use `radius` (Feature Card B3)
- Text style with one size on a narrower width (H2 Medium 40 px only) → textStylePreset null plus raw fontName, fontWeight, fontSize, lineHeight in the variant patch (Feature Card B3)
- Variant roots overlapping after createVariant → left and top px on each variant root, 100 px apart; linter "Ground nodes overlap" then clears (Feature Card B3)
