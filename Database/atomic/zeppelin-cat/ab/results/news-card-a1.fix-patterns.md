# Fix patterns

One line per refusal or trick: `- <what> → <what worked> (<component>)`.


- width "1fr" on a component's Desktop root → refused "Expected a fixed pixel size on ground or variant-root nodes"; use the box width in px (Feature Card)
- Variant placed on a page whose primary breakpoint is Desktop → linter "Component variant does not match its breakpoint"; needs its own breakpoint (Feature Card)
- borderWidth 0px with borderColor still set → linter "Border is incomplete" stays; not resolved (Feature Card)
- Basis wrapper with maxWidth 90% left on a text stack → text width 90% of the card (box 234 instead of 260 at 1440); cleared with maxWidth null (Feature Card)
- Narrow fallback font wraps a heading to fewer lines than the source; heights come out short at 810 and 390 → upload the source font, not a layout hack (Feature Card)
- Breakpoint variants (Phone 390, Tablet 810, Wide 1920) on a preview instance → the instance width does not switch the variant; the preview renders Default at every width. Measure breakpoint variants on a page that has that breakpoint (News Card A1)
- Basis Card wrapper keeps aspectRatio 1.33 → overrides a fixed height (wrapper 331 px instead of 320); cleared with aspectRatio null (News Card A1)
- Excerpt with Basis textTruncation bound to a Truncate property → source is not truncated; textTruncation null on the layer, then remove the property (News Card A1)
- makeExternalComponentLocal throws "The unlink operation did not complete" on the first run → read the state (no component, no leftover node), retry the same copy program once; it succeeded (News Card A1)
- Remove hover variants first, then the Elevated variant → no refusal (News Card A1)
