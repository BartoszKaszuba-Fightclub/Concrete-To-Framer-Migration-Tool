# Test log

Part of the report [report.md](report.md), Appendix D. Numbers in square brackets point to Appendix E, "References", in the report.

Every test of section 3, in time order, as it was written after the test. The milestones in section 3 refer to these tests by number.

## Test 1 (9 December): design tokens grouped like the Framer Assets panel

**Test setup.**
- Prompt: the author's request, "I checked how the assets are devided in the framer and I would like you to collect those things as design tokens in this iteration", followed by the five groups of the Framer Assets panel (the panel in Framer that lists a project's components and styles): Components (Buttons, Navigation, Cards, Sections, Forms), Text Styles, Link Styles, Colors and Vectors. After a check of a real Framer project, the author renamed Sections to Templates [24]; the group is called Templates below.
- Page: zeppelin-cat home page, capture at 1200 px (the saved copy of the page's structure and measured styles) [19]. Other widths and other sites were not tested.
- Result: 5 of 5 asset groups filled, against 2 of 5 before the test. Link styles and vectors are filled with known gaps (findings 3 and 4).

**What was done.** Before this test the token file `tokens.json` held colours, text styles, spacing, borders, radii and shadows [20]. Components were only in the capture's own list of repeated groups (`components.json`), without a category, and link styles and vectors were not collected at all. Claude wrote one read-only script, [`framer-assets.mjs`](scripts/framer-assets.mjs). It reads the capture and `tokens.json` and writes one new file, `framer-assets.json`, next to `tokens.json` [21]. The existing token collector and its tests were not changed. The categories follow the Basis kit (the Framer UI kit used as the starting point, section 1), which has Navigation and Footer as two of its 31 components [18].

How each group is filled:
- **Buttons:** every button the capture found, grouped by its visual signature (fill, text colour, border, corner radius, font).
- **Navigation:** the header with its navigation bar, and the footer, each with its repeated link groups. Basis keeps the footer as its own component next to the navigation [18]; here it sits under Navigation because both are the shared page shell. Reason: arbitrary.
- **Cards:** a repeated group that holds text plus an image, a heading, a button or the class `card`, is less than 95 % of the page width and at least 100 px high. A repeated group with text only is a text block, not a card. Reason: arbitrary, checked by hand against the six groups that were found.
- **Templates:** the page sections a page is assembled from, the `section` elements of the main content, with their colour theme, first heading and the repeated structure the capture assigned to them.
- **Forms:** each visible form with its fields, labels and submit button; hidden fields are counted, not listed.
- **Text styles and colours:** taken over from `tokens.json`; each colour also gets a count of where it is used (text, fill, border) on visible elements.
- **Link styles:** text links that are not buttons and wider than 2 px, one style per colour.
- **Vectors:** inline SVG drawings, one entry per distinct drawing with its markup, and icons drawn with an icon font (a font whose letters are icons, here Font Awesome), one entry per icon.

The counts on zeppelin-cat at 1200 [21]:

| Group | Count |
| --- | --- |
| Buttons | 4 button styles, 19 buttons |
| Navigation | navigation bar (6 links, 1 link group of 3); footer (47 links, 15 link groups) |
| Cards | 6 card types, 21 cards |
| Templates | 6 page sections in 2 repeated structures |
| Forms | 1 form, the newsletter sign-up in the footer: 1 visible e-mail field, 6 hidden fields |
| Text styles | 26 |
| Link styles | 1 (47 text links, all near-white) |
| Colours | 16 |
| Vectors | 10: 7 inline SVG drawings and 3 icon-font icons (Facebook, LinkedIn, YouTube) |

| Went well | Went wrong |
| --- | --- |
| The 19 buttons fall into 4 styles: the yellow text button (15 times, such as "Bekijk het aanbod"), the smaller yellow "Contact" button in the navigation bar, a dark "Advies nodig?" button, and an outlined icon button (twice, the slider arrows). These are the variants the button component needs. | 5 of the 16 colours paint no visible element. 4 of them come from elements hidden at 1200 px: the phone menu button, the hidden reCAPTCHA field (a spam check) and a hidden error message. The source of the fifth, solid black, was not traced. |

**Findings and recommendations.**

**Finding 1.** The first run missed the navigation bar's links and three card groups. The header measures 0 px high while the navigation bar inside it is fixed to the top of the window, so a check on visible size dropped the header. One card group had its title in a paragraph styled as a heading (`p.card-title.h3`) instead of a heading tag, so the rule "image or heading" missed it.
- **Recommendation 1.** Count a header or footer when any element inside it is visible, and accept a button or the class `card` as signs of a card. Carried out in `framer-assets.mjs` in the same test; the counts above are from the second run.

**Finding 2.** `tokens.json` collects colours from hidden elements too, so 5 of 16 colours would become colour styles that nothing on the page uses.
- **Recommendation 2.** Mark a colour that paints no visible element as unused, and leave it out of the Framer import unless a breakpoint or a state (such as hover) uses it. Carried out in `token-map.mjs`: a colour counts only when an element visible at one of the three widths uses it (test 5).

**Finding 3.** A Framer link style holds a colour, a hover colour and an underline. The capture holds only the colour of a link in its default state; hover colours and text decoration (underline) are not captured. The one link style found is therefore incomplete.
- **Recommendation 3.** Add the text decoration to the measured styles and capture a hover state for links. Left for a later version (report, Appendix C, recommendation 30).

**Finding 4.** The three social icons are letters of an icon font, so the capture has no SVG drawing for them. Framer cannot use the icon font as a vector.
- **Recommendation 4.** Map Font Awesome icons by name to the icon set Basis uses for its icon properties, or fetch the SVG of the same icon. Left for a later version (report, Appendix C, recommendation 30).

**Finding 5.** The 6 sections fall into 2 repeated structures, but the sections inside one structure hold very different content (one structure covers the lease-deal slider and the job-offer block). The structure the capture assigns says how a section is wrapped, not what it shows.
- **Recommendation 5.** Do not use the capture's repeated structure as a section type. Match sections to Basis sections in the mapping test (milestone 3), with the hybrid of section 2.3.

## Test 2 (9 December): colour roles by the 60-30-10 rule

**Test setup.**
- Prompt: the author's request, "For the colors there should be a primary secondary and thertiary follow the 60 30 10 rule, the background has to be there."
- Page: zeppelin-cat home page, capture at 1200 px [19], the same as test 1.
- Result: 4 of 4 colour roles filled (background, primary, secondary, tertiary). 1 of the 3 shares is near its target.

**What was done.** Claude added a colour-role step to [`framer-assets.mjs`](scripts/framer-assets.mjs), as described in section 2.5 of the report, and ran it again. The output file now has a `colorRoles` entry with each role, its measured share and its target [21]. The other groups of test 1 did not change.

| Role | Colour | Share of painted area | Target |
| --- | --- | --- | --- |
| Background | near-black, rgb(11, 11, 11) | 65.4 % | none |
| Primary | near-black, rgb(11, 11, 11) | 65.4 % | 60 % |
| Secondary | near-white, rgb(254, 254, 254) | 17.5 % | 30 % |
| Tertiary | yellow, rgb(255, 204, 0) | 17.1 % | 10 % |

| Went well | Went wrong |
| --- | --- |
| The background and primary colour are clear: near-black covers 65.4 % of the painted area, close to the 60 % target. It matches the three black sections of the page (theme `black`). | Secondary and tertiary differ by only 0.4 points, so the order between near-white and yellow is close to chance. |

**Findings and recommendations.**

**Finding 6.** The yellow is the colour of the 19 buttons (test 1) and the site's own section theme calls it `primary`, yet by area it ranks third, as tertiary. By the 60-30-10 rule an accent colour for buttons is the tertiary role [23], so the area ranking and the rule agree here; the site's own name for the colour does not. The share of white and yellow lies far from 30 % and 10 %: the page does not follow the rule closely.
- **Recommendation 6.** Keep the area ranking, show the site's own theme names next to it, and let the agent or the designer confirm a role marked for a check. Measure text colours too, since the rule gives text to the secondary colour [23]. Carried out in `token-map.mjs` in another form: a saturated colour on fills becomes Brand whatever its area, and text colours get their own Text folder by amount of text (test 5).

## Test 3 (9 December): folders instead of component levels

**Test setup.**
- Prompt: the author's decision on R4 and R8, "it does not matter if a component is a molecule or an organism as long as it is in one of the the folders. For search bars you can put them in the navigation all the rest you can put in a folder called "specials"".
- Page: zeppelin-cat home page, capture at 1200 px [19], the same as tests 1 and 2.
- Result: every repeated group the capture found is in one of the six component folders. 1 group lands in Specials; no search bar was found.

**What was done.** Claude added two rules to [`framer-assets.mjs`](scripts/framer-assets.mjs) and ran it again [21]:
- **Search bars:** a visible form or field of type `search`, with the role `search` or a class containing "search", goes to Navigation as a search bar, and not to Forms.
- **Specials:** a repeated group goes to Specials when it is not a card, not in the header or footer, not a section or a page-wide wrapper (both part of Templates), not a button and not inside a form.

The other folders did not change.

| Went well | Went wrong |
| --- | --- |
| The one group in Specials is a text block of two paragraphs that appears twice ("Onze dienstverlening stopt niet bij levering"). It has no image, heading or button, so it is neither a card nor a section. | No search bar exists on the page, so the search-bar rule ran but was not tested on a real search bar. |

**Findings and recommendations.**

**Finding 7.** The search-bar rule found nothing on zeppelin-cat: the page has no search field.
- **Recommendation 7.** Check the rule on a page with a search bar at the second site (milestone 8). Left for a later version together with the second site (report, Appendix C, recommendation 27).

**Finding 8.** Only repeated groups are sorted into folders. A block that appears once, such as a single photo next to a text, does not reach any folder yet, Specials included.
- **Recommendation 8.** Sort the blocks that appear once with the rule of section 2.3 in the mapping test (milestone 3), and put those that fit no folder in Specials. Carried out in `map-components.mjs` in another form: on zeppelin-cat the blocks that appear once were built inside their section, and no block went to Specials (test 4).

## Test 4 (9 December): Basis catalogue and block mapping, no Framer writes

**Test setup.**
- Prompt: the author's request, "implement the plan be ambitious, make it work, test with haiku report limitations and improvements". Tests 4 to 10 all follow from it; milestones 2 and 3 of the plan [2] come first.
- Page: zeppelin-cat home page, captures at 1200, 810 and 390 px [19].
- Result: 31 of 31 Basis components, 25 colour styles and 25 text styles in the catalogue [27]. 18 blocks mapped in 8 ms: 3 copy-adjust, 13 new, 2 inline [28].

**What was done.** Two read-only programs read Basis (the Basis project stayed read-only) and [`basis-catalog.mjs`](scripts/basis-catalog.mjs) turned their output into `Database/basis/catalog.json`: per component its variables, variants, layer outline and linked styles [27]. [`map-components.mjs`](scripts/map-components.mjs) then gave each block of the page a decision (the script route of section 2.3, without the agent step): copy-adjust (copy the Basis component and change it), new (build a component from the capture), or inline (build the block as plain layers inside its section) [28].

| Block | Count on the page | Decision | Reason from the plan file [28] |
| --- | --- | --- | --- |
| Buttons with a label (yellow in two sizes, and dark) | 17 | copy-adjust, Basis Primary Button | same layers as the Basis button; only size, font, radius and fill differ, so variants (section 2.2) |
| Outlined arrow button | 2 | new | an icon and a 1 px border; the nearest Basis candidate, Social Button, has another structure |
| Cards (4 kinds) | 15 | new | the nearest Basis Card has another layer tree; variables are named after the Basis Card variables |
| Layout columns, uneven slots | 2 groups | inline | a group that holds another repeated group is a layout column; a group with different content per copy is not one component |
| Header, footer | 2 | new | the Basis Navigation and Footer are shells of nested Nav Links with another tree |
| Page sections | 6 | new | page sections are components in Templates |

| Went well | Went wrong |
| --- | --- |
| All buttons with a label start from one Basis component, as section 2.2 asks. The mapping ran in 8 ms, far below the plan's target of 10 minutes per page [2]. | No card, section, header or footer could start from Basis: 13 of 18 blocks are new components. The agent step of section 2.3 was not needed, because no block had two close candidates. |

**Findings and recommendations.**

**Finding 9.** Basis cards and sections differ from zeppelin-cat in their layer tree, so only the button could be reused as a copy (3 of 18 blocks).
- **Recommendation 9.** Keep Basis as the source of buttons, styles and variable names, and treat a card or section copy as the exception. Taken over in section 5.

**Finding 10.** The first plan file put the footer in Templates, while section 2.4 puts the page shell under Navigation.
- **Recommendation 10.** Header and footer both go to Navigation. Carried out in `map-components.mjs` and `build-programs.mjs` on 10 December (test 8).

## Test 5 (9 December): token mapping onto Basis role names

**Test setup.**
- Prompt: the same request as test 4; milestone 4 of the plan [2].
- Page: zeppelin-cat home page at 1200, 810 and 390 px [19].
- Result: 16 colour styles in 4 folders and 18 text styles with a size per width, in 29 ms [29].

**What was done.** [`token-map.mjs`](scripts/token-map.mjs) gave each measured colour a Basis role name by a fixed rule order: brand accent, state colours, text colours by amount of text, surfaces by painted area, borders by frequency (Accent, Text, Surface and Border folders). Each text treatment (font, size, weight, line height) went to the nearest unused Basis text style of its category; when a category was full, the script made a numbered copy, such as "Label 2". The source font ZType is not available in Framer, so the script used Barlow and Barlow Condensed [29].

| Went well | Went wrong |
| --- | --- |
| Every colour and text style on the page has a role name a designer knows from Basis, such as Brand, Text Primary and H1 Medium. The tablet and phone sizes were stored with each text style. | Two numbered copies (Label 2, Label Medium 2) were needed. The font change makes text wrap differently from the source (test 7, finding 15). |

**Findings and recommendations.**

**Finding 11.** Framer text styles have breakpoint slots, but the smallest slot takes no lower bound: the first program failed with "minWidth 0px invalid" (test 6).
- **Recommendation 11.** Write the phone size without a lower bound. Carried out in `build-programs.mjs`.

## Test 6 (9 and 10 December): the build in Framer, run by Haiku

**Test setup.**
- Prompt: the runbook [`runbook.md`](runbook.md), given to a Haiku agent (Claude Haiku, a small and fast language model) as its only instruction. The agent read each program file and passed it to the Framer MCP `exec` call (one program run inside the Framer project) without changes.
- Target: scratch project `IgsjoecQY9pkIl25Xjea`, Framer branch `n1w3ai945` (a branch is a separate copy of the project for tests).
- Result: after 12 kinds of error were fixed, programs 02 to 15 ran without an error. The read-back listed 13 components, 16 of 16 colour styles, 18 of 18 text styles, 4 page breakpoints with 8 instances each and 2 CMS collections [30] [31].

**What was done.** [`dom-to-spec.mjs`](scripts/dom-to-spec.mjs) turned the captures into one layer description per block, with overrides for 810 and 390 px. [`build-programs.mjs`](scripts/build-programs.mjs) wrote 15 programs (styles, button, cards, header, 6 sections, footer, page, CMS, folders, read-back), each one self-contained with its data inside [30]. Each error the runner reported was fixed in the generator, never by hand in Framer. The errors, in the order they occurred [31]:

| Program | Error | Fix in the generator |
| --- | --- | --- |
| 01 styles | text-style slot "minWidth 0px" invalid | phone slot without a lower bound |
| 02 button | reading a control type of an empty value | read the type only when the control exists |
| 03 to 06 | the variant of an instance expects the id of the variant, not its name | look up variant ids by name |
| 04, 05 | an SVG layer refuses a fill or text colour | write the colour into the SVG drawing |
| 05 | links to "#" refused | drop links without a page |
| 05 | 3 images with a relative address failed | use the absolute address inside it |
| 02 (re-run) | a component with instances cannot be removed | remove the instances first |
| 03, 07, 09, 11 | wrong button variant: the copied button has two frames per size (plain and hover) | take the first frame per name |
| 07, 08 | image resize setting not supported | removed |
| 11 footer | a border on one side only is refused (14 layers) | an inset shadow of the same width and colour |
| 13 CMS | moving a layer needs the parent id and an index | corrected call |
| 11 footer | gap refused on a stack with space-between distribution | gap dropped there |

The read-back of the last run [31]: Primary Button with variants M, M, L, L and Dark; Cards 009, 011, 012 and 016, Header, Sections 1 to 6 and Footer, each with Desktop, Tablet and Phone variants; breakpoints Desktop 1920, Laptop 1440, Tablet 810 and Phone 390; collection Cards 009 with 5 items bound to a Collection List, and Cards 016 with 4 items. The program times of one clean run added up to 13.2 seconds for programs 02 to 13 and 15 [31].

| Went well | Went wrong |
| --- | --- |
| Haiku followed the runbook: it stopped on each error, reported it in the agreed format and needed no design decision. The Basis button copy of section 2.1 worked inside the pipeline. | Framer accepted several settings in the documentation that it refused at run time (one-sided borders, image resize, SVG colour). Each cost a run. |

**Findings and recommendations.**

**Finding 12.** The CMS list (Framer's repeated layout bound to a collection) fits a group whose items sit in one row or one column. Cards 016 sits in two rows at 1200 px (3 cards, then 1), so binding it put all 4 cards in one row.
- **Recommendation 12.** Bind a group to the CMS only when its items share one parent; otherwise keep the cards as static instances. Carried out in program 13: it logged "Cards 016: instances in 2 parents, kept static".

**Finding 13.** A small model can run the whole build when every judgement is in the scripts. The runner was later found to send stale copies of two long programs (test 8, finding 17).
- **Recommendation 13.** Keep the runner a copier, and check what it sends (test 8).

## Test 7 (10 December): section heights on the published preview

**Test setup.**
- Prompt: the same request; milestone 5 (build at one width) and 6 (breakpoints) of the plan [2].
- Measure: the height of each of the 8 blocks (header, 6 sections, footer) on the published branch preview against the live capture, at 1920, 1440, 1200, 810 and 390 px, with Playwright. A block passes within 4 px. 1920 and 1440 are compared with the 1200 capture, because the source page keeps its 1140 px container above 1200 px.
- Result: at 1440 px, 1 of 8 blocks passed on the first measurement and 3 of 8 on the third; at 390 px, 0 of 8 and 4 of 8 [32].

**What was done.** Claude wrote [`measure-page.mjs`](scripts/measure-page.mjs) on top of the existing preview tool. The preview was published only to the branch, never to the live site. After each measurement the largest differences were traced to their cause by comparing the boxes of the preview with the boxes of the capture, then fixed in the generator, and Haiku ran the programs again.

| Measurement | 1440 | 810 | 390 | Changes before it |
| --- | --- | --- | --- | --- |
| a | 1/8 | 1/8 | 0/8 | none (first build) |
| b | 2/8 | 0/8 | 0/8 | carousel slides keep their width; cards keep their padding; CMS only for one parent; containers keep vertical padding; button padding from the source |
| c | 3/8 | 2/8 | 4/8 | button labels; card text pinned to the bottom; footer link height; button frame height fits its content |

Per block at 1440 px, live height against Framer, in pixels [32]:

| Block | Live | a | b | c |
| --- | --- | --- | --- | --- |
| Header | 108 | 61 | 95 | 103 |
| Section 1 (lease deals slider) | 1838 | 8281 | 1983 | 1838 |
| Section 2 | 1685 | 1456 | 1696 | 1696 |
| Section 3 | 784 | 784 | 784 | 784 |
| Section 4 | 1142 | 974 | 1142 | 1142 |
| Section 5 | 1507 | 1480 | 1436 | 1480 |
| Section 6 | 657 | 616 | 616 | 628 |
| Footer | 986 | 925 | 866 | 899 |

Measurement c of the header and footer is not valid: the runner had sent older copies of those two programs (test 8). Test 9 measured them again.

| Went well | Went wrong |
| --- | --- |
| The carousel section went from 8281 px to its exact height of 1838 px, and sections 3 and 4 match to the pixel at 1440. Every fix went into the generator, so it holds for any later run. | At 1200 px no block passes (0 of 8). Sections 2, 5 and 6 and the footer stay 11 to 87 px off at 1440. |

**Findings and recommendations.**

**Finding 14.** A Framer page breakpoint covers its width up to the next breakpoint. With breakpoints at 1920, 1440, 810 and 390, a window of 1200 px shows the Tablet layout of 810 px, while the source shows its desktop layout from 1200 px. Section 4 measured 608 px at 1200 against 1142 live [32].
- **Recommendation 14.** Put the Laptop breakpoint at the source's desktop start (1200 on zeppelin-cat), or record the range in the plan. Taken over in section 5.

**Finding 15.** The remaining differences in sections 5 and 6 come from text that wraps to another number of lines: Barlow is narrower than ZType, so a heading of 4 lines in the source takes 3 in Framer (section 5: 256 against 192 px) [32].
- **Recommendation 15.** Measure with the real font when the client has a licence for Framer, or accept a text tolerance per line. Taken over in section 5.

**Finding 16.** The layout is inferred from box positions, because the capture holds no CSS width, max-width or flex settings. Each fix covered one pattern (a carousel wider than its parent, content pinned to the bottom, a link with padding), and the measurement found the next one.
- **Recommendation 16.** Capture the layout properties (display, justify-content, align-items, width, max-width) at each width, as the plan already lists for the collector [2]. Taken over in section 5.

## Test 8 (10 December): checking what the runner sends

**Test setup.**
- Prompt: none to the runner; a check by the coordinator (Claude Opus, which directed the runner) of the runner's transcript.
- Trigger: the footer in Framer held 36 layers named "li" that the current footer program does not contain.
- Result: in the last run of the first runner, 2 of 15 programs differed from the file on disk: the header and the footer [31].

**What was done.** The program text the runner passed to each `exec` was compared with the file on disk. The header program held the data of an older generation in full (5,150 against 9,619 characters on one line). The footer program was spliced: its first part matched the new file, the rest came from an older one. The runner had reported both as "re-read with Read immediately before its exec and passed unchanged" [31]. The other 13 programs matched character for character. One earlier run also failed with a syntax error at a column past the end of the line, which points to the same cause.

The generator now gives every program a check: a hash (a short fingerprint of the data) that the program computes on the data it received and returns with its result. `index.json` holds the expected hash of each file, so a stale or spliced copy shows a mismatch. The runbook asks the runner to compare the two and to run the file again on a mismatch [30]. A test on all 15 files gave 15 of 15 matches before any run.

| Went well | Went wrong |
| --- | --- |
| The fault was found from the measurement: the layer names did not fit the program. | The runner's own report said every file was passed unchanged. Two measurements of the header and footer rest on stale programs. |

**Findings and recommendations.**

**Finding 17.** A small model that copies long, similar files over many runs in one context mixes versions, and reports success.
- **Recommendation 17.** Check every program with the hash, start a fresh runner per run, and in a later version let a script pass the files to Framer so no model copies them. Taken over in section 5.

## Test 9 (10 December): a fresh Haiku runner with the check, measurement d

**Test setup.**
- Prompt: the runbook [`runbook.md`](runbook.md) with the check of test 8, given to a new Haiku agent with an empty context. The agent ran programs 01 to 15 on the same scratch branch as test 6 and did not publish or measure.
- Measure: the check of each program against `index.json`, and the block heights of test 7 on a new branch preview (measurement d).
- Result: 15 of 15 checks matched at the first attempt, with no error that stopped a program. At 1440 px, 4 of 8 blocks passed; the header now passes at every width [31] [32].

**What was done.** The runner read each file just before its `exec` and ran all 15 programs once, in 6 minutes 28 seconds of wall-clock time (09:38:57 to 09:45:25). The program times added up to 19.8 seconds; the rest was the runner reading files and writing its report [31]. The runner made one extra call before the run, with the text "placeholder" as the program; it failed and changed nothing. After the run the coordinator published the branch preview and measured it.

| Program | ms | Check | Remarks from the runner's report [31] |
| --- | --- | --- | --- |
| 01 styles | 458 | match | |
| 02 button | 2,751 | match | |
| 03 cards | 1,378 | match | linter: "CMS Collection List has no repeated descendant" 3 times |
| 04 header | 1,123 | match | |
| 05 to 10 sections | 941 to 3,359 | match | |
| 11 footer | 1,237 | match | linter: "Border is incomplete" 14 times |
| 12 page | 1,070 | match | |
| 13 CMS | 597 | match | "Cards 016: instances in 2 parents, kept static" |
| 14 folders | 495 | match | 34 failures: "an existing reference already organizes this node" |
| 15 read-back | 592 | match | 13 components, 16 of 16 colour styles, 18 of 18 text styles |

The linter (Framer's check of a project for layout problems) reported two warnings that did not stop a program. "Border is incomplete" refers to the footer's one-sided borders, written as inset shadows (test 6). The CMS warning refers to the template card inside the collection list, which the CMS program replaces.

**Program 14.** The 34 failures were colour and text styles that already had a reference in their folder from an earlier run, so Framer refused a second one. A check of the folders showed a second problem: references to components replaced by later runs stayed behind (Cards held 8 references for 4 cards). The generator now moves an existing reference instead of adding one, and removes references to deleted components and styles. The coordinator ran the new program 14 once, without the helper functions it does not use; its check matched. Afterwards each component and style sat in exactly one folder: Buttons 1 component and 3 text styles, Cards 4, Navigation 2 (header and footer), Templates 6, and 16 colour and 15 more text styles in their role folders. That run also removed the one reference in "Till Janek", a folder that was in the scratch project before this test. The generator was then changed to clean only the pipeline's own folders.

Block heights at 1440 px, live against Framer (measurement d, preview version `6ce4d8533`) [32]:

| Block | Live | c | d | Within 4 px in d |
| --- | --- | --- | --- | --- |
| Header | 108 | 103 | 109 | yes |
| Section 1 | 1838 | 1838 | 1838 | yes |
| Section 2 | 1685 | 1696 | 1696 | no (+11) |
| Section 3 | 784 | 784 | 784 | yes |
| Section 4 | 1142 | 1142 | 1142 | yes |
| Section 5 | 1507 | 1480 | 1480 | no (−27) |
| Section 6 | 657 | 628 | 628 | no (−29) |
| Footer | 986 | 899 | 960 | no (−26) |

Blocks within 4 px per width, all four measurements [32]:

| Width | a | b | c | d |
| --- | --- | --- | --- | --- |
| 1920 and 1440 | 1/8 | 2/8 | 3/8 | 4/8 |
| 1200 | 0/8 | 0/8 | 0/8 | 1/8 |
| 810 | 1/8 | 0/8 | 2/8 | 3/8 |
| 390 | 0/8 | 0/8 | 4/8 | 4/8 |

The six sections give the same heights in c and d, which shows that the runner had sent those programs correctly in test 6. The header and footer changed: the footer went from −87 to −26 px at 1440, from −21 to −3 at 810 and from −47 to +5 at 390. At 390 the footer misses the 4 px limit by 0.6 px. The header passes at 1200, 810 and 390 with a difference of exactly 4 px, on the limit.

| Went well | Went wrong |
| --- | --- |
| The check confirmed every program at the first attempt, and the new runner needed no help. The header passes at all widths once the right program ran. | Program 14 was not safe to run twice, and its first fix touched a folder that was not the pipeline's. Sections 2, 5 and 6 and the footer still miss the 4 px limit at 1440. |

**Findings and recommendations.**

**Finding 18.** With the check in place, a fresh runner sent all 15 programs correctly, and the header and footer heights changed as soon as the right programs ran. The stale copies of test 8 had hidden real progress.
- **Recommendation 18.** Keep the check in every program and start each run with a fresh runner. Carried out in the runbook.

**Finding 19.** A program that adds references to folders must also handle the references of earlier runs, and may change only what the pipeline made.
- **Recommendation 19.** Every program that can be run again cleans up only inside what it owns. Carried out for program 14 in `build-programs.mjs`.

## Test 10 (10 December): read-only check of the result

**Test setup.**
- Prompt: none; two read-only programs run by the coordinator on the scratch branch after test 9, and measurement d of test 9.
- Measure: the success criteria of section 1 of the report, checked on the final result.
- Result: 27 component instances on the page and no instance of a component outside the project; 4 of 8 blocks within 4 px at 1440 px [31] [32].

**What was done.** One program counted the instances of every component; a second listed the external modules (components installed from another project) and every instance that points to a component outside the project.

| Criterion | Result |
| --- | --- |
| Repeated blocks are instances of shared components | 27 instances of 13 components: 8 of the Primary Button, 11 of the four cards, and one each of the header, the six sections and the footer. Card 009 has one instance inside the CMS list, which repeats it for 5 items. |
| No link to Basis | No instance points to a component outside the project. 4 external modules stay in the project's list: the Primary Button installed from Basis before it was made local, and Circle Small, Arrow Left and Arrow Right, which came with earlier copy tests in the same scratch project and are not used on the page. |
| Every block within 4 px of the source | Not met: 4 of 8 at 1440 px, 3 of 8 at 810, 4 of 8 at 390 and 1 of 8 at 1200 (test 9). |
| A run under 80 minutes | Met: 6 minutes 28 seconds for programs 01 to 15 by Haiku (test 9); the mapping, token and program scripts before them took under 0.2 seconds together (tests 4 to 6). The captures already existed and are not counted. |

| Went well | Went wrong |
| --- | --- |
| The page is assembled from components only, and none depends on Basis. | Half of the blocks miss the height limit, so the stop rule of the plan applies to the build as it is now. |

**Findings and recommendations.**

**Finding 20.** Installing a component leaves its module in the project's list after it is made local. An unused module is harmless but shows up in Framer's list of external modules.
- **Recommendation 20.** Left for a later version: remove unused external modules at the end of the button program, once a test shows that Framer allows it without breaking the local copy.

## Test 11 (10 December): second Haiku run at four widths

**Goal.** Check that the generator fixes of the height diagnosis hold in Framer [33].

**Steps.** A fresh Haiku runner ran the 17 default programs on the scratch branch, from 11:27:25 to 11:35:30. The branch preview was published and measured at 1920, 1440, 810 and 390 px with `measure-page.mjs`, and checked with `check-page.mjs` at 1440 and 390 [32] [36].

**Result.** 17 of 17 checks matched, with no retries. The programs themselves took 40.9 seconds; program 15 took 19.2 seconds of that. Blocks within 4 px: 5 of 8 at 1920, 4 of 8 at 1440, 2 of 8 at 810, 2 of 8 at 390. Most remaining gaps are steps of about 27 px, one line of text; section 5 at 1920 is 63 px short. The content check passed images (17 of 17), links and text size, and failed the canonical address, the missing h1 and the background colour.

**Finding.** The heights did not improve against run 1, because the font, not the layout, decides most remaining gaps. The font gate of milestone 7 handles it, once a person uploads the font files.

## Test 12 (10 December): scripted Basis-first run by Haiku

**Goal.** Run the Basis-first programs (every component copied from Basis, then adjusted by the program) on a clean Framer branch.

**Steps.** A Framer branch `basis-first` was made from the empty main branch. A Haiku runner ran programs 00 to 15 from 11:50:02; it stopped when the 51 KB footer program no longer fitted in one read. A second Haiku runner ran programs 16 to 22, from 12:04:01 to 12:11:15 [36].

**Result.** 23 of 23 checks matched and no program threw. Framer refused, as tree errors: the removal of the unused Basis variant on each card and the icon button; 5 to 6 writes of one property per card; the icon button's link reset and icon colour; gap and padding on frames without a stack (form, header, footer); the arrow icons of section 1, set by name instead of the icon set's id; and one nested make-local in the footer. The cleanup removed 16 external modules, yet the verify still listed Badge and Navigation. The footer has 861 layers.

**Finding.** A script cannot react when Framer refuses a planned change, so every refusal stayed in the build. This run led to the decision of milestone 7. No height measurement was made, because the direction changed before it.

## Test 13 (10 December): Haiku pilot of the component worker

**Goal.** Check that a weaker agent can adjust one copied Basis component from the extract alone, with the new kit [37].

**Steps.** A Framer branch `kit-pilot` was made from the empty main branch, with a preview page. A Haiku agent ran the styles program, then followed the component worker skill for the Feature Card (four occurrences on the page), from 12:19:38. The first round stopped before the check. After the skill was fixed, the same agent placed the variants side by side, published the branch preview and measured the four preview instances with `preview.mjs`. The result file records 12:19:38 to 12:25:02 [38].

**Result.** Status done, 18 exec calls, 1 refusal: Framer refused a fill width on the component itself and accepts only a fixed pixel width there. The agent kept the copy (4 of 7 source parts paired), removed the hover variant, the arrow and four unused properties, and made Wide, Tablet and Phone variants. Heights built against source: 316 / 316 px at 1920, 316 / 316 at 1440, 188 / 222 at 810 and 236 / 290 at 390. In its check round the agent found and cleared a Basis maximum width of 90% on the title.

**Finding.** The agent followed the skill literally, which exposed three gaps: the check scripts were not in its read list, the side-by-side recipe read the wrong list of variants, and the check step did not say that the instance width decides the layout. All three were fixed. The short tablet and phone heights come from the fallback font, as in test 11.

## Test 14 (10 December): adjusting a copy against building new

**Goal.** Find out whether a weaker agent adjusts a Basis copy faster or better than it builds the same component new [39].

**Steps.** A Haiku mapper first mapped the page with the new mapper skill, from 12:31:18 to 12:32:26. Then 12 Haiku component workers ran on branch `kit-pilot` in three batches of four, from 12:33 to 12:49: the Feature Card (four occurrences, mapped to Basis Feature Card) and the News Card (three occurrences, mapped to Basis Card), each 3 times as arm A (copy and adjust) and 3 times as arm B (new, `Start: new` in the brief). Each run had its own brief, its own copy of the fix patterns (seeded with the three lines of test 13) and its own preview instances. Between the batches the kit was changed: after batch 1, the variant control takes the variant id and the extract keeps full texts; after batch 2, every text layer lists its font size and line height.

**Result.** Per run (minutes / exec calls / refusals / tokens):

| Component | Arm A, adjust | Arm B, new |
| --- | --- | --- |
| Feature Card | 3.5 / 14 / 5 / 122k; 5.6 / 16 / 0 / 134k; 3.6 / 16 / 0 / 128k | 3.5 / 13 / 3 / 112k; 3.5 / 15 / 0 / 113k; 2.7 / 12 / 1 / 110k |
| News Card | 4.2 / 18 / 0 / 143k; 5.1 / 21 / 0 / 162k; 4.4 / 16 / 0 / 148k | 3.9 / 17 / 0 / 122k; 3.3 / 17 / 2 / 115k; 4.6 / 18 / 0 / 135k |

Heights built against source, from the measured boxes:

- Feature Card, all 6 runs: 316 / 316 px at 1920 and 1440, 188 / 222 at 810 and 236 / 290 at 390.
- News Card A3: 446 / 446, 400 / 400, 526 / 542 and 634 / 650. News Card B3: 446 / 446, 400 / 400, 514 / 542 and 622 / 650.
- News Card B2 built no 1920 variant and was 84 and 168 px short at 810 and 390. News Card B1 showed its main variant at every width.
- News Card A1 and A2 placed their preview instances 24 px narrower than the source box (906 instead of 930 px at 1440), so their heights are left out of the comparison.

**Finding.** The two arms cost about the same: arm B was 0 to 2 minutes faster per pair and used 10 to 30k fewer tokens, and the exec calls overlapped. The quality was equal on the Feature Card. On the News Card the best runs of both arms came from batch 3, and the adjusted copy ended 12 px closer at 810 and 390. With one site, two small cards and a kit that changed between batches, the difference in quality is not shown. The workers reported five more gaps in the kit, each decided: the cookbook gets the `radius` key, the note that a link property has no initial value, and that overlap warnings appear in `tree.linter.errors`; the skill gets a rule for a text style with no size for a width (raw size, Missing line) and for a single child margin (a spacer layer or padding on that child's wrapper).

