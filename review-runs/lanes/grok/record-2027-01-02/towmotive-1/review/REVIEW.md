# Review of towmotive: sections 04 (Alle TowMotive producten), 06 (Deze nieuwe modellen hebben nu een...), 07 (Deze trekhaken zijn binnenkort...), 09 (Uw partner in Trekhaken)

**This review is valid.** It checks towmotive and compares 2040 checks. Scope: sections 04 (Alle TowMotive producten), 06 (Deze nieuwe modellen hebben nu een...), 07 (Deze trekhaken zijn binnenkort...), 09 (Uw partner in Trekhaken). The build is at https://enchanting-whoever-200188--grok-2027-01-02-1148-towmo-hjmf91jow.framer.app/agent-preview, published 2 January 2027, 12:01. The source is the frozen copy of the design made on 27 December 2026, 02:34.

## Scores

|  | Right | Of | Percent | Wrong | Not measured |
|---|---|---|---|---|---|
| Complete | 203 | 213 | 95.30% | 10 | 0 |
| Looks the same | 1196 | 1533 | 78.01% | 337 | 0 |
| Easy to edit | 228 | 294 | 77.55% | 66 | 0 |

A check that is not measured counts against the percent.

## Notices

- 2 items of the source outside the sections are left out: not reviewed and not counted (box 48 x 48 px, graphic 48 x 48 px).

## Fix first

Each problem names up to five places. DETAILS.md lists all of them.

### 1. The background is missing in 6 of 6 copies of the card
6 places. 169 other checks go away with it.
Where: 04 "Alle TowMotive producten": background behind "Bagageboxen", background behind "Dakdragers", background behind "Elektrisch wegdraaibare trekhaken", background behind "Fietsendragers" and background behind "Kabelsets" and 1 more.
Measure: `box-there`. Look in: .cursor/SKILLS/SECTIONS.md, scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/BUILDER.md. Picture: pictures/01.png

### 2. The gradient background is missing in 4 of 8 copies of the card
4 places. 119 other checks go away with it.
Where: 06 "Deze nieuwe modellen hebben nu een...": box of the card "Nio ES9", box of the card "Volkswagen ID. Polo GTI", box of the card "Volkswagen ID.Buzz" and box of the card "Volkswagen T-Roc II".
Measure: `box-there`. Look in: .cursor/SKILLS/SECTIONS.md, scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/BUILDER.md. Picture: pictures/02.png

### 3. Text is bolder than on the source: 900 instead of 700
10 places. 19 other checks go away with it.
Where: 04 "Alle TowMotive producten": "Bagageboxen", "Dakdragers" and "Elektrisch wegdraaibare trekhaken" and 7 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/03.png

### 4. 4 texts are cut off at another place in 07 "Deze trekhaken zijn binnenkort..."
4 places. 8 other checks go away with it.
Where: 07 "Deze trekhaken zijn binnenkort...": "BYD Great Tang", "Hyundai Bayon II" and "Iveco e-Moovy" and 1 more.
Measure: `wrap`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/04.png

### 5. 10 icons are not drawn the same in 07 "Deze trekhaken zijn binnenkort...": the drawing is 13 to 17 % larger
10 places.
Where: 07 "Deze trekhaken zijn binnenkort...": "BYD.png", "Dacia.png" and "Hyundai.png" and 7 more.
Measure: `close-up`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/05.png

### 6. The background gradient is not the same as on the source
On the source: radial, circle farthest-side at 0% 0%: #212935 20 % to #000000 (0 % opacity) 100 %, on #000000. In the build: radial, 50% 50% at 0% 0%: #212935 20 % to #000000 100 %.
1 place. 8 other checks go away with it.
Where: 09 "Uw partner in Trekhaken": box of the group "Uw partner in Trekhaken".
Measure: `fill`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/06.png

### 7. The icon 43 x 34 next to "Voor 15:30 besteld" is 34 px wide instead of 43 px
1 place. 3 other checks go away with it.
Where: 09 "Uw partner in Trekhaken": icon 43 x 34 next to "Voor 15:30 besteld".
Measure: `size`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/07.png

### 8. The space between the icon 34 x 34 next to "30.000 artikelen" and "TowMotive is uw partner voor alles ro..." is 89 px instead of 76 px
1 place. 1 other check goes away with it.
Where: 09 "Uw partner in Trekhaken": icon 34 x 34 next to "30.000 artikelen".
Measure: `gap`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/08.png

### 9. The opacity is 100 % instead of 60 %
1 place. 1 other check goes away with it.
Where: 07 "Deze trekhaken zijn binnenkort...": "Ook hebben wij nauw contact met onze ...".
Measure: `opacity`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/09.png

### 10. The space between the icon 10 x 16 next to "Iveco e-Moovy" and "Iveco e-Moovy" is 78 px instead of 24 px
1 place.
Where: 07 "Deze trekhaken zijn binnenkort...": icon 10 x 16 next to "Iveco e-Moovy".
Measure: `gap`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/10.png

### 11. 45 layers have a name a person cannot read, for example "Text n-000297"
45 places.
Where: 07 "Deze trekhaken zijn binnenkort...": "Image n-000450" (3 times) and 42 more.
Measure: `layer-name`. Look in: scripts/digest/layout-plan.mjs. Picture: pictures/11.png

### 12. A gradient does not come from a Framer colour style
1 place.
Where: 09 "Uw partner in Trekhaken": box of the group "Uw partner in Trekhaken" (a gradient).
Measure: `colour-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/12.png

## By section

| Section | Complete | Looks the same | Easy to edit | Height on source (px) | Height in build (px) |
|---|---|---|---|---|---|
| 04 Alle TowMotive producten | 46 of 52 | 172 of 347 | 55 of 68 | 1172 | 1172 |
| 06 Deze nieuwe modellen hebben nu een... | 45 of 49 | 216 of 338 | 53 of 62 | 923 | 923 |
| 07 Deze trekhaken zijn binnenkort... | 79 of 79 | 569 of 594 | 74 of 107 | 1001 | 1000 |
| 09 Uw partner in Trekhaken | 33 of 33 | 239 of 254 | 46 of 57 | 617 | 616 |

All the problems are above.
