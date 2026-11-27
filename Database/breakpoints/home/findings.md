# Breakpoint findings: home, section 07 at 810 and 390

Framer project B64kxxljgwceYGrBUPBt, child branch chalky-delta (l7jqkcgce), created from fix-test-10-04 (zy4twb3k1). Session 6EmtF8. The branch was not merged. https://framer.com/projects/Enchanting-Whoever--B64kxxljgwceYGrBUPBt-g99uS?branch=l7jqkcgce

## Results

| Section | Width | Replica id | Cycles | Final FIX | bp-check summary (last run) | Visual check (1-6) | Result | Start | End |
| --- | ---: | --- | ---: | --- | --- | --- | --- | --- | --- |
| 07 Deze trekhaken zijn binnenkort beschikbaar | 810 | u64SWMeS3 | 3 | see below | Section 07 at 810: live 1610.63, Framer 1611, difference 0.37 (limit 4). PASS | yes yes yes yes yes yes | built | 11:47 | 11:52 |
| 07 Deze trekhaken zijn binnenkort beschikbaar | 390 | FmzsKT8w0 | 2 | see below | Section 07 at 390: live 1733.86, Framer 1734, difference 0.14 (limit 4). PASS | yes yes yes yes yes yes | built | 11:52 | 11:55 |

Final FIX for 07 at 810 and at 390. The three row frames and their parent use the same values. Gap is 26px on all four layers.

    "n-000446/row1": { layout: "stack", stackDirection: "vertical", width: "1fr", height: "auto", gap: "26px" }, "n-000446/row2": { layout: "stack", stackDirection: "vertical", width: "1fr", height: "auto", gap: "26px" }, "n-000446/row3": { layout: "stack", stackDirection: "vertical", width: "1fr", height: "auto", gap: "26px" }, "n-000446": { layout: "stack", stackDirection: "vertical", height: "auto", gap: "26px" }

Cycle history for 07 at 810:

1. Empty FIX. The four-column rows from 1200 stayed in place. Section height 925 against live 1610.63. The card frames were 134px wide against live 656px.
2. The three row frames stacked vertically with a 27px gap. Height 1620, 9.37px over the limit.
3. Gap lowered to 26px. Height 1611. Passes.

Cycle history for 07 at 390:

1. Empty FIX. Same four-column rows. Section height 1048 against live 1733.86. The card frames were 52px wide against live 326px.
2. The same vertical rows with a 26px gap. Height 1734. Passes.

## Notes

- The live captures list different models than the 1200 component. At 810 the page shows Omoda 4, Smart #2, Lancia Gamma, Polestar 7, Zeekr 7GT, Jeep Wagoneer S, Fiat 500 (2026), Nio ET7, Mercedes GLB (X244), BYD Xia. At 390 it shows Mazda CX-6e, Aiways U6, Jeep Wagoneer S, Nio EL8, Lancia Gamma, Cadillac Vistiq, Ebro S800, Genesis G80, BMW 3 serie Neue Klasse, Dongfeng Forthing. The replica keeps the 1200 list: Dacia Striker, Nio EL7, Hyundai Tucson EV, Honda Prelude, Tesla Model Q, Hyundai Inster, Subaru Uncharted EV, Audi A4 (2027), Hongqi E-HS9, Audi A2 e-tron. Replacing those names and logos would rewrite the finished component. The visual check scores the section order: heading, intro, ten full-width rows, button.
- At 810 the heading and intro are centered. On the live page they sit on the left. At 390 the heading is centered on both sides. The six visual questions do not ask about alignment, so the row stays built.
- The patch list could not match n-000446/row1, row2 and row3, which is why the rows stayed horizontal until FIX. No script error. The run programs were edited only in FIX.
- Evidence: Database/breakpoints/home/810/07-810-check.json, 07-810-compare.png, 07-810-result.json, and the same three files under 390.
