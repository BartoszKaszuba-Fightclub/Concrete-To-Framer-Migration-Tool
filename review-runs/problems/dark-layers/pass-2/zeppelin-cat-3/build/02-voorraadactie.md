# Brief 02: Voorraadactie
Project: Enchanting Whoever
Branch: 2026-12-29-1241-zeppelin-cat-3 (fplbi9n0i)
Role: hero
Bounds: x 0 to 1440, y 0 to 1020
Component: Voorraadactie, in Templates, assembled from the components built first into the folders in TOKENGEN part A
Plans folder: review-runs/builds/2026-12-29-1241-zeppelin-cat-3/plans/
Create:
- Yellow Button, folder Buttons, look: fill color/rgba-255-204-0-1, text colour color/rgba-11-11-11-1, border 0px, radius 6px, font typography-0001 (the digest name; tokens.json names no text style for it, so set the font from the run). Sources cmp-002, cmp-003, cmp-004, cmp-005, cmp-006. Properties: label (text) and link (href per instance). Labels: Bekijk de prijslijst, Bekijk het aanbod, Check de voorwaarden, Meer informatie, Meer informatie.
- White Button, folder Buttons, look: fill colour-0002 (a digest token with no colour style; read its value from the digest tokens), text colour color/rgba-254-254-254-1, border 1px solid color/rgba-254-254-254-1, radius 6px, font typography-0001. Sources cmp-007, cmp-008, cmp-043, cmp-044. Properties: label (text) and link. The groups of cmp-007 and cmp-008 carry no label: take the text from the digest nodes if it is there; otherwise record it under Missing.
- Card, folder Cards, look: fill transparent (backgroundColor rgba(0, 0, 0, 0); its token colour-0005 has no colour style), border none (0px), radius 0px, text style text/body/ztypevar-18px-400-27-9px-0em-none-2 (text colour color/rgba-254-254-254-1). Sources cmp-038, cmp-039, cmp-040, cmp-041, cmp-042. Properties: image, title, text, button label, link. Each card holds one yellow button (border token border-0005); if its border sides differ from Yellow Button, record it under Missing.
Build roots, in order: n-000299 in clip-02 (Database/digest/nesting/zeppelin-cat/1440/default/digests/clip-02.json). The prompt names n-000298, but clip-02 folds n-000298 as a wrapper-without-effect; its kept child is n-000299. Record this under Missing.
Nested, do not build again: cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cmp-008, cmp-038, cmp-039, cmp-040, cmp-041, cmp-042, cmp-043, cmp-044. They lie inside the build root. Use them only as the sources of the components under Create; do not build them again as layers.
Components: buttons cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cmp-008, cards cmp-038, cmp-039, cmp-040, cmp-041, cmp-042, forms none
Contains: h1 Voorraadactie, h2 Zeppelin Rental, h2 CAT Ambassador Club, h2 Cat Central nu beschikbaar in Nederland, h2 Zeppelin Servicebelofte, carousel cards with images Designer (2).png, rental_cat_zeppelin_rental_caterpillar_testimonial.jpg, Open_Dag_Compact_Rent.webp, CatCentral_Fahrerkabine.jpg, Zeppelin_Site_Home.jpeg, buttons Bekijk de prijslijst, Bekijk het aanbod, Check de voorwaarden, Meer informatie, previous and next arrow buttons with inline SVG. Clip digest clip-02 holds n-000298.
Tokens: style ids in framer-api.md. Open tokens.json only for a style id that file does not name.
Digests: Database/digest/nesting/zeppelin-cat/1440/default/digests/
Screenshot: Database/Screenshots/zeppelin-cat/1440/default/screenshot.png, crop y 0 to 1020
Missing in the capture: n-000298 is folded (see Build roots). colour-0002 and colour-0005 are digest tokens with no colour style in tokens.json. The labels of cmp-007 and cmp-008 are empty in their groups. The font typography-0001 has no named text style. The text styles for Font Awesome and Univers Condensed are missing in Framer (run.md Notes); do not use them on any layer.
Result file: review-runs/builds/2026-12-29-1241-zeppelin-cat-3/02-voorraadactie.result.md
Skill: .cursor/SKILLS/BUILDER/TEMPLATE.md
Constraints: the Constraints section of .cursor/SKILLS/BUILDER/BUILDER.md
Framer notes: review-runs/builds/2026-12-29-1241-zeppelin-cat-3/framer-api.md
Scratch folder: /tmp/claude-1000/s/515602139429/scratchpad/builds/p2-zeppelin-cat-3/w02/
