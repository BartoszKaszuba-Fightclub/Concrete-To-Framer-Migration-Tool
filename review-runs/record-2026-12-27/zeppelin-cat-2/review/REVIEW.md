# Review of zeppelin-cat: sections 03 (Machines die het verschil maken), 06 (Wat vraagt uw bouwplaats vandaag?)

**This review is valid.** It checks zeppelin-cat and compares 777 checks. Scope: sections 03 (Machines die het verschil maken), 06 (Wat vraagt uw bouwplaats vandaag?). The build is at https://enchanting-whoever-200188--2026-12-27-record-zeppelin-h2teczwo6.framer.app/agent-preview, published 27 December 2026, 21:53. The source is the frozen copy of the design made on 27 December 2026, 02:33.

## Scores

|  | Right | Of | Percent | Wrong | Not measured |
|---|---|---|---|---|---|
| Complete | 61 | 72 | 84.72% | 11 | 0 |
| Looks the same | 431 | 581 | 74.18% | 150 | 0 |
| Easy to edit | 100 | 124 | 80.64% | 24 | 0 |

A check that is not measured counts against the percent.

## Notices

- 1 item of the source outside the sections is left out: not reviewed and not counted ("Ga naar hoofdinhoud").

## Fix first

Each problem names up to five places. DETAILS.md lists all of them.

### 1. The gradient background is missing in 3 of 3 copies of the card
3 places. 82 other checks go away with it.
Where: 03 "Machines die het verschil maken": gradient background behind "Bulldozers", gradient background behind "Graafmachines" and gradient background behind "Wielladers".
Measure: `box-there`. Look in: .cursor/SKILLS/SECTIONS.md, scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/BUILDER.md. Picture: pictures/01.png

### 2. The icon is missing in 4 of 4 copies of the card
4 places. 52 other checks go away with it.
Where: 06 "Wat vraagt uw bouwplaats vandaag?": icon 56 x 56 next to "100 jaar ervaring", icon 56 x 56 next to "24/7 service & support", icon 56 x 56 next to "Advies op maat" and icon 56 x 56 next to "Officiële CAT dealer van Nederland".
Measure: `graphic-there`. Look in: .cursor/SKILLS/SECTIONS.md, scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/BUILDER.md. Picture: pictures/02.png

### 3. Text is lighter than on the source: 400 instead of 700
9 places. 9 other checks go away with it.
Where: 2 sections (06 "Wat vraagt uw bouwplaats vandaag?", 03 "Machines die het verschil maken"): "100 jaar ervaring", "24/7 service & support" and "Advies op maat" and 6 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/03.png

### 4. Text is lighter than on the source: 400 instead of 800
3 places. 6 other checks go away with it.
Where: 03 "Machines die het verschil maken": "Bekijk bulldozers", "Bekijk graafmachines" and "Bekijk wielladers".
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/04.png

### 5. 44 % of the picture "container-decoration-black-Bphc4Ant.svg" is covered by the layer "Tile" in 06 "Wat vraagt uw bouwplaats vandaag?"
1 place. 1 other check goes away with it.
Where: 06 "Wat vraagt uw bouwplaats vandaag?": "container-decoration-black-Bphc4Ant.svg".
Measure: `close-up`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/05.png

### 6. "MACHINES DIE HET VERSCHIL MAKEN" sticks out 12 px, on the source 0 px
1 place.
Where: 03 "Machines die het verschil maken": "MACHINES DIE HET VERSCHIL MAKEN".
Measure: `overflow`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/06.png

### 7. 10 layers have a name a person cannot read, for example "Section n-000508"
10 places.
Where: 2 sections (03 "Machines die het verschil maken", 06 "Wat vraagt uw bouwplaats vandaag?"): "Image" (3 times) and 7 more.
Measure: `layer-name`. Look in: scripts/digest/layout-plan.mjs. Picture: pictures/07.png

### 8. 4 texts do not use a Framer text style
4 places.
Where: 2 sections (03 "Machines die het verschil maken", 06 "Wat vraagt uw bouwplaats vandaag?"): "Bekijk bulldozers", "Bekijk graafmachines" and "Bekijk wielladers" and 1 more.
Measure: `text-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/08.png

## By section

| Section | Complete | Looks the same | Easy to edit | Height on source (px) | Height in build (px) |
|---|---|---|---|---|---|
| 03 Machines die het verschil maken | 34 of 37 | 203 of 296 | 52 of 65 | 818 | 818 |
| 06 Wat vraagt uw bouwplaats vandaag? | 27 of 35 | 228 of 285 | 48 of 59 | 1142 | 1142 |

All the problems are above.
