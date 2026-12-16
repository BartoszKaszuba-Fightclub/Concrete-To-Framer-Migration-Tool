# Result: Feature Card B2
Status: done
Started: 12:38:24   Finished: 12:41:55
Component: Feature Card B2 (eBqwYOtY0)   Basis: none (new, brief Start: new)   Folder: Cards
Decision: new inside the copy (brief Start: new). Pairing not applicable: no copy. Extract nodes built: 6 of 6 visible (wrapper n-000263 and n-000269 skipped, no style beyond margin or layout)
Exec calls: 15 (one threw: duplicate variant id, see Missing)   Refusals: 0 (tree.errors empty on every write)
Layers: 0 kept, 0 changed, 0 removed, 6 added (Card body, Heading group, Icon, Icon glyph, Title, Body text), plus root Desktop
Variants: Desktop (1440), Wide (1920, width 346), Tablet (810, width 595, padding 24), Phone (390, width 301, padding 24)   Removed: none (no Basis variants)
Properties: Title: string, Body: string

## Map
| Copy layer | Extract node | Action |
| --- | --- | --- |
| none (new) | n-000264 card, fill Surface Secondary, top-left radius 12 | add (root Desktop) |
| none | n-000265 card-body, padding 32 (24 at 810/390), gap 16 | add (Card body) |
| none | n-000266 card-heading, gap 8 | add (Heading group) |
| none | n-000267 svg icon, 56 x 56, padding 12 | add (Icon) + Icon glyph (Lucide Wrench, placeholder) |
| none | n-000268 h2 title, H2 Medium | add (Title, bound to property) |
| none | n-000270 p text, Body | add (Body text, bound to property) |

## Checks (preview measured at browser width 1440)
| Width | Height built / source | Text lines differing | Padding or gap differing |
| --- | --- | --- | --- |
| 1440 | 316 / 316 | none (title 3 / 3, body 2 / 2) | none |
| 1920 | 316 / 316 | none (title 3 / 3, body 2 / 2) | none |
| 810 | 188.16 / 222 | title 1 / 2; body 1 / 1 | none |
| 390 | 235.69 / 290 | title 2 / 3; body 2 / 3 | none |

## Missing
- Icon glyph: the extract holds no icon name; Lucide "Wrench" is a placeholder, to confirm. Icon colour not set.
- Icon margin-right 8px dropped (no effect in a column stack).
- Font: ZTypeVar not uploaded; Barlow fallback is used (token map). Causes the 810 and 390 line differences above; fix needs the source font upload.
- Title at 810 and 390 uses textStylePreset null with raw Barlow 700 (34.15 px and 27.85 px); H2 Medium follows the browser width, not the instance width.
- Card radius set as top-left 12 px only; not verified visually (no screenshots in this kit).
- Exec call that threw (duplicate variant id) wrote the Wide variant before the throw; recovered with unique ids.
- Linter: "Component variants should usually have an opaque background fill" on the Desktop root; not changed (background fill is the surface colour, extract has it).
