# Review of zeppelin-cat: sections 02 (Voorraadactie), 03 (Machines die het verschil maken)

**This review is valid.** It checks zeppelin-cat and compares 753 checks. Scope: sections 02 (Voorraadactie), 03 (Machines die het verschil maken). The build is at https://enchanting-whoever-200188--2026-12-28-1551-zeppelin-c-p3tz0jyj7.framer.app/agent-preview, published 28 December 2026, 16:23. The source is the frozen copy of the design made on 27 December 2026, 02:33.

## Scores

|  | Right | Of | Percent | Wrong | Not measured |
|---|---|---|---|---|---|
| Complete | 69 | 77 | 89.61% | 8 | 0 |
| Looks the same | 460 | 561 | 81.99% | 101 | 0 |
| Easy to edit | 82 | 115 | 71.30% | 33 | 0 |

A check that is not measured counts against the percent.

## Notices

- 1 item of the source outside the sections is left out: not reviewed and not counted ("Ga naar hoofdinhoud").

## Fix first

Each problem names up to five places. DETAILS.md lists all of them.

### 1. 1 of 15 copies of the button "Bekijk het aanbod" is in the build, but cut off
1 place. 41 other checks go away with it.
Where: 02 "Voorraadactie": "Bekijk het aanbod".
Measures: `box-there`, `text-there`. Look in: .cursor/SKILLS/SECTIONS.md, scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/BUILDER.md. Picture: pictures/01.png

### 2. The picture is missing in 2 of 5 copies of the card
2 places. 29 other checks go away with it.
Where: 02 "Voorraadactie": "Designer (2).png" and "rental_cat_zeppelin_rental_caterpilla...".
Measure: `graphic-there`. Look in: .cursor/SKILLS/SECTIONS.md, scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/BUILDER.md. Picture: pictures/02.png

### 3. Text is lighter than on the source: 400 instead of 700
6 places. 6 other checks go away with it.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bulldozers", "Graafmachines" and "MACHINES DIE HET VERSCHIL MAKEN" and 3 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/03.png

### 4. Text is lighter than on the source: 400 instead of 800
4 places. 8 other checks go away with it.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bekijk bulldozers", "Bekijk de prijslijst" and "Bekijk graafmachines" and 1 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/04.png

### 5. The background gradient is not the same as on the source
On the source: linear 180°: #000000 (0 % opacity) 0 % to #000000 (53 % opacity) 50 % to #000000 (70 % opacity) 100 %. In the build: linear 0°: #000000 (0 % opacity) 0 % to #000000 (53 % opacity) 50 % to #000000 (70 % opacity) 100 %.
3 places. 6 other checks go away with it.
Where: 03 "Machines die het verschil maken": gradient background behind "Bulldozers", gradient background behind "Graafmachines" and gradient background behind "Wielladers".
Measure: `fill`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/05.png

### 6. The box of the card "ZEPPELIN RENTAL" is not as dark as on the source: brightness 100 % instead of 40 %
1 place. 6 other checks go away with it.
Where: 02 "Voorraadactie": box of the card "ZEPPELIN RENTAL".
Measure: `opacity`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/06.png

### 7. The text wraps differently: 5 lines: Bij Zeppelin Rental huurt u professioneel materieel / zolang u het nodig heeft. Flexibel, betrouwbaar en / met duidelij… instead of 4 lines: Bij Zeppelin Rental huurt u professioneel materieel zolang u het nodig / heeft. Flexibel, betrouwbaar en met duidelijke…
1 place. 2 other checks go away with it.
Where: 02 "Voorraadactie": "Bij Zeppelin Rental huurt u professio...".
Measure: `wrap`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/07.png

### 8. The icon 20 x 20 next to "Bekijk het aanbod" is not drawn the same in 02 "Voorraadactie": the drawing is 7 % larger
1 place.
Where: 02 "Voorraadactie": icon 20 x 20 next to "Bekijk het aanbod".
Measure: `close-up`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/08.png

### 9. The space above "ZEPPELIN RENTAL" is 346 px instead of 262 px
1 place.
Where: 02 "Voorraadactie": "ZEPPELIN RENTAL".
Measure: `padding`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/09.png

### 10. 8 layers have a name a person cannot read, for example "Section n-000294"
8 places.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Image n-000407" (3 times) and 5 more.
Measure: `layer-name`. Look in: scripts/digest/layout-plan.mjs. Picture: pictures/10.png

### 11. 8 texts do not use a Framer text style
8 places.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bekijk bulldozers", "Bekijk de prijslijst" and "Bekijk graafmachines" and 5 more.
Measure: `text-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/11.png

### 12. 7 colours do not come from a Framer colour style: a gradient
7 places.
Where: 2 sections (02 "Voorraadactie", 03 "Machines die het verschil maken"): border 40 x 40 near "Bekijk het aanbod" (2 times) and box of the card "VOORRAADACTIE" (a gradient) and 4 more.
Measure: `colour-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/12.png

### 13. The heading is level h2 instead of level h1
1 place.
Where: 02 "Voorraadactie": "VOORRAADACTIE".
Measure: `heading`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md.

## By section

| Section | Complete | Looks the same | Easy to edit | Height on source (px) | Height in build (px) |
|---|---|---|---|---|---|
| 02 Voorraadactie | 32 of 40 | 185 of 261 | 30 of 50 | 1020 | 1020 |
| 03 Machines die het verschil maken | 37 of 37 | 275 of 300 | 52 of 65 | 818 | 818 |

All the problems are above.
