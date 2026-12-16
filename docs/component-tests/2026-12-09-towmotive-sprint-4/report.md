# Towmotive Sprint 4: requirements and metrics check

Date: 9 December 2026
Framer project: Enchanting Whoever, branch `Towmotive-sprint 4` (`fd50g3anl`), page Home, published branch preview version `745e09f1f`
Source page: https://towmotive.com/
Widths measured: 1200, 810 and 390 px (Desktop, Tablet and Phone breakpoints)
Criteria: `docs/requirements.md` (M1–M18 and the 28 project requirements)

## Summary

At 1200 px the page matches the source closely. Every paired text has the same font, size, weight, line height, letter spacing and colour, and the content is complete. At 810 and 390 px the text styles still match almost everywhere, but the responsive layout has three clear faults:

1. At 810 and 390 px the desktop navigation menu (Producten, Automerken, Contact, Adviesgesprek, Account aanmaken) stays visible. The live site hides it at these widths. At 810 px it pushes the page to 855 px wide, which causes a sideways scroll.
2. At 390 px the section "Alle TowMotive producten" keeps its desktop layout: a 1140 px wide, three-column grid with the 56 px heading. The page becomes 1170 px wide. See `sec04-390.png`.
3. At 810 and 390 px the car model names in "Deze nieuwe modellen…" are dark grey (`rgb(33, 37, 41)`). The live site shows them in white.

The components are 100 % native Framer layers. They use text styles, colour tokens, image fields and bound text properties. Gaps are the missing hover states (the live CSS has 91 hover rules, Framer has 0 hover variants), the absence of reusable sub-components (cards and buttons are copied frames, not component instances), and four "USP" labels tagged as `h2` where the source uses plain text.

## Method

The branch preview was published (branch preview only, no staging or production) and opened in Playwright (a scripted Chromium browser) next to the live page, at each width. The Framer layers carry the capture id (a numbered label such as `n-000065`) of the live element they were built from. The 1200 px capture stores the CSS selector for every capture id, so every Framer layer was paired with its exact live element at each width. This gave about 110 text pairs and about 400 frame pairs per width.

Per pair, the computed CSS was read in the browser and compared with these tolerances:

| Check | Pass rule |
| --- | --- |
| Font family (M3) | Same first family name |
| Font size (M4) | Within 0.5 px |
| Font weight (M5) | Equal |
| Line height (M6) | Within 1 px |
| Letter spacing (M7) | Within 0.2 px |
| Text colour (M11), fill (M12), border colour (M13) | Each RGB channel within 2, alpha within 0.02 |
| Padding (M8) | Rendered inset of the children inside the box, each side within 2 px |
| Margin (M9), gap (M10) | Rendered distance between neighbouring siblings within 2 px. Counted as M10 when the live parent uses CSS `gap`, as M9 when the live child has a margin |
| Overflow (M14) | Page not wider than the viewport, no unclipped layer past the right edge |
| Clipping (M15) | Framer text not cut by an ancestor or a line clamp unless the live text is too |
| Overlap (M16) | No Framer text boxes that intersect where the live ones do not |
| Wrapping (M17) | Same rendered line count |
| Stacking (M18) | Per parent: same child order and same row-or-column arrangement |

Framer draws borders on an `::after` pseudo-element (a generated child box), so the border was read from there.

The live site changes some content on every load. Six loads of the live page showed that the brand logos in "Altijd een trekhaak beschikbaar", the order of two product cards in "Alle TowMotive producten" and the models in "Deze trekhaken zijn binnenkort beschikbaar" rotate. The 129 capture ids involved (`data/dynamic.json`) were left out of the content, link, image, wrapping, spacing and box checks. Their text styles were still checked.

Scripts and raw results are in `data/`. They were run from the repository root, with output in `.scratch/towmotive-sprint4/`.

## Metrics per breakpoint

Each cell is the passing pairs out of the checked pairs.

