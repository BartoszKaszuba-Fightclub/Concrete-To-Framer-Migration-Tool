# Brief 03: Machines die het verschil maken
Project: Enchanting Whoever
Branch: 2026-12-27-record-zeppelin-cat-2 (h2teczwo6)
Role: card group
Bounds: x 0 to 1440, y 1020 to 1838
Component: Machines die het verschil maken, in Templates, assembled from the components built first into the folders in TOKENGEN part A
Create:
- Yellow Button, folder Buttons, look: fill rgb(255, 204, 0), border 0px in rgb(255, 204, 0), radius 6px. Text colour and font: from the label node in cmp-009, because its typography (typography-0001) has no entry in tokens.json. Sources cmp-009, cmp-010, cmp-011. Properties that change: label (text) and link (href of each occurrence).
- Machine Card, folder Cards, look: transparent fill, no border, no radius. Holds an image, a heading and one Yellow Button instance. Sources cmp-045, cmp-046, cmp-047. Properties that change: image, title, card link, button label and button link.
  Build Yellow Button first, because Machine Card places it.
Wait:
- none, this brief creates every component it places
Build roots, in order: n-000395 in clip-02.json (the Build root of the section prompt; clip-02 holds it). Plan the clip digest that holds it.
Nested, do not build again: cmp-045, cmp-046, cmp-047 (inside n-000395); cmp-009, cmp-010, cmp-011 (inside cmp-045, cmp-046, cmp-047). Use these as component sources under Create only, not as extra layers.
Components: buttons cmp-009, cmp-010, cmp-011, cards cmp-045, cmp-046, cmp-047, forms none
Contains: h2 Machines die het verschil maken, cards Graafmachines, Wielladers, Bulldozers, each with an image and a button Bekijk graafmachines, Bekijk wielladers, Bekijk bulldozers. Clip digest clip-02 holds n-000395.
Tokens: style ids in framer-api.md. Open tokens.json only for a style id that file does not name.
Digests: Database/digest/nesting/zeppelin-cat/1440/default/digests/
Screenshot: Database/Screenshots/zeppelin-cat/1440/default/screenshot.png, crop y 1020 to 1838
Missing in the capture: typography refs with no tokens.json entry: cmp-009, cmp-010, cmp-011, cmp-045, cmp-046, cmp-047 (typography.0001); clip-02 (typography.0001, 0003, 0004, 0005, 0010, 0012, 0016). Check which of them n-000395 uses, and write a Missing line for each one you cannot name. Digest warnings: none.
Result file: review-runs/record-2026-12-27/zeppelin-cat-2/build/03-machines-die-het-verschil-maken.result.md
Skill: .cursor/SKILLS/BUILDER/TEMPLATE.md
Constraints: the Constraints section of .cursor/SKILLS/BUILDER/BUILDER.md
Framer notes: review-runs/record-2026-12-27/zeppelin-cat-2/build/framer-api.md
Plans folder: review-runs/record-2026-12-27/zeppelin-cat-2/build/plans/
Build folder: review-runs/record-2026-12-27/zeppelin-cat-2/build/
Scratch folder: /tmp/claude-1000/s/515602139429/scratchpad/builds/zeppelin-cat-2/w03/
