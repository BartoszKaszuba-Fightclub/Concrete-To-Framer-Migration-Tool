# dark-layers

On the websites, a dark layer lies over a photo or a background, so that white text on it is easy to read. In the builds this layer is missing, or it is one solid colour, so the text is hard to read and the section looks different.

<!-- list:start -->
_Written by the review scripts. Do not type in this block._

Find: `box, gradient` or `box, see-through, on a picture`. Measures: Box is there, Fill, Opacity and brightness.

5 spots. A spot is one part in one section, with all its copies.

| Spot | Section | Part | Copies | In the record | pass-2 |
| --- | --- | --- | --- | --- | --- |
| towmotive-04-1 | 04 "Alle TowMotive producten" | background behind "Trekhaken" | 6 | both builds: missing | all 3 builds: right |
| towmotive-06-1 | 06 "Deze nieuwe modellen hebben nu een trekhaak beschikbaar" | box of the card "Volkswagen T-Roc II" | 4 | build 1: Opacity and brightness 100 % (website 40 %); build 2: missing | all 3 builds: Fill #000000 (website linear 0°: #000000 10 % to #000000 (0 % opacity) 100 %) |
| towmotive-09-1 | 09 "Uw partner in Trekhaken" | box of the group "Uw partner in Trekhaken" | 1 | both builds: Fill #000000 (website radial, circle farthest-side at 0% 0%: #212935 20 % to #000000 (0 % opacity) 100 %, on #000000) | all 3 builds: right |
| zeppelin-cat-02-1 | 02 "Voorraadactie" | box of the card "VOORRAADACTIE" | 2 | not built | build 1: in 1 of 2 copies: Opacity and brightness 100 %, brightness 100 % (website 100 %, brightness 40 %); build 2: in 1 of 2 copies: Opacity and brightness 100 %, brightness 100 % (website 100 %, brightness 40 %); build 3: in 1 of 2 copies: Fill #ffffff (website linear 0°: #000000 0 % to #000000 (12 % opacity) 50 % to #000000 (6 % opacity) 100 %), Opacity and brightness 100 %, brightness 100 % (website 100 %, brightness 40 %) |
| zeppelin-cat-03-1 | 03 "Machines die het verschil maken" | gradient background behind "Graafmachines" | 3 | build 1: Fill #ffffff (website linear 180°: #000000 (0 % opacity) 0 % to #000000 (53 % opacity) 50 % to #000000 (70 % opacity) 100 %); build 2: missing | build 1: Fill linear 0°: #000000 0 % to #000000 (12 % opacity) 50 % to #000000 (6 % opacity) 100 % (website linear 180°: #000000 (0 % opacity) 0 % to #000000 (53 % opacity) 50 % to #000000 (70 % opacity) 100 %); build 2: right; build 3: Fill #ffffff (website linear 180°: #000000 (0 % opacity) 0 % to #000000 (53 % opacity) 50 % to #000000 (70 % opacity) 100 %) |

Not on the list, but wrong in the same measures in every build of the record: towmotive 09: TowMotive is uw partner voor alles ro...; zeppelin-cat 06: icon 56 x 56 next to "Officiële CAT dealer van Nederland"; zeppelin-cat 06: icon 56 x 56 next to "100 jaar ervaring"; zeppelin-cat 06: icon 56 x 56 next to "24/7 service & support"; zeppelin-cat 06: icon 56 x 56 next to "Advies op maat".

Also still wrong at these spots, in other measures: towmotive-04-1: Corner radius; towmotive-06-1: Size, Corner radius; towmotive-09-1: Colour style, Layer name; zeppelin-cat-02-1: Colour style; zeppelin-cat-03-1: Size, Corner radius, Overflow, Colour style.

| Test | Cause | Repairs | Verdict | Right in every new build |
| --- | --- | --- | --- | --- |
| pass-1 | A | towmotive-04-1, towmotive-06-1 | HELPS | towmotive-04-1 |
| pass-2 | B | towmotive-09-1, zeppelin-cat-03-1 | HELPS | towmotive-04-1, towmotive-09-1 |

