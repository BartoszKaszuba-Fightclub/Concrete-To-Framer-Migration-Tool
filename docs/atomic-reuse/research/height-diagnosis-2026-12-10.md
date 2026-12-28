# Height diagnosis, zeppelin-cat preview, 2026-12-10

Question: where do the Framer blocks lose height against the live page, mostly at 810 and 390 (measurement `Database/atomic/zeppelin-cat/measure-2026-12-10.json`)?

Answer: six causes explain every block difference at 1440, 810 and 390 to within about 1 px. The largest is not a layout rule. The substitute fonts (Barlow and Barlow Condensed for ZTypeVar and ZType-Cn) are 7 to 16 % narrower, so multi-line texts wrap into one line fewer at the same width, font size and line height. The second is the Button component in the preview, which is 6 to 14 px shorter than the live buttons. The layout rules from today's dom-to-spec change (flex mapping, dropped row and column wrappers, Fill/Fit/fixed sizing) reproduce gaps, padding and margins correctly in every paired layer, with two exceptions: a hidden-sibling spacer bug in the footer (−41 px) and a margin that a card component takes from its first instance (+40 to +64 px).

## Method

- Preview: `https://welcome-stories-826659--supple-grove-n1w3ai945.framer.app`, opened in Playwright with `openPreview` (`scripts/framer/preview.mjs`) at 1440, 810 and 390. No Framer project was opened and nothing was published.
- Pairing: inside the preview only the section instances carry a capture id (`n-000032 Section 1 …`). Inner layers carry the spec name (`s.n`, for example `container`, `h2`; set in `build-programs.mjs:74`). So the layers were paired by walking the spec in `programs/04…11` (the `const DATA` tree, children filtered by `r[w].visible`) next to the preview's named-layer tree, in order, checking that names match. A card instance was paired with the card spec from `03-cards.js`, shifting the capture ids by the instance's offset (for example n-000199 = n-000186 + 13). 4 swiper slides in Section 1 had no rendered counterpart (horizontal, no height effect). All other layers matched.
- Live values: the capture of the same width (`Database/digest/nesting/zeppelin-cat/<w>/default/structure.json`, `computed.json`, `layout.json`), with offsets measured from the block root.
- Scripts and full per-layer listings (temporary): `/private/tmp/claude-502/s/449920017115/scratchpad/collect2.mjs`, `pair.mjs`, `pair-1440.txt`, `pair-810.txt`, `pair-390.txt`.
- Note: the programs folder was regenerated at 11:04, one minute after the measurement (11:03). The names in the preview still matched the current specs everywhere.

## Causes, ranked by px explained

