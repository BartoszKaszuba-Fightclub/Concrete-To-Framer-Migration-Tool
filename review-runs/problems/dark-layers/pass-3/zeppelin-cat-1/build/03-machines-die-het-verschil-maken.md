# Brief 03: Machines die het verschil maken
Project: Enchanting Whoever
Branch: 2026-12-29-1304-zeppelin-cat-1 (cwwlhdxzs)
Role: card group
Bounds: x 0 to 1440, y 1020 to 1838
Component: Machines die het verschil maken, in Templates, assembled from the components built first into the folders in TOKENGEN part A
Create:
- Machine Card, folder Cards, look: root has no fill and no border. Image frame with radius 12px, gradient overlay on the image, heading 32px ZTypeVar weight 700 in rgb(254, 254, 254), body 18px ZTypeVar weight 400 in rgb(254, 254, 254), button Bekijk ... in Button Yellow (brief 02). Sources cmp-045, cmp-046, cmp-047. Properties that change: image, heading, text, button label, link. The three cards share one look (card-looks.mjs: one line for block 03), and it differs from the block 02 card look, so it is a separate component.
Wait:
- Button Yellow, owner brief 02, result review-runs/builds/2026-12-29-1304-zeppelin-cat-1/02-voorraadactie.result.md. Used by cmp-009, cmp-010, cmp-011 (same fill, text colour, border, radius, and font as cmp-002 to cmp-006). Do not create it again. Wait for the owner's result file to say done before placing it.
Build roots, in order: n-000395 in clip-02 (Database/digest/nesting/zeppelin-cat/1440/default/digests/clip-02.json). Its subtree holds all block 03 roots.
Nested, do not build again: cmp-009, cmp-010, cmp-011, cmp-045, cmp-046, cmp-047. They are sources for the components above, not template layers. The template layers come from clip-02 under n-000395.
Components: buttons cmp-009, cmp-010, cmp-011, cards cmp-045, cmp-046, cmp-047, forms none
Contains: h2 Machines die het verschil maken, cards Graafmachines, Wielladers, Bulldozers, each with an image and a button Bekijk graafmachines, Bekijk wielladers, Bekijk bulldozers. Clip digest clip-02 holds n-000395.
Tokens: style ids in framer-api.md. Open tokens.json only for a style id that file does not name.
Digests: Database/digest/nesting/zeppelin-cat/1440/default/digests/
Screenshot: Database/Screenshots/zeppelin-cat/1440/default/screenshot.png, crop y 1020 to 1838
Missing in the capture: clip-02 warnings are empty. cmp-009 to cmp-011 and cmp-045 to cmp-047 have root nodes inside n-000395, so they are read from clip-02 and from their own digests.
Result file: review-runs/builds/2026-12-29-1304-zeppelin-cat-1/03-machines-die-het-verschil-maken.result.md
Skill: .cursor/SKILLS/BUILDER/TEMPLATE.md
Constraints: the Constraints section of .cursor/SKILLS/BUILDER/BUILDER.md
Framer notes: review-runs/builds/2026-12-29-1304-zeppelin-cat-1/framer-api.md
Scratch folder: /tmp/claude-1000/s/515602139429/scratchpad/builds/p3-zeppelin-cat-1/w03/
Plans folder: review-runs/builds/2026-12-29-1304-zeppelin-cat-1/plans/
