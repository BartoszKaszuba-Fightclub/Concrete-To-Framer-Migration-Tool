# Review of zeppelin-cat: sections 02 (Voorraadactie), 03 (Machines die het verschil maken)

**This review is valid.** It checks zeppelin-cat and compares 753 checks. Scope: sections 02 (Voorraadactie), 03 (Machines die het verschil maken). The build is at https://enchanting-whoever-200188--2026-12-29-1241-zeppelin-c-fplbi9n0i.framer.app/agent-preview, published 29 December 2026, 12:56. The source is the frozen copy of the design made on 27 December 2026, 02:33.

## Scores

|  | Right | Of | Percent | Wrong | Not measured |
|---|---|---|---|---|---|
| Complete | 49 | 77 | 63.63% | 28 | 0 |
| Looks the same | 305 | 561 | 54.36% | 256 | 0 |
| Easy to edit | 53 | 115 | 46.08% | 62 | 0 |

A check that is not measured counts against the percent.

## Notices

- 1 item of the source outside the sections is left out: not reviewed and not counted ("Ga naar hoofdinhoud").

## Fix first

Each problem names up to five places. DETAILS.md lists all of them.

### 1. 4 of 15 copies of the button are in the build, but cut off
4 places. 164 other checks go away with it.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bekijk bulldozers", "Bekijk graafmachines", "Bekijk het aanbod" and "Bekijk wielladers".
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

### 5. Text is lighter than on the source: 400 instead of 700
6 places. 7 other checks go away with it.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bulldozers", "Graafmachines" and "MACHINES DIE HET VERSCHIL MAKEN" and 3 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/05.png

### 6. The gradient background is 372 px wide instead of 348 px
3 places. 9 other checks go away with it.
Where: 03 "Machines die het verschil maken": gradient background behind "Bulldozers", gradient background behind "Graafmachines" and gradient background behind "Wielladers".
Measure: `size`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/06.png

### 7. The picture "rental_cat_zeppelin_rental_caterpilla..." is not as dark as on the source: brightness 100 % instead of 40 %
2 places. 8 other checks go away with it.
Where: 02 "Voorraadactie": box of the card "ZEPPELIN RENTAL" and "rental_cat_zeppelin_rental_caterpilla...".
Measure: `opacity`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/07.png

### 8. The text size is 64 px instead of 32 px
3 places. 3 other checks go away with it.
Where: 03 "Machines die het verschil maken": "Bulldozers", "Graafmachines" and "Wielladers".
Measure: `font-size`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/08.png

### 9. The text uses the font ZType-Cn Cn instead of ZTypeVar
3 places. 3 other checks go away with it.
Where: 03 "Machines die het verschil maken": "Bulldozers", "Graafmachines" and "Wielladers".
Measure: `font`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/09.png

### 10. The corner radius is 16 px instead of 12 px
6 places.
Where: 03 "Machines die het verschil maken": "BRM00761.webp", "CAT D5 Middelgrote bulldozer Malaga 2" and "CAT graafmachine middelgroot" and 3 more.
Measure: `radius`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/10.png

### 11. The background is one colour (#ffffff) instead of a gradient
On the source: linear 180°: #000000 (0 % opacity) 0 % to #000000 (53 % opacity) 50 % to #000000 (70 % opacity) 100 %.
3 places. 2 other checks go away with it.
Where: 03 "Machines die het verschil maken": gradient background behind "Bulldozers", gradient background behind "Graafmachines" and gradient background behind "Wielladers".
Measure: `fill`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/11.png

### 12. Text is lighter than on the source: 400 instead of 800
1 place. 3 other checks go away with it.
Where: 02 "Voorraadactie": "Bekijk de prijslijst".
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/12.png

### 13. 3 boxes, lines or backgrounds are on the build in 03 "Machines die het verschil maken" but not on the source
3 places.
Where: 03 "Machines die het verschil maken": box 372 x 450 (3 times).
Measure: `extra`. Look in: no file is listed for this kind of problem.

### 14. The text wraps differently: 5 lines: Bij Zeppelin Rental huurt u professioneel materieel / zolang u het nodig heeft. Flexibel, betrouwbaar en / met duidelij… instead of 4 lines: Bij Zeppelin Rental huurt u professioneel materieel zolang u het nodig / heeft. Flexibel, betrouwbaar en met duidelijke…
1 place. 2 other checks go away with it.
Where: 02 "Voorraadactie": "Bij Zeppelin Rental huurt u professio...".
Measure: `wrap`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md.

### 15. The icon 20 x 20 next to "Bekijk het aanbod" is not drawn the same in 02 "Voorraadactie": the drawing is 12 % smaller
1 place.
Where: 02 "Voorraadactie": icon 20 x 20 next to "Bekijk het aanbod".
Measure: `close-up`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md.

## By section

| Section | Complete | Looks the same | Easy to edit | Height on source (px) | Height in build (px) |
|---|---|---|---|---|---|
| 02 Voorraadactie | 36 of 40 | 205 of 261 | 31 of 50 | 1020 | 1020 |
| 03 Machines die het verschil maken | 13 of 37 | 100 of 300 | 22 of 65 | 818 | 818 |

The other 7 problems and all the details are in DETAILS.md.
