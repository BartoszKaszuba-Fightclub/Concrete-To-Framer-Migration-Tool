# Result 06: Deze nieuwe modellen hebben nu een trekhaak beschikbaar
Status: done
Started: 2026-12-21 13:04
Finished: 2026-12-21 13:11
Component: Deze nieuwe modellen hebben nu een trekhaak beschikbaar (x3q8rmt78)
Primary variant: zA4wSCYu0
Components:
- Grey Button (odFC3Xb3K) folder Buttons
- Carousel Arrow (aYDNhTH4c) folder Buttons
- Carousel Dot Active (S84FxP0jf) folder Buttons
- Carousel Dot (bP3KLWe_j) folder Buttons
- Photo Card (asIE0iNaB) folder Cards
- Arrow Button (BbJpOKECq) folder Buttons
Last step: 7
Layers: 35 native, 0 code
Missing:
- Photo Card overlay is black at opacity 0.4. Model cards cmp-062 to cmp-069 use a bottom gradient ::before at opacity 0.4. Owner brief 04.
- Photo Card content padding is 236px 24px 24px 24px with 20px top padding on the title row. Model cards use 256px 24px 24px 24px and no title-row top padding. Owner brief 04.
- Photo Card image and overlay stay 358.66px wide inside the 349.33px instance. The card clips the extra width.
- Photo Card title row alignment is start. Renault 5 E-Tech Electric is 2 lines and grows down. Source n-000406 alignment is end.
- Photo Card href stays https://towmotive.com/producten/trekhaken. Framer rejected `$control__vxHboSonR` on the instances. Digest hrefs were not applied.
- Link: n-000313 label empty, destination value, kind external, href https://towmotive.com/automerken/ebro/ebro-s800, not an inline run.
- Link: n-000327 label empty, destination value, kind external, href https://towmotive.com/automerken/ebro/ebro-s700, not an inline run.
- Link: n-000341 label empty, destination value, kind external, href https://towmotive.com/automerken/ds/ds-8, not an inline run.
- Link: n-000355 label empty, destination value, kind external, href https://towmotive.com/automerken/dfsk/dfsk-e5, not an inline run.
- Link: n-000369 label empty, destination value, kind external, href https://towmotive.com/automerken/chery/chery-tiggo-8, not an inline run.
- Link: n-000383 label empty, destination value, kind external, href https://towmotive.com/automerken/chery/chery-tiggo-7, not an inline run.
- Link: n-000397 label empty, destination value, kind external, href https://towmotive.com/automerken/chery/chery-tiggo-4, not an inline run.
- Link: n-000411 label empty, destination value, kind external, href https://towmotive.com/automerken/renault/renault-5-e-tech-electric, not an inline run.
- Link: n-000427 Zie het volledige assortiment, destination value, kind external, href https://partnerportal.towmotive.com/login, not an inline run. Literal href is on Grey Button.
- Carousel Arrow: ::after swiper-icons glyph prev/next not drawn. Framer has no swiper-icons font.
- Inactive dots n-000419 to n-000423 sit at stack start. Source inactive dots are 1px lower.
- n-000298 height 436 vs source 364 because the 72px spacer is leading padding on that frame. Card y matches the crop.
Checks:
- Height: 923 vs 923
- Typography: none. n-000294 Poppins 56px 700 64.4px 0em rgb(33, 37, 41), tag h3. n-000297 Poppins 17.008px 400 28.0132px 0em rgb(33, 37, 41), opacity 0.6. Card titles Poppins 28px 900 32px white, tag h5. Button Poppins 18px 600.
- Spacing: n-000419 to n-000423 y 1px vs source. Photo Card title-row padding owned by brief 04.
- Colour: Photo Card overlay black 0.4 vs model-card gradient. Owner brief 04.
- Text wrapping: none. n-000294 lines 4. n-000297 lines 6. Card titles lines 1, Renault 5 lines 2. Button lines 1.
- Overflow: n-000417 children extend outside the 74px box in the source too.
- Clipping: Photo Card clips the 358.66px image inside the 349.33px instance.
Plan: n-000417 overflow hidden -> visible because the screenshot showed all six dots.
Preview: https://enchanting-whoever-200188--azure-quartz-lz3omf18r.framer.app/agent-preview
