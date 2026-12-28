# Fix patterns

One line per refusal or trick: `- <what> → <what worked> (<component>)`.


- width "1fr" on a component's Desktop root → refused "Expected a fixed pixel size on ground or variant-root nodes"; use the box width in px (Feature Card)
- Variant placed on a page whose primary breakpoint is Desktop → linter "Component variant does not match its breakpoint"; needs its own breakpoint (Feature Card)
- borderWidth 0px with borderColor still set → linter "Border is incomplete" stays; not resolved (Feature Card)
- Basis wrapper with maxWidth 90% left on a text stack → text width 90% of the card (box 234 instead of 260 at 1440); cleared with maxWidth null (Feature Card)
- Narrow fallback font wraps a heading to fewer lines than the source; heights come out short at 810 and 390 → upload the source font, not a layout hack (Feature Card)
- $control__variant set to a variant name ("Tablet") → refused "Expected one of <variant ids>"; send the variant id instead (Feature Card B1)
- Instance width alone on a breakpoint variant → instance still renders the Desktop primary (layer named "Desktop"); setting $control__variant to the variant id made the variant show (Feature Card B1)
- createVariant on a component → linter error "Ground nodes overlap each other"; cleared by placing each variant root at left = running x (cookbook 12 last snippet) (Feature Card B1)
- Title size 34.15px (810) and 27.85px (390) has no text style → textStylePreset null with raw fontName "Barlow", fontWeight 700, fontSize and lineHeight (Feature Card B1)