| Metric | 1200 | 810 | 390 |
| --- | --- | --- | --- |
| M1 Generation time | 41 min (desktop build) | 57 min wall clock for 810 and 390 together | (same run) |
| M2 Native components | 11 of 11 (100 %) | same components | same components |
| M3 Font family | 115/115 (100 %) | 108/108 (100 %) | 110/110 (100 %) |
| M4 Font size | 115/115 (100 %) | 108/108 (100 %) | 108/110 (98.2 %) |
| M5 Font weight | 115/115 (100 %) | 108/108 (100 %) | 110/110 (100 %) |
| M6 Line height | 115/115 (100 %) | 108/108 (100 %) | 108/110 (98.2 %) |
| M7 Letter spacing | 115/115 (100 %) | 108/108 (100 %) | 110/110 (100 %) |
| M8 Padding | 124/138 (89.9 %) | 114/131 (87.0 %) | 91/122 (74.6 %) |
| M9 Margin | 68/71 (95.8 %) | 72/74 (97.3 %) | 67/72 (93.1 %) |
| M10 Gap | 18/28 (64.3 %) | 12/21 (57.1 %) | 14/21 (66.7 %) |
| M11 Text colour | 115/115 (100 %) | 100/108 (92.6 %) | 102/110 (92.7 %) |
| M12 Fill colour and images | 79/82 (96.3 %) | 74/75 (98.7 %) | 74/75 (98.7 %) |
| M13 Border | 20/21 (95.2 %) | 20/21 (95.2 %) | 20/21 (95.2 %) |
| M14 Unintended overflow | Pass (page 1200 px) | Fail (page 855 px) | Fail (page 1170 px) |
| M15 Unintended clipping | 115/115 (100 %) | 108/108 (100 %) | 110/110 (100 %) |
| M16 Unintended overlap | 115/115 (100 %) | 108/108 (100 %) | 110/110 (100 %) |
| M17 Text wrapping | 103/103 (100 %) | 98/98 (100 %) | 94/98 (95.9 %) |
| M18 Stacking | 75/76 (98.7 %) | 74/74 (100 %) | 74/75 (98.7 %) |
| Supporting: box size and x position within 2 px | 343/417 (82.3 %) | 325/396 (82.1 %) | 265/397 (66.8 %) |

### What fails, per metric

**M1.** The desktop build ran from 16:24 to 17:05 CET on 8 December (`Database/digest/nesting/home/1200/default/build-report.md`). The 810 and 390 breakpoints ran in parallel from 07:43 to 08:40 UTC on 9 December (`Database/breakpoints/home/state.json`). Summed agent time was 129.7 min for the 810 rows and 26.5 min for the 390 rows. Total wall clock: about 98 min.

**M2.** 11 section components, 0 code components, 0 code files. Every layer is a native frame, text, SVG or image.

**M3.** All visible paired text uses Poppins at every width. One exception falls outside the pairs: the desktop menu items at 810 and 390 px render in Inter. They should not be visible at those widths at all (see Visibility below).

**M4, M6.** At 390 px the heading "Alle TowMotive producten" is 56 px with a 64.4 px line height (live: 32 px), and its intro text is 17 px (live: 15 px). Both are desktop values, because this section has no phone layout.

**M8.** About half the failures come from layout differences that do not change what the visitor sees. Examples: the side padding of 30 px on the Framer section root where the live site pads an inner wrapper, and fixed 0 px insets on image wrappers. Failures that do show: product card title rows sit 7–10 px lower (section 04, all widths), the hero card has 52 px extra space below it (section 02), and section 04 at 390 px.

**M9.** Section 06 at 1200 px: the "partner portal" button is pushed 364 px down (live: 16 px). Section 09: the 64 px space (24 px at 810 and 390) above the closing row is missing.

**M10.** The desktop menu uses 8.4 px between items (live: 16 px). Card titles in sections 04 and 06 sit 3–12 px off. At 810 and 390 px the "Zakelijk" and "Particulier" hero cards are 12 px apart where the live site overlaps them by 40 px and leaves 64 px before the second card.

