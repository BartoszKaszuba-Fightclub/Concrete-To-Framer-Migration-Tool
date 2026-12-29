# Brief 02: Voorraadactie
Project: Enchanting Whoever
Branch: 2026-12-28-1711-zeppelin-cat-2 (q0zuu6miq)
Role: hero
Bounds: x 0 to 1440, y 0 to 1020
Component: Voorraadactie, in Templates, assembled from the components built first into the folders in TOKENGEN part A
Create:
- Button Yellow, folder Buttons, look: fill color/rgba-255-204-0-1, text color color/rgba-11-11-11-1, border 0px (no visible stroke), radius 6px, font ZType-Cn 20px weight 758, line-height 30px, no text transform (no token in tokens.json for this font; set it directly and say so in the result). Sources cmp-002, cmp-003, cmp-004, cmp-005, cmp-006. Properties: label (text) and link (href). Labels: Bekijk de prijslijst, Bekijk het aanbod, Check de voorwaarden, Meer informatie, Meer informatie.
- Button Outline, folder Buttons, look: fill none (transparent), text color color/rgba-254-254-254-1, border 1px solid color/rgba-254-254-254-1, radius 6px, font ZType-Cn 20px weight 758, line-height 30px. Sources cmp-007, cmp-008. No text: each is an arrow button with an inline SVG (see SVG.md). Properties: none, except the link if the source has one (check the digest).
- Hero Slide Card, folder Cards, look: fill none (transparent), border 0px, radius 0, heading text style text/h2/ztype-cn-64px-700-64px-0em-uppercase (white, uppercase), body text style text/body/ztypevar-18px-400-27-9px-0em-none-2 (white). Its button is a Button Yellow instance. Sources cmp-038, cmp-039, cmp-040, cmp-041, cmp-042. Properties: image, heading, body text, button label, link. The heading is weight 700 on four slides and weight 668 on cmp-038 (an h1). There is no token for 668, so set it on that slide and report it.
Wait:
- none, when this brief creates every component it places
Build roots, in order: n-000299 (clip-02.json). The prompt names n-000298, but clip-02.json folds that wrapper (provenance.folded, reason wrapper-without-effect). Its kept child n-000299 is the root (y 108 to 860, carousel n-000302 at y 188, arrows n-000383 at y 820).
Nested, do not build again as layers (their components are built under Create): cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cmp-008, cmp-038, cmp-039, cmp-040, cmp-041, cmp-042, cmp-043, cmp-044
Components: buttons cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cmp-008, cards cmp-038, cmp-039, cmp-040, cmp-041, cmp-042, forms none
Contains: h1 Voorraadactie, h2 Zeppelin Rental, h2 CAT Ambassador Club, h2 Cat Central nu beschikbaar in Nederland, h2 Zeppelin Servicebelofte, carousel cards with images Designer (2).png, rental_cat_zeppelin_rental_caterpillar_testimonial.jpg, Open_Dag_Compact_Rent.webp, CatCentral_Fahrerkabine.jpg, Zeppelin_Site_Home.jpeg, buttons Bekijk de prijslijst, Bekijk het aanbod, Check de voorwaarden, Meer informatie, previous and next arrow buttons with inline SVG. Clip digest clip-02 holds n-000298 (folded, see Build roots).
Tokens: style ids in framer-api.md. Open tokens.json only for a style id that file does not name.
Digests: Database/digest/nesting/zeppelin-cat/1440/default/digests/
Screenshot: Database/Screenshots/zeppelin-cat/1440/default/screenshot.png, crop y 0 to 1020
Missing in the capture: none in the digest warnings. The warnings are empty for clip-02.json and every listed digest. Notes: cmp-043 and cmp-044 have the same root nodes as cmp-007 and cmp-008 (n-000388 and n-000391), so they add no new layers. Font weight: the Framer styles for ZTypeVar and ZType-Cn read back at 400 (the project has no bold weights for them). The captured weights are 700 on the hero headings, 668 on the first hero heading, and 758 on the button labels. Do not force a weight; report each affected layer under Missing (see framer-api.md, Weights). Fonts Font Awesome and Univers Condensed are missing from the project; no text in this brief uses them.
Result file: review-runs/builds/2026-12-28-1711-zeppelin-cat-2/02-voorraadactie.result.md
Skill: .cursor/SKILLS/BUILDER/TEMPLATE.md
Constraints: the Constraints section of .cursor/SKILLS/BUILDER/BUILDER.md
Framer notes: review-runs/builds/2026-12-28-1711-zeppelin-cat-2/framer-api.md
Plans folder: review-runs/builds/2026-12-28-1711-zeppelin-cat-2/plans/
Scratch folder: /tmp/claude-1000/s/515602139429/scratchpad/builds/p2-zeppelin-cat-2/w02/
