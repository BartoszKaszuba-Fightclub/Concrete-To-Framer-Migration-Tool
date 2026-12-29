# Review of towmotive: sections 04 (Alle TowMotive producten), 06 (Deze nieuwe modellen hebben nu een...), 09 (Uw partner in Trekhaken)

**This review is valid.** It checks towmotive and compares 1260 checks. Scope: sections 04 (Alle TowMotive producten), 06 (Deze nieuwe modellen hebben nu een...), 09 (Uw partner in Trekhaken). The build is at https://enchanting-whoever-200188--2026-12-29-1241-towmotive--tkqxmz741.framer.app/agent-preview, published 29 December 2026, 12:56. The source is the frozen copy of the design made on 27 December 2026, 02:34.

## Scores

|  | Right | Of | Percent | Wrong | Not measured |
|---|---|---|---|---|---|
| Complete | 131 | 134 | 97.76% | 3 | 0 |
| Looks the same | 875 | 939 | 93.18% | 64 | 0 |
| Easy to edit | 175 | 187 | 93.58% | 12 | 0 |

A check that is not measured counts against the percent.

## Notices

- 2 items of the source outside the sections are left out: not reviewed and not counted (box 48 x 48 px, graphic 48 x 48 px).

## Fix first

Each problem names up to five places. DETAILS.md lists all of them.

### 1. 2 icons are another one, or the same ones at another size or cut in 09 "Uw partner in Trekhaken"
2 places. 2 other checks go away with it.
Where: 09 "Uw partner in Trekhaken": icon 34 x 34 next to "30.000 artikelen" and icon 43 x 34 next to "Voor 15:30 besteld".
Measure: `graphic-right`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/01.png

### 2. "Neem contact op" has no link. On the source it goes to https://towmotive.com/contact
1 place.
"Neem contact op" has no link. On the source it goes to https://towmotive.com/contact.
Where: 09 "Uw partner in Trekhaken": "Neem contact op".
Measure: `link`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md.

### 3. Text is bolder than on the source: 900 instead of 700
10 places. 17 other checks go away with it.
Where: 04 "Alle TowMotive producten": "Bagageboxen", "Dakdragers" and "Elektrisch wegdraaibare trekhaken" and 7 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/02.png

### 4. The gradient background is 333 px wide instead of 349 px
4 places. 16 other checks go away with it.
Where: 06 "Deze nieuwe modellen hebben nu een...": box of the card "Nio ES9", box of the card "Volkswagen ID. Polo GTI" and box of the card "Volkswagen ID.Buzz" and 1 more.
Measure: `size`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/03.png

### 5. The background is one colour (#000000) instead of a gradient
On the source: linear 0°: #000000 10 % to #000000 (0 % opacity) 100 %.
4 places. 7 other checks go away with it.
Where: 06 "Deze nieuwe modellen hebben nu een...": box of the card "Nio ES9", box of the card "Volkswagen ID. Polo GTI" and box of the card "Volkswagen ID.Buzz" and 1 more.
Measure: `fill`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/04.png

### 6. The icon 43 x 34 next to "Voor 15:30 besteld" is 34 px wide instead of 43 px
1 place. 2 other checks go away with it.
Where: 09 "Uw partner in Trekhaken": icon 43 x 34 next to "Voor 15:30 besteld".
Measure: `size`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/05.png

### 7. The icon 34 x 34 next to "Één systeem" is not drawn the same in 09 "Uw partner in Trekhaken": the lines are thinner
1 place.
Where: 09 "Uw partner in Trekhaken": icon 34 x 34 next to "Één systeem".
Measure: `close-up`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/06.png

### 8. 7 layers have a name a person cannot read, for example "Text n-000297"
7 places.
Where: 09 "Uw partner in Trekhaken": "Section" and "Text" (2 times) and 4 more.
Measure: `layer-name`. Look in: scripts/digest/layout-plan.mjs. Picture: pictures/07.png

### 9. The heading is level h2 instead of level no heading
4 places.
Where: 09 "Uw partner in Trekhaken": "30.000 artikelen", "Alle benodigheden" and "Voor 15:30 besteld" and 1 more.
Measure: `heading`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/08.png

### 10. A gradient does not come from a Framer colour style
1 place.
Where: 09 "Uw partner in Trekhaken": box of the group "Uw partner in Trekhaken" (a gradient).
Measure: `colour-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/09.png

## By section

| Section | Complete | Looks the same | Easy to edit | Height on source (px) | Height in build (px) |
|---|---|---|---|---|---|
| 04 Alle TowMotive producten | 52 of 52 | 328 of 347 | 68 of 68 | 1172 | 1172 |
| 06 Deze nieuwe modellen hebben nu een... | 49 of 49 | 299 of 338 | 61 of 62 | 923 | 923 |
| 09 Uw partner in Trekhaken | 30 of 33 | 248 of 254 | 46 of 57 | 617 | 617 |

All the problems are above.
