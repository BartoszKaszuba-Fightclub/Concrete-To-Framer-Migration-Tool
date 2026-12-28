# Result 06: Deze nieuwe modellen hebben nu een trekhaak beschikbaar
Status: done
Started: 2026-12-27 17:35 CET
Finished: 2026-12-27 17:42 CET
Component: Deze nieuwe modellen hebben nu een trekhaak beschikbaar (vfvrR0e3k), folder Templates
Primary variant: trzWpVgax (Section n-000284)
Components:
- Text Button (iOPzRVDJd) folder Buttons. Properties: none (the sources cmp-017 and cmp-024 are the carousel arrows, with no label and no link)
- Navy Button (EFiQnCsec) folder Buttons. Properties: none (cmp-018, a 10 px dot, no label)
- Black Button (HL8Rjbxz7) folder Buttons. Properties: none (cmp-019 to cmp-023, 8 px dots, opacity 0.2, no label)
- Grey Button (wgmHomJQB) folder Buttons. Properties: Label (string, WGXyCpaCe), Link (link, agRvewal2)
- Model Card (Q_RNkvLSP) folder Cards. Properties: Title (string, ZHBsqFizz), Link (link, dxT2Uqyee), Image (image, cU6CrMnuJ)
Last step: 7
Layers: 79 measured on the preview (instances included), code 0
Missing:
- Text Button, Navy Button, Black Button: the brief lists label and link properties, but the sources have no label and no href. No properties were added.
- Arrow Button (brief 04, Wait): not placed. The layout plan of cmp-040 has no node from cmp-009 to cmp-016, so the template does not use it. Brief 04's result was still building when checked.
- Navy and Black Button: font text/button/poppins-0px-400-0px-0em-none was not created (see run.md). The dots have no glyphs, so no font is set.
- Text Button prev arrow: the digest's chevron-left is drawn as the chevron-right component turned 180 degrees (same Font Awesome path, point-symmetric). Opacity 0.35 on the prev instance from n-000415.
- Model Card photos: the live capture shows the alt text, not the photo (the image failed to load there). The photos were taken from the digest assets (3500 px PNGs, uploaded to Framer), so the Framer preview shows photos where the live capture shows a broken image.
- Model Card gradient: the ::before of n-000302 (linear-gradient 0deg, black 10% to transparent) is drawn as an overlay frame 349.33 x 320 above the photo.
- Grey Button label: the padding inside the button is not in the plan; the label is centred in the 316.64 x 53.38 box (measured label 264.64 px wide, x 192.17).
- Model Card title: the linter warns that white text sits on the white card fill of the component's primary variant (no photo there). The instances have their photos, so the warning is about the primary only.
- Spacer 16 px before the Grey Button: a wrapper frame "Button wrap n-000427" holds the 16 px top padding (the layer is not in the plan).
- Place-canvas: scripts/framer/place-canvas.js ran over the whole branch, so the other workers' components were also repositioned (no overlaps reported).
Checks:
- Height: 922.63 vs 923 (Bounds 3867 to 4790). Difference 0.37 px.
- Typography: none found after the fixes (Title 4 lines and Text 6 lines match the plan; Model Card titles: T-Roc II, ID.Buzz and Polo GTI 2 lines; Nio ES9, Nio ES6, MG S9 PHEV, MG S6 and Ebro S800 1 line each, source not checked for those five)
- Spacing: none after the fixes (Row x 166 and Text x 732 match the source; carousel row at y 729.63 vs 729.56; controls at x 595, 683, 833 match)
- Colour: none checked against the run (Cards and buttons use the colour styles named in run.md; SVG markup colours are literal values of those styles: #212935, #E30613 and white)
- Text wrapping: none beyond the above
- Overflow: none (the Cards row overflows the 1108 px carousel as in the source; the section clips at 1440 as in the source)
- Clipping: Controls n-000417 (74 px, clip) and the section (clip) as in the source
Checks run on the branch preview, measured with preview.mjs. The Framer branch is z78xahw1e (2026-12-27-record-towmotive-1). No child branch was created. Preview page /agent-preview (fMrE1oZa1) still holds the instance "preview 06" (ejnWEHIhA), to be deleted in assemble.
