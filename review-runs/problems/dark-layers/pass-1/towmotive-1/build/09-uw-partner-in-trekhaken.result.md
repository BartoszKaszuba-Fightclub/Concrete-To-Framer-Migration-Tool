# Result 09: Uw partner in Trekhaken
Status: done
Started: 2026-12-28 15:56:32 CET
Finished: 2026-12-28 16:00:52 CET
Component: Uw partner in Trekhaken (hn1leWkYj), folder Templates
Primary variant: hn1leWkYj
Components:
- Red Button (hnOmyHPjD) folder Buttons. Properties: Label (string, UmSDIE7yd), Link (link, VcJiy9gbJ)
- Partner Card (tGkiHLpzM) folder Cards. Properties: Icon (image, b5p2GD44a), Title (string, v2eM5hRj3), Text (string, QSNvmaRQj)
Branch: utza7ip51 (2026-12-28-1551-towmotive-1). No child branch was created. Nothing published except the branch preview: https://enchanting-whoever-200188--2026-12-28-1551-towmotive--utza7ip51.framer.app/agent-preview
Preview instance: preview 09 (WdUWiOQzc) on page jaK89r1GB, width 1440
Last step: 7
Layers: 20 native, 0 code
Plan: n-000556 height auto -> 83.19px because the source stretches the card text column to the row height and the screenshot shows its text at the top of the card; the Partner Card text column is set to 83.19px. Card instances height auto -> 83.19px for the same reason.
Missing:
- Section background radial-gradient (n-000542, rgb(33,41,53) at 0% 0% fading to transparent) is not drawn. The section has only its colour style color/rgba-0-0-0-1. No Framer style exists for the gradient.
- Partner Card icon (n-000555, n-000562, n-000569, n-000576): svg markup is not a Framer property, so the icon is an image variable. Each card's icon is an uploaded SVG asset with fill #e30613 (the value of color/rgba-227-6-19-1), not an inline SVG node.
- Partner Card link: the four card occurrences have no link in the digests (links: []), so no link property was built on the card. The brief listed one.
- Partner Card border: the brief names border color/rgba-255-255-255-1, but the digest has border width 0px on every side (border.0002). No border is drawn.
- Title font: the brief names text/body/poppins-16px-400-24px-0em-none for the card look. The card title run uses text/h2/poppins-24px-700-27-6px-0em-none (DS7Z0ULog) and is set to that style.
Checks:
- Height: 616.81 vs 617 (diff 0.19, within 4 px)
- Typography: none differ from the run styles (line counts: title 1, paragraph 2, card titles 2/1/1/2, card texts 1/2/1/1, button label 1)
- Spacing: none beyond 0.1 px (icon columns and text columns match the source within 0.1 px)
- Colour: none (paragraph opacity 0.6 is set; button fill, border and text colours match)
- Text wrapping: none
- Overflow: Cards n-000551 (1132 px) is wider than its parent Cards n-000550 (1108 px), as in the source (n-000550 note). Clipping stays visible (effects empty).
- Clipping: none
Notes: the linter reports a horizontal spacing warning (-33.5) on the Partner Card root and a contrast warning on the title and text, both on the transparent card component. The measured boxes show no overlap and the text is white on the black section, so both were not changed.
