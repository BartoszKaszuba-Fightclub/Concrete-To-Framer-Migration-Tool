# Result 01: Hero
Status: done
Started: 2026-12-10 16:25
Finished: 2026-12-10 16:35
Component: Hero (OwhOciUG7)
Primary variant: uraxVZnyk
Components:
- Primary Button (uychhKskX) folder Buttons
- Portal Card (j2axXs5eY) folder Cards
- Benefits Card (ISCKgHkAW) folder Cards
- Dark Card (S_ZRLJHa3) folder Cards
- Brand logos (r6PBDgZVx) folder Specials
- Hero (OwhOciUG7) folder Templates
Last step: 7
Layers: native, the section is instances of the components above
Missing:
- The six benefit points have no check icon. The capture gives them 21.6px of left padding and no separate icon node in the walk.
- Phone and tablet variants were not built. This test is the 1440 hero.
Checks:
- Height: 911.61 vs 911.09
- Typography: heading wraps to 3 lines after the width change below
- Spacing: column titles set to 40px so the band matches the capture
- Colour: Brand, White, Black, Muted, Card dark, all in Colors
- Text wrapping: n-000065 Heading, 3 lines
- Overflow: none
- Clipping: none
Plan: n-000065 width 1108px -> 860px because the same Poppins 48/700 wraps to 2 lines at 1108px in Framer and to 3 lines in the capture
Plan: n-000063 left 1110 top 24, 300×120, so the photo sits in the top right and stays off the heading
Branch: clean-layers-hero (d3idnhlyh), base main
Preview: https://welcome-stories-826659--clean-layers-hero-d3idnhlyh.framer.app/agent-preview
Measured: preview 01 is 1440 × 911.61 at width 1440
