# Result 02: Voorraadactie
Status: done
Started: 15:57
Finished: 16:04
Component: Voorraadactie (gUz_GofPW), in Templates (sev3Pg8uR)
Primary variant: I4ERappJC
Components:
- Yellow Button (LPOBd5LXU) folder Buttons. Properties: Label (string, LFeuQj6Zr), Link (link, l8l1piOnP)
- Outline Icon Button (hOjcpGnba) folder Buttons. Properties: Link (link, X2Afm1t4u); icon literal (chevron left), no svg property, see Missing
- Outline Icon Button (next icon) (yCZZ5USQ0) folder Buttons. Properties: Link (link, X2Afm1t4u); icon literal (chevron right), see Missing
- Carousel Card (DpTNPULPq) folder Cards. Properties: Image (image, mDQ9x5qQq), Title (string, L7xeNe8gW), Text (string, oupi4WHNq), Button label (string, ahXxt_YyP), Link (link, Qk3f7o_xr)
Last step: 7
Layers: 21 native, 0 code (plus 8 component instances: 5 Carousel Card, 2 Outline Icon Button, 1 Yellow Button in Carousel Card)
Preview: instance VsVst1w5i "preview 02" on /agent-preview (gZCy59Ww8). Last publish of the branch preview: ed4c24229, measured on it (boxes in the scratch folder).
Branch: kxfnef43y, no child branch.
Missing:
- Font weight: ZType-Cn and ZTypeVar have only weight 400 here. Yellow Button label (cmp-002..006, weight 758) and Carousel Card title (cmp-038 668, cmp-039..042 700) read 400.
- Outline Icon Button icon: no svg variable type in this project. Each Outline component carries one literal chevron. The next arrow (n-000391, cmp-008) uses the second component "Outline Icon Button (next icon)". Merge them when an svg property exists.
- Card title tag: all Carousel Card titles are h2. The digest has h1 on Voorraadactie (n-000314 in cmp-038).
- Yellow Button label tag span (n-000318) is not settable on RichTextNode; it stays p.
- Filter brightness(0.4) on the cards 2 to 5 (n-000319, n-000335, n-000351, n-000367) is not drawn.
- Link variables have no default value. Set per instance on the five cards and on the Yellow Button in the component.
- Image variable has no default value in Carousel Card. Set per instance.
- Header strip above the band in the capture (y 0 to about 110) is site navigation, outside this template, not built.
- Card 5 text (n-000379) wraps to 5 lines, source 4. Width 634 px: cards 2 to 4 match, card 5 does not. 635 px and 637 px wrap card 2 to 3 lines.
- Carousel Card variant linter warning: no opaque fill (the source card has a transparent fill).
Plan:
- Plan: n-000313 padding 358.11px 504.69px 40px 40px -> 0px 40px 40px 40px, distribution end, because all five cards sit bottom-anchored in the capture (button bottom 748, card bottom 788, plus 40 px).
- Plan: n-000318 width 1fr -> auto, because inside a hugging button 1fr measured 10 px wide.
- Plan: n-000315 width auto -> 634px, because a single hug wraps the source paragraphs differently in Framer (see Missing).
- Plan: n-000388 height auto -> 40px, because the source box is 40 px and its child reaches 1 px outside it.
- Plan: n-000385 spacers 48px and 8px -> leading padding 48px on a Controls wrapper (n-000385) with gap 8px, because an instance cannot take a padding.
Checks:
- Height: 1020 vs 1020 (0 px)
- Typography: n-000314 (weight 668 and 700 -> 400), n-000318 and n-000316 (weight 758 -> 400), field fontWeight, all font families and sizes match
- Spacing: n-000316 width 169 vs 183 and n-000318 129 vs 143, follow from the weight gap; positions of cards and rows match within 1 px
- Colour: none
- Text wrapping: n-000379 (5 lines vs 4). Card 5 title n-000378 y 434 vs 462 (28 px, follows from it)
- Overflow: none
- Clipping: none beyond the card clip (n-000304)
