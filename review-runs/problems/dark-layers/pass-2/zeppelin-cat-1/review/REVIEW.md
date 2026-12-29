# Review of zeppelin-cat: sections 02 (Voorraadactie), 03 (Machines die het verschil maken)

**This review is valid.** It checks zeppelin-cat and compares 753 checks. Scope: sections 02 (Voorraadactie), 03 (Machines die het verschil maken). The build is at https://enchanting-whoever-200188--2026-12-28-1711-zeppelin-c-p2omiv1zq.framer.app/agent-preview, published 28 December 2026, 17:25. The source is the frozen copy of the design made on 27 December 2026, 02:33.

## Scores

|  | Right | Of | Percent | Wrong | Not measured |
|---|---|---|---|---|---|
| Complete | 50 | 77 | 64.93% | 27 | 0 |
| Looks the same | 316 | 561 | 56.32% | 245 | 0 |
| Easy to edit | 55 | 115 | 47.82% | 60 | 0 |

A check that is not measured counts against the percent.

## Notices

- 1 item of the source outside the sections is left out: not reviewed and not counted ("Ga naar hoofdinhoud").

## Fix first

Each problem names up to five places. DETAILS.md lists all of them.

### 1. 3 of 15 copies of the button are in the build, but cut off
3 places. 123 other checks go away with it.
Where: 03 "Machines die het verschil maken": "Bekijk bulldozers", "Bekijk graafmachines" and "Bekijk wielladers".
Measures: `box-there`, `text-there`. Look in: .cursor/SKILLS/SECTIONS.md, scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/BUILDER.md. Picture: pictures/01.png

### 2. 3 of 3 copies of the card have the texts in the build, but cut off
3 places. 70 other checks go away with it.
Where: 03 "Machines die het verschil maken": "Gebouwd voor zware inzet en maximale ...", "Hoge productiviteit met maximaal comf..." and "Kracht, precisie en slimme technologi...".
Measure: `text-there`. Look in: .cursor/SKILLS/SECTIONS.md, scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/BUILDER.md. Picture: pictures/02.png

### 3. 3 texts have other words
3 places. 6 other checks go away with it.
Where: 03 "Machines die het verschil maken": "Bulldozers", "Graafmachines" and "Wielladers".
Measure: `words`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md. Picture: pictures/03.png

### 4. 3 pictures are another one, or the same ones at another size or cut in 03 "Machines die het verschil maken"
3 places. 3 other checks go away with it.
Where: 03 "Machines die het verschil maken": "BRM00761.webp", "CAT D5 Middelgrote bulldozer Malaga 2" and "CAT graafmachine middelgroot".
Measure: `graphic-right`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/04.png

### 5. 2 icons are another one, or the same ones at another size or cut in 02 "Voorraadactie"
2 places. 2 other checks go away with it.
Where: 02 "Voorraadactie": icon 20 x 20 next to "Bekijk het aanbod" (2 times).
Measure: `graphic-right`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/05.png

### 6. 1 of 3 copies of the group "VOORRAADACTIE" has the text in the build, but it has the same colour as its background
1 place.
Where: 03 "Machines die het verschil maken": "Deze CAT machines worden veel ingezet...".
Measure: `text-there`. Look in: .cursor/SKILLS/SECTIONS.md, scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/BUILDER.md. Picture: pictures/06.png

### 7. The picture "rental_cat_zeppelin_rental_caterpilla..." is not as dark as on the source: brightness 100 % instead of 40 %
2 places. 12 other checks go away with it.
Where: 02 "Voorraadactie": box of the card "ZEPPELIN RENTAL" and "rental_cat_zeppelin_rental_caterpilla...".
Measure: `opacity`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/07.png

### 8. Text is lighter than on the source: 400 instead of 700
6 places. 7 other checks go away with it.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bulldozers", "Graafmachines" and "MACHINES DIE HET VERSCHIL MAKEN" and 3 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/08.png

### 9. The gradient background is 372 px wide instead of 348 px
3 places. 9 other checks go away with it.
Where: 03 "Machines die het verschil maken": gradient background behind "Bulldozers", gradient background behind "Graafmachines" and gradient background behind "Wielladers".
Measure: `size`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/09.png

### 10. Text is lighter than on the source: 400 instead of 800
2 places. 5 other checks go away with it.
Where: 02 "Voorraadactie": "Bekijk de prijslijst" and "Bekijk het aanbod".
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/10.png

### 11. 3 things stick out in 03 "Machines die het verschil maken"
6 places.
Where: 03 "Machines die het verschil maken": "BRM00761.webp", "CAT D5 Middelgrote bulldozer Malaga 2" and "CAT graafmachine middelgroot" and 3 more.
Measure: `overflow`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/11.png

### 12. The text size is 64 px instead of 32 px
3 places. 3 other checks go away with it.
Where: 03 "Machines die het verschil maken": "Bulldozers", "Graafmachines" and "Wielladers".
Measure: `font-size`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/12.png

### 13. The text uses the font ZType-Cn Cn instead of ZTypeVar
3 places. 3 other checks go away with it.
Where: 03 "Machines die het verschil maken": "Bulldozers", "Graafmachines" and "Wielladers".
Measure: `font`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts.

### 14. The corner radius is 16 px instead of 12 px
6 places.
Where: 03 "Machines die het verschil maken": "BRM00761.webp", "CAT D5 Middelgrote bulldozer Malaga 2" and "CAT graafmachine middelgroot" and 3 more.
Measure: `radius`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/GEOMETRY.md.

### 15. The background gradient is not the same as on the source
On the source: linear 180°: #000000 (0 % opacity) 0 % to #000000 (53 % opacity) 50 % to #000000 (70 % opacity) 100 %. In the build: linear 0°: #000000 0 % to #000000 (12 % opacity) 50 % to #000000 (6 % opacity) 100 %.
3 places. 2 other checks go away with it.
Where: 03 "Machines die het verschil maken": gradient background behind "Bulldozers", gradient background behind "Graafmachines" and gradient background behind "Wielladers".
Measure: `fill`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md.

## By section

| Section | Complete | Looks the same | Easy to edit | Height on source (px) | Height in build (px) |
|---|---|---|---|---|---|
| 02 Voorraadactie | 38 of 40 | 225 of 261 | 33 of 50 | 1020 | 1020 |
| 03 Machines die het verschil maken | 12 of 37 | 91 of 300 | 22 of 65 | 818 | 818 |

The other 12 problems and all the details are in DETAILS.md.
