# Brief 04: Alle TowMotive producten
Project: Enchanting Whoever
Branch: 2026-12-29-1353-towmotive-1 (tgnqc4cra)
Role: card group
Bounds: x 0 to 1440, y 1795 to 2967
Component: Alle TowMotive producten, in Templates, assembled from the components built first into the folders in TOKENGEN part A
Create:
- Arrow Link Button, folder Buttons, look: fill transparent (color/rgba-0-0-0-0), text colour color/rgba-13-110-253-1, border 0px none, radius 0, font text/link/poppins-16px-400-24px-0em-none. Sources cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007. Brief 06 uses the same look for cmp-009 to cmp-016 and waits on this component. Properties: link, only if the six hrefs differ (TOKENGEN part B, step 6); none otherwise.
- Product Card, folder Cards, look: a white panel (color/rgba-255-255-255-1) with dark text (color/rgba-33-37-41-1, text/link/poppins-16px-400-24px-0em-none-2), white text on the picture (color/rgba-255-255-255-1), blue arrow (color/rgba-13-110-253-1). Root has no border, radius or shadow. Card-looks puts these cards in their own look line (block 04). Sources cmp-043, cmp-044, cmp-045, cmp-046, cmp-047, cmp-048. Properties: image, title, link.
Wait:
- none, when this brief creates every component it places
Build roots, in order: cmp-039 (digests/cmp-039.json)
Nested, do not build again: cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cmp-043, cmp-044, cmp-045, cmp-046, cmp-047, cmp-048
Components: buttons cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cards cmp-043, cmp-044, cmp-045, cmp-046, cmp-047, cmp-048, forms none
Contains: h2 Alle TowMotive producten, paragraph, h5 Trekhaken, h5 Elektrisch wegdraaibare trekhaken, h5 Kabelsets, h5 Fietsendragers, h5 Dakdragers, h5 Bagageboxen, images Trekhaak Visual.png, Elektrisch wegdraaibare trekhaken.webp, kabelsets.webp, stappenplan-foto-6-optie4.jpg, Dakdragers visual.png, Bagagebox Visual.png, arrow buttons with inline SVG
Tokens: style ids in framer-api.md. Open tokens.json only for a style id that file does not name.
Digests: Database/digest/nesting/towmotive/1440/default/digests/
Screenshot: Database/Screenshots/towmotive/1440/default/screenshot.png, crop y 1795 to 2967
Missing in the capture: none
Result file: review-runs/builds/2026-12-29-1353-towmotive-1/04-alle-towmotive-producten.result.md
Skill: .cursor/SKILLS/BUILDER/TEMPLATE.md
Constraints: the Constraints section of .cursor/SKILLS/BUILDER/BUILDER.md
Framer notes: review-runs/builds/2026-12-29-1353-towmotive-1/framer-api.md
Scratch folder: /tmp/claude-1000/s/515602139429/scratchpad/builds/p4-towmotive-1/w04/
Plans folder: review-runs/builds/2026-12-29-1353-towmotive-1/plans/
