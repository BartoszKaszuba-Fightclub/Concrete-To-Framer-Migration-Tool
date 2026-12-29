# Review of zeppelin-cat: sections 02 (Voorraadactie), 03 (Machines die het verschil maken)

**This review is valid.** It checks zeppelin-cat and compares 753 checks. Scope: sections 02 (Voorraadactie), 03 (Machines die het verschil maken). The build is at https://enchanting-whoever-200188--2026-12-28-1711-zeppelin-c-q0zuu6miq.framer.app/agent-preview, published 28 December 2026, 17:43. The source is the frozen copy of the design made on 27 December 2026, 02:33.

## Scores

|  | Right | Of | Percent | Wrong | Not measured |
|---|---|---|---|---|---|
| Complete | 69 | 77 | 89.61% | 8 | 0 |
| Looks the same | 455 | 561 | 81.10% | 106 | 0 |
| Easy to edit | 80 | 115 | 69.56% | 35 | 0 |

A check that is not measured counts against the percent.

## Notices

- 1 item of the source outside the sections is left out: not reviewed and not counted ("Ga naar hoofdinhoud").

## Fix first

Each problem names up to five places. DETAILS.md lists all of them.

### 1. The background is missing in 1 of 3 copies of the group "VOORRAADACTIE"
Because of it 4 things cannot be seen: they have the same colour as their background.
1 place. 53 other checks go away with it.
Where: 02 "Voorraadactie": box of the group "VOORRAADACTIE".
Measure: `box-there`. Look in: .cursor/SKILLS/SECTIONS.md, scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/BUILDER.md. Picture: pictures/01.png

### 2. 1 of 15 copies of the button "Bekijk het aanbod" has the text in the build, but cut off
1 place. 24 other checks go away with it.
Where: 02 "Voorraadactie": "Bekijk het aanbod".
Measure: `text-there`. Look in: .cursor/SKILLS/SECTIONS.md, scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/BUILDER.md. Picture: pictures/02.png

### 3. Text is lighter than on the source: 400 instead of 700
6 places. 5 other checks go away with it.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bulldozers", "Graafmachines" and "MACHINES DIE HET VERSCHIL MAKEN" and 3 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/03.png

### 4. The picture "rental_cat_zeppelin_rental_caterpilla..." is not as dark as on the source: brightness 100 % instead of 40 %
2 places. 9 other checks go away with it.
Where: 02 "Voorraadactie": box of the card "ZEPPELIN RENTAL" and "rental_cat_zeppelin_rental_caterpilla...".
Measure: `opacity`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/04.png

### 5. Text is lighter than on the source: 400 instead of 800
4 places. 6 other checks go away with it.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bekijk bulldozers", "Bekijk de prijslijst" and "Bekijk graafmachines" and 1 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/05.png

### 6. The space above "ZEPPELIN RENTAL" is 346 px instead of 262 px
1 place. 3 other checks go away with it.
Where: 02 "Voorraadactie": "ZEPPELIN RENTAL".
Measure: `padding`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/06.png

### 7. The background is 213 px wide instead of 176 px
2 places. 2 other checks go away with it.
Where: 03 "Machines die het verschil maken": box of the button "Bekijk bulldozers" and box of the button "Bekijk wielladers".
Measure: `size`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/07.png

### 8. The opacity is 100 % instead of 35 %
1 place. 1 other check goes away with it.
Where: 02 "Voorraadactie": border 40 x 40 near "Bekijk het aanbod".
Measure: `opacity`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/08.png

### 9. 18 layers have a name a person cannot read, for example "Section n-000316"
18 places.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Image n-000407" (3 times) and 15 more.
Measure: `layer-name`. Look in: scripts/digest/layout-plan.mjs. Picture: pictures/09.png

### 10. 5 gradients do not come from a Framer colour style
5 places.
Where: 2 sections (02 "Voorraadactie", 03 "Machines die het verschil maken"): box of the card "VOORRAADACTIE" (a gradient), box of the card "ZEPPELIN RENTAL" (a gradient) and gradient background behind "Bulldozers" (a gradient) and 2 more.
Measure: `colour-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/10.png

### 11. 4 texts do not use a Framer text style
4 places.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bekijk bulldozers", "Bekijk de prijslijst" and "Bekijk graafmachines" and 1 more.
Measure: `text-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/11.png

### 12. The heading is level h2 instead of level h1
1 place.
Where: 02 "Voorraadactie": "VOORRAADACTIE".
Measure: `heading`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/12.png

## By section

| Section | Complete | Looks the same | Easy to edit | Height on source (px) | Height in build (px) |
|---|---|---|---|---|---|
| 02 Voorraadactie | 34 of 40 | 188 of 261 | 34 of 50 | 1020 | 1020 |
| 03 Machines die het verschil maken | 35 of 37 | 267 of 300 | 46 of 65 | 818 | 818 |

All the problems are above.
