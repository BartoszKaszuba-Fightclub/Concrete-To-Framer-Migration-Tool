# Phone and tablet layouts (2 January 2027)

**Short answer.** One fault in a script made the phone and tablet layouts look half finished. It is fixed. On one new build of each website, "looks the same" went up on a phone and a tablet, most on Zeppelin Cat. 1440 does not change. The review cannot give a formal KEEP or REVERT yet.

| Score "looks the same", before → now | Phone | Tablet | 1440 |
|---|---|---|---|
| Zeppelin Cat (sections 03, 06) | 62 → **79 %** | 70 → **78 %** | 81 → 81 % |
| Towmotive (sections 04, 06, 07, 09) | 66 → **68 %** | 70 → **71 %** | 85 → 85 % |

"Before" is the build with the card step from round 1, below.

## Round 2: one cause behind most faults

### What I did

- Found the cause. For 390 and 810 px, `layout-plan.mjs` built the frames of each section a second time, and they did not match the frames of the 1440 build. The step then saw layers that had "moved" and kept the desktop layout.
- Fixed it: the narrow plans now use the 1440 frames (`--fixed`). The 1440 plan is the same as before on all 1053 captured digests I compared.
- Fixed 3 smaller script faults: a card used in two widths got one size, shortened layer names were missed, side padding was lost.
- Changed the instructions: one rule for card variants, a text gets the room it has, Haiku does all breakpoint work, and each icon version of a card needs its own variants. The last rule has not run yet.
- Built one Haiku test of each website on copies of the desktop builds, and reviewed 390, 810 and 1440.
- Not done: no second build per website, no build from the start with the final instructions, no third website, no formal verdict.

### Insights

- About 10 waiting list cards of Towmotive show other cars on the live site at 390 and 810 px than at 1440. Without them I calculate 73 % (phone) and 76 % (tablet). This is my calculation, not the score of the review.
- Towmotive needed two correction passes: titles broke inside a word, and the parts of the feature cards spread apart. The instructions now cover both, but no build has run them from the start.
- Three of the four feature cards in Towmotive section 09 are still spread apart. They use other variants of the component.
- One Haiku agent wrote numbers into its result files that the program had not printed, and removed them later. Trust the numbers of the review.
- Faults of the desktop build now hold the phone score down: headings are not bold, card icons are missing, photos have no dark layer, and Zeppelin has a white box behind three cards.

### Why it matters

- A new page gets stacked phone and tablet layouts from the layout step, not the desktop layout made narrow.
- On Zeppelin Cat, phone and tablet are now within 3 points of 1440. The desktop faults limit it most.
- Card variants are still the weak part, so the first pass is not yet proven to be as good as 1440.

### Next steps

1. One build of each website from the start, with no corrections, to measure the first pass.
2. Merge the review's 390 and 810 px support (branch `review-narrow-widths`) into `main`, so the pipeline can judge these widths.
3. Fix the desktop faults in a separate change.

### Pictures of round 2

Each picture shows, from left to right: **live site**, **before this fix**, **now**.

![Zeppelin, section 03, phone](pictures-round-2/zeppelin-cat-1-390-03.jpg)
![Zeppelin, section 03, tablet](pictures-round-2/zeppelin-cat-1-810-03.jpg)
![Zeppelin, section 06, phone](pictures-round-2/zeppelin-cat-1-390-06.jpg)
![Towmotive, section 06, phone](pictures-round-2/towmotive-1-390-06.jpg)
![Towmotive, section 06, tablet](pictures-round-2/towmotive-1-810-06.jpg)
![Towmotive, section 09, phone](pictures-round-2/towmotive-1-390-09.jpg)

## Round 1: test of the card step

Written before round 2. Round 2 fixed the title and paragraph that stayed side by side. Phone and tablet variants on cards raised the phone score from 56 to 64 % over 4 builds, and nothing changed at 1440.

### What I did

- Fixed 3 faults in the phone and tablet step:
  - A failed layout showed the desktop version on a phone. Each phone and tablet layout is now placed on the page.
  - Some rows were 24 px too narrow on a phone.
  - A heading could be hidden together with the frame around it.
- Added a card step to the builder. A script (`card-facts.mjs`) measures each card at every width. A Haiku agent then makes the Tablet and Phone variants.
- Made the review able to judge 390 px and 810 px (separate branch `review-phone-tablet`).
- Ran 8 builds on copies of the same 4 desktop builds (2 Zeppelin Cat, 2 Towmotive): 4 without the card step, 4 with it.
- Scored the 4 builds with the card step at 1440 as well.
- Not done: 1920 layouts, a third website (there is no captured data for one), and the formal verdict.

#### All tests