**M11.** At 810 and 390 px the eight car model names in section 06 are `rgb(33, 37, 41)`; live is white.

**M12.** Section 06 root has a white fill at 1200 px (live: transparent). The grey 2 px line of the "partner portal" button (`n-000427`) is missing at every width. Section 09's black fill is not on its root layer at 1200 px. All 17 stable images are present.

**M13.** The only border miss is the same "partner portal" button outline (2 px solid `rgb(108, 117, 125)`), at all widths. Its link (`https://partnerportal.towmotive.com/login`) is also missing.

**M14.** 810 px: the desktop navigation row runs from x 45 to 855. 390 px: section 04 runs from x 30 to 1170.

**M17.** 390 px: section 04 intro wraps to 7 lines (live: 11), and "Chery Tiggo 8, 7, 4" wrap to 1 line (live: 2).

**M18.** 1200 px: in section 08 the portal image and text sit side by side; the live site stacks them. 390 px: in section 04 the heading and intro sit side by side; the live site stacks them.

### Section heights

Height in px of the union of each section's paired layers, live / Framer.

| Section | 1200 | 810 | 390 |
| --- | --- | --- | --- |
| 01 TowMotive (navigation) | 94 / 94 | 48 / 48 | 48 / 48 |
| 02 Kenniscentrum en distributeur… (hero) | 991 / 991 | 1368 / 1368 | 1572 / 1572 |
| 03 Waarom kiest u voor TowMotive? | 790 / 790 | 439 / 720 | 687 / 936 |
| 04 Alle TowMotive producten | 1172 / 1172 | 2235 / 2235 | 1850 / 1172 |
| 05 Altijd een trekhaak beschikbaar | 881 / 1102 | 735 / 956 | 983 / 1401 |
| 06 Deze nieuwe modellen… | 923 / 923 | 651 / 651 | 855 / 855 |
| 07 Deze trekhaken zijn binnenkort beschikbaar | 1000 / 1000 | 1467 / 1467 | 1608 / 1608 |
| 08 Het klant- en productportal | 724 / 790 | 450 / 731 | 697 / 947 |
| 09 Uw partner in Trekhaken | 617 / 617 | 453 / 453 | 733 / 733 |
| 10 Maak direct een account aan… | 316 / 316 | 167 / 167 | 273 / 273 |
| 11 Brieltjenspolder 30 (footer) | 602 / 602 | 760 / 759 | 1412 / 1412 |

Sections 03, 05 and 08 run 66–418 px taller in Framer. Section 05 contains the rotating logos, so part of its difference may come from different logo sizes. Whole page: live 7829 / 9732 / 11368 px, Framer 8116 / 10544 / 11595 px.

### Visibility

| Width | Result |
| --- | --- |
| 1200 | All 115 visible live texts are present and visible in Framer |
| 810 | 18 desktop navigation layers visible in Framer that the live site hides. The 2 other differences are the rotating product cards |
| 390 | The same 18 desktop navigation layers visible in Framer |

## Requirements

Checked at all three widths wherever the requirement concerns the page. Requirements about the tool's process can't be checked from the Framer project alone and are marked as such.

### Must have

