# Review of towmotive: sections 04 (Alle TowMotive producten), 06 (Deze nieuwe modellen hebben nu een...), 09 (Uw partner in Trekhaken)

**This review is valid.** It checks towmotive and compares 1260 checks. Scope: sections 04 (Alle TowMotive producten), 06 (Deze nieuwe modellen hebben nu een...), 09 (Uw partner in Trekhaken). The build is at https://enchanting-whoever-200188--2026-12-29-1304-towmotive--um6tvr76u.framer.app/agent-preview, published 29 December 2026, 13:17. The source is the frozen copy of the design made on 27 December 2026, 02:34.

## Scores

|  | Right | Of | Percent | Wrong | Not measured |
|---|---|---|---|---|---|
| Complete | 128 | 134 | 95.52% | 6 | 0 |
| Looks the same | 890 | 939 | 94.78% | 49 | 0 |
| Easy to edit | 165 | 187 | 88.23% | 22 | 0 |

A check that is not measured counts against the percent.

## Notices

- 2 items of the source outside the sections are left out: not reviewed and not counted (box 48 x 48 px, graphic 48 x 48 px).

## Fix first

Each problem names up to five places. DETAILS.md lists all of them.

### 1. The icon is missing in 2 of 2 copies of the group
2 places. 27 other checks go away with it.
Where: 06 "Deze nieuwe modellen hebben nu een...": icon 12 x 12 next to "Volkswagen ID.Buzz" (2 times).
Measure: `graphic-there`. Look in: .cursor/SKILLS/SECTIONS.md, scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/BUILDER.md. Picture: pictures/01.png

### 2. 2 icons are another one, or the same ones at another size or cut in 09 "Uw partner in Trekhaken"
2 places. 2 other checks go away with it.
Where: 09 "Uw partner in Trekhaken": icon 34 x 34 next to "30.000 artikelen" and icon 43 x 34 next to "Voor 15:30 besteld".
Measure: `graphic-right`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/02.png

### 3. Text is bolder than on the source: 900 instead of 700
4 places. 8 other checks go away with it.
Where: 06 "Deze nieuwe modellen hebben nu een...": "Nio ES9", "Volkswagen ID. Polo GTI" and "Volkswagen ID.Buzz" and 1 more.
Measure: `font-weight`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, scripts/design-tokens/collect.ts. Picture: pictures/03.png

### 4. The icon 43 x 34 next to "Voor 15:30 besteld" is 34 px wide instead of 43 px
1 place. 2 other checks go away with it.
Where: 09 "Uw partner in Trekhaken": icon 43 x 34 next to "Voor 15:30 besteld".
Measure: `size`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/04.png

### 5. The opacity is 100 % instead of 20 %
3 places.
Where: 06 "Deze nieuwe modellen hebben nu een...": background 8 x 8 near "Volkswagen ID.Buzz" (3 times).
Measure: `opacity`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/05.png

### 6. 2 boxes, lines or backgrounds are on the build in 06 "Deze nieuwe modellen hebben nu een..." but not on the source
2 places.
Where: 06 "Deze nieuwe modellen hebben nu een...": box 8 x 8 (2 times).
Measure: `extra`. Look in: no file is listed for this kind of problem. Picture: pictures/06.png

### 7. 2 pictures or icons are on the build in 06 "Deze nieuwe modellen hebben nu een..." but not on the source
2 places.
Where: 06 "Deze nieuwe modellen hebben nu een...".
Measure: `extra`. Look in: no file is listed for this kind of problem. Picture: pictures/07.png

### 8. The space above "Nio ES9" is 220 px instead of 252 px
1 place. 1 other check goes away with it.
Where: 06 "Deze nieuwe modellen hebben nu een...": "Nio ES9".
Measure: `padding`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/08.png

### 9. The opacity is 100 % instead of 60 %
1 place. 1 other check goes away with it.
Where: 06 "Deze nieuwe modellen hebben nu een...": "TowMotive werkt nauw samen met fabrik...".
Measure: `opacity`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md. Picture: pictures/09.png

### 10. The icon 34 x 34 next to "Één systeem" is not drawn the same in 09 "Uw partner in Trekhaken": the lines are thinner
1 place.
Where: 09 "Uw partner in Trekhaken": icon 34 x 34 next to "Één systeem".
Measure: `close-up`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md, .cursor/SKILLS/BUILDER/SVG.md. Picture: pictures/10.png

### 11. The space to the left of "Deze nieuwe modellen hebben nu een tr..." is 178 px instead of 166 px
1 place.
Where: 06 "Deze nieuwe modellen hebben nu een...": "Deze nieuwe modellen hebben nu een tr...".
Measure: `padding`. Look in: scripts/digest/layout-plan.mjs, .cursor/SKILLS/BUILDER/GEOMETRY.md. Picture: pictures/11.png

### 12. 8 layers have a name a person cannot read, for example "Text n-000297"
8 places.
Where: 3 sections (09 "Uw partner in Trekhaken", 04 "Alle TowMotive producten", 06 "Deze nieuwe modellen hebben nu een..."): "Section n-000542", "Text n-000130" and "Text n-000297" and 5 more.
Measure: `layer-name`. Look in: scripts/digest/layout-plan.mjs. Picture: pictures/12.png

### 13. 5 gradients do not come from a Framer colour style
5 places.
Where: 2 sections (06 "Deze nieuwe modellen hebben nu een...", 09 "Uw partner in Trekhaken"): box of the card "Nio ES9" (a gradient), box of the card "Volkswagen ID. Polo GTI" (a gradient) and box of the card "Volkswagen ID.Buzz" (a gradient) and 2 more.
Measure: `colour-style`. Look in: .cursor/SKILLS/BUILDER/TOKENGEN.md, .cursor/SKILLS/BUILDER/CONTENT-STYLES.md.

### 14. The heading is level h2 instead of level no heading
4 places.
Where: 09 "Uw partner in Trekhaken": "30.000 artikelen", "Alle benodigheden" and "Voor 15:30 besteld" and 1 more.
Measure: `heading`. Look in: .cursor/SKILLS/BUILDER/CONTENT-STYLES.md.

### 15. 9 copies of one button are 4 different components
3 places.
Where: 06 "Deze nieuwe modellen hebben nu een...": button cmp-009, button cmp-010 and button cmp-011.
Measure: `one-part`. Look in: .cursor/SKILLS/BUILDER/BUILDER.md, .cursor/SKILLS/SECTIONS.md.

## By section

| Section | Complete | Looks the same | Easy to edit | Height on source (px) | Height in build (px) |
|---|---|---|---|---|---|
| 04 Alle TowMotive producten | 52 of 52 | 347 of 347 | 67 of 68 | 1172 | 1172 |
| 06 Deze nieuwe modellen hebben nu een... | 45 of 49 | 295 of 338 | 52 of 62 | 923 | 923 |
| 09 Uw partner in Trekhaken | 31 of 33 | 248 of 254 | 46 of 57 | 617 | 617 |

All the problems are above.
