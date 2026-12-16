# Result: News Card B1
Status: done
Started: 12:33:31   Finished: 12:37:25
Component: News Card B1 (GtmW4vvHz)   Basis: none (new; Card for names only)   Folder: Cards
Decision: new (brief, Start: new). Built from the extract; no Basis copy, no pairing (0 of 7 nodes paired).
Exec calls: 17   Refusals: 0 in tree.errors (1 thrown refusal: link property initialValue; 2 script throws, see Missing)
Layers: 0 kept, 0 changed, 0 removed, 8 added (Card, Image, Body, Title, Text, Button, Button label, Spacer hidden in Desktop)
Variants: Desktop (930, primary), Wide (1313), Tablet (696), Phone (366)   Removed: none (new component, one Framer variant)
Properties: Title: string, Text: string, Button label: string, Link: link, Image: image

## Map
| Copy layer | Extract node | Action |
| --- | --- | --- |
| none (new component) | n-000187 Card (row, gap 24) | add |
| none | n-000188 Image (441 x 320) | add |
| none | n-000193 Body (column, gap 16) | add |
| none | n-000194 Title (p, H2 Small) | add |
| none | n-000195 Text (p, Body Large) | add |
| none | n-000196 Button (a, fit, accent fill) | add |
| none | n-000198 Button label (span, Button Large) | add |
| none | n-000189 / n-000192 picture and img wrappers | skipped (the image frame carries the media fill) |
| none | n-000197 btn-inner padding | skipped (padding set on the Button frame) |

## Checks
Measured on the published branch preview. The preview page has one breakpoint, so instances at 1920, 810 and 390 render the Desktop variant at their own width (see Missing).
| Width | Height built / source | Text lines differing | Padding or gap differing |
| --- | --- | --- | --- |
| 1440 | 400 / 400 | Title 1 / 1; Text 6 / 7 (font fallback, extract text truncated) | none above 4 px; button top 243.4 / 274 (follows text height), button width 249.5 / 264 (fallback font) |
| 1920 | 400 (Desktop layout) / 446 | not measurable (Wide variant not shown on preview) | not measurable |
| 810 | 449.6 (Desktop layout) / 542 | not measurable (Tablet variant not shown on preview) | not measurable |
| 390 | 749.6 (Desktop layout) / 650 | not measurable (Phone variant not shown on preview) | not measurable |

## Missing
- Link property has no default: Framer refuses an initial value for a link property ("Link variables do not have an initial value"). Each instance must set its link.
- Source text is truncated in the extract after 200 characters ("... uitvoerbaar wo"). The full text is not in the extract, so the copy is incomplete.
- Fonts: ZTypeVar and ZType-Cn are replaced by Barlow and Barlow Condensed (token-map: framer-fonts.json missing). Text wraps to 6 lines instead of 7 at 1440.
- Button margin-top 2.77 px is modelled as gap 16 px (not 18.77 px).
- Source has no card background; the card is transparent. The linter asks for an opaque variant background; not added.
- Tablet and Phone text sizes (Title 28.49 / 24.71 px, text 18 px) are not set per variant; only the layout overrides are made.
- Wide, Tablet and Phone variants are stored correctly (read back: Wide image and body 366 px, Tablet and Phone cards vertical with 24 px gap) but are not measurable on the preview: the variant control lists only "Variant 1", and the preview page has one breakpoint.
- Two script throws: exec 11 threw after its writes (tree.renamedIds was undefined inside the program; the variant had been created and the spacer inserted); the spacer was then set up in a later call. No write was lost.
