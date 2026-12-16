# Build report
Project: Enchanting Whoever
Branch: Towmotive-sprint 4 (fd50g3anl)
Page: Home
Breakpoint: 1200 x 8116
Custom code: none
Organisms: 11 of 11
Missing:
- 01 clip-01: alt-missing on the logo SVG (n-000015). n-000043 overflow hidden was rejected on an SVGNode. n-000013, n-000016, and n-000041 gap 0px was rejected, and space-between is set. The published gaps match the source boxes.
- 02 The hero image n-000058 is absolute at left 0 top 0 with height 0px, and n-000059 is absolute at left 956px top -160px, because the measured image sits at page y 14 while the heading starts at y 174. n-000095 and n-000102 are horizontal pills. n-000069 and n-000089 minHeight is 39.59px. n-000055 is solid rgb(33, 41, 53) then black. The screenshot fades. The digest has no gradient.
- 04 overflow hidden was rejected on SVG nodes n-000148, n-000161, n-000174, n-000187, n-000200, and n-000213.
- 06 overflow hidden was rejected on SVG nodes n-000314, n-000328, n-000342, n-000356, n-000370, n-000384, n-000398, and n-000412. The live crop shows broken image placeholders. The placed cards show the digest photos. The component was left as built.
- 11 n-000597, n-000609, n-000624, and n-000641 ::after have top auto and no transform, so they were not placed. The source crop has one divider, from n-000595 ::before.
- Assembly: band 05 is wrapped in U9vZvGWek with color/rgba-248-248-248-1 (rJmnq_5pX). The grey sits on unlisted ancestor n-000214 in clip-03. Component root gWTOrS6Uv had fill #FFFFFF and covered the frame. That fill was cleared once. The published corner of n-000214 is rgb(248, 248, 248), and the logo cards are white on that grey.
- Assembly: page-boxes.json against Bounds. The largest y delta is 0.59px (band 08) and the largest height delta is 0.78px (band 07). Overlay 01 is y 0, height 93.97. Cookie SP5JSodzr is x 10, y 842, 48 by 48. Nothing above 4px was moved.
- Assembly: cookie logo RbDdlfhdL was 24px and sat on the black hero. Scaled once to 48px. The 48px picture has 196 white pixels on the black disc. The stored path fill stays #000.
- 03 n-000123: the second line starts beside the icon. The source line continues under the icon. Line counts match.
Scorecard:
| Metric | Status | Evidence |
| --- | --- | --- |
| M1 Total generation time | 41 min | run.md Prompt 2026-12-08 16:24 CET to Finished 2026-12-08 17:05 CET |
| M2 Native component percentage | met | 670 of 670 layers native (100%). Walk of the 11 components plus breakpoint WQLkyLRf1: 502 FrameNode, 115 RichTextNode, 38 SVGNode, 11 ComponentInstanceNode, 4 text pieces, 0 code. |
| M3 Font family | met | Checks Typography: none in all 11 result files. Styles in run.md are Poppins. |
| M4 Font size | met | Checks Typography: none in all 11 result files. |
| M5 Font weight | met | Checks Typography: none in all 11 result files. |
| M6 Line-height | met | Checks Typography: none in all 11 result files. |
| M7 Letter-spacing | met | Checks Typography: none in all 11 result files. |
| M8 Padding | met | Checks Spacing: none in the result files. 02 records a padding change so the pills match the crop, then Spacing: none. |
| M9 Margin | met | Checks Spacing: none in the result files. No margin mismatch is listed. |
| M10 Gap | met | Checks Spacing: none in the result files. 01 records that gap 0px was rejected and space-between matches the published gaps. |
| M11 Text colour | met | Checks Colour: none, apart from the hero ground in 02. Text colour mismatches are not listed. |
| M12 Fill colour | not met | 02 result, Checks Colour: n-000055 is solid rgb(33, 41, 53) then black while the screenshot fades. The digest has no gradient. Band 05 grey matches after the one fill clear: published corner rgb(248, 248, 248) on U9vZvGWek. |
| M13 Border colour | met | No border-colour mismatch in the result files. Checks Colour does not list one. |
| M14 Unintended overflow | met | Checks Overflow: none in all 11 result files. page-boxes.json: every band stays inside x 0 to 1200, and the page height is 8116. |
| M15 Unintended clipping | met | Checks Clipping: none in all 11 result files. Breakpoint WQLkyLRf1 height is 8116px. Band 11 ends at y 8115.36. |
| M16 Unintended overlap | met | page-boxes.json: flow bands abut within 0.01px. Overlay GLFgFDtNv is y 0 height 93.97, and band 02 starts at y 94. Cookie SP5JSodzr sits on the hero at the stored box. |
| M17 Text wrapping | not met | 03 result, Checks Text wrapping: n-000123 second line starts beside the icon. The source line continues under the icon. The other ten result files say Text wrapping: none. |
| M18 Stacking | met | page-boxes.json on the published Home page. Flow order is 02 through 11. Measured y values are the Bounds y within 1px. Overlay and cookie are absolute. |
