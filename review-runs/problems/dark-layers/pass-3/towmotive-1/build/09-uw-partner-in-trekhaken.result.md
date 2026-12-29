# Result 09: Uw partner in Trekhaken
Status: done
Started: 2026-12-29 13:09 CET
Finished: 2026-12-29 13:14 CET
Component: Uw partner in Trekhaken (qs80PnnWP) folder Templates
Primary variant: tZidVF5TK (Section n-000542)
Components:
- Red Pill Button (lSxURTkf_) folder Buttons. Properties: Label (string, cA2j2wk22), Link (link, UPJa7nIUm)
- Partner Card (d5atpHp38) folder Cards. Properties: Title (string, unvzhR6fk), Text (string, iALmojswX)
Last step: 7
Layers: 19 native, 0 code
Missing:
- Partner Card icon: SVGNode.svg is not bindable, so the icon is not a property. All four card instances show the wrench of card 087 (default markup in scratch). Cards 088 to 090 need their own icons. Their markup is in the scratch folder as cmp-088-svg.svg, cmp-089-svg.svg and cmp-090-svg.svg.
- Partner Card link: cards 087 to 090 have no href in the digest (links list only the button). The card instances carry no link.
- Preview page instance "preview 09" (WzC_vjibY) is on /agent-preview. Assemble deletes it with the page.
Plan: n-000542 spacer 64px before n-000581 -> leading padding 64px on n-000581 (padding 64px 461.11px 0px 461.09px) because a parent gap of 64px would add a second 64px between content and cards, which already have 64px bottom padding (measured: content bottom 6900.98, controls top 7048.17).
Checks:
- Height: 617 vs 616.98 (diff 0.02)
- Typography: none (paragraph n-000549 opacity 0.6 set after the first compare)
- Spacing: none
- Colour: none
- Text wrapping: none (title 1 line, paragraph 2 lines, card 087 title 2 lines and text 1 line, card 088 title 1 line and text 2 lines)
- Overflow: none
- Clipping: none
Branch: um6tvr76u, no child branch. Preview: https://enchanting-whoever-200188--2026-12-29-1304-towmotive--um6tvr76u.framer.app
