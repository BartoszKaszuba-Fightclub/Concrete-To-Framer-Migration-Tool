# Result 02: Kenniscentrum en distributeur van premium trekhaken en draagsystemen
Status: done
Started: 2026-11-23 15:30:08 CET
Finished: 2026-11-23 15:49:52 CET
Component: Kenniscentrum en distributeur van premium trekhaken en draagsystemen (C7G_C0V2R)
Primary variant: A_afHX7yv
Last step: 7
Layers: 68 native, 0 code
Missing:
- Check marks (n-000082 through n-000087) use fill #3AAA35. No colour style matches that value, so the SVG keeps the literal fill and stroke.
Links:
- Account aanmaken, status value, kind external, href https://towmotive.com/account-aanmaken, on the wrapping frame, not an inline run
- Bekijk voordelen, status value, kind external, href https://towmotive.com/voordelen-towmotive-portal, on the wrapping frame, not an inline run
- Trekhaakcentrum, status value, kind external, href https://www.trekhaakcentrum.nl/, on the wrapping frame, not an inline run
- trekhaken.nl, status value, kind external, href https://trekhaken.nl/, on the wrapping frame, not an inline run
Checks:
- Height: 912 vs 911
- Typography: none
- Spacing: none
- Colour: SVY25YaxO is the solid navy rectangle from the ::before (color/rgba-33-41-53-1). The source crop falls off smoothly to black. The digest has no gradient, so the solid stayed.
- Text wrapping: none
- Overflow: none
- Clipping: none
Plan:
- n-000058 height auto -> 0px, and n-000059 absolute left 956px top -160px, because the measured slot is 0px tall and the photo's margin-top -160px pulls it out of the flow. The 956px is the photo's x offset from n-000057.
- n-000065 width 1fr -> 930px because at 1fr the heading wrapped to 2 lines. The source crop is 3 lines, and at 930px the line ends match the crop (907, 611, 439).
- n-000069 and n-000089 height auto -> 40px because the measured heading box is 39.59px. With that, the component height is 912px against the bounds height 911px.
- n-000095 and n-000102 padding 17.68px 26px 17.7px 202.95px and 17.69px 26px 17.69px 153.08px -> 13.2px 26px, horizontal stack, gap 12px, because the plan padding was only the icon's space. The screenshot shows the label and the icon in one hugging pill, with the same padding as the other red buttons.
