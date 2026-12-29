# Improvement jobs memory

Updated 29 December 2026. This file holds the current state of the work on the tool, and every fault that is known. Read it before you choose a change. The goal and its rules are in `docs/improvement-pipeline.md`. The steps of one change are in `.cursor/SKILLS/REVIEW-CHANGE.md`.

## Where we are

| Step | State |
| --- | --- |
| 1. Review: compare a build with the real website, and say if a change made the tool better | Works in tests with invented builds. In `main` since 28 December 2026. A test is refused when its branch changed the scoring, the frozen copies, the record, or the list of its builds in the register. The branch is compared with `main` on GitHub, so push `main` after each merge. `review.mjs` compares a Framer build with a frozen copy of the website. Since 28 December 2026 a problem has a list of all its places, and a change is kept only when all of them are right. One browser test did not run yet, see "Faults in the review" |
| 2. Record: save the scores of the tool as it is now. This is the benchmark | **Complete, 27 December 2026.** Two builds of Towmotive and two of Zeppelin Cat. Numbers: `review-runs/REGISTER.md` |
| 3. First problem: repair it in passes, until it is right everywhere on both websites | **We are here.** The list of the first problem is ready: `review-runs/problems/dark-layers/`. The passes run on the branch `fix-dark-layers` since 28 December. The state: `node scripts/review/problem.mjs --name dark-layers` |
| 4. Loop: an agent repeats step 3 by itself | Not started. It waits until step 3 gave a verdict that a person agrees with |

**Decision of the user, 27 December 2026: no improvement starts before the record is complete.** It is complete now. The first change starts when the user says so.

**Decision of the user, 27 December 2026: the record moves after every KEEP that the user approves.** Before that, the user sees the change in a fixed form: "Present" in `.cursor/SKILLS/REVIEW-CHANGE.md`.

**Decision of the user, 28 December 2026: a problem must be fixed fully, on both websites, before it goes into `main`.** Small passes, one folder per problem, and the suspected cause of what broke: "Fixed fully, in small passes" in `docs/improvement-pipeline.md`.

The scores, the scope and the next actions of the record are in `review-runs/record-2026-12-27/NOTES.md`.

## Faults in the tool

Seen in the two Towmotive builds of the record (sections 04, 06, 07 and 09), in the review and in the pictures. Faults 23 and 25 to 31 are seen in the two Zeppelin builds (sections 03 and 06). None is repaired. Possible repairs are in `review-runs/IDEAS.md`, by the numbers used here.

Two groups of faults already have a problem folder, with the list of all places and the suspected causes: the dark layers (1, 2, 3 and 27) in `review-runs/problems/dark-layers/`, and the weights of the bold texts (9, 25 and 26) in `review-runs/problems/bold-texts/`.

**Main cause: a worker does not see all facts.** The digest of one section is 273 to 927 KB, and no agent reads that. Each worker wrote 14 to 25 small scripts to take facts out of it. What a script did not print, the worker did not know. The layout plan (4 to 9 KB) is the one file that every worker reads. It holds sizes, spaces and names. It says nothing about opacity, gradients or `::before` layers.

### Wrong in both builds

The tool causes these.

| No. | Fault | Cause |
| --- | --- | --- |
| 1 | Section 04: the black layer (40 %) over the six photos is missing, so the white titles are hard to read. 167 other failed checks only follow from it | It is a `::before` in the digest. Both workers wrote that the digest does not have it |
| 2 | Section 06: the dark gradient (40 %) over the cards is at 100 % in build 1 and missing in build 2, where 119 other failed checks follow from it | Also a `::before`. Worker 1 saw the gradient, but not its opacity. Build 2 used the card of section 04 again |
| 3 | Section 09: the radial gradient of the background is missing | Both workers saw it late, wrote it under "Missing" and finished |
| 4 | Text at 60 % is shown at 100 %: section 09 in both builds, 04 in build 1, 07 in build 2 | It is `layout.opacity` in the digest. The plan does not name it |
| 5 | Section 07: ten logos are 13 to 17 % too large | The plan gives 56 x 56 and drops the 4 px padding of the image |
| 6 | 13 layers have a name that says nothing, such as "Text n-000557". Build 1 has 32 more | The plan gives these names |
| 7 | Section 06: the two arrows of the carousel are 43 % too large | The website draws them with an icon font that Framer does not have. The worker draws the shape and guesses its size |
| 8 | Section 07: three long titles are cut off at another place | A limit of Framer: it cuts at a whole word, the website at a letter |

### Right in one build, wrong in the other

This is luck: each worker chose by itself.

