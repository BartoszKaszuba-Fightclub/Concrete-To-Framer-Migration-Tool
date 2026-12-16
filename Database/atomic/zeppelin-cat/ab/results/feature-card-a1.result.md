# Result: Feature Card A1
Status: done
Started: 12:33:31   Finished: 12:37:02
Component: Feature Card A1 (Mn_QDuZ14)   Basis: Feature Card   Folder: Cards
Decision: adjust. Pair count: 5 of 7 extract nodes paired (card root, icon, text stack, title, text). Card body merged into the root padding; heading added as a new frame with the icon and the title.
Exec calls: 14   Refusals: 5
Layers: 6 kept, 6 changed, 2 removed (arrow icon frame and its glyph), 1 added (Heading)
Variants: Desktop (1440, primary), Wide (1920, 346 px), Tablet (810, 595 px), Phone (390, 301 px)   Removed: Basis Desktop hover variant
Properties: Headline: string (default = first occurrence), Description: string (default = first occurrence), Truncate: number, Show Icon: boolean, Icon: icon. Removed: Link, New Tab (the source has no link).

## Map
| Copy layer | Extract node | Action |
| --- | --- | --- |
| Desktop (root, SXyaNbsEB) | n-000264 card | change: width 324 px, padding 32, gap 16, dark surface, top-left radius 12, link removed |
| n-000265 card-body | none (merged into root padding) | remove as wrapper |
| n-000266 card-heading | none | add: Heading frame, gap 8 |
| Icon (ut69KfKiE) | n-000267 svg | change: 56 x 56, padding 12, no fill |
| Icon glyph (LZTVQpwYI) | inside n-000267 | change: 32 x 32, accent colour |
| Number (aRTNvlcga) | n-000268 h2 | change: H2 Medium style, accent colour, moved into Heading |
| Text (GZaUhbVCp) | n-000269 card-inner | change: maxWidth 90% removed, holds only Short title |
| Short title (ss1Z6zmQx) | n-000270 p | change: Body style, accent colour |
| Icon (G8aIZEPnW) with Chevron Right | none | remove |
| n-000263 slide wrapper | none (margin only) | skipped |

## Checks
| Width | Height built / source | Text lines differing | Padding or gap differing |
| --- | --- | --- | --- |
| 1920 | 316 / 316 (width 346 / 346) | 0 (height only measured) | 0 |
| 1440 | 316 / 316 (width 324 / 324) | 0 (height only measured) | 0 |
| 810 | 188.16 / 222 | 1 (title 1 line, source 2) | 0 |
| 390 | 235.69 / 290 | 2 (title 2 lines vs 3; text 2 vs 3) | 0 |

## Missing
- Fonts: framer-fonts.json missing, Barlow fallback used. It wraps the 810 and 390 titles and texts to fewer lines (the 54 px and 34 px height gaps). Upload ZTypeVar and ZType-Cn in Workspace Settings, then re-check 810 and 390. No layout hack applied.
- Icon: the source shows an svg without a name. The Basis default "Circle Small" stays, and the 32 px glyph size is assumed (56 minus 2 x 12 padding).
- Radius: the extract gives only top-left 12 px. Other corners set to 0.
- Truncate stays at Basis default 2: the source shows no clamp.
- Tablet and Phone title sizes are raw values (34.15 px, 27.85 px) because no text style exists for those widths.
