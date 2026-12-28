# Review of zeppelin-cat: sections 03 (Machines die het verschil maken), 06 (Wat vraagt uw bouwplaats vandaag?)

**This review is valid.** It checks zeppelin-cat and compares 777 checks. Scope: sections 03 (Machines die het verschil maken), 06 (Wat vraagt uw bouwplaats vandaag?). The build is at https://enchanting-whoever-200188--2026-12-27-record-zeppelin-jlzwhjumr.framer.app/agent-preview, published 27 December 2026, 21:52. The source is the frozen copy of the design made on 27 December 2026, 02:33.

## Scores

|  | Right | Of | Percent | Wrong | Not measured |
|---|---|---|---|---|---|
| Complete | 64 | 72 | 88.88% | 8 | 0 |
| Looks the same | 473 | 581 | 81.41% | 108 | 0 |
| Easy to edit | 95 | 124 | 76.61% | 29 | 0 |

A check that is not measured counts against the percent.

## Notices

- 1 item of the source outside the sections is left out: not reviewed and not counted ("Ga naar hoofdinhoud").

## Fix first

Each problem names up to five places. DETAILS.md lists all of them.

### 1. The icon is missing in 4 of 4 copies of the card
4 places. 52 other checks go away with it.
Where: 06 "Wat vraagt uw bouwplaats vandaag?": icon 56 x 56 next to "100 jaar ervaring", icon 56 x 56 next to "24/7 service & support", icon 56 x 56 next to "Advies op maat" and icon 56 x 56 next to "Officiële CAT dealer van Nederland".
Measure: `graphic-there`. Look in: .cursor/SKILLS/SECTIONS.md, scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/BUILDER.md. Picture: pictures/01.png

### 2. Text is lighter than on the source: 400 instead of 700
9 places. 8 other checks go away with it.
Where: 2 sections (06 "Wat vraagt uw bouwplaats vandaag?", 03 "Machines die het verschil maken"): "100 jaar ervaring", "24/7 service & support" and "Advies op maat" and 6 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/02.png

### 3. The gradient background is 372 px wide instead of 348 px
3 places. 12 other checks go away with it.
Where: 03 "Machines die het verschil maken": gradient background behind "Bulldozers", gradient background behind "Graafmachines" and gradient background behind "Wielladers".
Measure: `size`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/03.png

### 4. The background is one colour (#ffffff) instead of a gradient
On the source: linear 180°: #000000 (0 % opacity) 0 % to #000000 (53 % opacity) 50 % to #000000 (70 % opacity) 100 %.
3 places. 8 other checks go away with it.
Where: 03 "Machines die het verschil maken": gradient background behind "Bulldozers", gradient background behind "Graafmachines" and gradient background behind "Wielladers".
Measure: `fill`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/04.png

### 5. Text is lighter than on the source: 400 instead of 800
3 places. 8 other checks go away with it.
Where: 03 "Machines die het verschil maken": "Bekijk bulldozers", "Bekijk graafmachines" and "Bekijk wielladers".
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/05.png

### 6. The corner radius is 0 px instead of 12 px
3 places.
Where: 03 "Machines die het verschil maken": gradient background behind "Bulldozers", gradient background behind "Graafmachines" and gradient background behind "Wielladers".
Measure: `radius`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/06.png

### 7. 44 % of the picture "container-decoration-black-Bphc4Ant.svg" is covered by the layer "Card n-000550" in 06 "Wat vraagt uw bouwplaats vandaag?"
1 place. 1 other check goes away with it.
Where: 06 "Wat vraagt uw bouwplaats vandaag?": "container-decoration-black-Bphc4Ant.svg".
Measure: `close-up`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/07.png

### 8. The text "MACHINES DIE HET VERSCHIL MAKEN" does not look the same as on the source in 03 "Machines die het verschil maken"
1 place.
Where: 03 "Machines die het verschil maken": "MACHINES DIE HET VERSCHIL MAKEN".
Measure: `close-up`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/08.png

### 9. "MACHINES DIE HET VERSCHIL MAKEN" is cut off: 92 % of it can be seen, on the source 100 %
1 place.
Where: 03 "Machines die het verschil maken": "MACHINES DIE HET VERSCHIL MAKEN".
Measure: `clipping`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/09.png

### 10. The space between the picture "container-decoration-black-Bphc4Ant.svg" and "WAT VRAAGT UW BOUWPLAATS VANDAAG?" is 112 px instead of 95 px
1 place.
Where: 06 "Wat vraagt uw bouwplaats vandaag?": "container-decoration-black-Bphc4Ant.svg".
Measure: `gap`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/10.png

### 11. "MACHINES DIE HET VERSCHIL MAKEN" sticks out 12 px, on the source 0 px
1 place.
Where: 03 "Machines die het verschil maken": "MACHINES DIE HET VERSCHIL MAKEN".
Measure: `overflow`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/11.png

### 12. The space to the left of the box of the button "Bekijk graafmachines" is 44 px instead of 32 px
1 place.
Where: 03 "Machines die het verschil maken": box of the button "Bekijk graafmachines".
Measure: `padding`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/12.png

### 13. 12 texts do not use a Framer text style
12 places.
Where: 03 "Machines die het verschil maken": "Bekijk bulldozers", "Bekijk graafmachines" and "Bekijk wielladers" and 9 more.
Measure: `text-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md.

### 14. 9 layers have a name a person cannot read, for example "Section n-000508"
9 places.
Where: 2 sections (03 "Machines die het verschil maken", 06 "Wat vraagt uw bouwplaats vandaag?"): "Image n-000407" (3 times) and 6 more.
Measure: `layer-name`. Look in: scripts/digest/layout-plan.mjs.

### 15. 3 gradients do not come from a Framer colour style
3 places.
Where: 03 "Machines die het verschil maken": gradient background behind "Bulldozers" (a gradient), gradient background behind "Graafmachines" (a gradient) and gradient background behind "Wielladers" (a gradient).
Measure: `colour-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md.

## By section

| Section | Complete | Looks the same | Easy to edit | Height on source (px) | Height in build (px) |
|---|---|---|---|---|---|
| 03 Machines die het verschil maken | 37 of 37 | 246 of 296 | 44 of 65 | 818 | 818 |
| 06 Wat vraagt uw bouwplaats vandaag? | 27 of 35 | 227 of 285 | 51 of 59 | 1142 | 1142 |

The other 1 problem and all the details are in DETAILS.md.
