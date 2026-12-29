# Result 04: Alle TowMotive producten
Status: done
Started: 2026-12-29 14:14:49 CET
Finished: 2026-12-29 16:13:59 CET
Component: Alle TowMotive producten (MwF2sDK1s), folder Templates (ref entity-ref-MwF2sDK1s)
Primary variant: Section n-000124 (coS5zPc89)
Components:
- Blue Link Button (xot4bfbB2) folder Buttons. Properties: Label (string, WJnnbGZag, control ), Link (link, jkce9pPLS, control , bound to the Product Card link via var(--variable-uQA0qNbuM) on each card instance)
- Product Card (X4h2bUS2N) folder Cards. Properties: Title (string, EkQWF67z2), Image (image, EjteOvWy7, set as {src, alt}), Link (link, uQA0qNbuM)
Last step: 7
Layers: 18 native (Blue Link Button 3, Product Card 6, template 9) plus 6 component instances, 0 code
Branch: z4g1wnaia (no child branch created). One session worked throughout; no own session opened.
Preview: https://enchanting-whoever-200188--2026-12-29-1408-towmotive--z4g1wnaia.framer.app/agent-preview (version 49bc71412), instance "preview 04" (uc94CA3jg) on the agent preview page
Missing:
- Brief Product Card look says outer box fill transparent and radius 0px. Digest n-000137 is rgb(255,255,255) with 16px radius and overflow hidden. Built from the digest (BUILDER fill rule): white fill token iVUJXvh5z, radius 16px, clip.
- Blue Link Button built as a horizontal stack (label text, then the 40px arrow) instead of the plan's vertical stack, so the label property can exist. cmp-002 has an empty label, so the rendered box is 40 x 40 as planned. Labelled sources cmp-003 to cmp-007 were not planned here and are not checked.
- Product Card instance width is 358.66 px (the painted card), centred in the 374.66 px grid column. The plan lists the instance as 374.66 px.
- Card title text width is 1fr (271 px in the row) instead of the plan's 155 px for the Trekhaken title. Line counts match the plan (1 and 3 lines).
- Card title glyph run is text/body/poppins-28px-900-32px-0em-none, as the digest gives. The compare image shows the title heavier in Framer than in the live crop. Not changed; check the glyph weight.
- Linter warned about a transparent Blue Link Button fill. That look is from the brief, so it was kept.
Checks:
- Height: 1172.11 vs 1172 (Bounds 1795 to 2967), difference 0.11 px
- Typography: card title glyph weight looks heavier in Framer than live (visual only, see Missing). Heading and paragraph styles not numerically compared.
- Spacing: each row, wrapper and card offset within 0.2 px of the digest boxes (boxes file 04-boxes.json)
- Colour: visual only. No numeric colour comparison
- Text wrapping: h2 2 lines, paragraph 7 lines, card titles 1 or 3 lines, all equal to the plan
- Overflow: none found
- Clipping: none found
- Placement: place-canvas run, no overlaps; template in Templates row
