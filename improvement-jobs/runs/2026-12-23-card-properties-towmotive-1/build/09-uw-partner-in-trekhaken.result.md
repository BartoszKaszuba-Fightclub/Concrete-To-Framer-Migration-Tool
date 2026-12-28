# Result 09: Uw partner in Trekhaken
Status: done
Started: 2026-12-23T14:59:00+01:00
Finished: 2026-12-23T15:08:00+01:00
Component: Uw partner in Trekhaken (RGKX7ZqIM)
Primary variant: N1Q0Vfg8m
Components:
- USP Item (TxyREil_G) folder Specials. Properties: Icon: image (TyQK36RsG), Title: string (HzlDZoOy5), Body: string (Xl7PrHD2B)
- Contact Button (ioT3Wisvj) folder Buttons. Properties: Label: string (VpArMzTt_)
- Uw partner in Trekhaken (RGKX7ZqIM) folder Templates. Properties: none
Last step: 7
Layers: 20 native, 0 code
Missing:
- SVGNode.svg rejects a variable reference. Icon is an image property drawn from the uploaded digest SVG markup.
- ComponentInstanceNode rejects link. Href https://towmotive.com/contact sits on Contact Button wrapping frame n-000583.
- Link: Neem contact op label "Neem contact op" destination value external https://towmotive.com/contact not inline
- cmp-085 is the wrapper around the four USP items, not a second USP look. No Cards component was made for it.
- USP Item internals keep n-000554 to n-000558. Instances 2 to 4 do not carry n-000561 to n-000579.
- n-000576 on the truck instance is 34px vs source 42.5px. The primary icon frame is 34px.
- Link: Contact Button href https://towmotive.com/contact
Plan: n-000581 padding 0px -> 64px 461.11px 0px 461.09px because the 64px spacer before the button cannot be a parent gap without also spacing the heading from the USPs
Checks:
- Height: 617 vs 617
- Typography: none
- Spacing: n-000559 height 79.59 vs 83.19; n-000566 height 55.59 vs 83.19; n-000576 truck 34 vs 42.5; n-000581 height 117.38 vs 53.38 (64px spacer as top padding)
- Colour: n-000542 fill source black plus radial-gradient(circle farthest-side at 0% 0%, rgb(33, 41, 53) 20%, rgba(0, 0, 0, 0)); built radial-gradient(100% 194.5% at 0% 0%, rgb(33, 41, 53) 20%, rgb(0, 0, 0) 100%)
- Text wrapping: none
- Overflow: none
- Clipping: none
