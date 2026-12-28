# Fix patterns

One line per refusal or trick: `- <what> → <what worked> (<component>)`.


- width "1fr" on a component's Desktop root → refused "Expected a fixed pixel size on ground or variant-root nodes"; use the box width in px (Feature Card)
- Variant placed on a page whose primary breakpoint is Desktop → linter "Component variant does not match its breakpoint"; needs its own breakpoint (Feature Card)
- borderWidth 0px with borderColor still set → linter "Border is incomplete" stays; not resolved (Feature Card)
- Basis wrapper with maxWidth 90% left on a text stack → text width 90% of the card (box 234 instead of 260 at 1440); cleared with maxWidth null (Feature Card)
- Narrow fallback font wraps a heading to fewer lines than the source; heights come out short at 810 and 390 → upload the source font, not a layout hack (Feature Card)
- borderStyle "none" → refused "Expected dashed, dotted, double, solid"; border "0px solid rgba(0, 0, 0, 0)" on the root and each variant root cleared "Border is incomplete" (Feature Card A1)
- Instance $control__variant set to a variant name → refused "Expected one of <variant ids>"; send the variant id, not the name (Feature Card A1)
- Remove a property: send link null on the root first, then remove the variables by index, highest index first, in one program (Feature Card A1)
- Set a property's default: patch "variables.<index>.initialValue" on the component works (Feature Card A1)
- Tablet and Phone title: textStylePreset null with fontName, fontWeight, fontSize and lineHeight in the same patch is accepted (Feature Card A1)
- Measured box height short at 810 and 390 with a fallback font → only a font upload fixes it; no layout hack (Feature Card A1)
