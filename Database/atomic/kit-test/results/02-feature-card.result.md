# Result: Feature Card
Status: done
Started: 12:19:38   Finished: 12:25:02
Component: Feature Card (UcS6lJaxk)   Basis: Feature Card   Folder: Cards
Decision: adjust. Pair count: 4 of 7 visible extract nodes paired (card, icon, title, text); the copy's chevron, hover state and wrapper have no source node.
Exec calls: 18   Refusals: 1
Layers: 5 kept, 2 changed to new roles, 3 removed (chevron frame, chevron glyph, hover replica), 2 added (Text frame; Heading moved as wrapper)
Variants: Desktop (1440, 324px), Wide (1920, 346px), Tablet (810, 595px, padding 24), Phone (390, 301px, padding 24)   Removed: Desktop hover variant
Properties: Headline: string, Description: string, Icon: vectorsetitem (Show Icon, Truncate, Link, New Tab removed)

## Setup
01-styles.js ran: 16 colour styles and 19 text styles made, 0 slot errors, no refusals (check ff5c1989).

## Map
| Copy layer | Extract node | Action |
| --- | --- | --- |
| Desktop (kdr4hupC6) | card + body (n-000264, n-000265) | change: fill Surface Secondary, radius 12, padding 32 (body merged into root) |
| Icon frame (UrYvsJY4V) | svg card-icon (n-000267) | change: 56x56, padding 12, no fill |
| Icon glyph (pHxPJvwjT) | svg glyph | change: 32x32, Brand colour |
| Chevron frame (v_Zc4IRZj) and glyph (EHsZjChrV) | none | remove |
| Text wrapper (baY2CvWjv) | card-heading (n-000266) | change: renamed Heading, gap 8, bottom padding 16 |
| Number (egyNc78WB) | h2 card-title (n-000268) | change: H2 Medium, tag h2, Brand |
| Short title (fzeNJbie5) | p card-text (n-000270), card-inner (n-000269) | change: Body, tag p; moved into new frame Text |
| Hover variant (ihlFGGhVI) | none (no hover in source) | remove |

## Checks
Published: https://welcome-stories-826659--kit-pilot-oamkdk7ds.framer.app (preview page /agent-preview), boxes in .scratch/kit-pilot/02-feature-card-<width>-boxes.json. Round 1 fix: Heading maxWidth 90% (Basis) cleared.

| Width | Height built / source | Text lines differing | Padding or gap differing |
| --- | --- | --- | --- |
| 1920 | 316 / 316 | none (title 3, text 2) | none (padding 32, heading gap 8) |
| 1440 | 316 / 316 | none (title 3, text 2) | none |
| 810 | 188.16 / 222 (34 px short) | title 1 / 2 (source box 68 px); text 1 / 1 | none (padding 24) |
| 390 | 235.69 / 290 (54 px short) | title 2 / 3 (source box 84 px); text 2 / 3 (source box 78 px) | none (padding 24) |

Round 1 result: 810 and 390 heights are short only because the fallback font (Barlow) wraps narrower than the source font (ZTypeVar / Barlow Condensed). Clearing maxWidth kept the boxes at the source widths. Round 2 not done: the font is in Missing.

## Missing
- Font substitution: framer-fonts.json missing and the source fonts are not uploaded (token-map.md). Title and text wrap differently at 810 and 390 (height short by 34 px and 54 px). Upload ZTypeVar in Workspace Settings → Fonts, then re-check.
- Icon glyph: the extract has no icon name, so the Basis Icon property default is kept.
- Linter "Border is incomplete" stays on the roots after borderWidth 0px.
- Linter "Ground nodes overlap" cleared after the variants were placed 100 px apart.
- Preview instances for Wide, Tablet and Phone show the breakpoint warning, which is expected.
