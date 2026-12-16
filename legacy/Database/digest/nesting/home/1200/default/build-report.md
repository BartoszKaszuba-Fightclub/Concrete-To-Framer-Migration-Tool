# Build report
Project: Enchanting Whoever
Branch: plush-ridge (yx12hw3c9)
Page: Home
Breakpoint: 1200 x 8116
Custom code: none
Organisms: 11 of 11
Missing:
- 01 clip-01: alt-missing on the logo SVG. n-000043 overflow hidden was rejected on an SVGNode. n-000004 href https://towmotive.com/ was not set on the bar, because that link is already on the logo and a bar link would nest the child links.
- 02 Check marks n-000082 through n-000087 use fill #3AAA35. No colour style matches, so the SVG keeps the literal fill. The navy rectangle SVY25YaxO is solid color/rgba-33-41-53-1. The source crop falls off to black. The digest has no gradient, so the solid stayed.
- 03 Check icon fill #3AAA35 has no colour style. Painted as the markup literal on X_McAXu3X, i5Ha9zx2U, and YBTNzVl3u. n-000123 (oipLEO7d4): the wrapped second line starts under the text, not under the check icon.
- 04 overflow hidden was rejected on SVG nodes n-000148, n-000161, n-000174, n-000187, n-000200, and n-000213.
- 06 overflow hidden on SVGNode was rejected for n-000314, n-000328, n-000342, n-000356, n-000370, n-000384, n-000398, and n-000412. ::after content "prev" on n-000415 and "next" on n-000424 is not a url and has no painted fill, so it was not drawn.
- 08 Check icon fill #3AAA35 has no colour style. Painted as the markup literal on Mo2jFAL1j, yYt_yBdjC, and k8W14qtcj. n-000540 (y_zYygROH) and n-000541 (N7H5MIext): the wrapped second line starts under the text, not under the check icon.
- 11 n-000597, n-000609, n-000624, and n-000641 ::after are 1px lines with top auto and no transform, so they were not placed. The source crop shows one divider, drawn from n-000595 ::before.
- Assembly: band 05 is wrapped in KyrkJEF0F with color/rgba-248-248-248-1 (Yl5SYEHN0). The grey sits on unlisted ancestor n-000214 in clip-03, and component qItsVzgQj has no fill.
- Assembly: getRect against Bounds. 02 height 912 vs 911. 03 y 1006 vs 1005. 04 y 1796 vs 1795. 05 y 2968 vs 2967. 06 y 3868 vs 3867. 07 y 4791 vs 4790 and height 1000 vs 1001. 01, 08, 09, 10, 11, and the cookie box match. All deltas are 1px, so none was moved. Threshold is above 4px.
- Assembly: cookie logo pNSQrAVVz was 24px inside the 48px box and did not show on the black hero. Scaled once to 48px. The stored circle paint is black, so the disc still blends into the hero. The reshoot of WQLkyLRf1 shows white glyph pixels in the box. Not changed a second time. SVGNode fill null was rejected.
- Assembly: the source crop of band 06 shows a broken Chery Tiggo 8 image. The placed card shows the digest photo. The card frame, label, and arrow sit with the source. The component was not edited.
Scorecard:
| Metric | Status | Evidence |
| --- | --- | --- |
| M1 Total generation time | 80 min 46 s | run.md Prompt 2026-11-23T15:05:00+01:00 to Finished 2026-11-23T16:25:46+01:00 |
| M2 Native component percentage | met | 631 of 631 layers native (100%). Result files sum to 627 native and 0 code. Page adds WQLkyLRf1, KyrkJEF0F, lOSzPINC6, and pNSQrAVVz. Walk of the 11 components and the breakpoint found no code node. |
| M3 Font family | met | Checks Typography: none in all 11 result files. Styles in run.md are Poppins. |
| M4 Font size | met | Checks Typography: none in all 11 result files. |
| M5 Font weight | met | Checks Typography: none in all 11 result files. |
| M6 Line-height | met | Checks Typography: none in all 11 result files. |
| M7 Letter-spacing | met | Checks Typography: none in all 11 result files. |
| M8 Padding | met | Checks Spacing: none in the result files. 02 records a padding change so the pills match the crop, then Spacing: none. |
| M9 Margin | met | Checks Spacing: none in the result files. No margin mismatch is listed. |
| M10 Gap | met | Checks Spacing: none in the result files. 03 records the check-to-text gap as 13px from the crop. |
| M11 Text colour | met | Checks Colour: none, apart from icon fills. Text colour mismatches are not listed. |
| M12 Fill colour | not met | 02 result, Checks Colour: SVY25YaxO is solid color/rgba-33-41-53-1 while the source crop falls off to black. The digest has no gradient. Other result files say Colour: none. #3AAA35 icons use the markup literal because no colour style matches. |
| M13 Border colour | met | No border-colour mismatch in the result files. Checks Colour does not list one. |
| M14 Unintended overflow | met | Checks Overflow: none in all 11 result files. Assemble getRect: every band stays inside x 0 to 1200 and the breakpoint height 8116. |
| M15 Unintended clipping | met | Checks Clipping: none in all 11 result files. Breakpoint WQLkyLRf1 height is 8116px and band 11 ends at y 8116. |
| M16 Unintended overlap | met | Assemble getRect: flow bands abut. Overlay VTspakYQL is y 0 height 94, and band 02 starts at y 94. Cookie lOSzPINC6 sits on the hero at the stored box, which is the consent placement. |
| M17 Text wrapping | met | Checks Text wrapping: none in all 11 result files. 03 and 08 record that a wrapped line starts under the text, not under the check icon. Line counts match. |
| M18 Stacking | met | Assemble getRect on WQLkyLRf1. Flow order is 02 through 11. Measured y values are the Bounds y, or 1px lower where band 02 is 1px tall. Overlay and cookie are absolute. |