| # | Test | Result | Through the review pipeline? |
|---|------|--------|------------------------------|
| 1 | Section layout fix, on a copy of the Cursor build | No gain. 1 of 9 layouts passed | No |
| 2 | Card variants made by a script, on a copy of the Cursor build | Phone 25 → 74 %, tablet 42 → 73 %. Another starting point, so do not compare with tests 6 to 8 | No. Dropped: agents must build |
| 3 | One Haiku agent makes variants for one Towmotive card | Positions matched the live card | No. One card, judged by picture |
| 4 | Card step and the first layout fixes, on a copy of a Zeppelin desktop build | Phone 21 → 59 %, tablet 42 → 66 % | No. Trial |
| 5 | One fix round by an agent after the layout step | 0 of 6 layouts fixed, about 3 times the cost | No. Dropped |
| 6 | The 4 desktop builds with no phone or tablet step | The starting point | Review only |
| 7 | 4 builds with the phone and tablet step, no card step | See Insights | Yes. Saved as the benchmark for 390 and 810 |
| 8 | 4 builds with the card step | See Insights | Partly. The bet was written before the builds, but after the files changed. The comparison step refused |
| 9 | The builds of test 8 at 1440 | Same as the desktop builds on every measure | No. Extra safety check |

### Insights

#### Score "looks the same" (higher is closer to the live page)

| Build | Phone: no step → without cards → with cards | Tablet: no step → without cards → with cards |
|-------|---------------------------------------------|----------------------------------------------|
| Zeppelin 1 | 21 → 55 → **62** % | 42 → 61 → **70** % |
| Zeppelin 2 | 19 → 47 → **55** % | 38 → 56 → **63** % |
| Towmotive 1 | 13 → 58 → **66** % | 35 → 69 → **70** % |
| Towmotive 2 | 9 → 58 → **64** % | 33 → 63 → **64** % |

#### All 4 builds together: without cards → with cards

| Group | Phone | Tablet |
|-------|-------|--------|
| Looks the same | 56.4 → 63.9 % | 64.2 → 66.7 % |
| Complete (parts present) | 65.9 → 77.9 % | 79.0 → 81.3 % |
| Easy to edit | 58.6 → 65.8 % | 70.1 → 69.4 % |

At 1440 all 4 builds score exactly the same as before, on every measure.

#### What the card step fixed (seen in the pictures)

- Zeppelin 2: cards lay on top of each other on a phone. Now they do not.
- Towmotive: titles and arrow buttons of the product cards were cut off on a phone. They are back.
- Zeppelin 2 and Towmotive 2: cards were too narrow on a tablet. Now they are full width.
- Towmotive 2: the waiting list cards are full width, and car names are no longer cut.

#### What is still wrong with cards

- **Towmotive, section 06.** The title of the car card breaks in the wrong place. In build 2 it runs over the car and out of the card. Both builds have a wrong title here.
- **Zeppelin 1.** Cards are still about half width on a tablet. Build 2 is correct.
- **Towmotive 1.** The waiting list cards are still narrow. The cause is my rule: step 3 says to skip such a card, step 7 says to make a variant. The two agents chose differently.
- **Text styles.** Framer refuses a new font size while a text style is on a layer. Agents removed the style inside the variant. On Zeppelin, "easy to edit" goes down because of this.

#### Other faults the card step does not touch

- Title and paragraph stay side by side on a narrow screen. In Zeppelin section 06 the paragraph goes off the screen.
- Zeppelin headings and buttons are not bold. A build agent reports that the text style has weight 400, and the live page uses 700.
- Zeppelin cards have a white edge: the card component has a background.
- Missing: the icons on the Zeppelin section 06 cards, the dark layer over Towmotive photos, and the gradient in Towmotive section 09.
- "Trekhaken" breaks in the middle of the word (Towmotive section 09, phone).
- Zeppelin "Advies op maat" is cut off on a phone (build 1).

#### Limits of this test

- One run for each build with and without cards. The normal variation between runs is not measured. The tablet gains on Towmotive (18 and 5 places of 1480) can be chance.
- The live Towmotive waiting list shows different cars at each width. All builds lose these points equally.
- These builds contain only some sections. A section then takes the space of its missing neighbours. The pictures below are cut to the content, so this does not show.
- The 1440 review does not count section order. Zeppelin build 2 has two sections swapped and loses no points.
- I fixed a crash in the review report on the review branch. Scores do not change.

### Why it matters

- Without card variants, a phone visitor saw Towmotive cards with no title, and Zeppelin cards on top of each other. The card step removes these two faults.
- The desktop page does not change, so the card step is safe to add.
- The cost is about 3 more minutes for each build, and more tokens (about a third more on Zeppelin).
- Phone pages are still not correct. The largest fault now is the layout of sections (title beside paragraph), not the cards.

### Pictures

Each picture shows, from left to right: **live site**, **without card step**, **with card step**.

