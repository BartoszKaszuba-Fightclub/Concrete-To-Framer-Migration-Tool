# Result 03: Machines die het verschil maken
Status: done
Started: 2026-12-29 13:26 CET
Finished: 2026-12-29 13:46 CET
Component: Machines die het verschil maken (zQvRxBuBq), folder Templates (ug21VxDbO)
Primary variant: LOalrksvl (Section)
Components:
- Machine Card (dpQdm2hqh) folder Cards (w9wvvjV_e). Properties: Title (pwGveCflq: string), Description (AHVwIu5UC: string), Image (f4rCsOubd: image), Link (Odt4_ONky: link), Button label (QtXvUWe6K: string)
- Button CTA (ajursLMCT) placed inside Machine Card, owner brief 02 (done). Label bound to Button label. Link control unset: the card's Link wrapper carries the href.
Last step: 7
Layers: native count not taken, 0 code
Missing:
- Title and h2 weight: source 700, built 400 (Framer weight limit, same as brief 02). Affected: Title n-000398 (h2), Text n-000409 x3.
- Button label text weight: source 758, built 400 (inherited from Button CTA, brief 02).
- Card 2 (Wielladers) description n-000422/n-000410 wraps to 3 lines in Framer, source 2. Content grows to 477.94px, so its Link n-000411 sits at y 615.98 to 661.98 against the card bottom at 658, and the card's clip cuts the button 4px short. Not fixed: textWrap balance was tried and had no effect, and reverted. Fix needs a text width or typography change outside this component.
- Card title and description text: colour matched to color/rgba-254-254-254-1 (q9TF0wGUi), same as the source text.
- Image link: the Link n-000411 wrapper is a frame in addition to the plan's instance, because Framer rejects link on a component instance. Button instance sits inside it.
Plan: n-000402 instance 372 -> slot 372 with 12px inset holding the 348 card, because the painted card sits 12px in from the instance box (cmp-045 n-000403 x174 inside n-000402 x162)
Plan: n-000395 height 658 -> component height 818 by bottom padding 160, because Bounds y 1020 to 1838 and the last card ends at 1678
Plan: Section fill color/rgba-11-11-11-1 (veZvB5RDc) from n-000294, the visible band colour, because the build root has no fill and the h2 needs a dark ground
Checks:
- Height: 818.05 vs 818 (preview 03, boxes file /tmp/claude-1000/s/515602139429/scratchpad/builds/p3-zeppelin-cat-2/w03/03-boxes.json)
- Typography: n-000398 weight 700 vs 400; n-000409 weight 700 vs 400 (all three cards); button label weight 758 vs 400 (inherited)
- Spacing: all card and title positions within 0.1px of source, except card 2 description (see Missing)
- Colour: none (text, section fill and gradient match)
- Text wrapping: n-000410 card 2 (3 lines vs 2)
- Overflow: none
- Clipping: card 2 Link n-000411 bottom cut 4px by Card clip (see Missing)
Preview: https://enchanting-whoever-200188--2026-12-29-1320-zeppelin-c-uyat86p35.framer.app/agent-preview
