# Result: News Card A2
Status: done
Started: 12:38:24   Finished: 12:43:31
Component: News Card A2 (fKg4JaQpt)   Basis: Card   Folder: Cards
Decision: adjust. 6 of 11 extract nodes paired with a copy layer (card, image frame, image, body, title, excerpt); the 3 button nodes are added, the rest removed or skipped (at least half paired).
Exec calls: 21   Refusals: 0 (tree.errors empty on every call; one linter "Ground nodes overlap" after createVariant, cleared by placing the roots)
Layers: 6 kept, 6 changed, 6 removed, 2 added
Variants: Default (1440), Wide (1920), Tablet (810), Phone (390)   Removed: Elevated, Default hover, Elevated hover (the extract has no hover or elevated state)
Properties: Image: image, Headline: string, Description: string, Link: link, New Tab: boolean, Button: string   Removed: Badge, Labels, Truncate

## Map
| Copy layer (id, name) | Extract node (id, tag, text) | Action |
| --- | --- | --- |
| Default root (IRYuXG31D) | n-000187 div card | keep (row 1440, column 810/390) |
| Image frame (YzoP67H1T, Wrapper) | n-000188 div card-image | keep, renamed |
| Image (xtMf6zthw) | n-000192 img | keep, renamed |
| Text group (uxMURsfGk) | n-000193 div card-body | keep, renamed |
| Title (xCtzRhhew) | n-000194 p, Elektrische machines | keep, tag p |
| Excerpt (jOOLWLg71) | n-000195 p | keep, truncation removed |
| Wrapper frame (C8VFbBjDW) | none | remove, children moved up |
| Badge 2 instance (z06QTOMlG) | none | remove |
| Meta, repeat, Dot icon, Read Time (VBHUgNwC1 …) | none | remove |
| none | n-000196 a, n-000197 span, n-000198 span | add: Button (kP_FIDr6K) and Button label (vtm6qRqAq) |
| n-000186 col-12 wrapper, n-000189 picture | none | skipped (page column and fit box, no component layer) |

## Checks
Round 1 (aspect ratio removed from the image frame, button reset in Tablet and Phone). One round only; the rest is font and margin.
| Width | Height built / source | Text lines differing | Padding or gap differing |
| --- | --- | --- | --- |
| 1440 | 360 / 360 | Excerpt 6 / 7 | none (button x 656.5 / 654) |
| 1920 | 406 / 406 | Excerpt 4 / 5 | none |
| 810 | 442 / 478 | Excerpt 4 / 5 | gap above button 16 / 24 (a 8 px margin is missing) |
| 390 | 550 / 586 | Excerpt 8 / 9 | gap above button 16 / 24 (a 8 px margin is missing) |

## Missing
- Font: Barlow fallback (framer-fonts.json missing, token-map.md). Excerpt wraps one line short at every width. Upload ZType and ZTypeVar fonts in Workspace Settings → Fonts, then re-check.
- Title size at 810 (28.49 px) and 390 (24.71 px): no text style of that size; raw values set in those variants (textStylePreset null).
- Button margin (8 px above the button) has no cookbook recipe; gap is 16 px instead of 24 px at 810 and 390.
- Hover states: the extract holds none, so the Basis hover variants were removed. Confirm against the live site.
- Badge 2 (a nested Basis component, made local by the copy) stays in the project, unused.
- Initial values of Headline, Description and Image are Basis placeholders; content is set on the preview instances only.
- Link property is bound to the root, not set on the preview instances.
