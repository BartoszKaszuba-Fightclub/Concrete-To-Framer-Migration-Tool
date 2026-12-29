# Brief 09: Uw partner in Trekhaken
Project: Enchanting Whoever
Branch: 2026-12-29-1802-towmotive-1 (ndv80qn02)
Role: card group
Bounds: x 0 to 1440, y 6581 to 7198
Component: Uw partner in Trekhaken, in Templates, assembled from the components built first into the folders in TOKENGEN part A
Create:
- Red Pill Button, folder Buttons, look: fill rgb(227, 6, 19), text colour rgb(255, 255, 255), border 2px solid rgb(227, 6, 19), radius 48px, font Poppins 18px 600. Source cmp-027. Properties: label (Neem contact op) and link (href from cmp-027). No other button in blocks 04 or 06 has this look.
- Partner Card, folder Cards, look: outer box fill none, no border, radius 0, no shadow, font Poppins 16px 400. The painted look is the one `scripts/digest/card-looks.mjs` gives for block 09, where cmp-087 to cmp-090 share one look. Sources cmp-087, cmp-088, cmp-089, cmp-090. Properties: title, text, link. Each card has an inline SVG icon that differs from the others. Make it a property only if the component can take it, otherwise record it under Missing in the result file.
Wait: none, this brief is the only one in the three that contains these components.
Plans folder: review-runs/builds/2026-12-29-1802-towmotive-1/plans/
Build roots, in order: cmp-038 (cmp-038.json), root node n-000542
Nested, do not build again: cmp-027, cmp-084, cmp-085, cmp-086, cmp-087, cmp-088, cmp-089, cmp-090
Components: buttons cmp-027, cards cmp-087, cmp-088, cmp-089, cmp-090, forms none
Contains: h2 Uw partner in Trekhaken, paragraph, cards Alle benodigheden, Één systeem, 30.000 artikelen, Voor 15:30 besteld, inline SVG icons, button Neem contact op
Tokens: style ids in framer-api.md. Open tokens.json only for a style id that file does not name.
Digests: Database/digest/nesting/towmotive/1440/default/digests/
Screenshot: Database/Screenshots/towmotive/1440/default/screenshot.png, crop y 6581 to 7198
Missing in the capture: none. The build root and its nested digests have no warnings and no unsupported entries.
Result file: review-runs/builds/2026-12-29-1802-towmotive-1/09-uw-partner-in-trekhaken.result.md
Skill: .cursor/SKILLS/BUILDER/TEMPLATE.md
Constraints: the Constraints section of .cursor/SKILLS/BUILDER/BUILDER.md
Framer notes: review-runs/builds/2026-12-29-1802-towmotive-1/framer-api.md
Scratch folder: /tmp/claude-1000/s/091190198750/scratchpad/builds/p5-towmotive-1/w09/
