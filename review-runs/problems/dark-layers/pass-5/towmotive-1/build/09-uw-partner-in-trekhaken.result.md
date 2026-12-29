# Result 09: Uw partner in Trekhaken
Status: done
Started: 2026-12-29 18:09 CET
Finished: 2026-12-29 18:13 CET
Component: Uw partner in Trekhaken (OztqOy8_8), folder Templates
Primary variant: OztqOy8_8 (variant option "Section n-000542", root frame FUSsA4yRn)
Components:
- Red Pill Button (yIzbU3FPf) folder Buttons. Properties: Label (string, outAm6kVt, default "Neem contact op"), Link (link, GHwQSjqUZ, no default; the instance sets https://towmotive.com/contact). Reference yIzbU3FPf in Buttons: entity-ref-yIzbU3FPf.
- Partner Card (ZfxrUr74f) folder Cards. Properties: title (string, LE8wQ2n_5), text (string, aQzR4rPk1), icon (responsiveimage, pGkCXrOr3, default the wrench SVG). Reference entity-ref-ZfxrUr74f.
Last step: 7
Layers: 20 native, 0 code
Plan: n-000542 spacers 64px before n-000581 -> set as the top padding of Controls n-000581 (64px 461.11px 0px 461.09px), not as the parent gap, because a parent gap of 64px would also add 64px between Content and Cards.
Plan: n-000549 paragraph has no text-align in the plan -> set textAlignment center, because the screenshot crop shows it centred.
Missing:
- Partner Card link property: the four card digests (cmp-087 to cmp-090) have no link and no anchor, so no link property was made on the card.
- Partner Card icon: built as an image property (responsiveimage) with the SVG file uploaded for each card (currentColor replaced by #e30613, the typography colour), not as an inline SVG node. Four files on framerusercontent.com: wrench, key, barcode, truck (instance values set per card).
- cmp-090 truck icon measures 42.5px wide in the source; the component's icon box is fixed at 34px. Its text sits at x 1073 against 1081.5 and is 201px wide against 192.5.
- Partner Card body text alignment: the plan says read it from the crop. Left is used, and the compare shows it matches.
- Red Pill Button: letterSpacing 0em is rejected while a text style preset is set; the preset's own letter spacing is used.
- Red Pill Button text style: yYQ4sZNXe is used for text/link/poppins-18px-600-27px-0em-none. A second style with the same name (-2 suffix) exists; its colour was not checked.
- Partner Card linter: "component variants should have an opaque background" (the card's outer fill is none, as the brief asks). Accepted.
- Framer programs must use api.tree (the notes say tree). Recorded for later workers.
Checks:
- Height: 617 vs 616.98 (Bounds 6581 to 7198). Preview 09 measured 1440 x 617 on the branch preview.
- Typography: none (title 56px/700 h2 style, paragraph 17.008px/400 with opacity 0.6, card title 24px/700, card body 16px/400, button 18px/600 all match the compare).
- Spacing: cmp-090 card text, 8.5px left shift (icon box 34px against the 42.5px truck icon). The card boxes cmp-088 to cmp-090 are content-sized (79.59, 55.59, 83.19) against 83.19 in the source; nothing is painted on the card, so no visible difference.
- Colour: none (section gradient, text white, fill krf5uSm79, border krf5uSm79 match the compare).
- Text wrapping: none (line counts match: title 1, paragraph 2, card titles 2/1/1/2, card bodies 1/2/1/1, button label 1).
- Overflow: Cards n-000550 is 1108px with its 1132px row centred and overflow visible, as the plan says. Nothing else.
- Clipping: none.
Child branch: none. Framer did not report a branchChange.
Preview: https://enchanting-whoever-200188--2026-12-29-1802-towmotive--ndv80qn02.framer.app (branch preview, publish version c55f7f107). Preview page TwbFQTt5Y holds one instance, "preview 09" (g9b0KKyFE). Assemble removes it.
