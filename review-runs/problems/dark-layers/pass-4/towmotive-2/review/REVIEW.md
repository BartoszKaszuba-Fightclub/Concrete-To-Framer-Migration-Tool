# Review of towmotive: sections 04 (Alle TowMotive producten), 06 (Deze nieuwe modellen hebben nu een...), 09 (Uw partner in Trekhaken)

**This review is valid.** It checks towmotive and compares 1260 checks. Scope: sections 04 (Alle TowMotive producten), 06 (Deze nieuwe modellen hebben nu een...), 09 (Uw partner in Trekhaken). The build is at https://enchanting-whoever-200188--2026-12-29-1408-towmotive--z4g1wnaia.framer.app/agent-preview, published 29 December 2026, 16:17. The source is the frozen copy of the design made on 27 December 2026, 02:34.

## Scores

|  | Right | Of | Percent | Wrong | Not measured |
|---|---|---|---|---|---|
| Complete | 132 | 134 | 98.50% | 2 | 0 |
| Looks the same | 884 | 939 | 94.14% | 55 | 0 |
| Easy to edit | 174 | 187 | 93.04% | 13 | 0 |

A check that is not measured counts against the percent.

## Notices

- 2 items of the source outside the sections are left out: not reviewed and not counted (box 48 x 48 px, graphic 48 x 48 px).

## Fix first

Each problem names up to five places. DETAILS.md lists all of them.

### 1. 2 icons are another one, or the same ones at another size or cut in 09 "Uw partner in Trekhaken"
2 places. 2 other checks go away with it.
Where: 09 "Uw partner in Trekhaken": icon 34 x 34 next to "30.000 artikelen" and icon 43 x 34 next to "Voor 15:30 besteld".
Measure: `graphic-right`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/01.png

### 2. Text is bolder than on the source: 900 instead of 700
6 places. 13 other checks go away with it.
Where: 04 "Alle TowMotive producten": "Bagageboxen", "Dakdragers" and "Elektrisch wegdraaibare trekhaken" and 3 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/02.png

### 3. 2 texts are on fewer lines than on the source in 06 "Deze nieuwe modellen hebben nu een..."
Volkswagen ID.Buzz: 1 instead of 2; Volkswagen T-Roc II: 1 instead of 2.
2 places. 10 other checks go away with it.
Where: 06 "Deze nieuwe modellen hebben nu een...": "Volkswagen ID.Buzz" and "Volkswagen T-Roc II".
Measure: `wrap`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/03.png

### 4. The icon 43 x 34 next to "Voor 15:30 besteld" is 34 px wide instead of 43 px
1 place. 3 other checks go away with it.
Where: 09 "Uw partner in Trekhaken": icon 43 x 34 next to "Voor 15:30 besteld".
Measure: `size`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/04.png

### 5. The text wraps differently: 2 lines: Volkswagen ID. Polo / GTI instead of 2 lines: Volkswagen ID. / Polo GTI
1 place. 3 other checks go away with it.
Where: 06 "Deze nieuwe modellen hebben nu een...": "Volkswagen ID. Polo GTI".
Measure: `wrap`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/05.png

### 6. 2 icons are not drawn the same in 06 "Deze nieuwe modellen hebben nu een...": the drawing is 43 % larger
2 places.
Where: 06 "Deze nieuwe modellen hebben nu een...": icon 12 x 12 next to "Volkswagen ID.Buzz" (2 times).
Measure: `close-up`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/06.png

### 7. The space between the icon 34 x 34 next to "30.000 artikelen" and "TowMotive is uw partner voor alles ro..." is 89 px instead of 76 px
1 place. 1 other check goes away with it.
Where: 09 "Uw partner in Trekhaken": icon 34 x 34 next to "30.000 artikelen".
Measure: `gap`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/07.png

### 8. The opacity is 100 % instead of 20 %
2 places.
Where: 06 "Deze nieuwe modellen hebben nu een...": background 8 x 8 near "Volkswagen ID.Buzz" (2 times).
Measure: `opacity`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/08.png

### 9. The opacity is 100 % instead of 60 %
1 place. 1 other check goes away with it.
Where: 06 "Deze nieuwe modellen hebben nu een...": "TowMotive werkt nauw samen met fabrik...".
Measure: `opacity`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/09.png

### 10. The icon 34 x 34 next to "Één systeem" is not drawn the same in 09 "Uw partner in Trekhaken": the lines are thinner
1 place.
Where: 09 "Uw partner in Trekhaken": icon 34 x 34 next to "Één systeem".
Measure: `close-up`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/10.png

### 11. The text "TowMotive is uw partner voor alles ro..." does not look the same as on the source in 09 "Uw partner in Trekhaken"
1 place.
Where: 09 "Uw partner in Trekhaken": "TowMotive is uw partner voor alles ro...".
Measure: `close-up`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/11.png

### 12. The space to the left of "Deze nieuwe modellen hebben nu een tr..." is 178 px instead of 166 px
1 place.
Where: 06 "Deze nieuwe modellen hebben nu een...": "Deze nieuwe modellen hebben nu een tr...".
Measure: `padding`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/12.png

### 13. The space to the left of "Uw partner in Trekhaken" is 260 px instead of 367 px
1 place.
Where: 09 "Uw partner in Trekhaken": "Uw partner in Trekhaken".
Measure: `padding`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md.

### 14. The border is none instead of 2 px solid #e30613
1 place.
Where: 09 "Uw partner in Trekhaken": box of the button "Neem contact op".
Measure: `border`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md.

### 15. The corner radius is 0 px instead of 26.7 px
1 place.
Where: 09 "Uw partner in Trekhaken": box of the button "Neem contact op".
Measure: `radius`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/GEOMETRY.md.

## By section

| Section | Complete | Looks the same | Easy to edit | Height on source (px) | Height in build (px) |
|---|---|---|---|---|---|
| 04 Alle TowMotive producten | 52 of 52 | 328 of 347 | 67 of 68 | 1172 | 1172 |
| 06 Deze nieuwe modellen hebben nu een... | 49 of 49 | 315 of 338 | 57 of 62 | 923 | 923 |
| 09 Uw partner in Trekhaken | 31 of 33 | 241 of 254 | 50 of 57 | 617 | 617 |

The other 2 problems and all the details are in DETAILS.md.
