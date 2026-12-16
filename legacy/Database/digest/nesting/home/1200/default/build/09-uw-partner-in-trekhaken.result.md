# Result 09: Uw partner in Trekhaken
Status: done
Started: 2026-11-23 15:56:44 CET
Finished: 2026-11-23 16:12:38 CET
Component: Uw partner in Trekhaken (XRkgKUOxn)
Primary variant: bcLbcIjnB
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
- n-000549 textAlignment unset -> center because the screenshot crop shows the second line centred
- n-000542 fill radial-gradient(circle farthest-side at 0% 0%, rgb(33, 41, 53) 20%, rgba(0, 0, 0, 0)) over rgb(0, 0, 0) -> radial-gradient(100% 194.5% at 0% 0%, rgb(33, 41, 53) 20%, rgb(0, 0, 0) 100%) because Framer keeps one fill and rewrote the first gradient to a 50% by 50% ellipse with a transparent end, which left the band white. Corner samples of the 1200×617 screenshot now match the source crop within 1 RGB.
Link:
- Neem contact op, status value, kind external, href https://towmotive.com/contact, not an inline run, link.href on wrapping frame D8D_mJyXh
