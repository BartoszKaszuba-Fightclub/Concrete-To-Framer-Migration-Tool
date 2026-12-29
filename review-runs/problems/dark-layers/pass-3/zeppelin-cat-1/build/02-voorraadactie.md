# Brief 02: Voorraadactie
Project: Enchanting Whoever
Branch: 2026-12-29-1304-zeppelin-cat-1 (cwwlhdxzs)
Role: hero
Bounds: x 0 to 1440, y 0 to 1020
Component: Voorraadactie, in Templates, assembled from the components built first into the folders in TOKENGEN part A
Create:
- Button Yellow, folder Buttons, look: fill rgb(255, 204, 0) (colour style color/rgba-255-204-0-1), text rgb(11, 11, 11) (color/rgba-11-11-11-1), no border, radius 6px, font ZType-Cn 20px, weight 758 as the digest states (the project has no such weight, see framer-api.md). Sources cmp-002, cmp-003, cmp-004, cmp-005, cmp-006. Properties that change: label (text), link (href of each occurrence). Also used by brief 03 (cmp-009, cmp-010, cmp-011), which waits for it.
- Button Outline, folder Buttons, look: transparent fill, 1px solid border rgb(254, 254, 254), radius 6px, text rgb(254, 254, 254), font ZType-Cn 20px, weight 758 as the digest states. Sources cmp-007, cmp-008. These are the carousel arrow controls: no text, an inline SVG. Properties that change: link (href, only if the digest gives one). cmp-043 and cmp-044 have the same root nodes as cmp-007 and cmp-008, so they are not a separate component.
- Slide Card, folder Cards, look: one look for all five cards (card-looks.mjs: one line for block 02). Root has no fill and no border. Image frame with radius 16px, gradient overlay on the image. Sources cmp-038, cmp-039, cmp-040, cmp-041, cmp-042. Properties that change: image, heading, text, link. Each slide digest contains the hero heading and the yellow button (cmp-038 root n-000303 holds h1 Voorraadactie and button Bekijk de prijslijst), so read each slide's own heading and button from its digest and do not copy the template heading into the card.
Wait:
- none, when this brief creates every component it places
Build roots, in order: n-000298 in clip-02 (Database/digest/nesting/zeppelin-cat/1440/default/digests/clip-02.json). n-000298 is a folded wrapper with no node of its own; its kept child n-000299 is the first layer, and its subtree holds all block 02 roots.
Nested, do not build again: cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cmp-008, cmp-038, cmp-039, cmp-040, cmp-041, cmp-042, cmp-043, cmp-044. They are sources for the components above, not template layers. The template layers come from clip-02 under n-000299.
Components: buttons cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cmp-008, cards cmp-038, cmp-039, cmp-040, cmp-041, cmp-042, forms none
Contains: h1 Voorraadactie, h2 Zeppelin Rental, h2 CAT Ambassador Club, h2 Cat Central nu beschikbaar in Nederland, h2 Zeppelin Servicebelofte, carousel cards with images Designer (2).png, rental_cat_zeppelin_rental_caterpillar_testimonial.jpg, Open_Dag_Compact_Rent.webp, CatCentral_Fahrerkabine.jpg, Zeppelin_Site_Home.jpeg, buttons Bekijk de prijslijst, Bekijk het aanbod, Check de voorwaarden, Meer informatie, previous and next arrow buttons with inline SVG. Clip digest clip-02 holds n-000298.
Tokens: style ids in framer-api.md. Open tokens.json only for a style id that file does not name.
Digests: Database/digest/nesting/zeppelin-cat/1440/default/digests/
Screenshot: Database/Screenshots/zeppelin-cat/1440/default/screenshot.png, crop y 0 to 1020
Missing in the capture: clip-02 warnings are empty. Build root n-000298 is folded (wrapper-without-effect), so read it from its child n-000299. The digest data includes font weight 758, which the project does not have. Font Awesome and Univers are not used here.
Result file: review-runs/builds/2026-12-29-1304-zeppelin-cat-1/02-voorraadactie.result.md
Skill: .cursor/SKILLS/BUILDER/TEMPLATE.md
Constraints: the Constraints section of .cursor/SKILLS/BUILDER/BUILDER.md
Framer notes: review-runs/builds/2026-12-29-1304-zeppelin-cat-1/framer-api.md
Scratch folder: /tmp/claude-1000/s/515602139429/scratchpad/builds/p3-zeppelin-cat-1/w02/
Plans folder: review-runs/builds/2026-12-29-1304-zeppelin-cat-1/plans/
