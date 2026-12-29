# dark-layers

On the websites, a dark layer lies over a photo or a background, so that white text on it is easy to read. In the builds this layer is missing, or it is one solid colour, so the text is hard to read and the section looks different.

<!-- list:start -->
_Written by the review scripts. Do not type in this block._

Find: `box, gradient` or `box, see-through, on a picture`. Measures: Box is there, Fill, Opacity and brightness.

5 spots. A spot is one part in one section, with all its copies.

| Spot | Section | Part | Copies | In the record | pass-5 |
| --- | --- | --- | --- | --- | --- |
| towmotive-04-1 | 04 "Alle TowMotive producten" | background behind "Trekhaken" | 6 | both builds: missing | both builds: right |
| towmotive-06-1 | 06 "Deze nieuwe modellen hebben nu een trekhaak beschikbaar" | box of the card "Volkswagen T-Roc II" | 4 | build 1: Opacity and brightness 100 % (website 40 %); build 2: missing | both builds: right |
| towmotive-09-1 | 09 "Uw partner in Trekhaken" | box of the group "Uw partner in Trekhaken" | 1 | both builds: Fill #000000 (website radial, circle farthest-side at 0% 0%: #212935 20 % to #000000 (0 % opacity) 100 %, on #000000) | both builds: right |
| zeppelin-cat-02-1 | 02 "Voorraadactie" | box of the card "VOORRAADACTIE" | 2 | not built | both builds: right |
| zeppelin-cat-03-1 | 03 "Machines die het verschil maken" | gradient background behind "Graafmachines" | 3 | build 1: Fill #ffffff (website linear 180°: #000000 (0 % opacity) 0 % to #000000 (53 % opacity) 50 % to #000000 (70 % opacity) 100 %); build 2: missing | both builds: right |

Not on the list, but wrong in the same measures in every build of the record: towmotive 09: TowMotive is uw partner voor alles ro...; zeppelin-cat 06: icon 56 x 56 next to "Officiële CAT dealer van Nederland"; zeppelin-cat 06: icon 56 x 56 next to "100 jaar ervaring"; zeppelin-cat 06: icon 56 x 56 next to "24/7 service & support"; zeppelin-cat 06: icon 56 x 56 next to "Advies op maat".

Also still wrong at these spots, in other measures: towmotive-04-1: Corner radius; towmotive-06-1: Corner radius, Colour style; towmotive-09-1: Colour style, Layer name; zeppelin-cat-02-1: Colour style; zeppelin-cat-03-1: Colour style, Corner radius, Overflow.

| Test | Cause | Repairs | Verdict | Right in every new build |
| --- | --- | --- | --- | --- |
| pass-1 | A | towmotive-04-1, towmotive-06-1 | HELPS | towmotive-04-1 |
| pass-2 | B | towmotive-09-1, zeppelin-cat-03-1 | HELPS | towmotive-04-1, towmotive-09-1 |
| pass-3 | C | towmotive-06-1, zeppelin-cat-03-1 | HELPS | towmotive-04-1, towmotive-06-1, towmotive-09-1, zeppelin-cat-03-1 |
| pass-4 | D | zeppelin-cat-02-1 | REVERT | towmotive-04-1, towmotive-09-1, zeppelin-cat-03-1 |
| pass-5 | D | zeppelin-cat-02-1 | REVERT | towmotive-04-1, towmotive-06-1, towmotive-09-1, zeppelin-cat-02-1, zeppelin-cat-03-1 |

What the builders' files say about the spots that are not right in the record:
- towmotive-04-1, build 1: the notes do not name this layer; no layout plan names it.
- towmotive-04-1, build 2: the notes do not name this layer; no layout plan names it.
- towmotive-06-1, build 1: the notes say "Model Card gradient: the ::before of n-000302 (linear-gradient 0deg, black 10% to transparent) is drawn as an overlay frame 349.33 x 320 above the photo."; no layout plan names it.
- towmotive-06-1, build 2: the notes do not name this layer; no layout plan names it.
- towmotive-09-1, build 1: the notes do not name this layer; the layout plan names this layer.
- towmotive-09-1, build 2: the notes say "Section n-000542: source background is a radial gradient over black. Built as the black colour token only (color/rgba-0-0-0-1). The gradient is not built."; the layout plan names this layer.
- zeppelin-cat-03-1, build 1: the notes say "Machine Card content n-000408: source background-image linear-gradient(rgba(0,0,0,0) → rgba(0,0,0,0.525) → rgba(0,0,0,0.7)) is not set. The tree API has no gradient fill, so the photos are lighter than the source and th…" and "Plan: n-000408 padding 260.22px top -> content bottom-anchored (height 450px, distribution end, padding 0 32px 24px) because card 2 has a 3-line body; the source keeps the button 24px above the card bottom and moves the…"; the layout plan names this layer.
- zeppelin-cat-03-1, build 2: the notes say "Machine Card: the digest has no link on the card itself (n-000402, n-000403, n-000408). The brief's "card link" property is not made. Only the button link varies." and "Machine Card: the overlay gradient linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.525), rgba(0,0,0,0.7)) on n-000408 is not built. Framer's fill takes only a solid colour or an asset here. The photo is shown without the da…"; the layout plan names this layer.
<!-- list:end -->