What the builders' files say about the spots that are not right in the record:
- towmotive-04-1, build 1: the notes do not name this layer; no layout plan names it.
- towmotive-04-1, build 2: the notes do not name this layer; no layout plan names it.
- towmotive-06-1, build 1: the notes say "Model Card gradient: the ::before of n-000302 (linear-gradient 0deg, black 10% to transparent) is drawn as an overlay frame 349.33 x 320 above the photo."; no layout plan names it.
- towmotive-06-1, build 2: the notes do not name this layer; no layout plan names it.
- towmotive-09-1, build 1: the notes do not name this layer; the layout plan names this layer.
- towmotive-09-1, build 2: the notes say "Section n-000542: source background is a radial gradient over black. Built as the black colour token only (color/rgba-0-0-0-1). The gradient is not built."; the layout plan names this layer.
- zeppelin-cat-03-1, build 1: the notes say "Machine Card content n-000408: source background-image linear-gradient(rgba(0,0,0,0) → rgba(0,0,0,0.525) → rgba(0,0,0,0.7)) is not set. The tree API has no gradient fill, so the photos are lighter than the source and th…" and "Plan: n-000408 padding 260.22px top -> content bottom-anchored (height 450px, distribution end, padding 0 32px 24px) because card 2 has a 3-line body; the source keeps the button 24px above the card bottom and moves the…"; the layout plan names this layer.
- zeppelin-cat-03-1, build 2: the notes say "Machine Card: the digest has no link on the card itself (n-000402, n-000403, n-000408). The brief's "card link" property is not made. Only the button link varies." and "Machine Card: the overlay gradient linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.525), rgba(0,0,0,0.7)) on n-000408 is not built. Framer's fill takes only a solid colour or an asset here. The photo is shown without the da…"; the layout plan names this layer.

What the builders' files say about the spots that are not right in pass-2:
- towmotive-06-1, build 1: the notes do not name this layer; no layout plan names it.
- towmotive-06-1, build 2: the notes do not name this layer; they name its component: "Clipping: none (Section n-000284 and Controls n-000417 clip, as the source)"; no layout plan names it.
- towmotive-06-1, build 3: the notes do not name this layer; they name its component: "n-000284 spacers: 72px before n-000298 and 16px before n-000427 differ, so each is leading padding of its child. The 72px is the Carousel's top padding (Carousel box 436 px instead of 364 px; cards at y 409.63, source 4…"; no layout plan names it.
- zeppelin-cat-02-1, build 1: the notes do not name this layer; they name its component: "Band background: colour style Ui_AvPfWX (rgb 11,11,11) applied to the template root, from n-000294."; the layout plan names this layer.
- zeppelin-cat-02-1, build 2: the notes do not name this layer; the layout plan names this layer.
- zeppelin-cat-02-1, build 3: the notes say "Card radius: the digest gives 16px on the card wrapper (n-000304, n-000313). The brief's look says 0px. Used 16px, per the node."; the layout plan names this layer.
- zeppelin-cat-03-1, build 1: the notes do not name this layer; they name its component: "Band background rgb(11,11,11) (colour style Ui_AvPfWX) is not on the template. It comes from section n-000294, outside build root n-000395. The assembly phase must place it on the band. Until then the linter reports low…"; no layout plan names it.
- zeppelin-cat-03-1, build 3: the notes do not name this layer; they name its component: "Colour: root fill RRJGnIGWj (colour.0001, rgb 11,11,11) matches section n-000294; text colour T2NQ3bPAm (rgb 254,254,254) matches both texts"; no layout plan names it.
<!-- list:end -->

## Causes

| Cause | Spots | Suspected cause | Evidence |
| --- | --- | --- | --- |
| A | towmotive-04-1 | The layout plan is the list of layers that a builder makes, and it has no entry for a layer that the browser adds to an element (`::before`, `::after`). So most builders never see it. | The script that makes the plan reads these layers in one line only (`scripts/digest/layout-plan.mjs:299`), and only to skip an empty element. The builder of towmotive build 2, section 04, wrote "No overlay appears in cmp-039" (line 17 of the notes). But the layer is in that file. |
| B | towmotive-09-1 | No build skill says how a CSS gradient goes in the `fill` of a frame. So a builder leaves it out, or copies it as it is. A CSS gradient without a direction runs down (180deg), but Framer reads it as up (0deg). | zeppelin-cat 03, pass 1: both builders sent `linear-gradient(rgba(0, 0, 0, 0), ...)`, without a direction. Framer gave `linear-gradient(0deg, ...)` back to the builder of build 1, and the review measured 0deg in both builds. towmotive 09, build 1: "No Framer style exists for the gradient". |
| C | towmotive-06-1, zeppelin-cat-03-1 | Cards of two sections become one component, because a layer over the photo does not count as a part of the look. So the second section gets the layer of the first one. | `.cursor/SKILLS/BUILDER/BUILDER.md:60`: "Look is the fill, the text colour, the border, the radius, and the font." The setup agent reads that look from the outer box of a card, and that box paints nothing. towmotive 06 waits for the card of 04 in all five builds of pass 1 and 2, and shows its solid layer. zeppelin-cat 03 waits for the card of 02 in builds 1 and 3 of pass 2, and is wrong. In build 2 it has a card of its own (line 8 of its brief), and is right. |
| D | zeppelin-cat-02-1 | The website makes four of the five cards darker with the filter `brightness(0.4)`. No build skill or plan names a filter. | The builder of pass 1, build 1, wrote "Filter brightness(0.4) on the cards 2 to 5 [...] is not drawn". Framer has a setting `brightness` for a layer: it stands in the Framer documentation that the builders loaded. The gradient of this card is right in both builds. |

