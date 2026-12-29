# Result 03: Machines die het verschil maken
Status: done
Started: 2026-12-29T16:12 CET
Finished: 2026-12-29T16:21:26+01:00
Component: Machines die het verschil maken (XA7g7Qx3C), folder Templates (RNGhOAaN9). Root frame sScLNu8El, 1440 wide.
Primary variant: sScLNu8El
Components:
- Machine Card (fISgpF1G0), folder Cards. Primary frame g1prds6LW, 372 x 450, no fill. Properties: Title (string, ewdg3LWtD), Text (string, qjM076STq), Image (image, gcEUNQyPr), Button label (string, M9VJtuqRg), Link (link, VqWskrr_3, on the wrapping frame href). Contains Yellow Button instance icHeVJ21k (owner brief 02, eERKlgA69; label N4XsFI45J bound to Button label, href ll6lWVdk6 bound to Link).
Branch: kuz0hdesr (run branch). No child branch was created. Main not written.
Preview: https://enchanting-whoever-200188--2026-12-29-1411-zeppelin-c-kuz0hdesr.framer.app/agent-preview (version 8eed2475f). Instance "preview 03" tJ7WR9nBL on the preview page at 1440.
Plans: review-runs/builds/2026-12-29-1411-zeppelin-cat-2/plans/plan-clip-02.json, plan-cmp-045.json
Last step: 7
Layers: native (count not tallied), 0 code. Custom code: none.
Plan:
- n-000402 348 -> 372 because the measured card box is 372 wide and its painted child sits 12px in on each side; the component root is 372 with padding 0px 12px.
Missing:
- Card title and template h2 weight: the h2 (XzUsFARP1, ZType-Cn 64px 700) renders lighter than the live page in the compare. Not fixed; the text style is the run's.
- Yellow Button label width: the button instances measure 199 px, 163 px and 165 px against 213 px, 153 px and 165 px in the source; owned by brief 02 (its own note about ZType-Cn weight 758 snapping).
- Machine Card carries no opaque background: the brief says transparent, so the linter warning on the component root is expected.
- Card 2 image alt is a file name (BRM00761.webp) in the capture; kept as captured.
- Card 2 and 3 photos stored under their own Framer names (Framer dedupes identical content).
- Text style presets: the card title uses the 32px 700 preset (kMG3Zj77I); no preset matches the exact card button label.
Checks:
- Height: 818 vs 818 (Bounds). Template frame is 1440 x 818 at y 1020.
- Typography: h2 (n-000398) and the Yellow Button labels render lighter than the live page (see Missing).
- Spacing: title y 468 and body y 516 and button y 588 match the source within 0.1 px; card row y 208 matches; photo 348 x 450 matches.
- Colour: root band fill Ek9XaruTG (rgb 11,11,11, the painted section n-000294). Text 254. Matches the compare.
- Text wrapping: n-000398 2 lines (plan 2), n-000400 3 lines (plan 3), card n-000409 1 line each, card n-000410 2 lines on card 1 and 3 (plan 2), 3 lines on card 2 (live 3).
- Overflow: none. Row n-000396 (1116) and cards row (1116) extend 12px past the 1092 content column as in the source.
- Clipping: photo frame clips at radius 12.
