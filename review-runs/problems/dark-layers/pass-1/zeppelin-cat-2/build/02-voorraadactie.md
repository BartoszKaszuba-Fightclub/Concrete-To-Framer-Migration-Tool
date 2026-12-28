# Brief 02: Voorraadactie
Project: Enchanting Whoever
Branch: 2026-12-28-1551-zeppelin-cat-2 (p3tz0jyj7)
Role: hero
Bounds: x 0 to 1440, y 0 to 1020
Component: Voorraadactie, in Templates, assembled from the components built first into the folders in TOKENGEN part A
Create:
- Yellow Button, folder Buttons, look: fill color/rgba-255-204-0-1, text colour color/rgba-11-11-11-1, no border, radius 6px, font ZType-Cn 20px, weight 758, line height 30px. Sources cmp-002, cmp-003, cmp-004, cmp-005, cmp-006. Properties: label (text), link (href).
- Carousel Arrow Button, folder Buttons, look: fill transparent, rgba(0, 0, 0, 0), no colour style, so leave the frame fill unset; text colour color/rgba-254-254-254-1, border 1px solid color/rgba-254-254-254-1, radius 6px, font ZType-Cn 20px, weight 758, line height 30px. Sources cmp-007 (hidden label prev) and cmp-008 (hidden label next). Properties: link (href), direction (prev or next, from the hidden label).
- Carousel Card, folder Cards, look: transparent frame, corner radius 16px, text colour color/rgba-254-254-254-1, heading ZType-Cn 64px uppercase, body ZTypeVar 18px, line height 27.9px, button Yellow Button. Sources cmp-038, cmp-039, cmp-040, cmp-041, cmp-042. Properties: image, heading (text), heading tag, body text, button label, link (href). Heading tag: cmp-038 is h1 at weight 668, the other four are h2 at weight 700. Set the tag per instance from its digest.
Wait:
- none
Build roots, in order: n-000298 (structure node; clip-02 holds it as a folded wrapper, so plan digests/clip-02.json). Its first kept node is n-000299.
Nested, do not build again: cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cmp-008, cmp-038, cmp-039, cmp-040, cmp-041, cmp-042, cmp-043, cmp-044. All sit inside n-000298. cmp-043 and cmp-044 repeat the roots of cmp-007 and cmp-008 (n-000388 and n-000391).
Components: buttons cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cmp-008, cards cmp-038, cmp-039, cmp-040, cmp-041, cmp-042, forms none
Contains: h1 Voorraadactie, h2 Zeppelin Rental, h2 CAT Ambassador Club, h2 Cat Central nu beschikbaar in Nederland, h2 Zeppelin Servicebelofte, carousel cards with images Designer (2).png, rental_cat_zeppelin_rental_caterpillar_testimonial.jpg, Open_Dag_Compact_Rent.webp, CatCentral_Fahrerkabine.jpg, Zeppelin_Site_Home.jpeg, buttons Bekijk de prijslijst, Bekijk het aanbod, Check de voorwaarden, Meer informatie, previous and next arrow buttons with inline SVG. Clip digest clip-02 holds n-000298.
Tokens: style ids in framer-api.md. Open tokens.json only for a style id that file does not name.
Digests: Database/digest/nesting/zeppelin-cat/1440/default/digests/
Screenshot: Database/Screenshots/zeppelin-cat/1440/default/screenshot.png, crop y 0 to 1020
Missing in the capture: none. The digests of this brief and clip-02 carry no warnings. This brief uses no font that is missing from the project.
Result file: review-runs/builds/2026-12-28-1551-zeppelin-cat-2/02-voorraadactie.result.md
Skill: .cursor/SKILLS/BUILDER/TEMPLATE.md
Constraints: the Constraints section of .cursor/SKILLS/BUILDER/BUILDER.md
Framer notes: review-runs/builds/2026-12-28-1551-zeppelin-cat-2/framer-api.md
Plans folder: review-runs/builds/2026-12-28-1551-zeppelin-cat-2/plans/
Scratch folder: /tmp/claude-1000/s/515602139429/scratchpad/builds/p1-zeppelin-cat-2/w02/
