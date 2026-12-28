# Review of zeppelin-cat: sections 02 (Voorraadactie), 03 (Machines die het verschil maken)

**This review is valid.** It checks zeppelin-cat and compares 753 checks. Scope: sections 02 (Voorraadactie), 03 (Machines die het verschil maken). The build is at https://enchanting-whoever-200188--2026-12-28-1551-zeppelin-c-kxfnef43y.framer.app/agent-preview, published 28 December 2026, 16:10. The source is the frozen copy of the design made on 27 December 2026, 02:33.

## Scores

|  | Right | Of | Percent | Wrong | Not measured |
|---|---|---|---|---|---|
| Complete | 77 | 77 | 100.00% | 0 | 0 |
| Looks the same | 507 | 561 | 90.37% | 54 | 0 |
| Easy to edit | 76 | 115 | 66.08% | 39 | 0 |

A check that is not measured counts against the percent.

## Notices

- 1 item of the source outside the sections is left out: not reviewed and not counted ("Ga naar hoofdinhoud").

## Fix first

Each problem names up to five places. DETAILS.md lists all of them.

### 1. Text is lighter than on the source: 400 instead of 800
5 places. 11 other checks go away with it.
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

### 4. The background gradient is not the same as on the source
On the source: linear 180°: #000000 (0 % opacity) 0 % to #000000 (53 % opacity) 50 % to #000000 (70 % opacity) 100 %. In the build: linear 0°: #000000 (0 % opacity) 0 % to #000000 (53 % opacity) 50 % to #000000 (70 % opacity) 100 %.
3 places. 6 other checks go away with it.
Where: 03 "Machines die het verschil maken": gradient background behind "Bulldozers", gradient background behind "Graafmachines" and gradient background behind "Wielladers".
Measure: `fill`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/04.png

### 5. The text wraps differently: 4 lines: Bij Zeppelin Rental huurt u professioneel materieel zolang u het nodig / heeft. Flexibel, betrouwbaar en met duidelijke… instead of 4 lines: Bij Zeppelin Rental huurt u professioneel materieel zolang u het nodig / heeft. Flexibel, betrouwbaar en met duidelijke…
1 place. 1 other check goes away with it.
Where: 02 "Voorraadactie": "Bij Zeppelin Rental huurt u professio...".
Measure: `wrap`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/05.png

### 6. 22 layers have a name a person cannot read, for example "Section n-000316"
22 places.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Image n-000407" (3 times) and 19 more.
Measure: `layer-name`. Look in: scripts/digest/layout-plan.mjs. Picture: pictures/06.png

### 7. 9 texts do not use a Framer text style
9 places.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bekijk bulldozers", "Bekijk de prijslijst" and "Bekijk graafmachines" and 6 more.
Measure: `text-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/07.png

### 8. 7 colours do not come from a Framer colour style: a gradient
7 places.
Where: 2 sections (02 "Voorraadactie", 03 "Machines die het verschil maken"): border 40 x 40 near "Bekijk het aanbod" (2 times) and box of the card "VOORRAADACTIE" (a gradient) and 4 more.
Measure: `colour-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/08.png

### 9. The heading is level h2 instead of level h1
1 place.
Where: 02 "Voorraadactie": "VOORRAADACTIE".
Measure: `heading`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/09.png

## By section

| Section | Complete | Looks the same | Easy to edit | Height on source (px) | Height in build (px) |
|---|---|---|---|---|---|
| 02 Voorraadactie | 40 of 40 | 232 of 261 | 33 of 50 | 1020 | 1020 |
| 03 Machines die het verschil maken | 37 of 37 | 275 of 300 | 43 of 65 | 818 | 818 |

All the problems are above.
