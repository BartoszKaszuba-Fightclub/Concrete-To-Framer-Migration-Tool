# Result 04: Alle TowMotive producten
Status: done
Started: 2026-12-29 18:19 CET
Finished: 2026-12-29 18:29 CET
Component: Alle TowMotive producten (KvimAE_ZG)
Primary variant: KvimAE_ZG
Components:
- Link Button (foUHghsEY) folder Buttons. Properties: link (link, iL5CR7S1b). Label: none, see Missing.
- Product Card (NnI0OtnQt) folder Cards. Properties: image (image, cZ2MKzT67), title (string, OP9n6brDF), link (link, d84w7ulL3). Text: none, see Missing.
Last step: 7
Layers: 24 native, 0 code
Missing:
- Link Button label (text): no button digest (cmp-002 to cmp-007) has label text. The property was not built.
- Product Card text (text): no card digest (cmp-043 to cmp-048) has description text. The property was not built.
- Product Card border colour colour-0006: no Framer style exists for it. The border width is 0px, so no border was set.
- Image alt texts (Trekhaak Visual.png, Elektrisch wegdraaibare trekhaken.webp, kabelsets.webp, stappenplan-foto-6-optie4.jpg, Dakdragers visual.png, Bagagebox Visual.png): not set on the instances. The image control takes the URL only.
- Text wrapping, Product Card title (n-000143): Fietsendragers wraps to 2 lines against 1 in the source. Bagageboxen wraps to 2 lines against 1. Elektrisch wegdraaibare trekhaken breaks mid-word ("wegdraaibar" / "e trekhaken") at 3 lines, where the source has 3 lines without the break. Left after one fix (width 155px to 200px).
- Linter, Section (ojcDjeMv5): no opaque fill on the component variant. The source section is transparent, so none was set.
- Linter, Product Card title (uVqABFTmx): white text is tested against the white card fill. The photo and the 40% black overlay are the real background. Not changed.
Plan: n-000143 width 155px -> 200px because Framer glyphs at weight 900 measure wider than the browser, and the wrapper broke words mid-word in the compare crop.
Plan: n-000136 instance width 374.66px -> 358.66px centred in a 374.66px grid cell because the digest puts the card at x 166.02 inside the cell at x 158.02 (8px inset each side).
Plan: n-000131 padding 0px 8px -> 0px because the grid cells start at x 158 in the source.
Plan: transparent frames (fill null) were set on the link frame and the template frames. New Framer frames default to #FFFFFF, which showed as white squares behind the arrows.
Checks:
- Height: 1172.11 vs 1172 (difference 0.11px, within 4px). Measured on preview 04, branch preview https://enchanting-whoever-200188--2026-12-29-1818-towmotive--tlbm6l73g.framer.app/agent-preview
- Typography: none differ in preset. Title n-000129 h2 uses NEumDy3qg. Text n-000130 p uses hieRnb98_ with opacity 0.6. Card title n-000143 uses JEuhb1xZK, tag h5.
- Spacing: none differ beyond the Plan lines above.
- Colour: none differ. Card fill white (qsJZnUNO8), overlay black at 0.4 (WexB423Qq), heading and paragraph colour Rfd7ZRsoP.
- Text wrapping: n-000129 2 lines (ok), n-000130 7 lines (ok), n-000143 see Missing.
- Overflow: n-000128 row is 1132px in a 1124px content box, as in the source. None else.
- Clipping: none. The card clips its photo and overlay.
Notes:
- Framer session <session> on branch tlbm6l73g. No child branch. Nothing written on main. Nothing published except the branch preview.
- preview 04 instance (BhAiCIXFK) remains on /agent-preview, to be deleted by assembly.
- Plans: review-runs/builds/2026-12-29-1818-towmotive-2/plans/plan-cmp-039.txt, plan-cmp-002.txt, plan-cmp-043.txt
- Measurement: /tmp/claude-1000/s/091190198750/scratchpad/builds/p5-towmotive-2/w04/04-boxes2.json and 04-framer2-compare.png
