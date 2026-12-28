# Result: Feature Card B3
Status: done
Started: 12:44:31   Finished: 12:47:15
Component: Feature Card B3 (dgTSUwCAV)   Basis: none (new, names from Feature Card)   Folder: Cards
Decision: new (brief) — no copy; all 7 extract nodes marked add, built inside an empty component
Exec calls: 12   Refusals: 1
Layers: 0 kept, 0 changed, 0 removed, 7 added
Variants: Wide (1920, 346px), Desktop (1440, 324px, primary), Tablet (810, 595px), Phone (390, 301px)   Removed: none (no Basis copy)
Properties: Title: string, Text: string

## Map
| Copy layer | Extract node | Action |
| --- | --- | --- |
| none (new component) | n-000264 card (root, Surface Secondary, radius) | add |
| none | n-000265 card-body (padding 32, 24 at 810 and 390) | add |
| none | n-000266 card-heading (gap 8) | add |
| none | n-000267 svg card-icon (56 px) | add |
| none | n-000268 h2 card-title (H2 Medium) | add |
| none | n-000269 card-inner | add |
| none | n-000270 p card-text (Body) | add |

The wrapper n-000263 (swiper slide, 24 px right margin) is not built: it belongs to the slider, not the card.

## Checks
| Width | Height built / source | Text lines differing | Padding or gap differing |
| --- | --- | --- | --- |
| 1920 | 316 / 316 | none (title 3, text 2) | none |
| 1440 | 316 / 316 | none (title 3, text 2) | none |
| 810 | 188.16 / 222 (−34) | title 1 vs 2 | none (padding 24, gap 8 and 16 match) |
| 390 | 235.69 / 290 (−54) | title 2 vs 3, text 2 vs 3 | none (padding 24, gap 8 and 16 match) |

Cause at 810 and 390: the source font ZTypeVar is not uploaded, so Barlow is used, which is narrower and wraps fewer lines. Left as is: a layout hack would hide the font gap. Fix: upload ZTypeVar in Workspace Settings → Fonts, then re-check.

## Missing
- Icon: the extract has no icon name or media for card-icon; the 56 px Icon frame (padding 12) is empty.
- Font: ZTypeVar 400/700 not uploaded (token map: framer-fonts.json missing); Barlow fallback used. Causes the 810 and 390 height gaps above.
- Title size at 810 (34.15 px) and 390 (27.85 px): the H2 Medium style has one size (40 px), so these two variants use textStylePreset null with raw Barlow 700 values.
- Radius: the extract gives only borderTopLeftRadius 12px; the component has radius 12px 0px 0px 0px.
- Refusal: `borderRadius` is not a supported key on a frame (sent once, then `radius` was used).