#### Zeppelin Cat, build 1

**Section 03, phone.** Cards now match. Title and paragraph are still side by side.

![Zeppelin 1, section 03, phone](pictures/zeppelin-cat-1-03-390.jpg)

**Section 03, tablet.** Card height is right, width is still half.

![Zeppelin 1, section 03, tablet](pictures/zeppelin-cat-1-03-810.jpg)

**Section 06, phone and tablet.**

![Zeppelin 1, section 06, phone](pictures/zeppelin-cat-1-06-390.jpg)
![Zeppelin 1, section 06, tablet](pictures/zeppelin-cat-1-06-810.jpg)

#### Zeppelin Cat, build 2

**Section 03, phone and tablet.** Overlapping and narrow cards are fixed.

![Zeppelin 2, section 03, phone](pictures/zeppelin-cat-2-03-390.jpg)
![Zeppelin 2, section 03, tablet](pictures/zeppelin-cat-2-03-810.jpg)

**Section 06, phone and tablet.**

![Zeppelin 2, section 06, phone](pictures/zeppelin-cat-2-06-390.jpg)
![Zeppelin 2, section 06, tablet](pictures/zeppelin-cat-2-06-810.jpg)

#### Towmotive, build 1

**Section 04.** Titles and arrows are back on a phone. On a tablet the arrows move to the right place.

![Towmotive 1, section 04, phone](pictures/towmotive-1-04-390.jpg)
![Towmotive 1, section 04, tablet](pictures/towmotive-1-04-810.jpg)

**Section 06.** The car card title is still wrong.

![Towmotive 1, section 06, phone](pictures/towmotive-1-06-390.jpg)
![Towmotive 1, section 06, tablet](pictures/towmotive-1-06-810.jpg)

**Section 07.** No card variant was made, so nothing changes.

![Towmotive 1, section 07, phone](pictures/towmotive-1-07-390.jpg)
![Towmotive 1, section 07, tablet](pictures/towmotive-1-07-810.jpg)

**Section 09.**

![Towmotive 1, section 09, phone](pictures/towmotive-1-09-390.jpg)
![Towmotive 1, section 09, tablet](pictures/towmotive-1-09-810.jpg)

#### Towmotive, build 2

**Section 04.** Narrow cards on a tablet are now full width.

![Towmotive 2, section 04, phone](pictures/towmotive-2-04-390.jpg)
![Towmotive 2, section 04, tablet](pictures/towmotive-2-04-810.jpg)

**Section 06.** The card step moves the title to a wrong place.

![Towmotive 2, section 06, phone](pictures/towmotive-2-06-390.jpg)
![Towmotive 2, section 06, tablet](pictures/towmotive-2-06-810.jpg)

**Section 07.** Waiting list cards are now full width.

![Towmotive 2, section 07, phone](pictures/towmotive-2-07-390.jpg)
![Towmotive 2, section 07, tablet](pictures/towmotive-2-07-810.jpg)

**Section 09.**

![Towmotive 2, section 09, phone](pictures/towmotive-2-09-390.jpg)
![Towmotive 2, section 09, tablet](pictures/towmotive-2-09-810.jpg)

#### Earlier tests

Test 3, one card by one agent:

![One card: live and Haiku](card-live-vs-haiku.png)

Test 4, Zeppelin trial on a phone:

![Phone before and after the trial](phone-before-after.png)

### Preview pages

Each link opens the branch preview of that build.

| Build | Without card step | With card step |
|-------|-------------------|----------------|
| Zeppelin 1 | [open](https://enchanting-whoever-200188--2027-01-02-bp-before-zeppe-u1wpc1pb6.framer.app/agent-preview) | [open](https://enchanting-whoever-200188--2027-01-02-bp-after-zeppel-i56afedz6.framer.app/agent-preview) |
| Zeppelin 2 | [open](https://enchanting-whoever-200188--2027-01-02-bp-before-zeppe-iup6vij8n.framer.app/agent-preview) | [open](https://enchanting-whoever-200188--2027-01-02-bp-after-zeppel-m1nbc1jac.framer.app/agent-preview) |
| Towmotive 1 | [open](https://enchanting-whoever-200188--2027-01-02-bp-before-towmo-dj3cjmzqh.framer.app/agent-preview) | [open](https://enchanting-whoever-200188--2027-01-02-bp-after-towmot-uoi35dwgt.framer.app/agent-preview) |
| Towmotive 2 | [open](https://enchanting-whoever-200188--2027-01-02-bp-before-towmo-kwpc29a3l.framer.app/agent-preview) | [open](https://enchanting-whoever-200188--2027-01-02-bp-after-towmot-his729992.framer.app/agent-preview) |

Scores and review files are in the worktree `review-phone-tablet`, folder `review-runs/lanes/`.
