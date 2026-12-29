# Brief 02: Voorraadactie
Project: Enchanting Whoever
Branch: 2026-12-29-1411-zeppelin-cat-2 (kuz0hdesr)
Role: hero
Bounds: x 0 to 1440, y 0 to 1020
Plans folder: review-runs/builds/2026-12-29-1411-zeppelin-cat-2/plans/
Component: Voorraadactie, in Templates, assembled from the components built first into the folders in TOKENGEN part A
Create:
- Yellow Button, folder Buttons, look: fill rgb(255, 204, 0) (style color/rgba-255-204-0-1), text rgb(11, 11, 11) (style color/rgba-11-11-11-1), no border, radius 6px, font ZType-Cn 20px, weight 758, line height 30px, no transform. Sources cmp-002, cmp-003, cmp-004, cmp-005, cmp-006. Properties: label (text), href (link property on the wrapping frame). Brief 03 uses this component; it is the owner of Yellow Button.
- Carousel Arrow Button, folder Buttons, look: fill none (transparent), text rgb(254, 254, 254) (style color/rgba-254-254-254-1), border 1px solid rgb(254, 254, 254), radius 6px, size 40 by 40 px, font ZType-Cn 20px, weight 758. Sources cmp-007, cmp-008. Properties: none. The control's hidden labels (previous, next) are variant taps, not properties. The inline SVG is the content.
- Promo Slide Card, folder Cards, look: fill none (transparent), text rgb(254, 254, 254) (style color/rgba-254-254-254-1), no border, no radius, font ZTypeVar 18px, weight 400, line height 27.9px, size 990.53 by 600 px. Sources cmp-038, cmp-039, cmp-040, cmp-041, cmp-042. Properties: image, title, text, button label, link. Each slide holds an instance of Yellow Button.
Wait: none. This brief creates every component it places.
Build roots, in order: clip-02 (Database/digest/nesting/zeppelin-cat/1440/default/digests/clip-02.json). The prompt's Build root node n-000298 is a hierarchy entry in clip-02.json with no node record, so plan the frame from the clip and its hierarchy.
Nested, do not build again as template layers: cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cmp-008, cmp-038, cmp-039, cmp-040, cmp-041, cmp-042, cmp-043, cmp-044. Each is the source of a component in Create, and the template places an instance of that component. cmp-043 and cmp-044 hold the same nodes as cmp-007 (n-000388) and cmp-008 (n-000391): do not build them again.
Components: buttons cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cmp-008, cards cmp-038, cmp-039, cmp-040, cmp-041, cmp-042, forms none
Contains: h1 Voorraadactie, h2 Zeppelin Rental, h2 CAT Ambassador Club, h2 Cat Central nu beschikbaar in Nederland, h2 Zeppelin Servicebelofte, carousel cards with images Designer (2).png, rental_cat_zeppelin_rental_caterpillar_testimonial.jpg, Open_Dag_Compact_Rent.webp, CatCentral_Fahrerkabine.jpg, Zeppelin_Site_Home.jpeg, buttons Bekijk de prijslijst, Bekijk het aanbod, Check de voorwaarden, Meer informatie, previous and next arrow buttons with inline SVG. Clip digest clip-02 holds n-000298.
Tokens: style ids in framer-api.md. Open Database/digest/tokens/zeppelin-cat/1440/tokens.json only for a style id that framer-api.md does not name.
Digests: Database/digest/nesting/zeppelin-cat/1440/default/digests/
Screenshot: Database/Screenshots/zeppelin-cat/1440/default/screenshot.png, crop y 0 to 1020
Missing in the capture: none in the digests (no warnings, no unsupported entries in clip-02, cmp-002 to cmp-008, cmp-038 to cmp-044). Hierarchy-only entry n-000298 is noted above. Seven text styles in the Text folder carry Inter as a fallback for fonts the project does not have (see framer-api.md, Missing fonts). Do not apply them; write any text run that needs one under Missing in your result file.
Result file: review-runs/builds/2026-12-29-1411-zeppelin-cat-2/02-voorraadactie.result.md
Skill: .cursor/SKILLS/BUILDER/TEMPLATE.md
Constraints: the Constraints section of .cursor/SKILLS/BUILDER/BUILDER.md
Framer notes: review-runs/builds/2026-12-29-1411-zeppelin-cat-2/framer-api.md
Scratch folder: /tmp/claude-1000/s/515602139429/scratchpad/builds/p4-zeppelin-cat-2/w02/