| # | Requirement | Result | Evidence |
| --- | --- | --- | --- |
| 1 | Automatic capture | Met | Capture files for 1200, 810 and 390 px in `Database/digest/nesting/home/`: structure, computed styles, assets, screenshots, links, metadata |
| 2 | Heading semantics | Partly met | 28/32, 26/30 and 28/32 heading pairs match (1200, 810, 390). The H1, H2s, H3s, H5s and H6s carry over. The four USP labels in section 09 ("Alle benodigheden", "Één systeem", "30.000 artikelen", "Voor 15:30 besteld") are `h2` in Framer but plain text on the live site |
| 3 | Responsive layouts | Partly met | Desktop, Tablet and Phone breakpoints exist, and every component has 1200, 810 and 390 variants. Faults: the desktop menu shows at 810 and 390, and section 04 has no phone layout |
| 4 | Native components | Partly met | 11 native section components (100 % native). No smaller reusable components: product cards, model cards, buttons and footer columns are copied frames |
| 5 | Content and style mapping | Met at 1200, partly at 810 and 390 | Content 103/103, 98/98, 98/98 stable texts identical. Typography 100 % at 1200. Colour, spacing and layout faults at the smaller widths as listed above. 27 text styles and 15 colour tokens are created and used |
| 6 | Editable properties | Met for text and images | Section text is bound to component string properties (for example the hero title references property `cbNHx2hGg`), and images use image properties. No properties for links, colours or variants |
| 7 | Minimal code overrides | Met | 0 code components, 0 overrides |
| 8 | CMS text population | Not met | The project has no CMS collections. Products, car models and brands are fixed layers |
| 9 | Image metadata | Met | 17/17 stable images have the live alt text at each width |
| 10 | Link validation | Partly met | Link targets match for 31/32, 25/28 and 25/28 stable links. All 46 web links in the preview answer HTTP 200, plus 1 `tel:` and 1 `mailto:`. Missing: the "partner portal" button link, and at 810/390 the logo and portal links in the navigation. No report of broken or uncertain links was found in the project |

### Should have

| # | Requirement | Result | Evidence |
| --- | --- | --- | --- |
| 1 | Images on the right components and styles | Met | 17/17 stable images in place, fills match in 96–99 % of pairs |
| 2 | Nested HTML to clean layers and stacks | Mostly met | 1,178 of 1,521 frames use stack layout and 4 use grid. 229 frames are absolutely positioned, mostly image overlays and the footer |
| 3 | Identify repeated elements as components | Not met | Repeated cards and buttons are not components (see Must 4) |
| 4 | Migrate reliable links, flag uncertain ones | Partly met | See Must 10. No flags for uncertain links were found in the project |
| 5 | Images in image fields | Met | Component images are `image` properties (for example `n-000063 hero`), not text URLs |
| 6 | Source-to-CMS field mappings | Not met | No CMS |
| 7 | Native, editable, maintainable | Partly met | Native and bound to properties. Layer names are capture ids (`n-000136`), which a designer can't read |
| 8 | Automate repetitive work, designer keeps uncertain decisions | Can't be checked from the project | Concerns the process |

### Could have

| # | Requirement | Result | Evidence |
| --- | --- | --- | --- |
| 1 | Structured review of differences | Met by the pipeline | `Database/breakpoints/home/summary.md` and `findings.md` |
| 2 | Compare source and output across breakpoints | Met by the pipeline | Compare pictures per section and width in `Database/breakpoints/home/` |
| 3 | Detect interactions and animations | Not met | The live CSS has 91 `:hover` rules. The Framer components have 0 hover or pressed variants |
| 4 | Propose and create CMS structures | Not met | No CMS |
| 5 | Atomic Design classification rules | Can't be checked from the project | No atom or molecule components in the project |
| 6 | Repeatable workflow | Can't be checked from the project | Concerns the process |
| 7 | Report unsupported interactions | Not met | No report of the missing hover states was found |

## Fixes in order of impact

1. Hide the desktop menu row (`n-000013`) in the 810 and 390 variants of TowMotive, and show the mobile menu button. This removes the sideways scroll at 810.
2. Build the 390 variant of "Alle TowMotive producten": stack the heading and intro, use 32 px / 15 px text and a one-column card list.
3. Set the car model names in "Deze nieuwe modellen…" to white in the 810 and 390 variants.
4. Restore the "partner portal" button (`n-000427`): 2 px grey outline, its link, and 16 px above it.
5. Change the four USP labels in section 09 from `h2` to paragraph.
6. Check the extra height in sections 03, 05 and 08 at 810 and 390.
