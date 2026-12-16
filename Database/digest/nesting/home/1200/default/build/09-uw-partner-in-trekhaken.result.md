# Result 09: Uw partner in Trekhaken
Status: done
Started: 2026-12-08 16:38 CET
Finished: 2026-12-08 16:50 CET
Component: Uw partner in Trekhaken (ztCw7tXxg)
Primary variant: ok75oD6nC
Last step: 7
Layers: 43 native, 0 code
Missing:
- none
Checks:
- Height: 617 vs 617
- Typography: none
- Spacing: none
- Colour: none
- Text wrapping: none
- Overflow: none
- Clipping: none
Plan:
- n-000549 textAlignment unset -> center because the screenshot crop shows the paragraph centred
- n-000542 fill color/rgba-0-0-0-1 plus radial-gradient(circle farthest-side at 0% 0%, rgb(33, 41, 53) 20%, rgba(0, 0, 0, 0)) -> radial-gradient(100% 194.5% at 0% 0%, rgb(33, 41, 53) 20%, rgb(0, 0, 0) 100%) because Framer keeps one fill and a transparent end paints white. Corner samples of the published 1200×617 band match the source crop within 1 RGB.
- n-000571 width 1fr -> auto because the published text wrapped to 2 lines; it is now 1 line at 200.03px
- n-000583 text width 1fr inside the wrapper -> auto because the plan width is hug and the screenshot shows a pill that fits the label
Link:
- Neem contact op, status value, kind external, href https://towmotive.com/contact, not an inline run, link.href on wrapping frame exYXVvT7M
Custom code: none