## What was learned

Found on 28 December 2026, before the first pass:

- Four builders made the cards of towmotive 04 and 06 for the record. One of them looked at `pseudos` in the digest, and only that one built the layer (build 1, section 06). It did not set the opacity of 40 %. The other three never saw the layer. One of these three had read the rule for it, in `.cursor/SKILLS/BUILDER/SVG.md`, step 4.
- Cause A, where the layer gets lost: `.cursor/SKILLS/BUILDER/TEMPLATE.md`, step 3, says "The layer list is every plan entry that is not `skip`". The digest holds the layer: `cmp-039.json`, element n-000137, under `pseudos`.
- Cause B, how a gradient goes in: the builder of towmotive build 1, section 06, gave a frame the fill `linear-gradient(0deg, rgb(0, 0, 0) 10%, rgba(0, 0, 0, 0))`. On a trial page Framer also took a radial gradient (fault 27 in `improvement-jobs/MEMORY.md`). The builder of zeppelin-cat build 2, section 03, wrote "Framer's fill takes only a solid colour or an asset here" (line 17 of the notes).
- zeppelin-cat-02-1 was never built. It stands under cause B because it has the same kind of layer as zeppelin-cat-03-1.
- The faults 1, 2, 3 and 27 in `improvement-jobs/MEMORY.md` are this problem.

Pass 1, cause A, 28 December 2026 (HELPS):

- The plan now has an entry for each layer that `::before` or `::after` draws, and the builder makes a plan for each component. The layer of towmotive 04 is right in both builds.
- The layer of towmotive 06 is there in both builds, but solid: see cause C. So cause A alone could not repair it.
- Cause B was partly wrong. All four Zeppelin Cat builders of 02 and 03 now made a gradient fill. Only the direction in 03 is wrong. What remains in 02 is not a gradient: see cause D.
- Not caused by this pass, because a build of the record has it too: in build 2 the photo and the layer of the cards of towmotive 04 have square corners.
- One builder's mistake: zeppelin-cat 02, build 2, has no photos on the cards. The builder wrote that a component cannot have an image property. Build 1 made one.

Pass 2, cause B, 28 and 29 December 2026 (HELPS, after one more build per site):

- The translated gradient is right wherever a builder used it: towmotive-09-1 in all three builds, zeppelin-cat-03-1 in build 2.
- zeppelin-cat-03-1 in builds 1 and 3 is cause C, not cause B: the setup agent made one card for 02 and 03, because "their look fields are identical" (build 1, `run.md`, line 88). So 03 shows the card of 02, with its large title, its gradient and its photo. In pass 1 and in build 2 the section had a card of its own. So the same rule gives another choice from build to build.
- After two builds the verdict was NO PROOF: the white paragraph of zeppelin-cat 03 stood on white. The dark colour belongs to section n-000294, outside the build root. `.cursor/SKILLS/BUILDER/LAYOUT.md`, step 1, puts such a colour on the page, and a test build assembles no page. The builder of build 3 painted it on the template on its own idea, so it was luck, not this pass.
- One place is lost in all three builds, not a must-have: the background of towmotive 09 came from a colour style (one flat colour), and a gradient has none. The right gradient is worth more than the wrong flat colour.
- New, for zeppelin-cat-02-1: in build 3 the second card shows no dark layer in the review. Its content is 712 px high in a card of 600 px, because the plan measured only the first card (358 px of space above the title), and the second text is longer. The card also has the white fill that Framer gives a new component (fault 29). Without both, the layer is found: builds 1 and 2.
