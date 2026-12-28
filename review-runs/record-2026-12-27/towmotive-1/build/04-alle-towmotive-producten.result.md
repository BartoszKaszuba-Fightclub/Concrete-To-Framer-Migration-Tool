# Result 04: Alle TowMotive producten
Status: done
Started: 2026-12-27 17:35 CET
Finished: 2026-12-27 17:40 CET
Component: Alle TowMotive producten (zKbeOmjxH)
Primary variant: SWfdERrYo (Section n-000124)
Components:
- Arrow Button (yujXWbTzj) folder Buttons (ref entity-ref-yujXWbTzj). Properties: Link (link, RMYkrYZTI). Labels empty. Literal SVG: red circle #E30613 with white chevron.
- Product Card (w82ljFCA3) folder Cards (ref entity-ref-w82ljFCA3). Properties: Title (string, YQJkHGDKR), Image (image, XW0hLRe0G), Link (link, YORvS1yaF; drives the Arrow Button instance inside).
- Alle TowMotive producten (zKbeOmjxH) folder Templates (ref entity-ref-zKbeOmjxH). Properties: none. Six Product Card instances, Title, Image and Link set per occurrence (instance ids CKLmH7qH0, Z5MiJNTA0, nRDk6r6y5, fu0Gcznq8, FdlGJdvh1, SERMUx8zM).
- Preview instance "preview 04" (cIhJPP4zU) on /agent-preview (Desktop breakpoint igPlwFjBZ).
Last step: 7
Layers: about 25 native, 0 code
Missing:
- Plan: n-000129 wrapper 448px -> 472px because the plan width is the text width (448px) and the wrapper adds its 12px padding each side; the source h2 box is 471.66px. Text at 448px gives 2 lines, as in the source.
- Plan: n-000130 wrapper 637px -> 661px for the same reason (source p box 660.33px). Text at 637px gives 7 lines, as in the source.
- Plan: n-000131 padding 0px 8px -> 0px because the plan note says the source padding is clamped to 0; the source cards start at x 158.
- Card 2 (Elektrisch wegdraaibare trekhaken): the source photo is grey-tinted and its white title reads; in Framer the white product photo makes the title unreadable. The source tint is not in the digest, so no overlay was added. Not fixed.
- Linter: "Text contrast" warning on the card title (white on white card body), because the linter does not see the photo behind it. Not fixed.
- Text styles are applied by id (textStylePreset). Per-node font, colour and padding were not compared numerically beyond the line counts and the boxes above.
- The arrow fill fix (transparent) was measured, not viewed again after the last publish.
Checks:
- Height: 1172.11 vs 1172 (0.11 px difference, under 4 px)
- Typography: none found from the boxes file; text presets applied by id
- Spacing: n-000131 padding (see Missing); row label alignment set to start to match the source h5 top
- Colour: none checked numerically
- Text wrapping: n-000129 2 lines (plan 2); n-000130 7 lines (plan 7); card titles 1 line each. None differ.
- Overflow: none
- Clipping: card body clips at 16px radius; photo clips at 5px radius
