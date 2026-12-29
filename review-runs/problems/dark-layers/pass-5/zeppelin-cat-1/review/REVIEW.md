# Review of zeppelin-cat: sections 02 (Voorraadactie), 03 (Machines die het verschil maken)

**This review is valid.** It checks zeppelin-cat and compares 753 checks. Scope: sections 02 (Voorraadactie), 03 (Machines die het verschil maken). The build is at https://enchanting-whoever-200188--2026-12-29-1802-zeppelin-c-x3cp70cmm.framer.app/agent-preview, published 29 December 2026, 18:18. The source is the frozen copy of the design made on 27 December 2026, 02:33.

## Scores

|  | Right | Of | Percent | Wrong | Not measured |
|---|---|---|---|---|---|
| Complete | 69 | 77 | 89.61% | 8 | 0 |
| Looks the same | 458 | 561 | 81.63% | 103 | 0 |
| Easy to edit | 75 | 115 | 65.21% | 40 | 0 |

A check that is not measured counts against the percent.

## Notices

- 1 item of the source outside the sections is left out: not reviewed and not counted ("Ga naar hoofdinhoud").

## Fix first

Each problem names up to five places. DETAILS.md lists all of them.

### 1. The background is missing in 1 of 3 copies of the group "VOORRAADACTIE"
Because of it 4 things cannot be seen: they have the same colour as their background.
1 place. 54 other checks go away with it.
Where: 02 "Voorraadactie": box of the group "VOORRAADACTIE".
Measure: `box-there`. Look in: .cursor/SKILLS/SECTIONS.md, scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/BUILDER.md. Picture: pictures/01.png

### 2. 1 of 15 copies of the button "Bekijk het aanbod" has the background in the build, but cut off
1 place. 22 other checks go away with it.
Where: 02 "Voorraadactie": box of the button "Bekijk het aanbod".
Measure: `box-there`. Look in: .cursor/SKILLS/SECTIONS.md, scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/BUILDER.md. Picture: pictures/02.png

### 3. 2 texts have other words
2 places. 5 other checks go away with it.
Where: 02 "Voorraadactie": "VOORRAADACTIE" and "ZEPPELIN RENTAL".
Measure: `words`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md. Picture: pictures/03.png

### 4. Text is lighter than on the source: 400 instead of 800
5 places. 9 other checks go away with it.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bekijk bulldozers", "Bekijk de prijslijst" and "Bekijk graafmachines" and 2 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/04.png

### 5. Text is lighter than on the source: 400 instead of 700
6 places. 4 other checks go away with it.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bulldozers", "Graafmachines" and "MACHINES DIE HET VERSCHIL MAKEN" and 3 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/05.png

### 6. The text wraps differently: 5 lines: Bij Zeppelin Rental huurt u professioneel materieel / zolang u het nodig heeft. Flexibel, betrouwbaar en / met duidelij… instead of 4 lines: Bij Zeppelin Rental huurt u professioneel materieel zolang u het nodig / heeft. Flexibel, betrouwbaar en met duidelijke…
1 place. 3 other checks go away with it.
Where: 02 "Voorraadactie": "Bij Zeppelin Rental huurt u professio...".
Measure: `wrap`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/06.png

### 7. Items are in a different order than on the source
1 place. 1 other check goes away with it.
Where: 03 "Machines die het verschil maken": "Deze CAT machines worden veel ingezet...".
Measure: `order`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/07.png

### 8. 21 layers have a name a person cannot read, for example "Variant"
21 places.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Image n-000407" (3 times) and 18 more.
Measure: `layer-name`. Look in: scripts/digest/layout-plan.mjs. Picture: pictures/08.png

### 9. 9 texts do not use a Framer text style
9 places.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bekijk bulldozers", "Bekijk de prijslijst" and "Bekijk graafmachines" and 6 more.
Measure: `text-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/09.png

### 10. 5 gradients do not come from a Framer colour style
5 places.
Where: 2 sections (02 "Voorraadactie", 03 "Machines die het verschil maken"): box of the card "VOORRAADACTIE" (a gradient), box of the card "ZEPPELIN RENTAL" (a gradient) and gradient background behind "Bulldozers" (a gradient) and 2 more.
Measure: `colour-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/10.png

### 11. The heading is level h1 instead of level h2
1 place.
Where: 02 "Voorraadactie": "ZEPPELIN RENTAL".
Measure: `heading`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/11.png

## By section

| Section | Complete | Looks the same | Easy to edit | Height on source (px) | Height in build (px) |
|---|---|---|---|---|---|
| 02 Voorraadactie | 34 of 40 | 194 of 261 | 32 of 50 | 1020 | 1020 |
| 03 Machines die het verschil maken | 35 of 37 | 264 of 300 | 43 of 65 | 818 | 818 |

All the problems are above.