## Causes

| Cause | Spots | Suspected cause | Evidence |
| --- | --- | --- | --- |
| A | towmotive-04-1 | The layout plan is the list of layers that a builder makes, and it has no entry for a layer that the browser adds to an element (`::before`, `::after`). So most builders never see it. | The script that makes the plan reads these layers in one line only (`scripts/digest/layout-plan.mjs:299`), and only to skip an empty element. The builder of towmotive build 2, section 04, wrote "No overlay appears in cmp-039" (line 17 of the notes). But the layer is in that file. |
| B | towmotive-09-1 | No build skill says how a CSS gradient goes in the `fill` of a frame. So a builder leaves it out, or copies it as it is. A CSS gradient without a direction runs down (180deg), but Framer reads it as up (0deg). | zeppelin-cat 03, pass 1: both builders sent `linear-gradient(rgba(0, 0, 0, 0), ...)`, without a direction. Framer gave `linear-gradient(0deg, ...)` back to the builder of build 1, and the review measured 0deg in both builds. towmotive 09, build 1: "No Framer style exists for the gradient". |
| C | towmotive-06-1, zeppelin-cat-03-1 | Cards of two sections become one component, because a layer over the photo does not count as a part of the look. So the second section gets the layer of the first one. | `.cursor/SKILLS/BUILDER/BUILDER.md:60`: "Look is the fill, the text colour, the border, the radius, and the font." The setup agent reads that look from the outer box of a card, and that box paints nothing. towmotive 06 waits for the card of 04 in all five builds of pass 1 and 2, and shows its solid layer. zeppelin-cat 03 waits for the card of 02 in builds 1 and 3 of pass 2, and is wrong. In build 2 it has a card of its own (line 8 of its brief), and is right. |
| D | zeppelin-cat-02-1 | The builder never sees what makes this card dark, or where its text stands. This spot needs three repairs in the layout plan. (1) The website makes four of the five cards darker with the filter `brightness(0.4)`. No plan and no build skill names a filter. The plan gives an `opacity` only for the layers of pass 1. (2) The card has a fixed height with its text at the bottom. The plan writes the free space above the text of the first card as padding, and gives the height as `auto`. So a card with a longer text grows, and its dark layer grows with it. (3) The plan is a JSON file, here of 27 KB for several sections together, and it has no entry for the box where this section starts. So a builder prints it with a program of its own, and that program leaves settings out. | (1) The builder of pass 3, build 1, wrote "Brightness(0.4) filter on slides 2 to 5 [...]: not in the plan, not built". Framer has a setting `brightness`, and a trial page drew it. Eight workers of pass 3 had a see-through layer in their section. The five whose own scripts asked the digest for `opacity` set it right. The three others did not, although two of them had read the rule in `CONTENT-STYLES.md`, step 3. (2) In build 3 of pass 2 the second card is 712 px high instead of 600 px, and the review finds no dark layer there. `finish()` in `scripts/digest/layout-plan.mjs` wants to keep the height of a box that is higher than its content, but it subtracts the bottom space from itself, so this is never true. With the plan of the first card, 11 of the 22 photo cards of both websites come out wrong, by up to 120 px. (3) In pass 4 the plan gave the brightness of all four cards. Both builders had read the rule for it, and their own programs did not print it. See "Pass 4" below. Pass 5 wrote the plan as text, and the spot is right in both builds. See "Pass 5" below. |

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

Pass 3, cause C, 29 December 2026 (HELPS):

