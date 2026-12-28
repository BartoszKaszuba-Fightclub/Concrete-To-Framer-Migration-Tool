# Fix patterns

One line per refusal or trick: `- <what> → <what worked> (<component>)`.


- width "1fr" on a component's Desktop root → refused "Expected a fixed pixel size on ground or variant-root nodes"; use the box width in px (Feature Card)
- Variant placed on a page whose primary breakpoint is Desktop → linter "Component variant does not match its breakpoint"; needs its own breakpoint (Feature Card)
- borderWidth 0px with borderColor still set → linter "Border is incomplete" stays; not resolved (Feature Card)
- Basis wrapper with maxWidth 90% left on a text stack → text width 90% of the card (box 234 instead of 260 at 1440); cleared with maxWidth null (Feature Card)
- Narrow fallback font wraps a heading to fewer lines than the source; heights come out short at 810 and 390 → upload the source font, not a layout hack (Feature Card)
- borderRadius on a frame or button → refused "borderRadius is not a supported property"; use `radius` (News Card B2)
- api.tree.var type link with initialValue → throws "Link variables do not have an initial value"; create the link property without initialValue and set the URL on instances (News Card B2)
- tree.renamedIds is not on the tree object inside a program; read the new id from the program's own return or serialize the variants (News Card B2)
- Variant width: cookbook 12 says Tablet "810px", step 7 says the extract root box width; used the box widths (696px, 366px) so the instance width matches (News Card B2)
- Text lines far below the source (2 vs 7 at 1440) with fallback Barlow and no source font size; not fixed (News Card B2)
