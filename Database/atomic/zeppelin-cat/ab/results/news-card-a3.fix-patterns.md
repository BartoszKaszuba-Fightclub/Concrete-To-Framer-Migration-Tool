# Fix patterns

One line per refusal or trick: `- <what> → <what worked> (<component>)`.


- width "1fr" on a component's Desktop root → refused "Expected a fixed pixel size on ground or variant-root nodes"; use the box width in px (Feature Card)
- Variant placed on a page whose primary breakpoint is Desktop → linter "Component variant does not match its breakpoint"; needs its own breakpoint (Feature Card)
- borderWidth 0px with borderColor still set → linter "Border is incomplete" stays; not resolved (Feature Card)
- Basis wrapper with maxWidth 90% left on a text stack → text width 90% of the card (box 234 instead of 260 at 1440); cleared with maxWidth null (Feature Card)
- Narrow fallback font wraps a heading to fewer lines than the source; heights come out short at 810 and 390 → upload the source font, not a layout hack (Feature Card)
- Extract button margin (104.67 px at 1920, 8 px at 810 and 390) → no margin in the Framer patch; put the button in a "Button row" frame and set its padding-top per variant (News Card A3)
- Title size with no Basis style (28.49 px at 810, 24.71 px at 390) → textStylePreset null with raw fontSize and lineHeight in that variant, marked Missing (News Card A3)
- Excerpt wraps to one line fewer than the source with the fallback font, so the component is 16 px short at 810 and 390 → upload the source font; no layout hack (News Card A3)
- Basis overlay layer (second image with opacity) not in the extract → removed; the image fill moved to the wrapper (News Card A3)
