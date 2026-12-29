# Result 02: Voorraadactie
Status: done
Started: 16:12 CET
Finished: 16:40 CET
Component: Voorraadactie (sk72voW6V), in Templates (folder RNGhOAaN9). Root frame mv3dBvm4Y, 1440 x 1020.
Primary variant: mv3dBvm4Y
Components:
- Yellow Button (eERKlgA69) folder Buttons. Properties: Label (string, N4XsFI45J) and Href (link, ll6lWVdk6), bound to the text and the wrapping frame.
- Carousel Arrow Button (TJioEVALo) folder Buttons. Properties: none. Root fill cleared; 1px border; chevron SVG.
- Promo Slide Card (VVTgI5Xu0) folder Cards. Properties: Image (fP9oH803I), Title (JQk8GrWYU), Text (V20Hgq05b), Button label (WznDodbOe), Link (Scmuz9_bh). Contains one Yellow Button instance.
Branch: kuz0hdesr (run branch). No child branch was created. Main not written. Nothing published except the branch preview.
Preview: https://enchanting-whoever-200188--2026-12-29-1411-zeppelin-c-kuz0hdesr.framer.app/agent-preview (version 2813042dc). Instance "preview 02" zJ72qOplv on the preview page at 1440.
Plans: review-runs/builds/2026-12-29-1411-zeppelin-cat-2/plans/plan-clip-02.json, plan-cmp-002.json, plan-cmp-007.json, plan-cmp-038.json
Last step: 7
Layers: native, all (no code component, no override). Custom code: none.
Missing:
- Build root n-000298 is not in clip-02 (no hierarchy entry, no node record). The band is built from n-000299 (carousel, y 108 to 860). The section padding 108 top and 160 bottom gives Bounds 0 to 1020.
- Carousel behaviour not built: the capture has no slide state (all five slides at opacity 1 in one row), so the arrows have no tap and no variants. The source dims slides 2 to 5 (for example the second slide in the compare); that state is not in the digests.
- Next arrow (n-000391) is the previous chevron rotated 180 degrees. cmp-008 draws its own path, which can differ by about 2 px.
- Card radius: the brief says no radius, but the digests give 16px on the card root n-000304 and the content frame n-000313 (clipping hidden on the card). The component uses 16px.
- Card title: cmp-038 is h1 at weight 668; cmp-039 to cmp-042 are h2 at weight 700. The component uses the cmp-038 values for all five instances.
- Font weight 758 (button, ZType-Cn 20px) and 668 (title, ZType-Cn 64px) may be snapped by Framer's ZType-Cn weights. Yellow Button label measures 129 px wide, the button 169 px, against 143 px and 183 px in the source.
- Text styles: no preset matches the run exactly (ZType-Cn 20px 758; ZType-Cn 64px 668/700; ZTypeVar 18px 400 with colour variants). Font, size, weight, line height, letter spacing and colour were set from the run. The preset was not applied.
- Card body text uses width 1fr (the plan says auto), since the text differs per card.
- The fifth card photo is stored under the Framer file name gouden-slide-032 because Framer deduplicated identical content. The alt text is correct.
- place-canvas.js also placed Machine Card and Machines die het verschil maken, which belong to brief 03 (same session). No overlaps were reported.
Checks:
- Height: 1020 vs 1020 (Bounds). Preview measured 1440 x 1020 at y 0.
- Typography: Yellow Button label and card titles: weight and wrapping as above; card text and title line counts measured 1 to 6 lines (cards 2 to 5 wrap more than in the source for the title only where the measured width differs). Not compared per card against the source line counts.
- Spacing: Carousel y 108, cards row y 188 (matches), row y 820, progress bar y 836.5, arrows x 1178 and 1226 (matches plan).
- Colour: root fill Ek9XaruTG (rgb 11,11,11, matches section n-000294). Progress fill myARPKHdq, track Yn6CMXIS4. Arrow colours 254.
- Text wrapping: card titles 1 to 3 lines; Yellow Button label 1 line each.
- Overflow: slides 2 to 5 sit beyond the 1092 px row (expected; the component root clips at 1440).
- Clipping: component root overflow clip; card root clip at radius 16.
