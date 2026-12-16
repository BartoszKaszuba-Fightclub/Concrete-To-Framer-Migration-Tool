# Result: News Card A3
Status: done
Started: 12:44:31   Finished: 12:48:53
Component: News Card A3 (POU7czOZF)   Basis: Card   Folder: Cards
Decision: adjust. Pair count: 7 of 11 extract nodes paired with a copy layer (card root, image wrapper, image, card body, title, excerpt, card text). Four nodes unpaired: picture wrapper, button, button label and button span. The copy's horizontal-to-vertical change was made by layout, not by a new component.
Exec calls: 16   Refusals: 0 (tree.errors empty on every call; linter "Ground nodes overlap" appeared once in call 12 and was cleared by call 14)
Layers: 5 kept, 6 changed, 7 removed, 3 added
Variants: Default (1440, primary), Wide (1920), Tablet (810), Phone (390)   Removed: Elevated, Elevated hover, Default hover (no elevated or hover state in the extract)
Properties: Headline: string, Description: string, Image: image, Link: link, New Tab: boolean, Button label: string (new). Removed: Badge, Labels, Truncate

## Map
| Copy layer (id, name) | Extract node (id, tag, text) | Action |
| --- | --- | --- |
| Default root (lCxX06Bna) | n-000186 div and n-000187 card | keep, change: horizontal row, 930 px |
| Wrapper (Y9WLO25i4) | n-000188 div card-image | change: 441 x 320, fill bound to Image |
| Badge 3 instance (f7LUsJ6oK) | none | remove |
| Overlay frame (GDY9shw3J) | none | remove |
| Wrapper stack (Q9uZdbeyI) | none | remove (its children moved up) |
| Content stack (LocMGniJ7) | n-000193 div card-body | keep, change: vertical, gap 16 |
| Title (ISultOQXU) | n-000194 p card-title "Elektrische machines" | keep, change: H2 Small, tag p |
| Excerpt (eJYfYqypa) | n-000195 p card-text | keep, change: Body Large, truncation removed |
| Meta row (EpNOsjbWJ) with dot icon, read time, tag repeat | none | remove |
| none | n-000196 a btn | add: Button (Jt5_aQfW9), brand fill |
| none | n-000197 span btn-inner | add: Button row (PBKMC_Fz1), right aligned |
| Button label (f1Uvhohza) | n-000198 span | change: Button Large, bound to Button label |

## Checks
| Width | Height built / source | Text lines differing | Padding or gap differing |
| --- | --- | --- | --- |
| 1440 | 400 / 400 | Excerpt 6 / 7 (box 167 / 195) | none above 4 px; button box 14.5 px narrower (label 209 / 224) |
| 1920 | 446 / 446 | not read from the boxes file | none in the height |
| 810 | 526.11 / 542 (-16) | Excerpt 4 / 5 | button row 16 px higher (follows the excerpt) |
| 390 | 633.95 / 650 (-16) | Excerpt 8 / 9 | button row 16 px higher (follows the excerpt) |

Box files: .scratch/ab/news-card-a3/news-card-a3-1440-boxes.json, -1920-, -810-, -390-.

## Missing
- No Basis text style at 810 and 390 for the 28.49 px and 24.71 px title sizes: raw sizes set on those variants (fontName Barlow 700, textStylePreset null).
- Font: the site font is not loaded in Framer, so the fallback wraps the excerpt to fewer lines (6/7, 4/5, 8/9) and the button label is narrower. Upload the source font (Workspace Settings, Fonts); no layout change fixes this.
- The extract has no card background, so the card fill is left transparent (Basis default). Check against the site.
- The primary variant is still named "Default" (Basis name), not "Desktop".
- Headline and Description keep Basis placeholder initial values; the preview instances carry the first occurrence's text.
- The 1920 box file was not read beyond the height.
