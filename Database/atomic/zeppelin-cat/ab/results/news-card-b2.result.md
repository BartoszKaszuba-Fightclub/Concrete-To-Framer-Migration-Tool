# Result: News Card B2
Status: done
Started: 12:38:23   Finished: 12:41:43
Component: News Card B2 (SxFITak6E)   Basis: none (start new)   Folder: Cards
Decision: new inside the copy (brief: Start new). Pair count: 0 of 11 extract nodes paired (no copy made; every node added).
Exec calls: 17   Refusals: 2 (tree.errors: borderRadius refused on 4 nodes, fixed with radius; link variable initialValue refused, read as throw)
Layers: 0 kept, 0 changed, 0 removed, 8 added (plus the root frame "Desktop")
Variants: Desktop (1440, primary, 930px), Tablet (810 breakpoint, root 696px), Phone (390 breakpoint, root 366px)   Removed: none (no copy)
Properties: Title: string, Text: string, Button label: string, Link: link, Image: image

## Map
| Copy layer | Extract node | Action |
| --- | --- | --- |
| none (start new) | n-000186 div (root, variant Desktop) | add (root frame) |
| none | n-000187 Card (row, 906 x 360) | add |
| none | n-000188 Card image (441 x 320) | add |
| none | n-000189 picture, n-000192 img | add as the image fill of Card image (picture wrapper skipped) |
| none | n-000193 Card body (column) | add |
| none | n-000194 Title (p, 32px) | add, bound to Title |
| none | n-000195 Text (p) | add, bound to Text |
| none | n-000196 Button (link) | add, bound to Link |
| none | n-000197 Button inner | add |
| none | n-000198 Button label | add, bound to Button label |

## Checks
| Width | Height built / source | Text lines differing | Padding or gap differing |
| --- | --- | --- | --- |
| 1440 | 400 / 400 | Text 2 / 7 (box 55.8 / 195) | none above 4 px |
| 810 | 458.3 / 542 | Text 2 / 5 (box 55.8 / 139) | none above 4 px except via Text height; button sits 84 px higher |
| 390 | 482.4 / 650 | Text 3 / 9 (box 83.7 / 251) | none above 4 px except via Text height |

## Missing
- Card background: the extract gives a text colour (rgb(33, 37, 41)) but no background; set to Surface Elevated (IizRhjzno) as a placeholder. Client to confirm.
- Text line counts at all widths: built 2 / 2 / 3 lines against source 7 / 5 / 9. The extract shows no reason (no font size or width for the text). Not fixed.
- Fonts: fallback Barlow (framer-fonts.json missing, per token map). Button label width 209 vs 224 in source.
- Title at 810 and 390 uses a raw size (28.49px / 24.71px) because H2 Small has one preset size; font name set to Barlow 700 as a raw value.
- Wide 1920 variant not made: the 1920 extract was not read in this run.
