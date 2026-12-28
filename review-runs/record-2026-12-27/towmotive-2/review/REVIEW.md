# Review of towmotive: sections 04 (Alle TowMotive producten), 06 (Deze nieuwe modellen hebben nu een...), 07 (Deze trekhaken zijn binnenkort...), 09 (Uw partner in Trekhaken)

**This review is valid.** It checks towmotive and compares 2040 checks. Scope: sections 04 (Alle TowMotive producten), 06 (Deze nieuwe modellen hebben nu een...), 07 (Deze trekhaken zijn binnenkort...), 09 (Uw partner in Trekhaken). The build is at https://enchanting-whoever-200188--2026-12-27-record-towmotiv-w1vcutgv7.framer.app/agent-preview, published 27 December 2026, 17:44. The source is the frozen copy of the design made on 27 December 2026, 02:34.

## Scores

|  | Right | Of | Percent | Wrong | Not measured |
|---|---|---|---|---|---|
| Complete | 203 | 213 | 95.30% | 10 | 0 |
| Looks the same | 1203 | 1533 | 78.47% | 330 | 0 |
| Easy to edit | 257 | 294 | 87.41% | 37 | 0 |

A check that is not measured counts against the percent.

## Notices

- 2 items of the source outside the sections are left out: not reviewed and not counted (box 48 x 48 px, graphic 48 x 48 px).

## Fix first

Each problem names up to five places. DETAILS.md lists all of them.

### 1. The background is missing in 6 of 6 copies of the card
6 places. 167 other checks go away with it.
Where: 04 "Alle TowMotive producten": background behind "Bagageboxen", background behind "Dakdragers", background behind "Elektrisch wegdraaibare trekhaken", background behind "Fietsendragers" and background behind "Kabelsets" and 1 more.
Measure: `box-there`. Look in: .cursor/SKILLS/SECTIONS.md, scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/BUILDER.md. Picture: pictures/01.png

### 2. The gradient background is missing in 4 of 8 copies of the card
4 places. 119 other checks go away with it.
Where: 06 "Deze nieuwe modellen hebben nu een...": box of the card "Nio ES9", box of the card "Volkswagen ID. Polo GTI", box of the card "Volkswagen ID.Buzz" and box of the card "Volkswagen T-Roc II".
Measure: `box-there`. Look in: .cursor/SKILLS/SECTIONS.md, scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/BUILDER.md. Picture: pictures/02.png

### 3. Text is bolder than on the source: 900 instead of 700
10 places. 18 other checks go away with it.
Where: 04 "Alle TowMotive producten": "Bagageboxen", "Dakdragers" and "Elektrisch wegdraaibare trekhaken" and 7 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/03.png

### 4. 10 icons are not drawn the same in 07 "Deze trekhaken zijn binnenkort...": the drawing is 13 to 17 % larger
10 places.
Where: 07 "Deze trekhaken zijn binnenkort...": "BYD.png", "Dacia.png" and "Hyundai.png" and 7 more.
Measure: `close-up`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/04.png

### 5. The background is one colour (#000000) instead of a gradient
On the source: radial, circle farthest-side at 0% 0%: #212935 20 % to #000000 (0 % opacity) 100 %, on #000000.
1 place. 8 other checks go away with it.
Where: 09 "Uw partner in Trekhaken": box of the group "Uw partner in Trekhaken".
Measure: `fill`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/05.png

### 6. 3 texts are cut off at another place in 07 "Deze trekhaken zijn binnenkort..."
3 places. 3 other checks go away with it.
Where: 07 "Deze trekhaken zijn binnenkort...": "BYD Great Tang", "Hyundai Bayon II" and "Iveco e-Moovy".
Measure: `wrap`. Look in: .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/06.png

### 7. The picture "Volkswagen T-Roc II.png" is 359 px wide instead of 349 px
4 places.
Where: 06 "Deze nieuwe modellen hebben nu een...": "Nio ES9.png", "Volkswagen ID.Buzz.png" and "Volkswagen ID.Polo GTI.png" and 1 more.
Measure: `size`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/07.png

### 8. 2 icons are not drawn the same in 06 "Deze nieuwe modellen hebben nu een...": the drawing is 43 % larger
2 places.
Where: 06 "Deze nieuwe modellen hebben nu een...": icon 12 x 12 next to "Volkswagen ID.Buzz" (2 times).
Measure: `close-up`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/08.png

### 9. The opacity is 100 % instead of 60 %
2 places.
Where: 2 sections (07 "Deze trekhaken zijn binnenkort...", 09 "Uw partner in Trekhaken"): "Ook hebben wij nauw contact met onze ..." and "TowMotive is uw partner voor alles ro...".
Measure: `opacity`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/09.png

### 10. The space between the icon 40 x 40 next to "Volkswagen ID.Buzz" and "Volkswagen ID.Buzz" is 88 px instead of 83 px
1 place.
Where: 06 "Deze nieuwe modellen hebben nu een...": icon 40 x 40 next to "Volkswagen ID.Buzz".
Measure: `gap`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/10.png

### 11. The space to the left of the picture "Volkswagen T-Roc II.png" is 174 px instead of 166 px
1 place.
Where: 06 "Deze nieuwe modellen hebben nu een...": "Volkswagen T-Roc II.png".
Measure: `padding`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/11.png

### 12. The text colour is #6c757d instead of #212529
1 place.
Where: 07 "Deze trekhaken zijn binnenkort...": "Ook hebben wij nauw contact met onze ...".
Measure: `text-colour`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/12.png

### 13. 13 layers have a name a person cannot read, for example "Text n-000297"
13 places.
Where: 3 sections (07 "Deze trekhaken zijn binnenkort...", 09 "Uw partner in Trekhaken", 06 "Deze nieuwe modellen hebben nu een..."): "Section", "Section n-000542" and "Text" and 10 more.
Measure: `layer-name`. Look in: scripts/digest/layout-plan.mjs.

### 14. The heading is level h2 instead of level no heading
4 places.
Where: 09 "Uw partner in Trekhaken": "30.000 artikelen", "Alle benodigheden" and "Voor 15:30 besteld" and 1 more.
Measure: `heading`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md.

## By section

| Section | Complete | Looks the same | Easy to edit | Height on source (px) | Height in build (px) |
|---|---|---|---|---|---|
| 04 Alle TowMotive producten | 46 of 52 | 174 of 347 | 56 of 68 | 1172 | 1172 |
| 06 Deze nieuwe modellen hebben nu een... | 45 of 49 | 209 of 338 | 53 of 62 | 923 | 923 |
| 07 Deze trekhaken zijn binnenkort... | 79 of 79 | 576 of 594 | 105 of 107 | 1001 | 1000 |
| 09 Uw partner in Trekhaken | 33 of 33 | 244 of 254 | 43 of 57 | 617 | 617 |

All the problems are above.
