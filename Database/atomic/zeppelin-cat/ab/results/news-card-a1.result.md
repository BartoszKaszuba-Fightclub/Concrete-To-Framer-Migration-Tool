# Result: News Card A1
Status: done
Started: 12:33:31   Finished: 12:37:44
Component: News Card A1 (zsWWZTf7e)   Basis: Card   Folder: Cards
Decision: adjust — 5 of 8 visible extract nodes paired (card, image, body, title, excerpt); the Basis Meta row and Elevated look were removed; button and button label added
Exec calls: 18   Refusals: 0 (one throw: the first copy call, unlink did not complete; a retry after reading the state succeeded)
Layers: 6 kept, 6 changed, 3 removed, 2 added
Variants: Default (1440), Phone (390), Tablet (810), Wide (1920)   Removed: Elevated, Default hover, Elevated hover
Properties: Image: image, Headline: string, Description: string, Link: link, New Tab: boolean, Button Label: string   Removed: Badge, Labels, Truncate

## Map
| Copy layer | Extract node | Action |
| --- | --- | --- |
| Default root (dUoJdOc5O) | n-000187 card | change (row layout at 1440, width 906) |
| Wrapper (Z__vJkoZk) | n-000188 card-image | change (441 x 320, image fill from Image) |
| Overlay (hVsFfskM3) | n-000192 img | remove (image is the wrapper fill) |
| Badge instance (OR3TCJ6q6) | none | remove |
| VOfRbn2ha | n-000193 card-body | change (gap 16, top padding 12) |
| gaQ5FDVA6 | n-000194/195 text | change (gap 16) |
| Title (we5c3xRdb) | n-000194 card-title | change (H2 Small, tag p) |
| Excerpt (n0tbuTqpz) | n-000195 card-text | change (Body Large, no truncation) |
| Meta (pgMb92t6e) | none | remove |
| none | n-000196 button, n-000197 span | add (Button frame, Button Label text) |

## Checks
| Width | Height built / source | Text lines differing | Padding or gap differing |
| --- | --- | --- | --- |
| 1440 | 360 / 360 | Title 1 / 1; Excerpt 3 / 7 (preview text is the 130-character extract cut, not the full text) | none above 4 px; Button top 159.7 / 274 (follows from the excerpt text) |
| 1920 | not measured | - | - |
| 810 | not measured | - | - |
| 390 | not measured | - | - |

## Missing
- Phone, Tablet and Wide variants are built but not measured: on the preview page the instance renders the Default variant at every instance width (390 instance: Title 1 px wide, wrapper 441 px), so the width does not choose the breakpoint variant.
- Fonts: the Basis Barlow Condensed/Geist names fall back (fonts not uploaded); button label 209 px against 224 px in source.
- Title at 810 and 390: no matching text style, raw 28.49 px and 24.71 px used.
- Wrapper radius: set to 8 px on all corners; source rounds the top left only.
- Card root fill: left at Basis default; source shows none. Linter "opaque background fill" warning stays.
- Description: the extract holds only the first 130 characters, so the preview text and button position are approximate.
- Preview instances "preview News Card A1 1440/1920/810/390" are on the branch preview page.
