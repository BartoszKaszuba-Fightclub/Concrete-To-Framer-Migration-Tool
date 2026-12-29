# Review of zeppelin-cat: sections 02 (Voorraadactie), 03 (Machines die het verschil maken)

**This review is valid.** It checks zeppelin-cat and compares 753 checks. Scope: sections 02 (Voorraadactie), 03 (Machines die het verschil maken). The build is at https://enchanting-whoever-200188--2026-12-29-1304-zeppelin-c-cwwlhdxzs.framer.app/agent-preview, published 29 December 2026, 13:19. The source is the frozen copy of the design made on 27 December 2026, 02:33.

## Scores

|  | Right | Of | Percent | Wrong | Not measured |
|---|---|---|---|---|---|
| Complete | 71 | 77 | 92.20% | 6 | 0 |
| Looks the same | 482 | 561 | 85.91% | 79 | 0 |
| Easy to edit | 77 | 115 | 66.95% | 38 | 0 |

A check that is not measured counts against the percent.

## Notices

- 1 item of the source outside the sections is left out: not reviewed and not counted ("Ga naar hoofdinhoud").

## Fix first

Each problem names up to five places. DETAILS.md lists all of them.

### 1. 1 of 15 copies of the button "Bekijk het aanbod" has the text in the build, but cut off
1 place. 24 other checks go away with it.
Where: 02 "Voorraadactie": "Bekijk het aanbod".
Measure: `text-there`. Look in: .cursor/SKILLS/SECTIONS.md, scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/BUILDER.md. Picture: pictures/01.png

### 2. 2 of 2 copies of the group have the icons in the build, but they have the same colour as their background
2 places. 3 other checks go away with it.
Where: 02 "Voorraadactie": icon 20 x 20 next to "Bekijk het aanbod" (2 times).
Measure: `graphic-there`. Look in: .cursor/SKILLS/SECTIONS.md, scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/BUILDER.md. Picture: pictures/02.png

### 3. Text is lighter than on the source: 400 instead of 800
4 places. 12 other checks go away with it.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bekijk bulldozers", "Bekijk de prijslijst" and "Bekijk graafmachines" and 1 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/03.png

### 4. Text is lighter than on the source: 400 instead of 700
6 places. 7 other checks go away with it.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bulldozers", "Graafmachines" and "MACHINES DIE HET VERSCHIL MAKEN" and 3 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/04.png

### 5. The picture "rental_cat_zeppelin_rental_caterpilla..." is not as dark as on the source: brightness 100 % instead of 40 %
2 places. 9 other checks go away with it.
Where: 02 "Voorraadactie": box of the card "ZEPPELIN RENTAL" and "rental_cat_zeppelin_rental_caterpilla...".
Measure: `opacity`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/05.png

### 6. The space above the box of the card "VOORRAADACTIE" is -832 px instead of 188 px
1 place. 8 other checks go away with it.
Where: 02 "Voorraadactie": box of the card "VOORRAADACTIE".
Measure: `padding`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/06.png

### 7. The space above "ZEPPELIN RENTAL" is 346 px instead of 262 px
1 place. 3 other checks go away with it.
Where: 02 "Voorraadactie": "ZEPPELIN RENTAL".
Measure: `padding`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/07.png

### 8. The space above "Wielladers" is 254 px instead of 226 px
1 place. 1 other check goes away with it.
Where: 03 "Machines die het verschil maken": "Wielladers".
Measure: `padding`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/08.png

### 9. The background 956 x 7 near "Bekijk de prijslijst" sticks out 184 px, on the source 0 px
1 place.
Where: 02 "Voorraadactie": background 956 x 7 near "Bekijk de prijslijst".
Measure: `overflow`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/09.png

### 10. "MACHINES DIE HET VERSCHIL MAKEN" sticks out 12 px, on the source 0 px
1 place.
Where: 03 "Machines die het verschil maken": "MACHINES DIE HET VERSCHIL MAKEN".
Measure: `overflow`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/10.png

### 11. The picture "Designer (2).png" sticks out 832 px, on the source 0 px
1 place.
Where: 02 "Voorraadactie": "Designer (2).png".
Measure: `overflow`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/11.png

### 12. The box of the button "Bekijk het aanbod" is 173 px wide instead of 183 px
1 place.
Where: 02 "Voorraadactie": box of the button "Bekijk het aanbod".
Measure: `size`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/12.png

### 13. The corner radius is 12 px at the top left, 12 px at the top right instead of 12 px
1 place.
Where: 03 "Machines die het verschil maken": "BRM00761.webp".
Measure: `radius`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/GEOMETRY.md.

### 14. 21 layers have a name a person cannot read, for example "Section n-000316"
21 places.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Image n-000407" (3 times) and 18 more.
Measure: `layer-name`. Look in: scripts/digest/layout-plan.mjs.

### 15. 6 texts do not use a Framer text style
6 places.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bekijk bulldozers", "Bekijk de prijslijst" and "Bekijk graafmachines" and 3 more.
Measure: `text-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md.

## By section

| Section | Complete | Looks the same | Easy to edit | Height on source (px) | Height in build (px) |
|---|---|---|---|---|---|
| 02 Voorraadactie | 34 of 40 | 205 of 261 | 34 of 50 | 1020 | 1020 |
| 03 Machines die het verschil maken | 37 of 37 | 277 of 300 | 43 of 65 | 818 | 818 |

The other 2 problems and all the details are in DETAILS.md.
