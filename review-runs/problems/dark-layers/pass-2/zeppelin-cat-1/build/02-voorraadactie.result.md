# Result 02: Voorraadactie
Status: done
Started: 2026-12-28 17:17 CET
Finished: 2026-12-28 (run of this worker, after the final publish of the branch preview, version 1d5beeac9)
Component: Voorraadactie (JYWUCpHk5), in Templates (folder ref entity-ref-JYWUCpHk5)
Primary variant: JYWUCpHk5 (no variants; a template of instances)
Components:
- Button (pQtiqp0Vu) folder Buttons. Properties: label (string, bCzVBeupV), link (link, c0WutbqTp)
- Arrow Button (sgdwwsPZI) folder Buttons. Properties: none
- Card (ZQxfwcDkw) folder Cards. Properties: title (string, c5YSmKWPu), text (string, vdZPoJ2xX), image (image, C2waMIqpi), buttonLabel (string, wyZtyzFAR), link (link, GApPtcJ9D)
Last step: 7
Child branch: none reported (branchChange not returned)
Preview: https://enchanting-whoever-200188--2026-12-28-1711-zeppelin-c-p2omiv1zq.framer.app/agent-preview, instance "preview 02" (aqwxl1SD8) on page YebK7VH0m, width 1440
Layers: all native (frames, text, instances, one svg); code 0 (Custom code: none)
Plans: review-runs/builds/2026-12-28-1711-zeppelin-cat-1/plans/plan-clip-02.json, plan-cmp-002.json, plan-cmp-007.json, plan-cmp-038.json
Build root: the brief names n-000298, which is not a node of clip-02 (folded wrapper, provenance "wrapper-without-effect", child n-000299). Built n-000299 (Carousel, y 108 to 860).
Missing:
- Font weight 758 of the Button label (ZType-Cn 20px) is not applied: the node reads back 400. Family ZType-Cn is set; the digest name "ZType-Cn, sans-serif" is shortened to the family name used by the setup styles.
- Font weight 668 of the card title (ZType-Cn 64px, card 1) and 700 (cards 2 to 5) is not applied: titles read back 400. Title textTransform uppercase is set (source text style is uppercase).
- Card title tag: the source is h1 on card 1 and h2 on cards 2 to 5. The Card component uses h1 for all; the tag is not a property.
- Card link: the brief puts the card link property on the wrapping frame, but the source card has no href of its own; its only link is the button. With the brief's spec the whole card is clickable and the button too. Needs a decision.
- Card radius: the brief's look says radius 0; the source card root has radius 16px and overflow hidden. Built as 16px with overflow clip.
- Card has an extra property "Button label" (buttonLabel), because the button label differs per card and the brief's property list does not carry it.
- Next arrow: the source glyph is a different path (cmp-008, viewBox 0 0 16 16). Built as the cmp-007 glyph rotated 180deg. Not a pixel match.
- Arrow carousel: the arrows have no behaviour. The carousel has no siblings sharing a box, so no variants were built; prev and next do not move the cards. Previous arrow is at opacity 0.35 on the instance (source state).
- Card text wrapping: card 5 text (Zeppelin Servicebelofte) is 5 lines in Framer, 4 in the source (the weight difference of the title font does not affect body text; cause not isolated).
- Band header and navigation (source crop y 0 to 108, and the header above the carousel) are outside clip-02 and are not built. Live crop shows them; this template does not.
- Band background: colour style Ui_AvPfWX (rgb 11,11,11) applied to the template root, from n-000294.
- Linter: "Text contrast against its background is too low" on card title and text (sampled from the card gradient, which reads light in the linter). Not resolved; the preview picture shows the text readable against the photo.
- Alt of card images: the image variable carries the alt; instance alts passed as {src, alt}; not verified on read-back.
- Wrapper frames "Spacer wrap prev" and "Spacer wrap next" are extra frames (not plan layers): they carry the 48px and 8px spacers of the arrow row.
Plan: n-000313 padding-top 358.11px -> bottom-anchored content (distribution end, bottom 40px, gap 32px) because cards 2 to 5 sit at other tops with taller text (plan value fits card 1 only).
Plan: n-000384 row, spacers 48px and 8px -> wrapper frames with leading padding (gap 0 in a stack cannot hold different spacers).
Checks:
- Height: 1020 vs 1020 (preview 02 measured 1440 x 1020 at y 0)
- Typography: DXvF0Z4IB (Button text) weight 400 vs 758; E319Wtq79 (card 1 title) weight 400 vs 668; card 2 to 5 titles weight 400 vs 700; card titles are ZType-Cn 64px, lines 64px
- Spacing: Button section n-000316 width 169.16 vs 183.25 (14px narrower, from the weight difference). Title n-000314 and text n-000315 positions within 1 to 2px of source for the cards; card 4 title y 426.28 vs 426.33
- Colour: none (colour styles applied by token; the Button fill kGbSVOAKj, text Ui_AvPfWX, title and text xls0H5cSq, band n-000294 Ui_AvPfWX)
- Text wrapping: n-000315 card 5 (5 lines vs 4 in source); other titles and texts match line counts (card 2 4 lines, card 3 2 lines, card 4 title 2 lines, card 4 text 3 lines)
- Overflow: none after the title width of 910.53px (card 4 title had been 1155px)
- Clipping: none (card root and template root overflow clip; cards clip at the 1440 band)