| # | Cause | 1440 | 810 | 390 | Where the rule lives | Proposed fix |
|---|---|---|---|---|---|---|
| 1 | Substitute font wraps one line fewer | S2 −29, S5 −28, S6 −28, Footer −26 | S1 −79, S2 −111, S3 −56, S4 −8, S5 −28, S6 −51 | S1 −28, S2 −108, S3 −28, S4 −65, S5 −28, S6 −28 | `capture-lib.mjs:70` (`FONT_MAP`), used by `token-map.mjs:100` | Upload ZType-Cn and ZTypeVar to Framer as custom fonts and map them 1:1. Interim option (dom-to-spec `layout()`, next to line 209): give multi-line text a fixed height equal to the captured height at each width |
| 2 | Button component shorter than live | Header −8, S2 −6, S6 −14, Footer −6 | S2 −18, S3 −6, S5 −6, S6 −14, Footer −6 | S2 −18, S3 −6, S5 −6, S6 −14, Footer −6 | Button program `build-programs.mjs:430-448` (`02-button.js`); variant pick `build-programs.mjs:90` | Re-run `02-button.js` and check its result (variants, `patched` count, Dark variant) before the section programs. Check that the section instances point to the patched "Primary Button" |
| 3 | Live margin inside the first card becomes padding of the card component, but the last live card has no margin | S2 +40 | S2 +64 | S2 +64 | Padding from children's inset `dom-to-spec.mjs:236-240`; component built from one instance `dom-to-spec.mjs:390-397` | Remove the margin-derived bottom padding from the card root and use it as the parent stack's gap (or a spacer between instances). The last card then gets nothing |
| 4 | Divider row with `opacity: 0` treated as hidden; its 41 px drop out | – | Footer −41 | Footer −41 | `visibleFn` `capture-lib.mjs:39-48` (opacity "0" = invisible); `dom-to-spec.mjs:185`, `:223`; spacer lookup `dom-to-spec.mjs:337-340` | Treat opacity 0 as in the flow (keep the layer with opacity 0, or a spacer of its height). Separately, let the spacer use the nearest previous visible sibling at that width (line 337 uses the immediate previous spec sibling, so the gap after a hidden sibling is lost) |
| 5 | Inline `b` + `strong` in one `p` split into two stacked text layers | S5 +4 | S5 +28 | S5 +28 | `isTextEl` `dom-to-spec.mjs:43-49`: `textOf` returns "" when the `p` has no own string content, so the `p` becomes a frame | In `isTextEl` use `deepText` for the emptiness check, so the paragraph stays one text layer (with bold runs) |
| 6 | Phone number text in the top bar: Framer text box 24.8 px (line height), live inline box 21 px | Header +0.8 | Header +3.8 | Header +3.8 | Synthetic text `dom-to-spec.mjs:84-88`, `:106-111` | Low priority. Set the text height to the captured box (21 px) or the line height to 21 px for this style |

## Per-block reconciliation

The measured difference (dH, Framer minus live) and the sum of the causes. Numbers in px.

| Width | Block | dH measured | Explained by |
|---|---|---|---|
| 1440 | Header | −7.2 | Button M 32 vs 44 (−12) shrinks the navbar from 60 to 52 (−8); phone text +0.8 |
| 1440 | Section 2 | +10.8 | Card 2: h2 2→1 lines and p 7→6 lines (−29.2 after the image minimum); card 3: +40 padding |
| 1440 | Section 5 | −27.7 | ccm-row: p n-000328 6→5 lines (−27.8). Losses in the media block (h2 4→3, p 7→6, button) are hidden by the 624 px image |
| 1440 | Section 6 | −41.7 | p n-000340 4→3 lines (−27.8); Button Dark shown as M, 32 vs 46 (−14) |
| 1440 | Footer | −32 | p n-000476 5→4 lines (−26); button (−6) |
| 810 | Section 1 | −78 | h2 n-000136 2→1 lines (−51.1); p n-000138 3→2 lines (−27.9) |
| 810 | Section 2 | −65.3 | Intro p 6→5 (−27.8); three cards p one line fewer (−83.4); three buttons (−18); last card +64 |
| 810 | Section 3 | −61.7 | p n-000241 4→3 and p n-000242 2→1 (−55.7); button (−6) |
| 810 | Section 4 | −8.1 | Slides stretch to the tallest. Tallest live slide (h2 2 lines) shrinks to 188; the others are 214.2 vs 222.3 |
| 810 | Section 5 | −1.8 | p n-000328 5→4 (−27.8); button (−6); split paragraph (+28); row gap 35 vs 32 (+3) |
| 810 | Section 6 | −65 | h2 n-000338 2→1 (−51.1); button Dark as M (−14) |
| 810 | Footer | −47 | Divider row n-000468 hidden (−41); button (−6) |
| 390 | Section 1 | −26.8 | p n-000138 5→4 (−27.8) |
| 390 | Section 2 | −61.9 | Card text one line fewer (−27.8, −52.5, −27.8); buttons (−18); last card +64 |
| 390 | Section 3 | −33.8 | p n-000242 3→2 (−27.9); button (−6) |
| 390 | Section 4 | −65 | h2 n-000255 3→2 (−37.3); slide h2 and p one line fewer (tallest slide −27.8) |
| 390 | Section 5 | −29.4 | p n-000310 10→9 (−27.8); button (−6); ccm-row +3.3 (split paragraph +28, p n-000328 −27.8) |
| 390 | Section 6 | −41.7 | p n-000340 6→5 (−27.8); button Dark as M (−14) |
| 390 | Footer | −47 | Divider row hidden (−41); button (−6). The 24 px bottom margin of the last link column moved from n-000530 to the footer's bottom padding (48→72), net 0 |

