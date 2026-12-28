# Result: Feature Card A3
Status: done
Started: 12:44:31   Finished: 12:48:09
Component: Feature Card A3 (r0LKxZQ1v)   Basis: Feature Card   Folder: Cards
Decision: adjust — 5 of 7 extract nodes paired (n-000264, 267, 268, 269, 270); card-body (n-000265) is a wrapper whose padding moves to the root; heading stack (n-000266) is added
Exec calls: 16   Refusals: 0
Layers: 0 kept, 5 changed, 1 removed, 1 added
Variants: Wide (1920), Desktop (1440), Tablet (810), Phone (390)   Removed: Desktop hover (extract has no hover state)
Properties: Headline: string, Description: string, Truncate: number, Show Icon: boolean, Icon: vectorsetitem, Link: link, New Tab: boolean (unchanged)

## Map
| Copy layer | Extract node | Action |
| --- | --- | --- |
| Desktop (pTV0pORYt) | card n-000264 | change: fixed 324 px, fill, border off, padding 32 |
| — | card-body n-000265 | skip: wrapper, its padding moves to the root |
| — | card-heading n-000266 | add: stack, gap 8, holds icon and title |
| Icon (MbXKIBEVm) | svg card-icon n-000267 | change: move into heading, transparent, radius 0 |
| Number (eqUeztN5q) | h2 card-title n-000268 | change: rename Title, move into heading, H2 Medium |
| Text stack (BOrbekP_H) | card-inner n-000269 | change: maxWidth cleared, holds text only |
| Short title (pAO4E2JH_) | p card-text n-000270 | change: Body style, Accent Brand colour |
| Chevron icon (IDdmmc_24) | none | remove |
| Desktop hover replica (AvThqK1Vp) | none (no hover in extract) | remove variant |

## Checks
| Width | Height built / source | Text lines differing | Padding or gap differing |
| --- | --- | --- | --- |
| 1920 | 316 / 316 | none | none |
| 1440 | 316 / 316 | none | none |
| 810 | 188.16 / 222 | title 1 vs 2 (font) | none |
| 390 | 235.69 / 290 | title 2 vs 3, text 2 vs 3 (font) | none |

## Missing
- Font: the Framer project has no Barlow/ZTypeVar upload (framer-fonts.json missing), so the title and text wrap to fewer lines at 810 and 390. Fix: upload the source font in Workspace Settings → Fonts.
- Icon: the extract does not name the icon, so the Icon property keeps its default empty value.
- Title size at 810 (34.15 px) and 390 (27.85 px): no matching text style in the project; raw values set in those variants.
- Linter warnings "Component variant does not match its breakpoint" on the preview page: expected.
