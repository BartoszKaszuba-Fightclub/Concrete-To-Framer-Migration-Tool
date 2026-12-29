# Review of towmotive: sections 04 (Alle TowMotive producten), 06 (Deze nieuwe modellen hebben nu een...), 09 (Uw partner in Trekhaken)

**This review is valid.** It checks towmotive and compares 1260 checks. Scope: sections 04 (Alle TowMotive producten), 06 (Deze nieuwe modellen hebben nu een...), 09 (Uw partner in Trekhaken). The build is at https://enchanting-whoever-200188--2026-12-29-1353-towmotive--tgnqc4cra.framer.app/agent-preview, published 29 December 2026, 14:07. The source is the frozen copy of the design made on 27 December 2026, 02:34.

## Scores

|  | Right | Of | Percent | Wrong | Not measured |
|---|---|---|---|---|---|
| Complete | 129 | 134 | 96.26% | 5 | 0 |
| Looks the same | 870 | 939 | 92.65% | 69 | 0 |
| Easy to edit | 159 | 187 | 85.02% | 28 | 0 |

A check that is not measured counts against the percent.

## Notices

- 2 items of the source outside the sections are left out: not reviewed and not counted (box 48 x 48 px, graphic 48 x 48 px).

## Fix first

Each problem names up to five places. DETAILS.md lists all of them.

### 1. 1 of 8 copies of the card "Nio ES9" is in the build, but cut off
1 place. 53 other checks go away with it.
Where: 06 "Deze nieuwe modellen hebben nu een...": "Nio ES9".
Measures: `box-there`, `graphic-there`, `text-there`. Look in: .cursor/SKILLS/SECTIONS.md, scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/BUILDER.md. Picture: pictures/01.png

### 2. Text is bolder than on the source: 900 instead of 700
6 places. 13 other checks go away with it.
Where: 04 "Alle TowMotive producten": "Bagageboxen", "Dakdragers" and "Elektrisch wegdraaibare trekhaken" and 3 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/02.png

### 3. The icon 43 x 34 next to "Voor 15:30 besteld" is 34 px wide instead of 43 px
1 place. 4 other checks go away with it.
Where: 09 "Uw partner in Trekhaken": icon 43 x 34 next to "Voor 15:30 besteld".
Measure: `size`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/03.png

### 4. The space between the icon 34 x 34 next to "30.000 artikelen" and "TowMotive is uw partner voor alles ro..." is 89 px instead of 76 px
1 place. 1 other check goes away with it.
Where: 09 "Uw partner in Trekhaken": icon 34 x 34 next to "30.000 artikelen".
Measure: `gap`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/04.png

### 5. The text "TowMotive is uw partner voor alles ro..." does not look the same as on the source in 09 "Uw partner in Trekhaken"
1 place.
Where: 09 "Uw partner in Trekhaken": "TowMotive is uw partner voor alles ro...".
Measure: `close-up`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/05.png

### 6. The space to the left of "Uw partner in Trekhaken" is 260 px instead of 367 px
1 place.
Where: 09 "Uw partner in Trekhaken": "Uw partner in Trekhaken".
Measure: `padding`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/06.png

### 7. 12 layers have a name a person cannot read, for example "Text n-000297"
12 places.
Where: 3 sections (09 "Uw partner in Trekhaken", 04 "Alle TowMotive producten", 06 "Deze nieuwe modellen hebben nu een..."): "Section n-000542", "Text n-000130" and "Text n-000297" and 9 more.
Measure: `layer-name`. Look in: scripts/digest/layout-plan.mjs. Picture: pictures/07.png

### 8. The heading is level h2 instead of level no heading
4 places.
Where: 09 "Uw partner in Trekhaken": "30.000 artikelen", "Alle benodigheden" and "Voor 15:30 besteld" and 1 more.
Measure: `heading`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/08.png

### 9. 4 gradients do not come from a Framer colour style
4 places.
Where: 2 sections (06 "Deze nieuwe modellen hebben nu een...", 09 "Uw partner in Trekhaken"): box of the card "Volkswagen ID. Polo GTI" (a gradient), box of the card "Volkswagen ID.Buzz" (a gradient) and box of the card "Volkswagen T-Roc II" (a gradient) and 1 more.
Measure: `colour-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/09.png

## By section

| Section | Complete | Looks the same | Easy to edit | Height on source (px) | Height in build (px) |
|---|---|---|---|---|---|
| 04 Alle TowMotive producten | 52 of 52 | 328 of 347 | 67 of 68 | 1172 | 1172 |
| 06 Deze nieuwe modellen hebben nu een... | 44 of 49 | 297 of 338 | 50 of 62 | 923 | 923 |
| 09 Uw partner in Trekhaken | 33 of 33 | 245 of 254 | 42 of 57 | 617 | 617 |

All the problems are above.
