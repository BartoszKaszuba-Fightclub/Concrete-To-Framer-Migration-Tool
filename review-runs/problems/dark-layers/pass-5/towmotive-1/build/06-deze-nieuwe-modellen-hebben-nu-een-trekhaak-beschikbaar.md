# Brief 06: Deze nieuwe modellen hebben nu een trekhaak beschikbaar
Project: Enchanting Whoever
Branch: 2026-12-29-1802-towmotive-1 (ndv80qn02)
Role: card group
Bounds: x 0 to 1440, y 3867 to 4790
Component: Deze nieuwe modellen hebben nu een trekhaak beschikbaar, in Templates, assembled from the components built first into the folders in TOKENGEN part A
Create:
- Dark Arrow Button, folder Buttons, look: fill none (transparent), text colour rgb(33, 41, 53), no border, radius 0, font Poppins 16px 400. Sources cmp-017, cmp-024. Property: link (href of each instance, from its digest). The instances differ in opacity: cmp-017 is 0.35, cmp-024 is 1. Set opacity from the layout plan on each instance, not in the component.
- Pagination Dot Active, folder Buttons, look: fill rgb(33, 41, 53), no border, radius 50%, opacity 1, size 10 x 10. Source cmp-018. No property.
- Pagination Dot, folder Buttons, look: fill rgb(0, 0, 0), no border, radius 50%, opacity 0.2, size 8 x 8. Sources cmp-019, cmp-020, cmp-021, cmp-022, cmp-023. No property. Its fill differs from Pagination Dot Active, so it is a second component.
- Grey Pill Button, folder Buttons, look: fill rgb(108, 117, 125), text colour rgb(255, 255, 255), border 2px solid rgb(108, 117, 125), radius 48px, font Poppins 18px 600. Source cmp-025. Properties: label (Zie het volledige assortiment) and link (href from cmp-025).
- Model Card, folder Cards, look: outer box fill none, no border, radius 0, no shadow, font Poppins 16px 400. The painted look is the one `scripts/digest/card-looks.mjs` gives for block 06, where cmp-062 to cmp-069 share one look and it differs from block 04. Sources cmp-062, cmp-063, cmp-064, cmp-065, cmp-066, cmp-067, cmp-068, cmp-069. Properties: image, title (h5), link.
Wait:
- Arrow Link Button, owner brief 04, result review-runs/builds/2026-12-29-1802-towmotive-1/04-alle-towmotive-producten.result.md. This brief uses it for the blue carousel arrows cmp-009 to cmp-016. The look matches cmp-002 (fill none, text rgb(13, 110, 253), no border, radius 0, Poppins 16px 400). The size differs: 40 x 40 here, 40 x 23 in brief 04. Size is not part of the look, so use the component. Set the size on each instance from the layout plan, and record a Missing line if the instance cannot take it.
Plans folder: review-runs/builds/2026-12-29-1802-towmotive-1/plans/
Build roots, in order: cmp-040 (cmp-040.json), root node n-000284
Nested, do not build again: cmp-009, cmp-010, cmp-011, cmp-012, cmp-013, cmp-014, cmp-015, cmp-016, cmp-017, cmp-018, cmp-019, cmp-020, cmp-021, cmp-022, cmp-023, cmp-024, cmp-025, cmp-060, cmp-061, cmp-062, cmp-063, cmp-064, cmp-065, cmp-066, cmp-067, cmp-068, cmp-069, cmp-070, cmp-071
Components: buttons cmp-009, cmp-010, cmp-011, cmp-012, cmp-013, cmp-014, cmp-015, cmp-016, cmp-017, cmp-018, cmp-019, cmp-020, cmp-021, cmp-022, cmp-023, cmp-024, cmp-025, cards cmp-062, cmp-063, cmp-064, cmp-065, cmp-066, cmp-067, cmp-068, cmp-069, forms none
Contains: h3 Deze nieuwe modellen hebben nu een trekhaak beschikbaar, paragraph, h5 Volkswagen T-Roc II, h5 Volkswagen ID.Buzz, h5 Volkswagen ID. Polo GTI, h5 Nio ES9, h5 Nio ES6, h5 MG S9 PHEV, h5 MG S6, h5 Ebro S800, images Volkswagen T-Roc II.png, Volkswagen ID.Buzz.png, Volkswagen ID.Polo GTI.png, Nio ES9.png, Nio ES6.png, MG S9 PHEV.png, MG S6.png, Ebro S800.png, carousel arrow and pagination buttons with inline SVG, button Zie het volledige assortiment
Tokens: style ids in framer-api.md. Open tokens.json only for a style id that file does not name.
Digests: Database/digest/nesting/towmotive/1440/default/digests/
Screenshot: Database/Screenshots/towmotive/1440/default/screenshot.png, crop y 3867 to 4790
Missing in the capture: none. The build root and its nested digests have no warnings and no unsupported entries.
Result file: review-runs/builds/2026-12-29-1802-towmotive-1/06-deze-nieuwe-modellen-hebben-nu-een-trekhaak-beschikbaar.result.md
Skill: .cursor/SKILLS/BUILDER/TEMPLATE.md
Constraints: the Constraints section of .cursor/SKILLS/BUILDER/BUILDER.md
Framer notes: review-runs/builds/2026-12-29-1802-towmotive-1/framer-api.md
Scratch folder: /tmp/claude-1000/s/091190198750/scratchpad/builds/p5-towmotive-1/w06/