| No. | Fault | Build | Cause |
| --- | --- | --- | --- |
| 9 | Sections 04 and 06: ten card titles have weight 900 instead of 700 | 2 | The digest gives 700 on the `h5` and 900 on the `strong` in it. The website loads no 900, so a visitor sees 700. A repair is ready, not tested: `review-runs/problems/bold-texts/idea-seen-font-weight/` |
| 10 | Section 07: the heading and the text are left instead of centred. Later also the title of section 09: in all 4 builds of `dark-layers/pass-4` and `pass-5`, in none of the 7 of passes 1 to 3 | 1 | The capture does not save `text-align`. The worker reads it from the picture. Why the builds of passes 4 and 5 no longer centre the title of 09 is not known |
| 11 | Section 06: four cards have corners of 0 px and their photos 5 px, instead of 16 px | 1 | Not known |
| 12 | Section 04: one title does not wrap and pushes the arrow out of the card | 1 | Not known |
| 13 | Heading levels: one `h2` instead of `h3` in 06, and four `h2` in 09 that are no headings on the website | 1 (06), 2 (09) | Not known |
| 14 | Section 06: the cards are 359 px wide instead of 349 px | 2 | The setup used the card of section 04 again |
| 15 | Section 09: two spaces are 9 px too small | 1 | Not known |
| 16 | No alt text on the 14 photos of 04 and 06, or on the ten logos of 07 | 1 (photos), 2 (logos) | No step checks it, and the review has no measure for it |

### The way of working

| No. | Fault | Cause |
| --- | --- | --- |
| 17 | "Status: done" does not mean right. All eight workers wrote `done`, and all eight sections had faults | "Check" in `.cursor/SKILLS/BUILDER/TEMPLATE.md` does not ask for opacity, gradients, layers or the side of a text |
| 18 | Nobody repairs a fault that a worker reports. In build 2 the worker of 06 wrote that the card of 04 was wrong: "Owner must fix" | "assemble" in `BUILDER.md` builds a brief again only when its status is not `done`. A line under "Missing" goes into the report |
| 19 | Two setups of the same page choose different components: a new card for section 06, or the card of 04 again | The setup agent decides by its own reading which parts are the same |
| 20 | Two workers corrected a width by hand: 448 to 472 px and 637 to 661 px | The plan gives the width of the text, not of the box around it |
| 21 | `BUILDER.md` says that the style ids are in `framer-api.md`. Both setups wrote them in `run.md` | Two places for one fact |

### The capture

| No. | Fault | Cause |
| --- | --- | --- |
| 22 | In the tool's own screenshot of Towmotive, three photos of section 06 are missing. The workers compare with this screenshot. The frozen copy of the review has these photos, and the screenshot of Zeppelin Cat is right | `settle` in `scripts/generic-extractor/browser.js` counts a photo that failed to load as ready, and gives no warning |
| 23 | Zeppelin Cat: about 90 texts with the weights 758 and 668 get no text style. Found in the data | `numericWeight` in `scripts/design-tokens/collect.ts` accepts only round weights. Seen in both Zeppelin builds: the three button texts (758) of section 03 and the title (668) of section 06 have no text style |
| 24 | The capture does not save which fonts the page really loaded | Needed to repair 9 on a website with its own font files |

### Fonts that a person uploads

Found with a font test on a Framer page, then seen in both Zeppelin builds: all 12 bold texts of sections 03 and 06 are too light.

| No. | Fault | Cause |
| --- | --- | --- |
| 25 | A weight that a font does not have becomes the nearest weight, and Framer gives no warning. In the Zeppelin sections 03 and 06, 7 bold texts are regular | `ZTypeVar` has one weight, 400, although its name suggests more. The website lists nine weights for it in a form that browsers ignore, so the browser makes the bold itself. In Framer only a bold mark on the text does that (`bold: true`), and no skill names it |
| 26 | The bold texts in the font `ZType-Cn` are regular: 5 texts in sections 03 and 06, 31 on the page | The website has one family with three files. Each file has its own family name, and Framer uses that name: `ZType-Cn`, `ZType-CnBold`, `ZType-CnBlack`. The tool asks for the name of the website (`CONTENT-STYLES.md`, step 7), so it finds only the regular file. In build 1 the setup agent saw the two other families and left the choice to a person |

### Seen in the Zeppelin builds

