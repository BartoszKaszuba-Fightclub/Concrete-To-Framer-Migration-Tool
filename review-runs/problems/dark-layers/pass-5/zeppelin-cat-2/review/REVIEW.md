# Review of zeppelin-cat: sections 02 (Voorraadactie), 03 (Machines die het verschil maken)

**This review is valid.** It checks zeppelin-cat and compares 753 checks. Scope: sections 02 (Voorraadactie), 03 (Machines die het verschil maken). The build is at https://enchanting-whoever-200188--2026-12-29-1818-zeppelin-c-n5n4fel5j.framer.app/agent-preview, published 29 December 2026, 18:34. The source is the frozen copy of the design made on 27 December 2026, 02:33.

## Scores

|  | Right | Of | Percent | Wrong | Not measured |
|---|---|---|---|---|---|
| Complete | 76 | 77 | 98.70% | 1 | 0 |
| Looks the same | 505 | 561 | 90.01% | 56 | 0 |
| Easy to edit | 90 | 115 | 78.26% | 25 | 0 |

A check that is not measured counts against the percent.

## Notices

- 1 item of the source outside the sections is left out: not reviewed and not counted ("Ga naar hoofdinhoud").

## Fix first

Each problem names up to five places. DETAILS.md lists all of them.

### 1. 1 of 3 copies of the group "VOORRAADACTIE" has the text in the build, but it has the same colour as its background
1 place.
Where: 03 "Machines die het verschil maken": "Deze CAT machines worden veel ingezet...".
Measure: `text-there`. Look in: .cursor/SKILLS/SECTIONS.md, scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/BUILDER.md. Picture: pictures/01.png

### 2. Text is lighter than on the source: 400 instead of 800
5 places. 12 other checks go away with it.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bekijk bulldozers", "Bekijk de prijslijst" and "Bekijk graafmachines" and 2 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/02.png

### 3. Text is lighter than on the source: 400 instead of 700
6 places. 8 other checks go away with it.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bulldozers", "Graafmachines" and "MACHINES DIE HET VERSCHIL MAKEN" and 3 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/03.png

### 4. The corner radius is 0 px instead of 12 px
6 places. 3 other checks go away with it.
Where: 03 "Machines die het verschil maken": "BRM00761.webp", "CAT D5 Middelgrote bulldozer Malaga 2" and "CAT graafmachine middelgroot" and 3 more.
Measure: `radius`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/04.png

### 5. 3 things stick out in 03 "Machines die het verschil maken"
6 places.
Where: 03 "Machines die het verschil maken": "BRM00761.webp", "CAT D5 Middelgrote bulldozer Malaga 2" and "CAT graafmachine middelgroot" and 3 more.
Measure: `overflow`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/05.png

### 6. The text wraps differently: 5 lines: Bij Zeppelin Rental huurt u professioneel materieel / zolang u het nodig heeft. Flexibel, betrouwbaar en / met duidelij… instead of 4 lines: Bij Zeppelin Rental huurt u professioneel materieel zolang u het nodig / heeft. Flexibel, betrouwbaar en met duidelijke…
1 place. 3 other checks go away with it.
Where: 02 "Voorraadactie": "Bij Zeppelin Rental huurt u professio...".
Measure: `wrap`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/06.png

### 7. The text "Deze CAT machines worden veel ingezet..." does not look the same as on the source in 03 "Machines die het verschil maken"
1 place.
Where: 03 "Machines die het verschil maken": "Deze CAT machines worden veel ingezet...".
Measure: `close-up`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/07.png

### 8. "MACHINES DIE HET VERSCHIL MAKEN" sticks out 139 px, on the source 0 px
1 place.
Where: 03 "Machines die het verschil maken": "MACHINES DIE HET VERSCHIL MAKEN".
Measure: `overflow`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/08.png

### 9. "Deze CAT machines worden veel ingezet..." sticks out 109 px, on the source 0 px
1 place.
Where: 03 "Machines die het verschil maken": "Deze CAT machines worden veel ingezet...".
Measure: `overflow`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/09.png

### 10. The space inside the box on the bottom is 0 px instead of -818 px
1 place.
Where: 02 "Voorraadactie": Voorraadactie.
Measure: `padding`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/10.png

### 11. The space at the bottom inside the box of the group "VOORRAADACTIE" is -658 px instead of 160 px
1 place.
Where: 02 "Voorraadactie": box of the group "VOORRAADACTIE".
Measure: `padding`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/11.png

### 12. The box of the group "VOORRAADACTIE" is 1021 px tall instead of 1838 px
1 place.
Where: 02 "Voorraadactie": box of the group "VOORRAADACTIE".
Measure: `size`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/12.png

### 13. 9 texts do not use a Framer text style
9 places.
Where: 2 sections (03 "Machines die het verschil maken", 02 "Voorraadactie"): "Bekijk bulldozers", "Bekijk de prijslijst" and "Bekijk graafmachines" and 6 more.
Measure: `text-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md.

### 14. 7 layers have a name a person cannot read, for example "Text n-000400"
7 places.
Where: 03 "Machines die het verschil maken": "Image n-000407" (3 times) and 4 more.
Measure: `layer-name`. Look in: scripts/digest/layout-plan.mjs.

### 15. 5 gradients do not come from a Framer colour style
5 places.
Where: 2 sections (02 "Voorraadactie", 03 "Machines die het verschil maken"): box of the card "VOORRAADACTIE" (a gradient), box of the card "ZEPPELIN RENTAL" (a gradient) and gradient background behind "Bulldozers" (a gradient) and 2 more.
Measure: `colour-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md.

## By section

| Section | Complete | Looks the same | Easy to edit | Height on source (px) | Height in build (px) |
|---|---|---|---|---|---|
| 02 Voorraadactie | 40 of 40 | 239 of 261 | 41 of 50 | 1020 | 1021 |
| 03 Machines die het verschil maken | 36 of 37 | 266 of 300 | 49 of 65 | 818 | 818 |

The other 2 problems and all the details are in DETAILS.md.
