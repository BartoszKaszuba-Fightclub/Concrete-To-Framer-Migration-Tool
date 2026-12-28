# Result 06: Deze nieuwe modellen hebben nu een trekhaak beschikbaar
Status: done
Started: 2026-12-28 15:57 CET
Finished: 2026-12-28 16:12 CET
Component: Deze nieuwe modellen hebben nu een trekhaak beschikbaar (FmsO0EfzS), folder Templates
Primary variant: gAhoZQbaR
Components:
- Carousel Arrow (IyaMKWbBw) folder Buttons. Properties: none
- Carousel Dot Active (uu2U6FsOV) folder Buttons. Properties: none
- Carousel Dot (fzl40Zu5S) folder Buttons. Properties: none
- Grey Button (E5UkKjg_S) folder Buttons. Properties: Label (string, d14u3c_eW), Link (link, dmTAPMXHY)
- Link Arrow Button (j6_KQv7Yd, owner brief 04): not placed here. The Carousel has no link arrow in the plan.
- Product Card (Tj9FKMSO0, owner brief 04): 8 instances placed in Cards (fx1gs4bpH, UFLJ0uj2l, pGhXeslT3, Zl1bpZkcp, f57R1ooYJ, EGLE0fAzT, yHhq7KaoU, bAwob99yQ). Properties set per instance: title, link (from digest), image (uploaded photo)
Preview: preview 06 (Hm1ABz0BY) on /agent-preview, width 1440. Branch preview https://enchanting-whoever-200188--2026-12-28-1551-towmotive--utza7ip51.framer.app
Branch: 2026-12-28-1551-towmotive-1 (utza7ip51). No child branch.
Last step: 7
Layers: 17 native, 0 code (template and components; the 8 card instances and preview instance not counted)
Missing:
- Carousel slide variants and the arrow tap (native variant interaction) are not built. The carousel is drawn in its first state: Cards row at its measured position, clipped by the section.
- Right arrow Button n-000424 is an instance of Carousel Arrow rotated 180deg (same glyph, mirrored), not a second component. Brief 06 lists no property for it.
- Carousel Arrow and dots carry no text layer. The font text/button/poppins-16px and text/button/poppins-0px were not applied: the dots draw no glyphs and the arrow is an svg only.
- Grey Button border colour is set as literal #6c757d (the value of color/rgba-108-117-125-1). The border token border-0001 is a width token, not a colour.
- Carousel Arrow svg fill is the literal #212935 (the value of color/rgba-33-41-53-1), not currentColor.
- Card photos: the live capture shows broken images with alt text (Volkswagen T-Roc II.png and others). The Framer photos are the digest assets, uploaded to the project. That difference comes from the source capture, not the component.
- Grey Button link: the first occurrence's href is set on the instance, as the brief says; the Grey Button default has no href.
- Linter: "Component variants should usually have an opaque background fill" on the template root. The source section has a transparent background, so no fill is set.
Plan notes:
- Carousel n-000298 leading padding 72px and Button wrapper n-000427 leading padding 16px were applied as frame padding, per TEMPLATE spacer rule.
Checks:
- Height: 923 vs 923 (Bounds 3867 to 4790). preview 06 1440 x 923.
- Typography: none. Title n-000294 4 lines and text n-000297 6 lines match the plan. Grey button label 1 line.
- Spacing: Row n-000291 y 80 (source 80.42), Text n-000297 y 169.53 (source 169.89), Carousel y 409.63 (source 409.56), Row n-000413 y 729.63, Button n-000427 y 789.63 (source 789.98). Within 0.4px.
- Colour: paragraph n-000297 opacity 0.6 and left arrow n-000415 opacity 0.35 and inactive dots n-000419 to n-000423 opacity 0.2 set from the digest. Compare image matches.
- Text wrapping: none.
- Overflow: none. Cards overflow the carousel, as in the source; the section clips them at 1440.
- Clipping: section Section n-000284 clip hidden, Controls n-000417 clip hidden, as effects.clipping says.
