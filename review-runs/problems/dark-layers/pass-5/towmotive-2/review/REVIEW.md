# Review of towmotive: sections 04 (Alle TowMotive producten), 06 (Deze nieuwe modellen hebben nu een...), 09 (Uw partner in Trekhaken)

**This review is valid.** It checks towmotive and compares 1260 checks. Scope: sections 04 (Alle TowMotive producten), 06 (Deze nieuwe modellen hebben nu een...), 09 (Uw partner in Trekhaken). The build is at https://enchanting-whoever-200188--2026-12-29-1818-towmotive--tlbm6l73g.framer.app/agent-preview, published 29 December 2026, 18:30. The source is the frozen copy of the design made on 27 December 2026, 02:34.

## Scores

|  | Right | Of | Percent | Wrong | Not measured |
|---|---|---|---|---|---|
| Complete | 134 | 134 | 100.00% | 0 | 0 |
| Looks the same | 894 | 939 | 95.20% | 45 | 0 |
| Easy to edit | 163 | 187 | 87.16% | 24 | 0 |

A check that is not measured counts against the percent.

## Notices

- 2 items of the source outside the sections are left out: not reviewed and not counted (box 48 x 48 px, graphic 48 x 48 px).

## Fix first

Each problem names up to five places. DETAILS.md lists all of them.

### 1. Text is bolder than on the source: 900 instead of 700
10 places. 26 other checks go away with it.
Where: 04 "Alle TowMotive producten": "Bagageboxen", "Dakdragers" and "Elektrisch wegdraaibare trekhaken" and 7 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/01.png

### 2. The icon 43 x 34 next to "Voor 15:30 besteld" is 34 px wide instead of 43 px
1 place. 4 other checks go away with it.
Where: 09 "Uw partner in Trekhaken": icon 43 x 34 next to "Voor 15:30 besteld".
Measure: `size`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/02.png

### 3. The space between the icon 34 x 34 next to "30.000 artikelen" and "TowMotive is uw partner voor alles ro..." is 89 px instead of 76 px
1 place. 1 other check goes away with it.
Where: 09 "Uw partner in Trekhaken": icon 34 x 34 next to "30.000 artikelen".
Measure: `gap`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/03.png

### 4. The text "TowMotive is uw partner voor alles ro..." does not look the same as on the source in 09 "Uw partner in Trekhaken"
1 place.
Where: 09 "Uw partner in Trekhaken": "TowMotive is uw partner voor alles ro...".
Measure: `close-up`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/04.png

### 5. The space to the left of "Uw partner in Trekhaken" is 260 px instead of 367 px
1 place.
Where: 09 "Uw partner in Trekhaken": "Uw partner in Trekhaken".
Measure: `padding`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/05.png

### 6. 12 layers have a name a person cannot read, for example "Text n-000297"
12 places.
Where: 3 sections (09 "Uw partner in Trekhaken", 04 "Alle TowMotive producten", 06 "Deze nieuwe modellen hebben nu een..."): "Section n-000542", "Text n-000130" and "Text n-000297" and 9 more.
Measure: `layer-name`. Look in: scripts/digest/layout-plan.mjs. Picture: pictures/06.png

### 7. 5 gradients do not come from a Framer colour style
5 places.
Where: 2 sections (06 "Deze nieuwe modellen hebben nu een...", 09 "Uw partner in Trekhaken"): box of the card "Nio ES9" (a gradient), box of the card "Volkswagen ID. Polo GTI" (a gradient) and box of the card "Volkswagen ID.Buzz" (a gradient) and 2 more.
Measure: `colour-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/07.png

### 8. The heading is level h2 instead of level no heading
4 places.
Where: 09 "Uw partner in Trekhaken": "30.000 artikelen", "Alle benodigheden" and "Voor 15:30 besteld" and 1 more.
Measure: `heading`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/08.png

### 9. 9 copies of one button are 4 different components
3 places.
Where: 06 "Deze nieuwe modellen hebben nu een...": button cmp-009, button cmp-010 and button cmp-011.
Measure: `one-part`. Look in: .cursor/SKILLS/BUILDER/BUILDER.md, .cursor/SKILLS/SECTIONS.md. Picture: pictures/09.png

## By section

| Section | Complete | Looks the same | Easy to edit | Height on source (px) | Height in build (px) |
|---|---|---|---|---|---|
| 04 Alle TowMotive producten | 52 of 52 | 322 of 347 | 67 of 68 | 1172 | 1172 |
| 06 Deze nieuwe modellen hebben nu een... | 49 of 49 | 327 of 338 | 54 of 62 | 923 | 923 |
| 09 Uw partner in Trekhaken | 33 of 33 | 245 of 254 | 42 of 57 | 617 | 617 |

All the problems are above.
