# Result: Site Navigation
Status: done
Started: 13:05   Finished: 13:12
Component: Site Navigation (nyXijsZoW)   Basis: Navigation   Folder: Navigation
Decision: adjust — logo, four links and the primary button pair with the Basis bar (6 of 7 visible parts)
Exec calls: 6   Refusals: 2
Layers: 6 kept, 4 changed, 0 removed, 1 added
Variants: Desktop (1440), Wide (1920), Tablet (810), Phone (390), Phone Open   Removed: none
Properties: link titles and the account link, on the Basis Nav Link and Primary Button

## Map
| Copy layer | Extract node | Action |
| --- | --- | --- |
| Replace Logo | navbar brand image | change |
| 4 Nav Link instances | Producten, Automerken, Contact, Adviesgesprek | change |
| Primary Button | Account aanmaken | change |
| Secondary Button | none on desktop | remove (hidden) |
| none | account icon | add |

## Checks
| Width | Height built / source | Text lines differing | Padding or gap differing |
| --- | --- | --- | --- |
| 1920 | 94 / 94 | none measured | side inset follows the 256 px capture |
| 1440 | 94 / 94 | none | logo 187×44 at x 166, matches the capture |
| 810 | 94 / 94 | links hidden, menu shown | |
| 390 | 94 / 94 | links hidden, menu shown | |

## Missing
- The open phone menu was not measured.
- Producten has a dropdown on the site. Only the top label is built.
