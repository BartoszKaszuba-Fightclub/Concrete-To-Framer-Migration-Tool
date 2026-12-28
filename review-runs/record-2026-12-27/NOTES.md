# First record: complete

**Status, 27 December 2026, 22:00: all four builds are made and reviewed. The record is in `review-runs/REGISTER.md`.**

A record is two builds of Towmotive and two of Zeppelin Cat, made with the tool as it is now. Every later change is compared with them.

**Decisions of the user, 27 December 2026:** all test builds are made in the Framer project "Enchanting Whoever", by Haiku agents on high effort. No improvement of the tool starts before this record is complete.

## Results of Towmotive

Sections 04, 06, 07 and 09. Both reviews are valid.

| | Build 1 | Build 2 |
| --- | --- | --- |
| Complete | 204 of 213 (95.8 %) | 203 of 213 (95.3 %) |
| Looks the same | 1307 of 1533 (85.3 %) | 1203 of 1533 (78.5 %) |
| Easy to edit | 227 of 294 (77.2 %) | 257 of 294 (87.4 %) |
| Minutes, from the prompt to the last preview | 14 | 15 |

Counted by place (one measure of one part, all copies counted once), Towmotive has 631 places: 525 are right in both builds, 12 are wrong in both, 56 differ, and 38 only follow from another mistake. A change can win only the 12: `layer-name` 7, `close-up` 2, and `box-there`, `opacity` and `fill` 1 each.

Both builds were made at the same time, each with one setup agent, four workers at once, and one close agent. Make later builds in the same way, or the minutes cannot be compared.

Every mistake with its cause is in `improvement-jobs/MEMORY.md`.

## Results of Zeppelin Cat

Sections 03 and 06. Both reviews are valid.

| | Build 1 | Build 2 |
| --- | --- | --- |
| Complete | 64 of 72 (88.9 %) | 61 of 72 (84.7 %) |
| Looks the same | 473 of 581 (81.4 %) | 431 of 581 (74.2 %) |
| Easy to edit | 95 of 124 (76.6 %) | 100 of 124 (80.6 %) |
| Minutes, from the prompt to the last preview | 12 | 12 |

By place: 298 places, 226 right in both builds, 13 wrong in both, 25 differ, and 34 only follow from another mistake. A change can win the 13: `font-weight` 5, `layer-name` 4, `text-style` 2, `graphic-there` 1 and `close-up` 1.

The 12 texts that were expected to be too light are too light in both builds. The font itself is right in all 21 texts, so the repaired font check gives no false alarm on these two builds.

The app also gives each agent the last message of the user. Here that was "fonts are in". Both setup agents mentioned it, and it changed nothing that they built.

`zeppelin-overview.png` shows the website and both builds side by side. Build 2 has section 06 above section 03. That is only the order on the preview page.

## Is the review right?

For Towmotive, all pictures of both reviews were checked by eye, and the four sections were compared side by side. Every finding is a real difference, and nothing that can be seen at that size was missed. Two findings are right but not clear, see `review-runs/IDEAS.md`.

For Zeppelin, both sections were compared side by side, and five pictures of build 1 were checked. The large findings are real, and no large difference was missed. Two small findings are not clear, see "Faults in the review" in `improvement-jobs/MEMORY.md`.

The builds also showed two faults in the scripts around the review. Both are repaired, each with a self-test that fails on the old line.

A third fault was in the review itself: it compared the names of fonts, and Framer gives an uploaded font another name. After the repair, both builds were reviewed again. All 2,040 checks of each build stayed the same. The rule code of the review changed from `922d43b5` to `0106aac9`, so a review with the old code cannot be compared with this record.

All three are in "Faults in the review" in `improvement-jobs/MEMORY.md`.

## What is still needed

| Needed | For | State |
| --- | --- | --- |
| The browser part of the self-test: `npm run review:test` | To prove the font repair on both saved websites | Not run since the repair. The permission check of the app stopped it, and the user must allow it |

## Order of work

1. **Trial**, on a Framer branch that does not count: done. Every link of the chain worked, also the photo of 20.6 million bytes.
2. **Towmotive:** done, see above.
3. **Fonts:** done. The user uploaded them. All four draw exactly the letters of the saved website (0.00 px, 0.00 % ink).
4. **Zeppelin Cat:** done, see above.
5. **Record:** done, `review-runs/REGISTER.md`.

A test with seven other uploaded fonts answered the two questions about fonts:

| Question | Answer |
| --- | --- |
| Does Framer show the condensed font as one family or as three? | As three. Framer takes the name from the file. The four names are `ZType-Cn`, `ZType-CnBold`, `ZType-CnBlack` and `ZTypeVar`, as expected |
| Does Framer publish 600 and 700 for a font that has one weight? | No. It takes the nearest weight and gives no warning. Only a bold mark on the text gives the bold that the browser makes |

So 12 bold texts in sections 03 and 06 are too light in both Zeppelin builds (faults 25 and 26). The workers got no help with this, because the record must show the tool as it is now.

## Scope

Towmotive sections 04, 06, 07 and 09, Zeppelin sections 03 and 06. These hold the cards, buttons and the carousel, and components come first. One tested change then needs 12 template workers instead of 42. The header, the hero and the footer are not tested in this record.

## What the two stopped setups show

Two setup agents got the same prompt and the same capture for Towmotive. They wrote their briefs and stopped at the branch. Their briefs are in `stopped/`.

| Question | Setup 1 | Setup 2 | Right |
| --- | --- | --- | --- |
| Which component do the cards of section 06 use? | "Photo Card", the one of section 04 | A second component, "Model Card" | Not decided |
| What are `cmp-018` to `cmp-023`? | "Arrow Button" with "inline SVG arrow" | "Pagination Dot" | Setup 2: the capture has no SVG in them |
| Which text does the photo card show? | One title, 28 px, 900 | 28 px 700, 28 px 900 and 16 px 400 | Setup 1: the card shows one text, 900 in the CSS |

Each setup made a mistake that the other one did not make. So part of the difference between two builds starts before a worker draws anything: the setup agent decides which parts are the same, and describes them from its own reading. The idea that follows from this is in `review-runs/IDEAS.md`.

## What the record is used for first

The first problem is the dark layers: `review-runs/problems/dark-layers/`. The weights of the bold texts are a second problem: `review-runs/problems/bold-texts/`.

The saved token files and digests of both sites are exactly what the scripts of today make from the captures (checked on 27 December: 2 token files and 257 digests, all equal). So when a changed script makes them again, only the effect of the change differs.
