# Brief 02: Voorraadactie
Project: Enchanting Whoever
Branch: 2026-12-29-1818-zeppelin-cat-2 (n5n4fel5j)
Role: hero
Bounds: x 0 to 1440, y 0 to 1020
Component: Voorraadactie, in Templates, assembled from the components built first into the folders in TOKENGEN part A
Create:
- CTA Button, folder Buttons, look: fill color/rgba-255-204-0-1 (rgb 255, 204, 0), text colour color/rgba-11-11-11-1 (rgb 11, 11, 11), border none (0px), radius 6px, font ZType-Cn 20px, line height 30px, weight 758 in the source (Framer has ZType-Cn at 400 only; see Missing). Sources cmp-002, cmp-003, cmp-004, cmp-005, cmp-006. Properties that change: label text, link href.
- Carousel Arrow Button, folder Buttons, look: fill none (transparent), icon colour color/rgba-254-254-254-1 (rgb 254, 254, 254), border 1px solid color/rgba-254-254-254-1, radius 6px, icon is inline SVG, no text. Sources cmp-007, cmp-008. Properties that change: none. The previous and next variants are set in the template (TEMPLATE.md part B, step 5).
- Carousel Slide Card, folder Cards, look: fill none, border none, radius 0, font ZTypeVar 18px, weight 400, line height 27.9px (text/body/ztypevar-18px-400-27-9px-0em-none), text colours color/rgba-254-254-254-1 and color/rgba-33-37-41-1. Sources cmp-038, cmp-039, cmp-040, cmp-041, cmp-042. Properties that change: image, heading, text, link. Each slide holds a CTA Button instance from this brief.
Wait:
- none, when this brief creates every component it places
Build roots, in order: n-000299 (digests/clip-02.json). The prompt names n-000298 as the build root, but n-000298 is not in clip-02.json. n-000299 is its child in the digest, and every listed digest of this block sits under n-000299 (see Missing).
Nested, do not build again: cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cmp-008, cmp-038, cmp-039, cmp-040, cmp-041, cmp-042, cmp-043, cmp-044. Their digests are read for the components above and for hrefs. The section is built from the root. cmp-043 and cmp-044 repeat the nodes of cmp-007 (n-000388) and cmp-008 (n-000391).
Components: buttons cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cmp-008, cards cmp-038, cmp-039, cmp-040, cmp-041, cmp-042, forms none
Contains: h1 Voorraadactie, h2 Zeppelin Rental, h2 CAT Ambassador Club, h2 Cat Central nu beschikbaar in Nederland, h2 Zeppelin Servicebelofte, carousel cards with images Designer (2).png, rental_cat_zeppelin_rental_caterpillar_testimonial.jpg, Open_Dag_Compact_Rent.webp, CatCentral_Fahrerkabine.jpg, Zeppelin_Site_Home.jpeg, buttons Bekijk de prijslijst, Bekijk het aanbod, Check de voorwaarden, Meer informatie, previous and next arrow buttons with inline SVG. The prompt says clip-02 holds n-000298; it does not (see Missing in the capture).
Tokens: style ids in framer-api.md. Open tokens.json only for a style id that file does not name.
Digests: Database/digest/nesting/zeppelin-cat/1440/default/digests/
Screenshot: Database/Screenshots/zeppelin-cat/1440/default/screenshot.png, crop y 0 to 1020
Missing in the capture:
- n-000298 (the named build root) is not in digests/clip-02.json. The build root used is n-000299 (see Build roots).
- CTA label text style: the digest names its typography `typography-0001`, which is not a style in tokens.json. The label is ZType-Cn 20px, line height 30px, weight 758, colour rgb(11, 11, 11). Set these on the CTA Button's label layer. Report the missing text style in the result file. Do not create a text style in this phase.
- Font weight: ZType-Cn and ZTypeVar exist in Framer at weight 400 only. Weights 600, 700, 758 and 900 read back at 400 (run.md, Notes).
Result file: review-runs/builds/2026-12-29-1818-zeppelin-cat-2/02-voorraadactie.result.md
Skill: .cursor/SKILLS/BUILDER/TEMPLATE.md
Constraints: the Constraints section of .cursor/SKILLS/BUILDER/BUILDER.md
Framer notes: review-runs/builds/2026-12-29-1818-zeppelin-cat-2/framer-api.md
Scratch folder: /tmp/claude-1000/s/091190198750/scratchpad/builds/p5-zeppelin-cat-2/w02/
Plans folder: review-runs/builds/2026-12-29-1818-zeppelin-cat-2/plans/