- The script `card-looks.mjs` gave each section a card of its own in all four builds. The dark layer of towmotive 06 and the gradient of zeppelin-cat 03 are right in every build.
- zeppelin-cat-02-1: the gradient is right in both builds. Only the brightness of the photos is wrong: cause D.
- Lost in both builds: the opacity of the paragraph (60 %) and of the dots (20 %) in towmotive 06. All seven builds before had it right. The section now builds a card of its own, so its worker has more to do, and it reads the plan of that card, which does name an opacity: that of the dark layer. If this made them forget the others is not known. That the plan does not name them is known: cause D.
- Lost in both builds: the space above a title of one line in the cards of towmotive 06 (220 px instead of 252 px). The plan measured the first card, and its title has two lines: cause D, part 2.
- Lost in both builds: the colour style of the dark layer of towmotive 06. Before, the layer was one flat colour, and that colour has a style. A gradient has none, as in pass 2.
- One build of the two: the arrows of the carousel of towmotive 06 are missing. The setup agent gave them the component of the red arrow of 04, because these buttons differ only in the icon inside them. The script of this pass compares cards, not buttons (fault 34 in `improvement-jobs/MEMORY.md`).
- One builder's mistakes: all eight cards of towmotive 06, build 2, show the same photo (fault 36), and the carousel of zeppelin-cat 02, build 2, is cut off on the edge of its content instead of the edge of the page.

Side effect of pass 1, repaired between pass 3 and 4, 29 December 2026:

- The scripts for the other screen widths did not know the names of the layers of pass 1 (`n-000302::before`). So such a layer kept its size of 1440 at 1920, 810 and 390, and the report called those sections only partly possible. Now each layer gets its own size, place, colour and opacity per width, and it is hidden only where the website does not draw it.
- The review looks at 1440 only, so no verdict covers this. It was checked with the captures of all widths, with small cases for each branch of the script, and on a trial page in Framer.

Pass 4, cause D, 29 December 2026 (REVERT):

- The verdict comes from the speed: Zeppelin Cat, build 2, took 131 minutes. That is not the change. A usage limit stopped its builders from 14:18 to 16:12. But zeppelin-cat-02-1 is still wrong in both builds, so the change does not stay either way.
- The two rules of this pass work. The plan names the brightness of the four dark cards (n-000319, n-000335, n-000351 and n-000367), and each card is 600 px high in both builds, also the ones with a longer text.
- No builder of section 02 saw the brightness. In build 1 the first program of the builder printed whole entries, but it started at the box of the section, n-000298. That box is folded away in the capture, so the answer was "(no entry)". Its next program printed a fixed list of settings, without `filter`. In build 2 the program also printed a fixed list, and the next one cut each entry off after its width.
- The same happened in towmotive 06, build 2: a program with 15 settings, without `opacity`. So the paragraph (60 %) and two dots (20 %) are solid. In build 1 the builder printed the whole file, and these values are all right.
- So a setting that a builder sees is built. On Towmotive 16 of the 17 see-through places are right in build 1 (the last one is on a card that is missing), and 12 of 17 in both builds of pass 3.
- In all test builds so far, 56 of the 81 runs of the plan command were cut off with `head` or `tail`, or sent to a file. So it does not help to print the plan only. The file itself must be easy to read.
- Not this change: the fourth card of towmotive 06 is missing in build 1, because the builder cut the carousel off (fault 39 in `improvement-jobs/MEMORY.md`).

Pass 5, cause D, 29 December 2026 (REVERT, on speed only):

- All 5 spots are right in all 4 builds, also zeppelin-cat-02-1. So the plan as a text file does its job: the builders set the brightness of the four cards. In towmotive 06 the paragraph (60 %) and the dots (20 %) are right again.
- The verdict comes from the speed: Zeppelin Cat took 16 and 16 minutes, pass 3 took 15 and 14. From the times of the files: the setup (prompt to the last step of setup, the briefs) took 5.9 and 6.5 minutes against 4.6 and 5.6, and the rest (briefs to `Finished`) 10.1 and 9.5 against 10.4 and 8.4. The setup agent runs no layout plan, so most of the extra time is not where this change works. Why the setup was slower is not known. Towmotive took 13 and 12 minutes against 13 and 15.
- The change is put back, as the rules say. It is saved as `pass-5/change.patch` (`git apply` brings it back), so one more build per site can be made with the same change. The person decides that.
- Lost in both builds of a site, against pass 3:
  - towmotive 09: the title is not centred (260 px to its left, the website has 367 px). It was centred in all 7 builds of passes 1 to 3, and is not in all 4 builds of passes 4 and 5. The plan gives the title the same values as in pass 3, and its line asks the builder to read the alignment from the screenshot. Why they no longer do is not known (fault 10).
  - zeppelin-cat 03: the white paragraph stands on white. The dark colour belongs to section n-000294, outside the build root (see pass 2). Neither builder of section 03 painted it this time.
  - towmotive 04: the card title "Trekhaken" has weight 900, the website 700. This is the problem `bold-texts`.
  - towmotive 09: the layer name of "Alle benodigheden" (fault 6). Its cause was not looked into.
- The third rule of the script draft stays open: a `::before` that the browser draws above a text is planned below it (fault 40).

