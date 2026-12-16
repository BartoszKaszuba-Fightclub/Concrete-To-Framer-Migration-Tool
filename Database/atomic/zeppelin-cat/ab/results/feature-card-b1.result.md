# Result: Feature Card B1
Status: done
Started: 12:33:31   Finished: 12:37:01
Component: Feature Card B1 (R00Hziu4q)   Basis: none (new)   Folder: Cards
Decision: new inside the copy (brief Start: new). Pair count: 0 of 8 extract nodes paired with a copy layer (no copy); all 8 added.
Exec calls: 13   Refusals: 3 (all on $control__variant: variant name refused, then accepted as variant id)
Layers: 0 kept, 0 changed, 0 removed, 8 added
Variants: Desktop (1440, primary, 324 px), Wide (1920, 346 px), Tablet (810, 595 px), Phone (390, 301 px)   Removed: none (no Basis variants)
Properties: none

## Map
| Copy layer | Extract node | Action |
| --- | --- | --- |
| none (empty component, Desktop root) | n-000264 div card, 324x316, fill rgb(11,11,11), top-left radius 12px | add |
| none | n-000265 div card-body, padding 32 (24 at 810 and 390) | add (Card body) |
| none | n-000266 div card-heading, column, gap 8px | add (Heading group) |
| none | n-000267 svg card-icon, 56x56 | add (Icon, Icon glyph) |
| none | n-000268 h2 card-title | add (Title, style H2 Medium) |
| none | n-000269 div card-inner | add (Text group) |
| none | n-000270 p card-text | add (Text, style Body) |
| none | n-000263 div swiper-slide wrapper | skipped (no style of its own, same box as its child; margin 24 px belongs on the page) |

## Checks
| Width | Height built / source | Text lines differing | Padding or gap differing |
| --- | --- | --- | --- |
| 1920 | 316 / 316 | none (title 3 / 3, text 2 / 2) | none |
| 1440 | 316 / 316 | none (title 3 / 3, text 2 / 2) | none |
| 810 | 188.16 / 222 | title 1 / 2 (font); text 1 / 1 | none (padding 24, gap 8) |
| 390 | 235.69 / 290 | title 2 / 3 (font); text 2 / 3 (font) | none (padding 24, gap 8) |

Measured on https://welcome-stories-826659--kit-pilot-oamkdk7ds.framer.app/agent-preview (second publish, version 8a29eab89). Round 1 fix: variant ids set on the 1920, 810 and 390 instances.

## Missing
- Icon: the extract has no icon shape. Placeholder Lucide "Award" at 32 px inside a 56 px frame; replace with the source icon.
- Font: source ZTypeVar is not in Framer; Barlow fallback. Wraps the title at 810 and 390, and the text at 390, to fewer lines than the source. Upload the source font (Workspace Settings → Fonts); no layout change made for it.
- Title sizes at 810 (34.15px) and 390 (27.85px) have no text style: raw Barlow 700 values used in those variants.
- Variant control list shows only "Variant 1" (the old primary name); Wide, Tablet and Phone are set by variant id.
- Icon margin (8px right) and swiper-slide wrapper margin (24px right) not in the component; page-level.
