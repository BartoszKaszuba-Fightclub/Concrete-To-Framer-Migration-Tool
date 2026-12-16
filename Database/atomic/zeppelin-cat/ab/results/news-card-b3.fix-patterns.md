# Fix patterns

One line per refusal or trick: `- <what> → <what worked> (<component>)`.


- width "1fr" on a component's Desktop root → refused "Expected a fixed pixel size on ground or variant-root nodes"; use the box width in px (Feature Card)
- Variant placed on a page whose primary breakpoint is Desktop → linter "Component variant does not match its breakpoint"; needs its own breakpoint (Feature Card)
- borderWidth 0px with borderColor still set → linter "Border is incomplete" stays; not resolved (Feature Card)
- Basis wrapper with maxWidth 90% left on a text stack → text width 90% of the card (box 234 instead of 260 at 1440); cleared with maxWidth null (Feature Card)
- Narrow fallback font wraps a heading to fewer lines than the source; heights come out short at 810 and 390 → upload the source font, not a layout hack (Feature Card)
- Title/Text layers left at auto width → text 2358 px wide, one line, card body 28 px short at 810 and 390 → width "1fr" on the text layers in the primary variant; variants inherit it (News Card B3)
- api.tree.var type "link" with initialValue → throws "Link variables do not have an initial value" → create the link property without initialValue, bind with tree.ref (News Card B3)
- Image property with initialValue from tree.assetReference(url) → accepted, fill bound with tree.ref (News Card B3)
- Size with no Basis text style (H2 Small at 810 = 28.49px, 390 = 24.71px) → in that variant: textStylePreset null, fontName "Barlow", fontWeight 700, fontSize and lineHeight in the same patch → accepted (News Card B3)
- Extract margin (no margin key in Framer) → empty "Button row" frame with padding-top = margin px; variant overrides the padding (News Card B3)
