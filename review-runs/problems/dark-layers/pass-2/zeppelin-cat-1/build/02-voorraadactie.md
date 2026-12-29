# Brief 02: Voorraadactie
Project: Enchanting Whoever
Branch: 2026-12-28-1711-zeppelin-cat-1 (p2omiv1zq)
Role: hero
Bounds: x 0 to 1440, y 0 to 1020
Plans folder: review-runs/builds/2026-12-28-1711-zeppelin-cat-1/plans/
Component: Voorraadactie, in Templates, assembled from the components built first into the folders in TOKENGEN part A
Create:
- Button, folder Buttons, look: fill rgb(255, 204, 0), text rgb(11, 11, 11), ZType-Cn 20px weight 758, radius 6px, border and radius as in cmp-002 (border.0003). Sources cmp-002 (first), cmp-003, cmp-004, cmp-005, cmp-006. Properties that change: label (text), link (href on the wrapping frame; the first occurrence's href is the default). Its first source plan is plans/plan-cmp-002.json.
- Arrow Button, folder Buttons, look: fill none, text rgb(254, 254, 254), ZType-Cn 20px weight 758, 1px solid border rgb(254, 254, 254), radius 6px, border as in cmp-007 (border.0002). Sources cmp-007 (first), cmp-008. Properties: none; the arrow glyph is inline SVG from cmp-007 (SVG.md). Its href is "#" and gets no link. Its first source plan is plans/plan-cmp-007.json.
- Card, folder Cards, look: fill none, text rgb(254, 254, 254), ZTypeVar 18px weight 400, line-height 27.9px, no border, radius 0. Sources cmp-038 (first), cmp-039, cmp-040, cmp-041, cmp-042. Properties that change: image (asset with alt), title (heading text), text (body text), link (href on the wrapping frame). The Button in its content is the Button component above, with its label and link properties. Its first source plan is plans/plan-cmp-038.json.
Wait: none (this brief creates every component it places)
Build roots, in order: n-000298 (clip-02.json)
Nested, do not build again as layers: cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cmp-008, cmp-038, cmp-039, cmp-040, cmp-041, cmp-042, cmp-043, cmp-044. The three Create components above are built as components from cmp-002, cmp-007 and cmp-038. The rest only repeat them.
Components: buttons cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cmp-008, cards cmp-038, cmp-039, cmp-040, cmp-041, cmp-042, forms none
Contains: h1 Voorraadactie, h2 Zeppelin Rental, h2 CAT Ambassador Club, h2 Cat Central nu beschikbaar in Nederland, h2 Zeppelin Servicebelofte, carousel cards with images Designer (2).png, rental_cat_zeppelin_rental_caterpillar_testimonial.jpg, Open_Dag_Compact_Rent.webp, CatCentral_Fahrerkabine.jpg, Zeppelin_Site_Home.jpeg, buttons Bekijk de prijslijst, Bekijk het aanbod, Check de voorwaarden, Meer informatie, previous and next arrow buttons with inline SVG. Clip digest clip-02 holds n-000298.
Tokens: style ids in framer-api.md. Open tokens.json only for a style id that file does not name.
Digests: Database/digest/nesting/zeppelin-cat/1440/default/digests/
Layout plans: run `node scripts/digest/layout-plan.mjs Database/digest/nesting/zeppelin-cat/1440/default/digests/clip-02.json --out review-runs/builds/2026-12-28-1711-zeppelin-cat-1/plans/plan-clip-02.json` once. Brief 03 uses the same file. If it already exists, read it and do not write it again. The same rule covers plan-cmp-002.json, plan-cmp-007.json and plan-cmp-038.json for the Create components.
Screenshot: Database/Screenshots/zeppelin-cat/1440/default/screenshot.png, crop y 0 to 1020
Check: place one instance of the template on the preview page YebK7VH0m (path /agent-preview), named `preview 02`, width 1440. Measure it with the browser lock described in framer-api.md, section Browser.
Missing in the capture: none known from the prompt. Report the warnings of the digests you read. The text styles for Font Awesome and Univers Condensed are created without their family (framer-api.md, Missing fonts).
Result file: review-runs/builds/2026-12-28-1711-zeppelin-cat-1/02-voorraadactie.result.md
Skill: .cursor/SKILLS/BUILDER/TEMPLATE.md
Constraints: the Constraints section of .cursor/SKILLS/BUILDER/BUILDER.md
Framer notes: review-runs/builds/2026-12-28-1711-zeppelin-cat-1/framer-api.md
Scratch folder: /tmp/claude-1000/s/515602139429/scratchpad/builds/p2-zeppelin-cat-1/w02/
