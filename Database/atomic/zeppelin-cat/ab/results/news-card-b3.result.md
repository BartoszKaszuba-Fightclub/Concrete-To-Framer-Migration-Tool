# Result: News Card B3
Status: done
Started: 12:44:31   Finished: 12:49:06
Component: News Card B3 (IaaHSmyLV)   Basis: none (new)   Folder: Cards
Decision: new (brief, Start: new). 0 of 11 extract nodes paired with a copy layer (no copy made).
Exec calls: 18   Refusals: 0 (tree.errors always empty). One throw (exec 6: link property initialValue, "Link variables do not have an initial value"), redone as exec 8.
Layers: 0 kept, 0 changed, 0 removed, 11 added (Image row is an extra wrapper for the 8 px image gap)
Variants: Desktop (1440, primary), Wide (1920), Tablet (810), Phone (390). Removed: none (new component).
Properties: Title: string, Text: string, Button label: string, Image: image, Link: link

## Map
| Copy layer | Extract node | Action |
| --- | --- | --- |
| none | n-000186 root (col-12) | add: Desktop root |
| none | n-000187 card | add: Card |
| none | n-000188 card-image | add: Image row (wrapper, 8 px gap at 390 and 810) |
| none | n-000189 picture + n-000192 img | add: Image (one frame, image property as fill; picture is a wrapper with no style) |
| none | n-000193 card-body | add: Body |
| none | n-000194 title | add: Title (H2 Small, tag p) |
| none | n-000195 text | add: Text (Body Large, tag p) |
| none | n-000196 link button | add: Button (fill Brand, link property) |
| none | (wrapper for margin-top) | add: Button row (padding = extract margin) |
| none | n-000197 btn-inner | add: Button inner |
| none | n-000198 button text | add: Button label (Button Large, tag p) |

## Checks
| Width | Height built / source | Text lines differing | Padding or gap differing |
| --- | --- | --- | --- |
| 1920 | 446 / 446 | Text 4 / 5 | none |
| 1440 | 400 / 400 | Text 6 / 7 | none (button row y 243 vs 274 follows the text lines) |
| 810 | 514 / 542 | Text 4 / 5 | none (gaps 16 px and 8 px match) |
| 390 | 622 / 650 | Text 8 / 9 | none (gaps 16 px and 8 px match) |

Widths match at all four sizes (930, 1313, 696, 366). The line differences come from the fallback font (see Missing), not from the layout.

## Missing
- Fonts: the source families (ZTypeVar, ZType-Cn) are not uploaded (token-map.md says upload them in Workspace Settings). Barlow is used, so the text wraps one or two lines fewer than the source. Card heights are 28 px short at 810 and 390. Not fixed by layout: upload the font, then re-run the checks.
- Button label is 209 px wide, source 224 px (same font cause).
- Title at 810 (28.49px) and 390 (24.71px) has no text style (only H2 Small at 32px exists). Raw values used in those variants.
- Image property: the extract lists text and links for the other occurrences but no image URLs. The default is the 1440 image of the first occurrence; the other occurrences need their own images.
- Link property has no default (Framer does not accept an initial value for link properties). Every instance must set the link.
- Source background: none in the extract, so the Desktop variant is transparent; the linter warning "Component variants should usually have an opaque background fill" is left.
- Radius: the extract gives only the top-left radius (12px card, 8px image, 6px button); only that corner is set, as the extract shows it.
- Button alignment: the 1440 and 1920 buttons are right aligned in the extract (box x), so stackAlignment end is used there. The extract's align value is "normal".
- Text colour: the card's colour rgb(33, 37, 41) (Text Secondary) is not set on the card. No text in the card inherits it: title and body set Text Primary and the label sets Text Inverse explicitly.
- Preview instances are named "preview News Card B3 <width>" on /agent-preview (branch preview https://welcome-stories-826659--kit-pilot-oamkdk7ds.framer.app), published as version 351ac5669.
