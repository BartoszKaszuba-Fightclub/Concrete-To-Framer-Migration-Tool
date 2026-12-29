# Review of towmotive: sections 04 (Alle TowMotive producten), 06 (Deze nieuwe modellen hebben nu een...), 09 (Uw partner in Trekhaken)

**This review is valid.** It checks towmotive and compares 1260 checks. Scope: sections 04 (Alle TowMotive producten), 06 (Deze nieuwe modellen hebben nu een...), 09 (Uw partner in Trekhaken). The build is at https://enchanting-whoever-200188--2026-12-29-1802-towmotive--ndv80qn02.framer.app/agent-preview, published 29 December 2026, 18:15. The source is the frozen copy of the design made on 27 December 2026, 02:34.

## Scores

|  | Right | Of | Percent | Wrong | Not measured |
|---|---|---|---|---|---|
| Complete | 128 | 134 | 95.52% | 6 | 0 |
| Looks the same | 877 | 939 | 93.39% | 62 | 0 |
| Easy to edit | 160 | 187 | 85.56% | 27 | 0 |

A check that is not measured counts against the percent.

## Notices

- 2 items of the source outside the sections are left out: not reviewed and not counted (box 48 x 48 px, graphic 48 x 48 px).

## Fix first

Each problem names up to five places. DETAILS.md lists all of them.

### 1. 6 links go to another address in 04 "Alle TowMotive producten"
6 places.
icon 40 x 40 next to "Trekhaken" goes to https://var(--variable-dnqdv_uzt)/ instead of https://towmotive.com/producten/trekhaken.
icon 40 x 40 next to "Elektrisch wegdraaibare trekhaken" goes to https://var(--variable-dnqdv_uzt)/ instead of https://towmotive.com/producten/trekhaken/elektrisch-wegdra….
icon 40 x 40 next to "Kabelsets" goes to https://var(--variable-dnqdv_uzt)/ instead of https://towmotive.com/producten/kabelsets.
Where: 04 "Alle TowMotive producten": icon 40 x 40 next to "Bagageboxen", icon 40 x 40 next to "Dakdragers", icon 40 x 40 next to "Elektrisch wegdraaibare trekhaken", icon 40 x 40 next to "Fietsendragers" and icon 40 x 40 next to "Kabelsets" and 1 more.
Measure: `link`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md.

### 2. The corner radius is 0 px instead of 16 px
20 places. 3 other checks go away with it.
Where: 2 sections (04 "Alle TowMotive producten", 06 "Deze nieuwe modellen hebben nu een..."): "Bagagebox Visual.png", "Dakdragers visual.png" and "Elektrisch wegdraaibare trekhaken.webp" and 17 more.
Measure: `radius`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/01.png

### 3. Text is bolder than on the source: 900 instead of 700
6 places. 12 other checks go away with it.
Where: 04 "Alle TowMotive producten": "Bagageboxen", "Dakdragers" and "Elektrisch wegdraaibare trekhaken" and 3 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/02.png

### 4. 2 texts are on fewer lines than on the source in 06 "Deze nieuwe modellen hebben nu een..."
Volkswagen ID.Buzz: 1 instead of 2; Volkswagen T-Roc II: 1 instead of 2.
2 places. 8 other checks go away with it.
Where: 06 "Deze nieuwe modellen hebben nu een...": "Volkswagen ID.Buzz" and "Volkswagen T-Roc II".
Measure: `wrap`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/03.png

### 5. The icon 43 x 34 next to "Voor 15:30 besteld" is 34 px wide instead of 43 px
1 place. 3 other checks go away with it.
Where: 09 "Uw partner in Trekhaken": icon 43 x 34 next to "Voor 15:30 besteld".
Measure: `size`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/04.png

### 6. The text wraps differently: 2 lines: Volkswagen ID. Polo / GTI instead of 2 lines: Volkswagen ID. / Polo GTI
1 place. 3 other checks go away with it.
Where: 06 "Deze nieuwe modellen hebben nu een...": "Volkswagen ID. Polo GTI".
Measure: `wrap`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/05.png

### 7. 2 icons are not drawn the same in 06 "Deze nieuwe modellen hebben nu een...": the drawing is 43 % larger
2 places.
Where: 06 "Deze nieuwe modellen hebben nu een...": icon 12 x 12 next to "Volkswagen ID.Buzz" (2 times).
Measure: `close-up`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/06.png

### 8. 2 boxes, lines or backgrounds are on the build in 06 "Deze nieuwe modellen hebben nu een..." but not on the source
2 places.
Where: 06 "Deze nieuwe modellen hebben nu een...": box 8 x 8 (2 times).
Measure: `extra`. Look in: no file is listed for this kind of problem. Picture: pictures/07.png

### 9. The space to the left of "Uw partner in Trekhaken" is 260 px instead of 367 px
1 place.
Where: 09 "Uw partner in Trekhaken": "Uw partner in Trekhaken".
Measure: `padding`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/08.png

### 10. 12 layers have a name a person cannot read, for example "Text n-000297"
12 places.
Where: 3 sections (09 "Uw partner in Trekhaken", 04 "Alle TowMotive producten", 06 "Deze nieuwe modellen hebben nu een..."): "Section n-000542", "Text n-000130" and "Text n-000297" and 9 more.
Measure: `layer-name`. Look in: scripts/digest/layout-plan.mjs. Picture: pictures/09.png

### 11. The heading is level no heading instead of level h5
6 places.
Where: 04 "Alle TowMotive producten": "Bagageboxen", "Dakdragers" and "Elektrisch wegdraaibare trekhaken" and 3 more.
Measure: `heading`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/10.png

### 12. 5 gradients do not come from a Framer colour style
5 places.
Where: 2 sections (06 "Deze nieuwe modellen hebben nu een...", 09 "Uw partner in Trekhaken"): box of the card "Nio ES9" (a gradient), box of the card "Volkswagen ID. Polo GTI" (a gradient) and box of the card "Volkswagen ID.Buzz" (a gradient) and 2 more.
Measure: `colour-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/11.png

### 13. The heading is level h2 instead of level no heading
4 places.
Where: 09 "Uw partner in Trekhaken": "30.000 artikelen", "Alle benodigheden" and "Voor 15:30 besteld" and 1 more.
Measure: `heading`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/12.png

## By section

| Section | Complete | Looks the same | Easy to edit | Height on source (px) | Height in build (px) |
|---|---|---|---|---|---|
| 04 Alle TowMotive producten | 46 of 52 | 316 of 347 | 61 of 68 | 1172 | 1172 |
| 06 Deze nieuwe modellen hebben nu een... | 49 of 49 | 312 of 338 | 57 of 62 | 923 | 923 |
| 09 Uw partner in Trekhaken | 33 of 33 | 249 of 254 | 42 of 57 | 617 | 617 |

All the problems are above.
