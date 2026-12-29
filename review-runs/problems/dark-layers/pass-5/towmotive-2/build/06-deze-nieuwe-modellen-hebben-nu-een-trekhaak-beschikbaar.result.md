# Result 06: Deze nieuwe modellen hebben nu een trekhaak beschikbaar
Status: done
Started: 2026-12-29 18:24 CET
Finished: 2026-12-29 18:29 CET
Component: Deze nieuwe modellen hebben nu een trekhaak beschikbaar (nPeLOJLjo), folder Templates
Primary variant: none (one variant)
Components:
- Dark Arrow Button (koG1gkN4n) folder Buttons. Properties: none
- Black Arrow Button (zsYENJ4b0) folder Buttons. Properties: none
- Navy Link Button (pJr_A245w) folder Buttons. Properties: none (chevron-left; the right arrow is the same instance rotated 180deg)
- Grey Button (JGoA9Bs6p) folder Buttons. Properties: Label (string, LQZYVPcKX), Link (link, hIxZx8GWr)
- Model Card (GrVBO3wG_) folder Cards. Properties: Title (string, aw5QZW06y), Image (image, p5qXniQ5v), Link (link, D8UuXysHX)
Last step: 7
Layers: native all, code 0
Preview: preview 06 (QHcrJl8Nr) on /agent-preview; branch preview https://enchanting-whoever-200188--2026-12-29-1818-towmotive--tlbm6l73g.framer.app
Child branch: none
Missing:
- Model Card arrow button n-000313 (40 px red circle with white chevron, #E30613) is not in this brief's Create or Wait. Built as native frame plus SVG inside Model Card, not as a component instance.
- Link Button (Wait, brief 04) not placed: no layer in the plan of cmp-040 uses it. Brief 04 result file did not exist at the time of checking.
- Digests cmp-060, cmp-061, cmp-070, cmp-071 are listed as nested in the brief but are not in the digests folder.
- Brief look names: Dark and Black Arrow Buttons are pagination dots (10 px and 8 px circles), not arrows. Brief said "no radius recorded"; digests give border-radius 50%, built as 5 px and 4 px.
- Navy Link Button look per brief has text colour and Poppins font, but sources cmp-017 and cmp-024 are icon-only chevrons; built as icon-only.
- Source screenshot: card photos are broken images in the live capture, so photo content cannot be compared.
- Card title font: digest run is weight 900 (strong), but the live capture looks lighter (about 700). Kept 900 per digest; unresolved.
- Model Card title width fixed at 245.33 px (plan says 1fr) to match the source wrap.
- Linter: white card title on white card fill (photo covers it on the published page).
Checks:
- Height: 923 vs 923 (difference under 1 px)
- Typography: Model Card title weight 900 per digest, visually lighter in live (see Missing)
- Spacing: none differ (row, carousel 72 px, button 16 px, row 32 px match measured y positions)
- Colour: none
- Text wrapping: Title 4 lines (plan 4), paragraph 6 lines (plan 6), card titles 2,2,2,1,1,1,1,1 (source 2,2,2,1,1,1,1,1) after the width fix
- Overflow: none (cards after the third overflow the 1108 px carousel, as in the live capture)
- Clipping: none
