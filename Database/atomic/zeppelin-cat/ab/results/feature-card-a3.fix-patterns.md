# Fix patterns

One line per refusal or trick: `- <what> → <what worked> (<component>)`.


- width "1fr" on a component's Desktop root → refused "Expected a fixed pixel size on ground or variant-root nodes"; use the box width in px (Feature Card)
- Variant placed on a page whose primary breakpoint is Desktop → linter "Component variant does not match its breakpoint"; needs its own breakpoint (Feature Card)
- borderWidth 0px with borderColor still set → linter "Border is incomplete" stays; not resolved (Feature Card)
- Basis wrapper with maxWidth 90% left on a text stack → text width 90% of the card (box 234 instead of 260 at 1440); cleared with maxWidth null (Feature Card)
- Narrow fallback font wraps a heading to fewer lines than the source; heights come out short at 810 and 390 → upload the source font, not a layout hack (Feature Card)
- borderWidth 0px left "Border is incomplete" on the variant root → patch borderColor null in a separate call; the linter error cleared (Feature Card A3)
- Text style preset per width missing (token map lists 34.15 px and 27.85 px for H2 Medium, no such styles in Framer) → raw fontName, fontWeight, fontSize, lineHeight with textStylePreset null in the variant (Feature Card A3)
- Narrow fallback font gives 1 title line at 810 and 1 title + 1 text line fewer at 390 → Missing: upload the source font (Feature Card A3)
