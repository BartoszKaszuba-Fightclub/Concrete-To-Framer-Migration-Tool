# Result: Feature Card A2
Status: done
Started: 12:38:23   Finished: 12:43:58
Component: Feature Card A2 (L_ykTT6AW)   Basis: Feature Card   Folder: Cards
Decision: adjust: 5 of 7 visible extract nodes pair with a copy layer (card, icon, title, description, text group); the copy's chevron and hover variant have no source
Exec calls: 16   Refusals: 0
Layers: 0 kept, 5 changed, 2 removed (chevron, text stack), 1 added (Heading)
Variants: Desktop (1440) (primary), Wide (1920), Tablet (810), Phone (390)   Removed: hover variant (Desktop, gesture hover)
Properties: Headline: string, Description: string, Truncate: number, Show Icon: boolean, Icon: vectorsetitem, Link: link, New Tab: boolean (copy defaults; Headline and Description set to the first occurrence text)

## Map
| Copy layer (id, name) | Extract node (id, tag, text) | Action |
| --- | --- | --- |
| mgO6HG3HF Desktop (frame, card surface) | n-000264 div card + n-000265 div card-body (padding 32) | change: padding 32, gap 16, width 324, radius top-left 12 only, no border |
| xx0XwWJW0 Icon (frame, visible = Show Icon) | n-000267 svg card-icon (56x56, padding 12) | change: 56x56, transparent fill |
| T2YofGU_h IconNode | icon glyph inside n-000267 | change: 32px, colour Brand |
| KyR4r0nRZ Icon (absolute chevron) | none | remove |
| V7B6wL8D4 (text stack, maxWidth 90%) | n-000266 div card-heading (column, gap 8) | remove; its children moved to the new Heading frame and root |
| rUXUPNiAN Heading (new) | n-000266 div card-heading | add: column, gap 8, fill width |
| IUL9HzHq5 Title (was Number, bound to Headline) | n-000268 h2 card-title | change: tag h2, H2 Medium style, Brand colour |
| s_oCrOWth Description (bound to Description) | n-000270 p card-text | change: tag p, Body style, Brand colour, 2-line truncation kept at 1440 and 1920 |
| none | n-000269 div card-inner (no style, wrapper) | skip: adds nothing |
| B9SIJ3Ijz hover variant | none (no hover in extract) | remove |

## Checks
Measured on the agent preview (branch preview, 1440 browser window, instances placed with their variant ids).
| Width | Height built / source | Text lines differing | Padding or gap differing |
| --- | --- | --- | --- |
| 1920 | 316 / 316 | none (title 3 / 3, description 2 / 2) | none |
| 1440 | 316 / 316 | none (title 3 / 3, description 2 / 2) | none |
| 810 | 188 / 222 | title 1 / 2 (font), description 1 / 1 | heading 98 / 132 (follows the title) |
| 390 | 236 / 290 | title 2 / 3, description 2 / 3 (font) | heading 120 / 148 (follows the title) |

## Missing
- Source font ZTypeVar is not in Framer; Barlow is the fallback, so the title and description wrap to fewer lines at 810 and 390. Upload ZTypeVar-DjbwO2w_.woff2 in Workspace Settings → Fonts; no layout hack applied.
- 810 title is 34.15px and 390 title is 27.85px as raw values (no text style has these sizes): textStylePreset removed on those layers.
- 390 description: truncation removed (source shows 3 lines).
- Icon glyph 32px and transparent icon fill are inferred from the svg box (56 with padding 12); the extract gives no glyph size.
- Card radius: only top-left 12px, as the extract lists; the other corners are 0.