## Evidence per cause

### 1. Substitute font

Every text pair with a height difference has the same width, font size and line height (for example h2 n-000136 at 810: 672 px wide in both, 51.13/51.13 px, H1 Medium). Only the number of lines differs. Single-line texts show the width ratio of the fonts (Framer text width / live width):

- Barlow for ZTypeVar: 0.89 to 0.93 (footer nav "Duurzame oplossingen" 186/210, "Cookies" 52/56, Body Large 398/436)
- Barlow Condensed for ZType-Cn: 0.84 to 0.91 ("Voorraadactie" 300/356, Button Large 106/116)

The text styles map the fonts in `token-map.md` (for example "H1 Medium: Barlow Condensed 700 (source ZType-Cn 700)").

Comparison with the earlier build (`measure-2026-12-10-d.json`, 09:46): at 1440, S5 (−27) and S6 (−29) already showed this loss. At 810 and 390 the earlier build had S1 0 and S3 +1 where the font loss now shows. It is not known how the earlier build hid it, because no earlier copy of dom-to-spec.mjs exists. Guess: fixed text or frame heights, which the Fit sizing from layout.json now replaces with auto.

### 2. Button component

In the preview, the Button instance renders its variant root "L" with padding 6/14/6/14 and Geist 16/20 px (40 px tall), and "M" with padding 6 and Geist 14/14 (32 px). `02-button.js` sets L to "8px 20px" with "Button Large" (20/30 px, 46 px tall, as live), M to "10px 16px" with "Button Small", and creates a "Dark" variant. None of that is visible in the preview. Section 6 asks for variant "Dark" (`10-section-6.js`). Without a Dark id, `build-programs.mjs:90` sets no variant, so the instance shows the default M (32 vs 46 px). The earlier build (`-d`) had S6 at 1440 at −29 (font only) and the Header at +1, so the button regression is new since 09:46. Guess, not checked in Framer: `02-button.js` was not run or failed before the publish, or the sections reference another copy of the component.

### 3. Last card margin

Card wrapper n-000186 gets padding-bottom 40 (1440) or 64 (810, 390) from the card's margin-bottom (`plain()` keeps vertical insets, line 240). The component is built from the first instance, so all three instances get it. The live third card (n-000213) has margin 0, so it is 40 or 64 px taller in Framer.

### 4. Opacity-0 divider row

Capture at 810 and 390: row n-000468 has `opacity: 0`, height 41 (hr 1 px + margin-bottom 40). `visibleFn` marks it invisible, so Divider n-000470 gets `visible: false` at 810 and 390. In the container stack, the spacer before n-000471 looks for its previous spec sibling (the hidden Divider) among the visible kids, does not find it (`indexOf = −1`), and stays hidden. The 41 px between n-000348 and n-000471 are lost (live top 383, Framer 342). At 1440 the row is visible and correct.

### 5. Split paragraph

Capture n-000323 is a `p` whose `content` is empty and whose children are `b` and `strong`. The `p` becomes a frame with two text layers. In live, `strong` continues on the line of `b`. In Framer, `b` takes a line of its own (+27.9 px at 810 and 390).

## Side findings, no height effect

- Header logo n-000021 is 0 px wide at 1440: its parent n-000020 is Fit (`width: auto`), the image gets `width: 100%` (`dom-to-spec.mjs:201`), and the "Fit parent never gets a Fill child" rule (line 166) is skipped for images (line 164 returns early for `I`). Fix: give images in a Fit parent their px width.
- Section 4 slides do not stretch to equal height in Framer (188 vs 214 px at 810), so card backgrounds differ in height. Live slides stretch to the tallest.
- Section 2 at 1440: live card 3 is 360 px with its button pushed to the bottom (auto margin). Framer keeps the image at 320 px and the button directly under the text.
