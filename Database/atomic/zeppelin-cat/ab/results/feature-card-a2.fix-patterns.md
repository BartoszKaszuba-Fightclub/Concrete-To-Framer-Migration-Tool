# Fix patterns

One line per refusal or trick: `- <what> → <what worked> (<component>)`.


- width "1fr" on a component's Desktop root → refused "Expected a fixed pixel size on ground or variant-root nodes"; use the box width in px (Feature Card)
- Variant placed on a page whose primary breakpoint is Desktop → linter "Component variant does not match its breakpoint"; needs its own breakpoint (Feature Card)
- borderWidth 0px with borderColor still set → linter "Border is incomplete" stays; not resolved (Feature Card)
- Basis wrapper with maxWidth 90% left on a text stack → text width 90% of the card (box 234 instead of 260 at 1440); cleared with maxWidth null (Feature Card)
- Narrow fallback font wraps a heading to fewer lines than the source; heights come out short at 810 and 390 → upload the source font, not a layout hack (Feature Card)
- Text style with no size for a width (Basis H2 Medium has 40px only; tablet needs 34.15px, phone 27.85px) → textStylePreset null in one patch, then fontName/fontWeight/letterSpacing from the preset node plus fontSize and lineHeight in a second patch; no refusal (Feature Card A2)
- Instance text stays at the component's own default after the variable initialValue is set → also set the component's `$control__<variable id>` key to the text; the preview then shows it (Feature Card A2)
- Linter "Ground nodes overlap each other" after createVariant → patch each variant root's left/top (cookbook 12, last paragraph) (Feature Card A2)
- Text truncation kept at 2 lines on desktop but the source shows 3 lines at 390 → textTruncation null on that variant's description layer; no refusal (Feature Card A2)
