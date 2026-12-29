# Review of zeppelin-cat: sections 02 (Voorraadactie), 03 (Machines die het verschil maken)

**This review is valid.** It checks zeppelin-cat and compares 753 checks. Scope: sections 02 (Voorraadactie), 03 (Machines die het verschil maken). The build is at https://enchanting-whoever-200188--2026-12-29-1353-zeppelin-c-syqpj5mny.framer.app/agent-preview, published 29 December 2026, 14:10. The source is the frozen copy of the design made on 27 December 2026, 02:33.

## Scores

|  | Right | Of | Percent | Wrong | Not measured |
|---|---|---|---|---|---|
| Complete | 77 | 77 | 100.00% | 0 | 0 |
| Looks the same | 509 | 561 | 90.73% | 52 | 0 |
| Easy to edit | 85 | 115 | 73.91% | 30 | 0 |

A check that is not measured counts against the percent.

## Notices

- 1 item of the source outside the sections is left out: not reviewed and not counted ("Ga naar hoofdinhoud").

## Fix first

Each problem names up to five places. DETAILS.md lists all of them.

### 1. Text is lighter than on the source: 400 instead of 800
5 places. 12 other checks go away with it.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bekijk bulldozers", "Bekijk de prijslijst" and "Bekijk graafmachines" and 2 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/01.png

### 2. The picture "rental_cat_zeppelin_rental_caterpilla..." is not as dark as on the source: brightness 100 % instead of 40 %
2 places. 12 other checks go away with it.
Where: 02 "Voorraadactie": box of the card "ZEPPELIN RENTAL" and "rental_cat_zeppelin_rental_caterpilla...".
Measure: `opacity`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/02.png

### 3. Text is lighter than on the source: 400 instead of 700
6 places. 6 other checks go away with it.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bulldozers", "Graafmachines" and "MACHINES DIE HET VERSCHIL MAKEN" and 3 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/03.png

### 4. The background is 213 px wide instead of 176 px
2 places. 2 other checks go away with it.
Where: 03 "Machines die het verschil maken": box of the button "Bekijk bulldozers" and box of the button "Bekijk wielladers".
Measure: `size`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/04.png

### 5. The text wraps differently: 3 lines: Bij Zeppelin Rental huurt u professioneel materieel zolang u het nodig / heeft. Flexibel, betrouwbaar en met duidelijke… instead of 4 lines: Bij Zeppelin Rental huurt u professioneel materieel zolang u het nodig / heeft. Flexibel, betrouwbaar en met duidelijke…
1 place. 2 other checks go away with it.
Where: 02 "Voorraadactie": "Bij Zeppelin Rental huurt u professio...".
Measure: `wrap`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/05.png

### 6. "MACHINES DIE HET VERSCHIL MAKEN" is cut off: 92 % of it can be seen, on the source 100 %
1 place. 1 other check goes away with it.
Where: 03 "Machines die het verschil maken": "MACHINES DIE HET VERSCHIL MAKEN".
Measure: `clipping`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/06.png

### 7. 15 layers have a name a person cannot read, for example "Text n-000318"
15 places.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Image n-000407" (3 times) and 12 more.
Measure: `layer-name`. Look in: scripts/digest/layout-plan.mjs. Picture: pictures/07.png

### 8. 9 texts do not use a Framer text style
9 places.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bekijk bulldozers", "Bekijk de prijslijst" and "Bekijk graafmachines" and 6 more.
Measure: `text-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/08.png

### 9. 5 gradients do not come from a Framer colour style
5 places.
Where: 2 sections (02 "Voorraadactie", 03 "Machines die het verschil maken"): box of the card "VOORRAADACTIE" (a gradient), box of the card "ZEPPELIN RENTAL" (a gradient) and gradient background behind "Bulldozers" (a gradient) and 2 more.
Measure: `colour-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/09.png

### 10. The heading is level h1 instead of level h2
1 place.
Where: 02 "Voorraadactie": "ZEPPELIN RENTAL".
Measure: `heading`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/10.png

## By section

| Section | Complete | Looks the same | Easy to edit | Height on source (px) | Height in build (px) |
|---|---|---|---|---|---|
| 02 Voorraadactie | 40 of 40 | 231 of 261 | 39 of 50 | 1020 | 1020 |
| 03 Machines die het verschil maken | 37 of 37 | 278 of 300 | 46 of 65 | 818 | 818 |

All the problems are above.
