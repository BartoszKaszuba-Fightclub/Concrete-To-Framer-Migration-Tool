# Brief 04: Alle TowMotive producten
Project: Enchanting Whoever
Branch: 2026-12-29-1802-towmotive-1 (ndv80qn02)
Role: card group
Bounds: x 0 to 1440, y 1795 to 2967
Component: Alle TowMotive producten, in Templates, assembled from the components built first into the folders in TOKENGEN part A
Create:
- Arrow Link Button, folder Buttons, look: fill none (transparent), text colour rgb(13, 110, 253), no border, radius 0, font Poppins 16px 400. Sources cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007. No label, the arrow is an inline SVG. Property: link (href of each instance, from its digest). Each source sits inside its product card digest (cmp-043 to cmp-048).
- Product Card, folder Cards, look: outer box fill none, no border, radius 0, no shadow, font Poppins 16px 400. The painted look is the one `scripts/digest/card-looks.mjs` gives for block 04, where cmp-043 to cmp-048 share one look. Sources cmp-043, cmp-044, cmp-045, cmp-046, cmp-047, cmp-048. Properties: image, title (h5), link. The Arrow Link Button of this card is an instance of the component above.
Wait: none, this brief is the first in prompt order that contains these components.
Plans folder: review-runs/builds/2026-12-29-1802-towmotive-1/plans/
Build roots, in order: cmp-039 (cmp-039.json), root node n-000124
Nested, do not build again: cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cmp-043, cmp-044, cmp-045, cmp-046, cmp-047, cmp-048
Components: buttons cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cards cmp-043, cmp-044, cmp-045, cmp-046, cmp-047, cmp-048, forms none
Contains: h2 Alle TowMotive producten, paragraph, h5 Trekhaken, h5 Elektrisch wegdraaibare trekhaken, h5 Kabelsets, h5 Fietsendragers, h5 Dakdragers, h5 Bagageboxen, images Trekhaak Visual.png, Elektrisch wegdraaibare trekhaken.webp, kabelsets.webp, stappenplan-foto-6-optie4.jpg, Dakdragers visual.png, Bagagebox Visual.png, arrow buttons with inline SVG
Tokens: style ids in framer-api.md. Open tokens.json only for a style id that file does not name.
Digests: Database/digest/nesting/towmotive/1440/default/digests/
Screenshot: Database/Screenshots/towmotive/1440/default/screenshot.png, crop y 1795 to 2967
Missing in the capture: none. The build root and its nested digests have no warnings and no unsupported entries.
Result file: review-runs/builds/2026-12-29-1802-towmotive-1/04-alle-towmotive-producten.result.md
Skill: .cursor/SKILLS/BUILDER/TEMPLATE.md
Constraints: the Constraints section of .cursor/SKILLS/BUILDER/BUILDER.md
Framer notes: review-runs/builds/2026-12-29-1802-towmotive-1/framer-api.md
Scratch folder: /tmp/claude-1000/s/091190198750/scratchpad/builds/p5-towmotive-1/w04/
