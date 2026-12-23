# Result 09: Uw partner in Trekhaken
Status: done
Started: 2026-12-22T15:10:00+01:00
Finished: 2026-12-22T15:17:27+01:00
Component: Uw partner in Trekhaken (dl_vDQxCE)
Primary variant: kUTV2GP59
Components:
- USP Item (w6JQ3eIRE) folder Specials
- Uw partner in Trekhaken (dl_vDQxCE) folder Templates
Last step: 7
Layers: 27 native, 0 code
Missing:
- n-000583 link.href https://towmotive.com/contact rejected: Cannot apply `link` to `ComponentInstanceNode`. Primary Button keeps https://towmotive.com/account-aanmaken.
- Link: Neem contact op label "Neem contact op" destination value external https://towmotive.com/contact not inline
- USP Item internals keep n-000553 to n-000558. Instances 2 to 4 do not carry n-000561 to n-000579.
- n-000583 width 234px vs source 209.8px. Primary Button primary is 234px (brief 01).
- n-000555 on the truck instance is 34px vs source 42.5px. Width auto kept the primary wrench size.
Plan: n-000580 padding 0px -> 64px 0px 0px 0px because the 64px spacer before the button cannot be a parent gap without also spacing the heading from the USPs
Checks:
- Height: 617 vs 617
- Typography: none
- Spacing: n-000580 padding 0 vs 64px top (spacer); n-000580 height 117.38 vs 53.38; n-000583 width 234 vs 209.8; n-000555 truck 34 vs 42.5; n-000556 truck instance x 1073 vs 1081.5
- Colour: n-000542 fill source black plus radial-gradient(circle farthest-side at 0% 0%, rgb(33, 41, 53) 20%, rgba(0, 0, 0, 0)); built radial-gradient(50% 50% at 0% 0%, rgb(33, 41, 53) 20%, rgb(0, 0, 0) 100%)
- Text wrapping: none
- Overflow: none
- Clipping: none
