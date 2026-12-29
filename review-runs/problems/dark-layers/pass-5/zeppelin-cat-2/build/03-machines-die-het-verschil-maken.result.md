# Result 03: Machines die het verschil maken
Status: done
Started: 2026-12-29 18:25 CET
Finished: 2026-12-29 18:36 CET
Component: Machines die het verschil maken (YFw6DOLKV), folder Templates (olUyN7n3T), variant g6Fm3qCyT, 1440 x 818
Primary variant: g6Fm3qCyT
Components:
- Machine Card (Wupvw2Eys) folder Cards (umbWRWpKi), variant uOmgB7btp, 372 x 450. Properties: title (ks2GhgZ_G: string), description (fboVfUXN8: string), image (SBo3WsR5O: image), link (Dh7k8aZvB: link, bound to the CTA Button link control teZzfjSib), buttonLabel (AQr8xevJQ: string, bound to CTA Button label oV_dXFr8D)
- Placed from brief 02: CTA Button (Snbylp6sp), folder Buttons, owner result 02-voorraadactie.result.md (Status done). Its instance is inside Machine Card.
Branch: 2026-12-29-1818-zeppelin-cat-2 (n5n4fel5j). No child branch was created.
Preview: https://enchanting-whoever-200188--2026-12-29-1818-zeppelin-c-n5n4fel5j.framer.app/agent-preview (instance "preview 03", YENpukJsw)
Last step: 7
Layers: 0 code, native count not taken
Missing:
- Section background: the live band is dark (fill rgb 11,11,11, colour KOgxYWlmm). Root n-000395 has no fill in the plan and its visible colour comes from an ancestor outside this build root, so the template is transparent. On the preview page the white title, intro and card text sit on white and cannot be read. Assembly must put the band fill on the page.
- Title n-000398 (text/h2/ztype-cn-64px-700-64px-0em-uppercase, Px3xe5pVr): ZType-Cn has weight 400 only in Framer, so the 700 reads back at 400. The compare also shows a fallback face in the preview, not the condensed live face.
- Card title n-000409 (text/h3/ztypevar-32px-700-32px-0em-none, t0IUYzwUJ): weight 700 reads back at 400, as in run.md.
- Card title box width is fixed at 231 px for all three cards (plan width of card 1). Source widths are 231, 160 and 158 px. Text is left-aligned, so the visible position does not change.
- Image alt: the card 1 photo keeps alt "CAT graafmachine middelgroot". Per-instance alt cannot be set through the image control. Not placed: "BRM00761.webp" (card 2) and "CAT D5 Middelgrote bulldozer Malaga 2" (card 3).
- CTA label (owned by brief 02): button widths are 199.16, 163.25 and 164.77 px against source 213.36, 176.17 and 176.97 px. Heights match at 46 px. The label font is a fallback face in the preview.
- Button link: the source link is on the button, not the whole card. The card's link property is bound to the button link control, so the card as a whole is not a link.
- Added beyond the brief's property list: description (text) and buttonLabel (string). Both change per card in the source.
Checks:
- Height: template 818 vs Bounds 818 (0 px); Machine Card 450 vs 450 (0 px). Template bottom padding is 160 px, which the plan's stack leaves out.
- Typography: Px3xe5pVr and t0IUYzwUJ weights read back at 400 (see Missing); psKuVFJew matches.
- Spacing: none beyond 0.1 px (card title y 260.19 vs source 260.22; card text y 308.19 vs 308.22).
- Colour: none (white MePKlX0L9 on title, intro and card text).
- Text wrapping: none. Line counts match: template title 2, intro 3; card description 2, 3, 2 (source 2, 3, 2); card titles 1 each.
- Overflow: none. Clipping: none. Card photo is 348 x 450 inside the 372 px card with 12 px inset, as in source.