| No. | Fault | Build | Cause |
| --- | --- | --- | --- |
| 27 | Section 03: the dark gradient over the three photos is missing, so the white texts are hard to read | Both | Both workers wrote that Framer has no gradient fill. That is wrong: on the trial page Framer accepted a linear and a radial gradient as `fill`, and Towmotive build 1 has one. No skill says how to write it |
| 28 | Section 06: the four icons are missing. 52 other checks follow from it in each build | Both | The icon is a `<use>` that points to a file outside the page. The capture does not save that file. The frozen copy of the review does show the icons |
| 29 | Section 03: white strips around the cards | 1 | Framer gives a new component a white fill (#FFFFFF). The website has none there. The worker did not remove it |
| 30 | 8 more texts of section 03 have no text style | 1 | Not known |
| 31 | The stripes behind section 06 are a few pixels beside their place | Both | The digest does not give the size and place of the background picture, so the workers estimated it |
| 32 | Sections 02 and 03: a card with a longer text pushes its button out of the card, and its dark layer grows with it | 2 and 3 of `dark-layers/pass-2` | The plan measures the first card only: 358 px of space above the title, height `auto`. On the website the text stands at the bottom of a card of 600 px. The capture does not save `justify-content` |
| 33 | The layout plan does not see a plain background colour. Its effect on a build is not measured | Found in the data | `hasFill` in `scripts/digest/layout-plan.mjs` reads `styles.fill.value`. None of the 3,625 parts in both captures has that value: the colour stands in `styles.fill.backgroundColor`. 214 parts have a visible one |
| 34 | Towmotive, section 06: the two arrows of the carousel are missing | 1 of `dark-layers/pass-3` | The setup agent gave them the component of the red arrow of section 04. The outer box of these buttons is the same, only the icon inside differs. `scripts/digest/card-looks.mjs` compares cards, not buttons |
| 35 | A size in a card fits the first card only: the title of the Towmotive cards of 04 is 155 px wide in the plan and up to 255 px on the website, the space right of the text in the Zeppelin cards of 02 is 505 px and must be 322 px | All of `dark-layers/pass-3`; most workers corrected it by hand | A component gets the plan of its first card. No step compares it with the other cards |
| 36 | All cards show the same photo, or none | Zeppelin 02 in 2 of `dark-layers/pass-1`, Towmotive 06 in 2 of `dark-layers/pass-3` | The worker wrote that a component cannot have a photo as a property. Other workers made one. `BUILDER.md` ("Components") and `CONTENT-STYLES.md` (steps 5 and 6) ask for it, but do not say how to make it |
| 37 | A round `::before` or `::after` layer would be drawn square. Not seen on these two websites | Found in the data | The capture saves no radius for these layers, so the layout plan cannot give one. It saves no z-index for them either (see 40) |
| 38 | At 1920 the cards of the carousel of Zeppelin 02 are hidden: all five before pass 4 of `dark-layers`, only the first one after it | Found with the captures. The review looks at 1440 only | At 1920 the capture sees these cards as plain boxes, so the plan folds the box around each card (`skip`). `scripts/digest/responsive-patch.mjs` hides every element that is `skip` at the other width, also when its content is still there |
| 39 | The carousel is cut off where the website does not cut it. On Towmotive 06 the fourth card is 39 % visible on the website and missing in the build | Towmotive 06 in 1 of `dark-layers/pass-4`, Zeppelin 02 in 2 of `dark-layers/pass-3` | A note in the plan says "keep overflow as effects.clipping says", but that value is empty here. Both workers then decided from the screenshot |
| 40 | A `::before` layer that the browser draws above a text is planned below it. Its effect on a build is not measured | Towmotive, `cmp-091.json`, `n-000595::before` above the text `n-000596`. Found by a script, not in a build | The capture saves no z-index for `::before` and `::after`, so the layout plan puts every `::before` below the content. Possible repair, not tested: put it above content that has no position and no z-index |

Faults 6 (names of layers) and 16 (alt text) are also in both Zeppelin builds.

## Faults in the review

| State | Fault |
| --- | --- |
| Repaired, 27 December 2026 | With equal minutes, `compare.mjs --target speed` said "KEEP: speed got better". No verdict was given with this fault |
| Repaired, 27 December 2026 | `record.mjs` counted a part as right when exactly half of its copies were wrong. `compare.mjs` can count that part as won. Now both count the same |
| Repaired, 27 December 2026. One browser test did not run yet: `npm run review:test`, part `pages` | The review compared the names of fonts. Framer gives an uploaded font the name and the weight number of its file. So all 21 texts of the Zeppelin sections 03 and 06 would count as wrong, also in a perfect build. Now the review compares the letters that a font draws. In a test with 17 texts and 7 uploaded fonts, 16 answers were wrong before the repair and none after it. The two Towmotive builds keep the same result in each of the 2,040 checks |
| Open | Two findings on Zeppelin are not clear. "44 % of the picture is covered by the card": on the website the cards cover the same stripes, and the real fault is small (31). "The title is cut off: 92 %": only empty space above the letters is cut, all letters can be seen |
| Open | Luck is larger than thought. Two builds of the same tool differ in 8.9 % of the places on Towmotive and 8.4 % on Zeppelin. The older estimate was 2.4 % and 1.3 %. What this means for a verdict is in rule 3 of `docs/improvement-pipeline.md` |
| Repaired, 28 December 2026 | A change that only removes luck (9 to 16) got NO PROOF, because a part that is right in one old build could not be won. Now a problem has a list of spots. Two or more spots that luck made right in one of the two old builds can be proven with two new builds, one such spot with four |
| Repaired, 28 December 2026 | One repaired place on one website was enough for KEEP |
| Open | The review does not measure alt text (16), and it does not say clearly that a text is on the wrong side (10) |

Ideas for the open ones are in `review-runs/IDEAS.md`. Only a person decides on the review.

## Speed

Speed comes after accuracy. Clocks, closed ideas and the parked idea of one Framer program for a whole page are in `improvement-jobs/SPEED.md`.

## Rules for this file

- A fault keeps its number. A new fault gets the next number.
- When a problem is solved and the user approves it, write its folder behind each fault that it repaired. Keep the line.
- An agent may add facts here. It adds a standing rule only when the user asks for it.
- A missing number is a gap. Measure it in the next real build. Do not guess it.
- The rules, tests and numbers of the older loop (until 17 December 2026) are in the git history of this file, commit `1b0edc2`.
