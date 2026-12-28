# Result 06: Deze nieuwe modellen hebben nu een trekhaak beschikbaar
Status: done
Started: 2026-12-27 17:38 CET
Finished: 2026-12-27 17:44 CET
Component: Deze nieuwe modellen hebben nu een trekhaak beschikbaar (JTpKJLoYL), folder Templates
Primary variant: JTpKJLoYL (single variant, no Tablet or Phone)
Components:
- Carousel arrow (Nt3m76qNO) folder Buttons. Properties: none. Icon: chevron svg, fill literal rgb(33, 41, 53). The next arrow is this component rotated 180deg.
- Carousel dot active (aOBVDzR2W) folder Buttons. Properties: none.
- Carousel dot (XeTaoYMMe) folder Buttons. Properties: none. Opacity 0.2 on the component frame.
- Pill button grey (aRKifguRK) folder Buttons. Properties: label (string, Q4Scp5FfA, default Zie het volledige assortiment), link (link, CBLsRffUv, no default; set per instance to https://partnerportal.towmotive.com/login).
- Wait, used: Product Card (ydtKM2Vyi) from owner brief 04 (result done 17:41). Properties: image (dEQbglRCY), title (abos_jhir), link (vLAqtDDjG). Eight instances in Cards n-000300: DL9S5ACUm, KfDMJPJ8E, tCdbhjZWf, VpkzaguUy, ux6PS_8mN, XUpRPtoDJ, q0SRuQXPK, AKBJwp4qE. Image value {src, alt} per digest asset; href per digest link.
Last step: 7
Layers: 26 native, 0 code
Preview: preview 06 (zMjtUPSkV) on /agent-preview (pcZ9REag1 Desktop), width 1440. Branch preview https://enchanting-whoever-200188--2026-12-27-record-towmotiv-w1vcutgv7.framer.app/agent-preview. Child branch: none (no branchChange reported).
Plan: n-000291 width 1132px padding 12px -> width 1108px padding 0 because the title (x 166) and paragraph (x 732) sit inside the 1108 px content box; the 12 px inset is the text column, not the row.
Plan: n-000417 alignment start -> center because the 8 px dots sit 1 px lower than the 10 px active dot.
Plan: spacer 16px before n-000427 -> padding-top of a wrapper frame "Pill wrap n-000427", because a component instance takes no padding (rejected by Framer).
Plan: spacer 72px before n-000298 -> padding-top of Carousel n-000298, so its frame is 436 px tall (source box 364 px); cards land at y 409.63, as in the source.
Missing:
- Product Card (owner brief 04) renders wrong in the compare: the grey gradient card body is absent, the photos are not cropped to the card, and the title sits over the photo and overflows it. Not edited here (owned by brief 04). Owner must fix in ydtKM2Vyi.
- Card alt: the Product Card layer's own altText is set by brief 04; the per-instance alt sits in the image control value.
- Carousel dots are static: the first dot is the active component, the others are the inactive component. No variant set was built, because the brief lists them as fixed components.
- Next arrow is the prev component rotated 180deg, not a second svg component (the brief's one-component rule).
- Font swiper-icons not used (no glyph in this template).
Checks:
- Height: 922.63 vs 922.94 (difference 0.31 px, under 4 px, not recorded)
- Typography: none (Title 4 lines, Text 6 lines match the plan; compare matches)
- Spacing: Row y 80, Carousel 337.63 (cards at 409.63), Row n-000413 at 729.63, pill at 789.63; all match the source within 0.1 px
- Colour: none found in compare (paragraph opacity 0.6 set on Text n-000297)
- Text wrapping: none (line counts 4 and 6 match)
- Overflow: Cards n-000300 overflows its 1108 px box as in the source, clipped by the section (hidden), as in the source
- Clipping: Controls n-000417 hidden overflow; dots n-000422 and n-000423 sit beyond the 74 px box, as in the source (hidden)
