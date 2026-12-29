# Result 06: Deze nieuwe modellen hebben nu een trekhaak beschikbaar
Status: done
Started: 2026-12-29 13:24:24 CET
Finished: 2026-12-29 13:32:27 CET
Component: Deze nieuwe modellen hebben nu een trekhaak beschikbaar (lYQElqeuc), in Templates CNSS_GOsf
Primary variant: lYQElqeuc
Components:
- Chevron Button (a09T26jAc) folder Buttons GDUtv1iCY. Properties: Link (link, vzaZwaLXJ)
- Active Dot (MtVIcLX7D) folder Buttons. Properties: none
- Dot (c8cBirv94) folder Buttons. Properties: none
- Pill Button (X1VBBEqHx) folder Buttons. Properties: Label (string, hgd7kUD57), Link (link, PeSwPoE9x)
- Model Card (dildzCLkJ) folder Cards tgo7kxjjE. Properties: Title (string, TWhhegyIt), Link (link, rKLb2YiVd, drives the Arrow Button link). Arrow Button instance inside (NzmvMSbQV, Wait: brief 04, pOgpDnOCy)
Last step: 7
Layers: all native (0 code). Template instances: 8 Model Card, 2 Chevron Button (right one rotated 180 degrees), 1 Active Dot, 5 Dot, 1 Pill Button. Preview instance preview 06 (C9oGRrAIu) on /agent-preview, to be removed in assemble.
Branch: lqfdtppbp, no child branch was created.
Missing:
- Model Card image per occurrence: the image variable is exposed as no control by the API. All 8 cards show the T-Roc II photo. The 7 other photos (ID.Buzz, ID. Polo GTI, Nio ES9, Nio ES6, MG S9 PHEV, MG S6, Ebro S800) are not bound.
- Pill Button link (cmp-025): the source link is https://partnerportal.towmotive.com/login, while its label reads "Zie het volledige assortiment". Built as the source. Check whether the destination is correct.
- Model Card has no card-level link. The source has one link per card (the arrow). The brief's "link (card href)" drives the Arrow Button link instead, as in brief 04.
- Chevron Button: cmp-024 is the right glyph (fa-chevron-right). Built as one component (left glyph) and the right instance rotated 180 degrees. The source's disabled left-chevron grey state is not matched.
- Paragraph colour: the source render is grey; the digest token is rgb(33, 37, 41), which is what is built. Not changed.
- Typography: the Model Card title uses text/h5/poppins-28px-700-32px-0em-none (B84nn43kB). The digest token (typography.0004) names 28px 900 (GXxaE3MRP); the source render looks 700, so 700 was chosen. Check the token.
- Template heading: the digest gives text/h2/poppins-56px-700-64-4px-0em-none (YiSRIc7W7) for the h3 title; used as the digest says.
- Linter: "Text contrast" warning on the Model Card title (white over a white card background). The photo and gradient overlay sit behind the title, which the linter does not sample.
- Buttons folder also contains "Red Pill Button" (ltL8xfWcN), created by another worker in this run. Not touched by this worker.
Plan: n-000310 (Card title) width 1fr -> 245.33px because the source h5 box is 245.33px and wraps T-Roc II, ID.Buzz and Polo GTI to 2 lines.
Plan: n-000291 row and n-000297 paragraph use the plan widths. The pill wrapper frame (16px leading padding) is a wrapper because the instance cannot take padding.
Checks:
- Height: 923 vs 923 (Bounds 3867 to 4790). Difference 0.
- Typography: Card title text lines match source (2, 2, 2, 1, 1, 1, 1, 1). Title 4 lines, paragraph 6 lines, pill label 1 line.
- Spacing: none beyond the Plan lines above.
- Colour: paragraph colour differs (see Missing); other colours match the digest tokens.
- Text wrapping: none (see Typography).
- Overflow: Cards row overflows the carousel as in source; the section clips at 1440 (source section clip hidden).
- Clipping: Model Card clips to 16px radius.
