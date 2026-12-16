# Fix patterns

One line per refusal or trick: `- <what> → <what worked> (<component>)`.


- width "1fr" on a component's Desktop root → refused "Expected a fixed pixel size on ground or variant-root nodes"; use the box width in px (Feature Card)
- Variant placed on a page whose primary breakpoint is Desktop → linter "Component variant does not match its breakpoint"; needs its own breakpoint (Feature Card)
- borderWidth 0px with borderColor still set → linter "Border is incomplete" stays; not resolved (Feature Card)
- Basis wrapper with maxWidth 90% left on a text stack → text width 90% of the card (box 234 instead of 260 at 1440); cleared with maxWidth null (Feature Card)
- Narrow fallback font wraps a heading to fewer lines than the source; heights come out short at 810 and 390 → upload the source font, not a layout hack (Feature Card)
- Link property with initialValue → refused "Link variables do not have an initial value"; create the link variable without initialValue and set the link per instance (News Card B1)
- tree.renamedIds read inside the same program as createVariant → TypeError (undefined); use the id returned by createVariant (typeof result === "string" ? result : result.id) (News Card B1)
- Breakpoint variants (Wide, Tablet, Phone) on a preview page with one breakpoint → instances at 1920, 810, 390 show the Desktop variant at their width; the variant control lists only "Variant 1"; the variants can only be checked by reading their layers back (News Card B1)
