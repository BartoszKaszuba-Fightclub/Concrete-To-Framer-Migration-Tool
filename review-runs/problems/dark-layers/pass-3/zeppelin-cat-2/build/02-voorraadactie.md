# Brief 02: Voorraadactie
Project: Enchanting Whoever
Branch: 2026-12-29-1320-zeppelin-cat-2 (uyat86p35)
Role: hero
Bounds: x 0 to 1440, y 0 to 1020
Component: Voorraadactie, in Templates, assembled from the components built first into the folders in TOKENGEN part A
Plans folder: review-runs/builds/2026-12-29-1320-zeppelin-cat-2/plans/
Create:
- Button CTA, folder Buttons, look: fill colour.0002 (color/rgba-255-204-0-1), text colour colour.0001 (color/rgba-11-11-11-1), border border.0003 (border-0003), radius and font from the digest node (font typography.0001). Sources cmp-002, cmp-003, cmp-004, cmp-005, cmp-006. Properties: label (text), link (the destination differs for each button, from the digest href).
- Button Arrow, folder Buttons, look: fill colour.0002 (color/rgba-255-204-0-1), text colour colour.0001 (color/rgba-11-11-11-1), border border.0002 (border-0002, differs from Button CTA), radius and font from the digest node. Sources cmp-007, cmp-008. Properties: none (icon only, inline SVG). Its previous and next labels are the variant taps in the template, not properties.
- Stock Carousel Card, folder Cards, look: the card line `block 02` of `node scripts/digest/card-looks.mjs <cap>` (cmp-038, cmp-039, cmp-040, cmp-041, cmp-042). Sources cmp-038, cmp-039, cmp-040, cmp-041, cmp-042. Properties: image, heading text, button label and link. Places Button CTA inside it.
Wait:
- none, when this brief creates every component it places
Build roots, in order: n-000298 in clip digest clip-02 (prompt Build root). n-000298 is a folded wrapper (wrapper-without-effect), not a node in clip-02, so the layer root is its child n-000299 (x 174, y 108, 1092 x 752). Listed digests inside it, by root y then x: cmp-038 (n-000303, x 174, y 188), cmp-039 (n-000319, x 1188, y 188), cmp-040 (n-000335, x 2203, y 188), cmp-041 (n-000351, x 3217, y 188), cmp-042 (n-000367, x 4232, y 188), cmp-007 (n-000388, x 1178, y 820), cmp-008 (n-000391, x 1226, y 820).
Nested, do not build again: cmp-002, cmp-003, cmp-004, cmp-005, cmp-006 (each inside cmp-038 to cmp-042, in that order). cmp-043 and cmp-044: same node ids and geometry as cmp-007 and cmp-008 (duplicates, not built again).
Components: buttons cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cmp-008, cards cmp-038, cmp-039, cmp-040, cmp-041, cmp-042, forms none
Contains: h1 Voorraadactie, h2 Zeppelin Rental, h2 CAT Ambassador Club, h2 Cat Central nu beschikbaar in Nederland, h2 Zeppelin Servicebelofte, carousel cards with images Designer (2).png, rental_cat_zeppelin_rental_caterpillar_testimonial.jpg, Open_Dag_Compact_Rent.webp, CatCentral_Fahrerkabine.jpg, Zeppelin_Site_Home.jpeg, buttons Bekijk de prijslijst, Bekijk het aanbod, Check de voorwaarden, Meer informatie, previous and next arrow buttons with inline SVG. Clip digest clip-02 holds n-000298.
Tokens: style ids in framer-api.md. Open tokens.json only for a style id that file does not name.
Digests: Database/digest/nesting/zeppelin-cat/1440/default/digests/ (clip-02.json is not listed in the prompt; read it for the hero layers)
Screenshot: Database/Screenshots/zeppelin-cat/1440/default/screenshot.png, crop y 0 to 1020
Missing in the capture: none in the digest warnings. clip-02 hierarchy puts n-000299 under n-000297, while the folded entry says n-000298 wraps n-000299; use n-000299 as the layer root.
Result file: review-runs/builds/2026-12-29-1320-zeppelin-cat-2/02-voorraadactie.result.md
Skill: .cursor/SKILLS/BUILDER/TEMPLATE.md
Constraints: the Constraints section of .cursor/SKILLS/BUILDER/BUILDER.md
Framer notes: review-runs/builds/2026-12-29-1320-zeppelin-cat-2/framer-api.md
Scratch folder: /tmp/claude-1000/s/515602139429/scratchpad/builds/p3-zeppelin-cat-2/w02/
