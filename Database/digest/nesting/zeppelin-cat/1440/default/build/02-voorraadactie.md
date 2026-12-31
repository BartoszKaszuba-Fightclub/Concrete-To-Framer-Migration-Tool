# Brief 02: Voorraadactie
Project: Enchanting Whoever
Branch: zeppelin-cat-1440 (utl9dhi26)
Role: hero
Bounds: x 0 to 1440, y 0 to 1020
Component: Voorraadactie, in Templates, assembled from the components built first into the folders in TOKENGEN part A
Create:
- Voorraadactie, folder Templates, look: from the Build root in clip-02
- Yellow Button, folder Buttons, look: fill rgb(255, 204, 0), text rgb(11, 11, 11), border 0px, radius 6px, font ZType-Cn 20px weight 758. Sources cmp-002, cmp-003, cmp-004, cmp-005, cmp-006. Properties that change: label and link.
- Carousel Control, folder Buttons, look: fill transparent, text rgb(254, 254, 254), border 1px rgb(254, 254, 254), radius 6px, font ZType-Cn. Sources cmp-007, cmp-008. Properties that change: none, or the inline SVG if it differs. cmp-043 and cmp-044 share those nodes.
- Hero Slide Card, folder Cards, look: transparent fill, text rgb(254, 254, 254), border 0px, radius 0px, font ZTypeVar. Holds a photo, heading, body, and one Yellow Button. Sources cmp-038, cmp-039, cmp-040, cmp-041, cmp-042. Properties that change: image, title, text, button label, and button link.
  Build Yellow Button first, because Hero Slide Card places it.
Wait:
- none, this brief creates every component it places
Build roots, in order: n-000298 in clip-02.json (the Build root of the section prompt; clip-02 holds it). The node n-000298 is folded; clip-02 kept child n-000299 under n-000297. Plan the clip digest that holds it.
Nested, do not build again: cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cmp-008, cmp-038, cmp-039, cmp-040, cmp-041, cmp-042, cmp-043, cmp-044. Use button and card digests as Create sources only, not as extra layers. cmp-007 and cmp-043 share nodes. cmp-008 and cmp-044 share nodes.
Components: buttons cmp-002, cmp-003, cmp-004, cmp-005, cmp-006, cmp-007, cmp-008, cards cmp-038, cmp-039, cmp-040, cmp-041, cmp-042, forms none
Contains: h1 Voorraadactie, slide headings h2 Zeppelin Rental, h2 CAT Ambassador Club, h2 Cat Central nu beschikbaar in Nederland and h2 Zeppelin Servicebelofte, a photo on each slide, buttons Bekijk de prijslijst, Bekijk het aanbod, Check de voorwaarden and Meer informatie, and previous and next controls drawn as inline SVG.
Tokens: style ids in framer-api.md. Open tokens.json only for a style id that file does not name.
Digests: Database/digest/nesting/zeppelin-cat/1440/default/digests/
Screenshot: Database/Screenshots/zeppelin-cat/1440/default/screenshot.png, crop y 0 to 1020
Missing in the capture: Build root n-000298 is folded in clip-02 (wrapper-without-effect); child n-000299 remains. typography refs with no tokens.json entry: clip-02 (typography.0001, 0003, 0004, 0005, 0010, 0012, 0016), button and card digests (typography.0001, and 0002 on cmp-007, cmp-008, cmp-038, cmp-043, cmp-044). Write a Missing line for each one you cannot name from the digest values. Digest warnings: none.
Result file: Database/digest/nesting/zeppelin-cat/1440/default/build/02-voorraadactie.result.md
Skill: .cursor/SKILLS/BUILDER/TEMPLATE.md
Constraints: the Constraints section of .cursor/SKILLS/BUILDER/BUILDER.md
Framer notes: Database/digest/nesting/zeppelin-cat/1440/default/build/framer-api.md
Scratch folder: .scratch/zeppelin-cat-1440/w02/
