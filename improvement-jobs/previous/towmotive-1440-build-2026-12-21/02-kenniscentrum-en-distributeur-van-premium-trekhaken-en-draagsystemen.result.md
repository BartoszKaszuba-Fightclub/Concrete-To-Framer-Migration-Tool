# Result 02: Kenniscentrum en distributeur van premium trekhaken en draagsystemen
Status: done
Started: 2026-12-21 13:04 CET
Finished: 2026-12-21 13:13 CET
Component: Kenniscentrum en distributeur van premium trekhaken en draagsystemen (OTvwPYUke)
Primary variant: UJ5wLJ82n
Components:
- Portal Card (ZbTmowu0F) folder Cards
- Benefits Card (Z85W684AA) folder Cards
- Dark Card (mS4w3FgOM) folder Cards
- Primary Button (kw8S4QvYB) folder Buttons
- Kenniscentrum en distributeur van premium trekhaken en draagsystemen (OTvwPYUke) folder Templates
Last step: 7
Layers: 20 native, 0 code
Missing:
- n-000075 instance href cannot be set on ComponentInstanceNode. Label Account aanmaken keeps Primary Button href https://towmotive.com/account-aanmaken. Digest href https://towmotive.com/account-aanmaken external value, not inline.
- n-000088 instance href cannot be set on ComponentInstanceNode. Label Bekijk voordelen keeps Primary Button href https://towmotive.com/account-aanmaken. Digest href https://towmotive.com/voordelen-towmotive-portal external value, not inline.
- n-000095 instance href cannot be set on ComponentInstanceNode. Label Trekhaakcentrum keeps Primary Button href https://towmotive.com/account-aanmaken. Digest href https://www.trekhaakcentrum.nl/ external value, not inline.
- n-000102 instance href cannot be set on ComponentInstanceNode. Label trekhaken.nl keeps Primary Button href https://towmotive.com/account-aanmaken. Digest href https://trekhaken.nl/ external value, not inline.
- Dark Card Primary Button has no external-link icon. Sources n-000096 and n-000103 are 18x18 arrow-up-right-from-square. Nested cmp-034 and cmp-035 were not rebuilt.
Links:
- n-000075 label Account aanmaken, destination value, external, https://towmotive.com/account-aanmaken, not inline, href not applied on ComponentInstanceNode
- n-000088 label Bekijk voordelen, destination value, external, https://towmotive.com/voordelen-towmotive-portal, not inline, href not applied on ComponentInstanceNode
- n-000095 label Trekhaakcentrum, destination value, external, https://www.trekhaakcentrum.nl/, not inline, href not applied on ComponentInstanceNode
- n-000102 label trekhaken.nl, destination value, external, https://trekhaken.nl/, not inline, href not applied on ComponentInstanceNode
Plan: n-000058 height auto -> 0px because the measured box height is 0 and the hero image overflows that box
Plan: n-000059 left/top padding stack -> absolute left 956px top -160px because n-000058 height is 0 and the 364x365 image sits at section y -80
Plan: n-000069 and n-000089 height auto -> 39.59px because the measured h2 box includes the 12px margin under the 27.6px line
Plan: n-000055 ::before solid rgb(33, 41, 53) -> hidden, section fill radial-gradient(95% 110% at 0% 0%, rgb(33, 41, 53) 22%, rgb(0, 0, 0) 100%) because the screenshot crop shows a radial fade from the top-left
Checks:
- Height: 911.95 vs 911
- Typography: none. Heading Poppins 48px 700 55.2px white, tag h1. Zakelijk and Particulier Poppins 24px 700 27.6px white, tag h2
- Spacing: n-000069 and n-000089 height 40 vs 39.59. n-000088 width 234 vs 202.34. n-000095 width 234 vs 246.95. n-000102 width 234 vs 197.08. Cards sit 0.43px lower after the h2 box. Dark Card buttons stay 234px because Primary Button Desktop is 234px
- Colour: section fade at x 800 y 20 is rgb(17, 22, 28) vs source rgb(12, 15, 19). Card fills white and rgb(51, 51, 51). Button fill rgb(227, 6, 19). Heading white
- Text wrapping: none. Heading 3 lines. Zakelijk and Particulier 1. Portal body 1. Dark body 2 and 3. Benefits body 1. Checklist items 1. Button labels 1
- Overflow: n-000063 364x365 at y -80, same as the source. n-000058 overflow visible
- Clipping: n-000055 overflow hidden clips the top 80px of the hero circle, same as the source
Preview: https://enchanting-whoever-200188--azure-quartz-lz3omf18r.framer.app/agent-preview
