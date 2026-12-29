# Review of zeppelin-cat: sections 02 (Voorraadactie), 03 (Machines die het verschil maken)

**This review is valid.** It checks zeppelin-cat and compares 753 checks. Scope: sections 02 (Voorraadactie), 03 (Machines die het verschil maken). The build is at https://enchanting-whoever-200188--2026-12-29-1411-zeppelin-c-kuz0hdesr.framer.app/agent-preview, published 29 December 2026, 16:22. The source is the frozen copy of the design made on 27 December 2026, 02:33.

## Scores

|  | Right | Of | Percent | Wrong | Not measured |
|---|---|---|---|---|---|
| Complete | 77 | 77 | 100.00% | 0 | 0 |
| Looks the same | 508 | 561 | 90.55% | 53 | 0 |
| Easy to edit | 86 | 115 | 74.78% | 29 | 0 |

A check that is not measured counts against the percent.

## Notices

- 1 item of the source outside the sections is left out: not reviewed and not counted ("Ga naar hoofdinhoud").

## Fix first

Each problem names up to five places. DETAILS.md lists all of them.

### 1. Text is lighter than on the source: 400 instead of 800
5 places. 14 other checks go away with it.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bekijk bulldozers", "Bekijk de prijslijst" and "Bekijk graafmachines" and 2 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/01.png

### 2. The picture "rental_cat_zeppelin_rental_caterpilla..." is not as dark as on the source: brightness 100 % instead of 40 %
2 places. 12 other checks go away with it.
Where: 02 "Voorraadactie": box of the card "ZEPPELIN RENTAL" and "rental_cat_zeppelin_rental_caterpilla...".
Measure: `opacity`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/02.png

### 3. Text is lighter than on the source: 400 instead of 700
6 places. 7 other checks go away with it.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bulldozers", "Graafmachines" and "MACHINES DIE HET VERSCHIL MAKEN" and 3 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/03.png

### 4. The text wraps differently: 5 lines: Bij Zeppelin Rental huurt u professioneel materieel / zolang u het nodig heeft. Flexibel, betrouwbaar en / met duidelij… instead of 4 lines: Bij Zeppelin Rental huurt u professioneel materieel zolang u het nodig / heeft. Flexibel, betrouwbaar en met duidelijke…
1 place. 3 other checks go away with it.
Where: 02 "Voorraadactie": "Bij Zeppelin Rental huurt u professio...".
Measure: `wrap`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/04.png

### 5. The corner radius is 0 px instead of 2 px
2 places.
Where: 02 "Voorraadactie": background 207 x 7 near "Bekijk de prijslijst" and background 956 x 7 near "Bekijk de prijslijst".
Measure: `radius`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/05.png

### 6. The icon 20 x 20 next to "Bekijk het aanbod" is not drawn the same in 02 "Voorraadactie": the drawing is 12 % smaller
1 place.
Where: 02 "Voorraadactie": icon 20 x 20 next to "Bekijk het aanbod".
Measure: `close-up`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/06.png

### 7. 12 layers have a name a person cannot read, for example "Text"
12 places.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Image n-000407" (3 times) and 9 more.
Measure: `layer-name`. Look in: scripts/digest/layout-plan.mjs. Picture: pictures/07.png

### 8. 9 texts do not use a Framer text style
9 places.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bekijk bulldozers", "Bekijk de prijslijst" and "Bekijk graafmachines" and 6 more.
Measure: `text-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/08.png

### 9. 7 colours do not come from a Framer colour style: a gradient
7 places.
Where: 2 sections (02 "Voorraadactie", 03 "Machines die het verschil maken"): border 40 x 40 near "Bekijk het aanbod" (2 times) and box of the card "VOORRAADACTIE" (a gradient) and 4 more.
Measure: `colour-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/09.png

### 10. The heading is level h1 instead of level h2
1 place.
Where: 02 "Voorraadactie": "ZEPPELIN RENTAL".
Measure: `heading`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/10.png

## By section

| Section | Complete | Looks the same | Easy to edit | Height on source (px) | Height in build (px) |
|---|---|---|---|---|---|
| 02 Voorraadactie | 40 of 40 | 227 of 261 | 37 of 50 | 1020 | 1020 |
| 03 Machines die het verschil maken | 37 of 37 | 281 of 300 | 49 of 65 | 818 | 818 |

All the problems are above.
