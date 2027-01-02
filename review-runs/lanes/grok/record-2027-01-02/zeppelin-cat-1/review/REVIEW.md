# Review of zeppelin-cat: sections 03 (Machines die het verschil maken), 06 (Wat vraagt uw bouwplaats vandaag?)

**This review is valid.** It checks zeppelin-cat and compares 777 checks. Scope: sections 03 (Machines die het verschil maken), 06 (Wat vraagt uw bouwplaats vandaag?). The build is at https://enchanting-whoever-200188--grok-2027-01-02-1148-zeppe-if2jxtmx7.framer.app/agent-preview, published 2 January 2027, 12:21. The source is the frozen copy of the design made on 27 December 2026, 02:33.

## Scores

|  | Right | Of | Percent | Wrong | Not measured |
|---|---|---|---|---|---|
| Complete | 72 | 72 | 100.00% | 0 | 0 |
| Looks the same | 543 | 581 | 93.45% | 38 | 0 |
| Easy to edit | 99 | 124 | 79.83% | 25 | 0 |

A check that is not measured counts against the percent.

## Notices

- 1 item of the source outside the sections is left out: not reviewed and not counted ("Ga naar hoofdinhoud").

## Fix first

Each problem names up to five places. DETAILS.md lists all of them.

### 1. Text is lighter than on the source: 400 instead of 700
9 places. 10 other checks go away with it.
Where: 2 sections (06 "Wat vraagt uw bouwplaats vandaag?", 03 "Machines die het verschil maken"): "100 jaar ervaring", "24/7 service & support" and "Advies op maat" and 6 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/01.png

### 2. Text is lighter than on the source: 400 instead of 800
3 places. 9 other checks go away with it.
Where: 03 "Machines die het verschil maken": "Bekijk bulldozers", "Bekijk graafmachines" and "Bekijk wielladers".
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/02.png

### 3. 4 icons are not drawn the same in 06 "Wat vraagt uw bouwplaats vandaag?": the drawing is 69 to 77 % larger
4 places.
Where: 06 "Wat vraagt uw bouwplaats vandaag?": icon 56 x 56 next to "100 jaar ervaring", icon 56 x 56 next to "24/7 service & support" and icon 56 x 56 next to "Advies op maat" and 1 more.
Measure: `close-up`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/03.png

### 4. 44 % of the picture "container-decoration-black-Bphc4Ant.svg" is covered by the layer "Card n-000526" in 06 "Wat vraagt uw bouwplaats vandaag?"
1 place. 1 other check goes away with it.
Where: 06 "Wat vraagt uw bouwplaats vandaag?": "container-decoration-black-Bphc4Ant.svg".
Measure: `close-up`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/04.png

### 5. "MACHINES DIE HET VERSCHIL MAKEN" sticks out 12 px, on the source 0 px
1 place.
Where: 03 "Machines die het verschil maken": "MACHINES DIE HET VERSCHIL MAKEN".
Measure: `overflow`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/05.png

### 6. 18 layers have a name a person cannot read, for example "Section n-000508"
18 places.
Where: 03 "Machines die het verschil maken": "Image n-000407" (3 times) and 15 more.
Measure: `layer-name`. Look in: scripts/digest/layout-plan.mjs. Picture: pictures/06.png

### 7. 4 texts do not use a Framer text style
4 places.
Where: 2 sections (03 "Machines die het verschil maken", 06 "Wat vraagt uw bouwplaats vandaag?"): "Bekijk bulldozers", "Bekijk graafmachines" and "Bekijk wielladers" and 1 more.
Measure: `text-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/07.png

### 8. 3 gradients do not come from a Framer colour style
3 places.
Where: 03 "Machines die het verschil maken": gradient background behind "Bulldozers" (a gradient), gradient background behind "Graafmachines" (a gradient) and gradient background behind "Wielladers" (a gradient).
Measure: `colour-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/08.png

## By section

| Section | Complete | Looks the same | Easy to edit | Height on source (px) | Height in build (px) |
|---|---|---|---|---|---|
| 03 Machines die het verschil maken | 37 of 37 | 276 of 296 | 43 of 65 | 818 | 818 |
| 06 Wat vraagt uw bouwplaats vandaag? | 35 of 35 | 267 of 285 | 56 of 59 | 1142 | 1142 |

All the problems are above.
