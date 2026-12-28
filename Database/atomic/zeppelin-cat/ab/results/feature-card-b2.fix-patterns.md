# Fix patterns

One line per refusal or trick: `- <what> → <what worked> (<component>)`.


- width "1fr" on a component's Desktop root → refused "Expected a fixed pixel size on ground or variant-root nodes"; use the box width in px (Feature Card)
- Variant placed on a page whose primary breakpoint is Desktop → linter "Component variant does not match its breakpoint"; needs its own breakpoint (Feature Card)
- borderWidth 0px with borderColor still set → linter "Border is incomplete" stays; not resolved (Feature Card)
- Basis wrapper with maxWidth 90% left on a text stack → text width 90% of the card (box 234 instead of 260 at 1440); cleared with maxWidth null (Feature Card)
- Narrow fallback font wraps a heading to fewer lines than the source; heights come out short at 810 and 390 → upload the source font, not a layout hack (Feature Card)
- createVariant with a variant id already used in the same program → throws "The requested id already exists" after the first variant was made; use a unique id per variant (vt, vp) (Feature Card B2)
- Component body with height "1fr" in an auto-height root → collapses to 64 px, content overflows; set height "auto" (Feature Card B2)
- Responsive text style (H2 Medium) follows the browser width, not the instance width → 810 and 390 variants kept 40 px; set textStylePreset null with raw Barlow 700 size (34.15 / 27.85 px) on those variants (Feature Card B2)
- Source font (ZTypeVar) not uploaded → Barlow fallback wraps fewer lines at 810 and 390; not fixable by layout (Feature Card B2)
