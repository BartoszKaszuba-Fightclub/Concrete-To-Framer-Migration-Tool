# Brief 03: Machines die het verschil maken
Project: Enchanting Whoever
Branch: 2026-12-27-record-zeppelin-cat-1 (jlzwhjumr)
Role: card group
Bounds: x 0 to 1440, y 1020 to 1838
Plans folder: review-runs/record-2026-12-27/zeppelin-cat-1/build/plans/
Component: Machines die het verschil maken, in Templates, assembled from the components built first into the folders in TOKENGEN part A
Create:
- Yellow Button, folder Buttons, look: fill rgb(255, 204, 0) (colour style color/rgba-255-204-0-1, id D0Pm1ev96), text rgb(11, 11, 11) (color/rgba-11-11-11-1, id VamceNPLA), border none (0px), radius 6px, font ZType-Cn 20px (source weight 758, see Missing). Sources cmp-009, cmp-010, cmp-011, and the button inside each card of cmp-045, cmp-046, cmp-047 (nodes n-000411, n-000423, n-000435 are the same look). Properties that change: label (text) and link (href of each occurrence in the digest's links: graafmachines, wielladers, bulldozers).
- Machine Card, folder Cards, look: fill none (transparent, so the band colour shows through), text rgb(254, 254, 254) (color/rgba-254-254-254-1, id qs5W1Tfss), border none (0px), radius 0, font ZTypeVar 18px/27.9px (text style text/body/ztypevar-18px-400-27-9px-0em-none-2, id Np9FIfWyR). Sources cmp-045, cmp-046, cmp-047. The card's own button is an instance of Yellow Button. Properties that change: image, title, button label, link. The three cards are Graafmachines, Wielladers, Bulldozers.
Wait:
- none
Build roots, in order: Build root n-000395 in clip-02 (digests/clip-02.json). The root's subtree holds 43 nodes. Plan the clip digest that holds it.
Nested, do not build again: cmp-009, cmp-010, cmp-011, cmp-045, cmp-046, cmp-047 are all inside n-000395. Build each once, as the component under Create. Do not place them again as loose layers of the template.
Components: buttons cmp-009, cmp-010, cmp-011, cards cmp-045, cmp-046, cmp-047, forms none
Contains: h2 Machines die het verschil maken, cards Graafmachines, Wielladers, Bulldozers, each with an image and a button Bekijk graafmachines, Bekijk wielladers, Bekijk bulldozers. Clip digest clip-02 holds n-000395.
Tokens: style ids in framer-api.md. Open tokens.json only for a style id that file does not name.
Digests: Database/digest/nesting/zeppelin-cat/1440/default/digests/
Screenshot: Database/Screenshots/zeppelin-cat/1440/default/screenshot.png, crop y 1020 to 1838
Missing in the capture: none
Result file: review-runs/record-2026-12-27/zeppelin-cat-1/build/03-machines-die-het-verschil-maken.result.md
Skill: .cursor/SKILLS/BUILDER/TEMPLATE.md
Constraints: the Constraints section of .cursor/SKILLS/BUILDER/BUILDER.md. Write only in the build folder and the scratch folder. Read nothing from earlier builds or reviews. Publish only the branch preview. Never write on main.
Framer notes: review-runs/record-2026-12-27/zeppelin-cat-1/build/framer-api.md
Scratch folder: /tmp/claude-1000/s/515602139429/scratchpad/builds/zeppelin-cat-1/w03/

## Known gaps to report in the result file under Missing
- Yellow Button's font is ZType-Cn 20px, weight 758 in the source. The project has ZType-Cn at weight 400 only, and no text style in Text is ZType-Cn 20px. Do not apply a ZTypeVar style to this text without a Missing line.
- Every text style in Text has weight 400 (see framer-api.md, Fonts). Note the source weight where the rendered weight differs.
