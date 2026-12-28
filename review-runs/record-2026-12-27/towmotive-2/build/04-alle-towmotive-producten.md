# Brief 04: Alle TowMotive producten
Project: Enchanting Whoever
Branch: 2026-12-27-record-towmotive-2 (w1vcutgv7)
Role: card group
Bounds: x 0 to 1440, y 1795 to 2967
Component: Alle TowMotive producten, in Templates, assembled from the components built first into the folders in TOKENGEN part A
Plans folder: review-runs/record-2026-12-27/towmotive-2/build/plans/
Create:
- Arrow link button, folder Buttons, look: fill none (rgba 0,0,0,0), text colour rgb(13,110,253) (color/rgba-13-110-253-1), border none (width 0), radius 0, font text/link/poppins-16px-400-24px-0em-none (Poppins 16/24, 400). Inline SVG icon: red circle (#E30613) with white chevron, same in all six. Sources cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007. Properties: link href (per instance: each digest's destination href, for example https://towmotive.com/producten/trekhaken, https://towmotive.com/producten/kabelsets). Build this first; the Product Card below contains one instance of it.
- Product Card, folder Cards, look: fill rgb(255,255,255) (color/rgba-255-255-255-1), radius 16px, no visible border, image radius 5px, card size about 375 x 320. Sources cmp-043, cmp-044, cmp-045, cmp-046, cmp-047, cmp-048. Properties: image (Trekhaak Visual.png, Elektrisch wegdraaibare trekhaken.webp, kabelsets.webp, stappenplan-foto-6-optie4.jpg, Dakdragers visual.png, Bagagebox Visual.png, in digest order), title (h5 text per card), link (the card's arrow href, set on the Arrow link button instance inside the card). Each card holds one Arrow link button instance.
Wait:
- none
Build roots, in order: cmp-039 (cmp-039.json), root node n-000124
Nested, do not build again: cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cmp-043, cmp-044, cmp-045, cmp-046, cmp-047, cmp-048
Components: buttons cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cards cmp-043, cmp-044, cmp-045, cmp-046, cmp-047, cmp-048, forms none
Contains: h2 Alle TowMotive producten, paragraph, h5 Trekhaken, h5 Elektrisch wegdraaibare trekhaken, h5 Kabelsets, h5 Fietsendragers, h5 Dakdragers, h5 Bagageboxen, images Trekhaak Visual.png, Elektrisch wegdraaibare trekhaken.webp, kabelsets.webp, stappenplan-foto-6-optie4.jpg, Dakdragers visual.png, Bagagebox Visual.png, arrow buttons with inline SVG
Tokens: style ids in framer-api.md. Open tokens.json only for a style id that file does not name.
Digests: Database/digest/nesting/towmotive/1440/default/digests/
Screenshot: Database/Screenshots/towmotive/1440/default/screenshot.png, crop y 1795 to 2967
Missing in the capture: none (the warnings and unsupported lists of cmp-039 and its nested digests are empty)
Result file: review-runs/record-2026-12-27/towmotive-2/build/04-alle-towmotive-producten.result.md
Skill: .cursor/SKILLS/BUILDER/TEMPLATE.md
Constraints: the Constraints section of .cursor/SKILLS/BUILDER/BUILDER.md
Framer notes: review-runs/record-2026-12-27/towmotive-2/build/framer-api.md
Scratch folder: /tmp/claude-1000/s/515602139429/scratchpad/builds/towmotive-2/w04/
