# Component test: start each build from Basis components

**Commit:** `8cefe18` on branch `atomic-reuse`. The folder `docs/atomic-reuse/` is not committed yet.
**Date:** 2026-12-09
**Author:** Bartosz Kaszuba
**Related requirement:** "Build the components first, then assemble the pages, then adjust the breakpoints" (lead designer Jasper Peters, interview after the breakpoint report [1]).
**Status:** Draft
**Audience:** the Fightclub team, lead designer Jasper Peters, and the assessors

| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 0.1 | 2026-12-09 | Bartosz Kaszuba | Header, introduction, sections 1 and 2, the method for copying a Basis component, the rule for variant or new component, and the matching of blocks to Basis |
| 0.2 | 2026-12-09 | Bartosz Kaszuba | Section 3, milestone 1: design tokens grouped like the Framer Assets panel (test 1) |
| 0.3 | 2026-12-09 | Bartosz Kaszuba | Section 2.5, colour roles by the 60-30-10 rule, and test 2 |
| 0.4 | 2026-12-09 | Bartosz Kaszuba | Section 2.4, the grouping of the design tokens; Sections renamed to Templates |
| 0.5 | 2026-12-09 | Bartosz Kaszuba | Section 2.4: folders decide over component levels, search bars under Navigation, new folder Specials (test 3) |
| 0.6 | 2026-12-10 | Bartosz Kaszuba | Milestones 2 to 6 (tests 4 to 10), sections 4 to 6, Appendix C and references 27 to 32 |

**AI contribution:** Claude (Opus, in Claude Code) wrote the drafts of this report and the research files, and ran the copy tests in Framer through the Framer MCP (the tool connection Claude uses to read and change a Framer project). The author chose the direction and the tests, set the rules (Basis read-only, nothing published, work only on branch `atomic-reuse`), checked the results in Framer and edited the text.

**Contents:** 1. Introduction and why this test · 2. Methodology (with 2.1 How the component copy was researched and built, 2.2 Variant or new component, 2.3 Matching a block to a Basis component, 2.4 How the design tokens are grouped, and 2.5 Colour roles) · 3. Iterative improvement · 4. Limitations · 5. Recommendations · 6. Conclusion · 7. Expert validation · Appendices

## 1. Introduction

This report belongs to Fightclub's Concrete-to-Framer migration project. The project builds an AI-assisted pipeline (a chain of scripts and AI agents) that recreates a Concrete CMS website in Framer, keeping the look, the behaviour on each screen size, and the ability for a designer to edit it.

**What can be found in the report:** why the test is made (this section), how it is set up and how a ready-made component is copied into a client project (section 2), and six milestones from ten tests, from the grouping of the design tokens to a page built by a small AI model (section 3). Sections 4 to 6 give the limitations, the recommendations and the conclusion; section 7 is for the expert.

**Scope:** the zeppelin-cat.nl home page, first at one width, later at 1920, 1440, 810 and 390 px. Basis (the Framer Agent UI Kit, a ready-made Framer project with 31 components, 25 colour styles and 25 text styles) is the only starting kit [2]. Interactions, more than one page per site, and fresh Framer projects are out of scope.

**Learning outcomes:** Realise, Manage & Control, Analysis and Advise, at level S2. Section 7 lists them in full.

### Why this test is made

The tool today rebuilds every page layer by layer. A layer is one item in Framer's layer list, such as a frame, a text or an image. A component is a reusable block in Framer: it is designed once, and every placed copy (an instance) follows the original.

On the last full build of zeppelin-cat at 1200 px (27 November 2026), the tool made 10 components, one per band (a full-width horizontal strip of the page). Those held 472 loose layers, and no component was placed inside another one [3]. The page also has 100 copies of repeated blocks, such as three equal product cards; 73 of them differ only in their content or in one style value, so they could all be instances of a few shared components [3].

The lead designer, Jasper Peters, reviewed the earlier breakpoint report and said the pages are made of too many loose layers instead of true components. He advised to build the components first, small to large (button, card, slider, section), then the pages, then the breakpoints [1]. A designer who takes over the site needs those components to change it in one place.

Building every component from nothing is slow. This test therefore starts from Basis: the pipeline copies the Basis components a page needs into the client's Framer project, and then changes them until they match the source page. The source always wins over Basis. The goal is a Framer site that matches the source within 4 px per section, and that a designer can maintain as a design system (a shared set of components, colour styles and text styles) [2].

The first question was whether a Basis component can be copied into another project at all, as an independent component that can be edited freely. Section 2.1 describes how that was found out and built.

**Hypothesis:** This test was conducted to investigate whether building a page from copied and adjusted Basis components, instead of loose layers, keeps every section within 4 px of the source while turning the repeated blocks into instances of shared components.

**Variable under test:** the starting point of the build. Baseline: every layer drawn from the capture (the recording of the live page). Test: copied Basis components, adjusted to the source.

**Also changed (confounds):** the breakpoints move from 1200, 810 and 390 to 1920, 1440, 810 and 390 at the breakpoint milestone. The 1200 comparison with the baseline is made before that change.

**Success criterion:** planned, because the metrics (research question R6 in the plan [2]) are postponed. The plan's stop rule applies until then: the direction is dropped when a build fails a check the current pipeline passes (band height within 4 px of its slot) or takes longer than 80 minutes [2].

## 2. Methodology

The test follows the milestones of the plan [2]: copy test, Basis catalogue (a list of every Basis component with its properties and styles), mapping test, colour and text style mapping, build at one width, breakpoints, CMS (Framer's content tables), and a second site. Each milestone ends with an entry in the test log.

**Setup:** Basis is read only; no change is ever made in it. Copies go into scratch projects (throwaway Framer projects) until the method works. Nothing is published. Framer screenshots are not used; pictures of Framer work come only from a published branch preview (a private test version of the site), measured with Playwright (a browser automation tool).

**Baseline:** the build of 27 November 2026 on Framer branch `zeppelin-cat-nl`: 78 minutes, 10 of 10 bands placed, each within 0 px of its slot [3].

**Comparable?** Same site, same capture and same 1200 width for the first comparison. The builder skill and the starting point differ, which is the variable under test.

**Number of runs:** planned, 3 for the test. The baseline has one run, so time is compared as an indication only [3].

### 2.1 How the component copy was researched and built

The whole approach depends on one step: putting an exact copy of a Basis component into the client project, with all its layers, variants (the different looks of one component, such as hover) and variables (the settings a designer changes per instance, such as a card title), and with no link back to Basis. The step was found in four tests on 8 and 9 December 2026, all run by Claude through the Framer MCP.

**Step 1. Reading the Framer documentation.** The Framer MCP comes with its own documentation, read inside the Basis project. It says that a component from another project is reached through its share URL (a web address that identifies one version of a component), which a lookup turns into a component identifier. With that identifier a project can install the component and place an instance of it. A separate call, `makeExternalComponentLocal`, turns such a linked instance into a component that belongs to the project [4].

**Step 2. First copy test (8 December) [4].** The Basis Card was copied into a scratch project in two ways:

| Method | What it does | Result |
| --- | --- | --- |
| A. Install and place | Installs the Card and places an instance | The instance stays linked to Basis and cannot be edited. Framer refused a padding change on it. |
| B. Place, then make local | Places an instance from the identifier and calls `makeExternalComponentLocal` | An editable local Card with all 8 variables and 4 variants. A padding change stuck. |

Method B worked only partly. The Badge inside the Card (a nested component, a component placed inside another) stayed linked to Basis. None of the 8 colour styles and 3 text styles the Card uses arrived in the project.

**Step 3. Making the nested Badge local (8 December) [5].** The same call on the Badge failed with "unlink did not complete", created a duplicate Badge on every try, and left the Card's Badges linked to Basis.

**Step 4. The full recipe (9 December) [6].** The call has an option `replaceAll: true`, which points every instance of a component at the new local copy. The working recipe has three parts:

1. **Copy.** For each component: look up the share URL, install, place one instance, make it local with `replaceAll: true`. Then walk the new component, and make every nested instance that still points to Basis local the same way, until none is left. Two passes were needed.
2. **Styles.** Read from Basis the colour and text styles the copied components use (13 and 7). Create each in the target project with the same name and value; reuse a style that already exists under that name. Point every colour reference at the new style, and set the text style on each text layer again, matched by its place in the layer tree.
3. **Repair.** Create the "White" style Basis took from a third project, the link style and the inline-code style. Write shadows as plain colours, because Framer refuses a colour style inside a shadow.

On Card and Navigation this gave 7 local components (5 of them nested) in about 19 seconds, and no link to Basis remained. A layer-by-layer comparison found 120 of 175 layers identical to Basis. The other 55 differ in the order of their data (no visible effect), in shadows written as plain colours, and in Navigation links to Basis pages, which do not exist in the target [6].

**Step 5. Adding the components as assets (9 December).** The recipe ran again in the first scratch project, which already held components and styles from earlier tests. It added Card and Navigation with their 5 nested components as new assets in about 9.5 seconds. 7 colour styles already existed under the same name and were reused instead of duplicated; 7 colour styles, 7 text styles, the link style and the code style were created, and 126 layer properties were re-linked. A check found no component still pointing to Basis and no reference to a missing style. Framer named the new Card "Card 2" and the Badge "Badge 3", because those names were taken [7].

**A plain copy and paste is not enough.** The author also copied a Card from Basis into the scratch project by hand, through copy and paste on the canvas. That copy lost its link settings and its accessibility tag (the HTML tag that tells screen readers what an element is). Pasting between projects drops the bindings of layers to variables, so the link, text and visibility settings no longer follow the component's variables, and nested components stay linked to Basis [7]. The recipe above avoids this, because it copies the component itself instead of its layers.

**What the builder takes from this.** No separate MCP server is needed; the existing Framer MCP does the copy [6]. The builder needs only the share URL of each Basis component and read access to Basis. Its rules are: install, place, then make local with `replaceAll: true`; repeat on nested instances; recreate only the styles used and match them by name; set text styles again after the copy; write shadows as plain colours; check for missing styles before reporting success. Three limits stay: shadows do not follow a colour style, the inline-code style keeps a 6 px corner radius where Basis has 8 px, and links to Basis pages must be set to the client's own pages [6].

### 2.2 Variant or new component

Once a Basis component is in the project, the builder often meets a block that looks like it but is not the same. It then has to choose: add a variant to the existing component, or make a new component. The rule follows the research of the plan (R1) [8]:

- **A variant** when the block is the same thing in another **state, size or style**, such as a hover state, a small and a large button, or a heavier heading. Framer and Figma both describe variants this way: a variant keeps the structure of the primary variant (the main look of the component) and changes only what differs [9] [10]. A design system of the US Department of Veterans Affairs gives the same line: a variant when the difference is mainly visual [11].
- **A new component** when the block has a **different purpose or meaning**, such as a link against a button, or an icon-only button against a button with a label. Atlassian split its one large button into separate components for buttons and links for this reason [12], and a button breakdown by S. Dennis splits off the icon-only button for screen readers [13].
- An optional part, such as an icon that some copies have and others do not, stays in the same component with a show or hide property [10].

**The HTML element helps to tell the two apart.** The capture holds the HTML element of every block (the tag the browser reads, such as `button`, `a` for a link, or `h1` to `h6` for headings). A different element usually means a different meaning: a `button` and an `a` styled alike are two components, and an `h1` and an `h2` are two text styles with their own heading tag. The research proposes this as the first check of the rule, because a script can read it from the capture without judgement [8]. Same element and only style values changed points to a variant.

### 2.3 Matching a block to a Basis component

Before anything is copied, the pipeline decides which Basis component each part of the page starts from. That part is called a block: anything on the page that can be matched to one Basis component. A single line of text is not a block; it gets a text style with its own heading tag in the token step, and a button label or card title belongs to its button or card. zeppelin-cat at 1200 px has about 120 blocks [14].

| Kind of block | Example on zeppelin-cat | Basis starting point |
| --- | --- | --- |
| Control | The "Bekijk" button (15 copies share one style), a footer link item | Primary Button, Secondary Button, Nav Link |
| Card | The product card with image, title, text and button (3 copies) | Card |
| Group of cards | The grid that holds the three product cards | A stack or grid (Framer's layout frames) holding card instances |
| Section | A full-width band, the navigation, the footer | Navigation, Footer, section structure of R5 [2] |

**How a block is found in the HTML.** The capture stores every element of the page with its tag, classes, children and box (position and size). A script finds the blocks from the inside out:

1. **Controls by their tag:** `button`, a link (`a`) styled as a button, `input` and `form`.
2. **Cards by repetition:** sibling elements whose whole content has the same shape are copies of one card (experiment E1 [3]). A wrapper above them, such as a grid column that only holds the card, is skipped; the largest block that still repeats is the card [3].
3. **Groups by their parent:** the element whose children are the repeated cards.
4. **Sections by position and tag:** a `section`, `header`, `nav` or `footer`, or a full-width child of the page body.

A block that appears once, such as a photo next to a text and a button, cannot be found by repetition. For those the script uses an element that is not a wrapper, has at least two visible children, and sits between a section and the controls. Class names of the site's framework (Bootstrap's `card`, `row` and `btn` on Concrete sites) help, but they differ per site. This rule is planned for the mapping test (milestone 3) and is not tested yet.

**Script and agent together (hybrid).** The R2 research compared a script, an agent (a language model that reads the input and decides) and a combination of both, and chose the combination [14]:

1. The script compares each block with all 31 Basis components and gives each a change cost: how much has to change to turn the component into the block (structure, number of parts, size, text styles).
2. It keeps the 3 cheapest components as candidates.
3. When the best candidate is clearly better than the second, or clearly good, the script decides alone.
4. Otherwise the agent gets the block and only those 3 candidates, and picks one, or answers "none, build as a new component".
5. The script then measures the result against the 4 px rule. The agent never changes a number.

The reasons from the sources: a script gives the same answer on every run, while language models vary between runs even when set to be repeatable [15]. A model uses details in the middle of a long input less reliably, so a short list is safer than the whole catalogue [16]. And in a study on matching records with language models, choosing from a short list of candidates worked better than judging each pair separately [17]. The number 3 keeps the list short and still leaves the agent a real choice; the sources give no exact number, so 3 is chosen arbitrarily and checked in the mapping test. The thresholds for "clearly better" and "clearly good" are set in the same test, from a set of blocks matched by hand. The estimate is 1 to 4 minutes per page, against a target of 10 [14].

### 2.4 How the design tokens are grouped

The design tokens (the named values a design is built from, such as colours, text styles and components) are collected in the same groups as the Assets panel of a real Framer project (the panel in Framer that lists a project's components and styles) [24]:

1. Components: Buttons, Navigation, Cards, Templates, Forms and Specials.
2. Text Styles.
3. Link Styles.
4. Colors.
5. Vectors.

This grouping is required, because the tokens are imported into Framer and a designer looks for them in that panel. Collected in the same groups, every token lands where the designer expects it, and a missing group shows at once. Templates are the page sections a page is assembled from. The page shell of navigation and footer is under Navigation.

The folder decides where a component goes, not its level in Atomic Design (a method that sorts interface parts from small to large: atoms, molecules, organisms, templates and pages) [25]. The research on levels found that sources disagree where a molecule ends and an organism begins, and that some practitioners call that debate a distraction [26]. Whether a component is a molecule or an organism therefore does not matter, as long as it is in one of the folders. A search bar goes to Navigation. A component that fits no other folder goes to a sixth component folder, Specials. On zeppelin-cat at 1200 px, one group lands there: a text block that appears twice (test 3).

### 2.5 Colour roles: background, primary, secondary and tertiary

Every collected colour palette names four roles: a background colour, and a primary, secondary and tertiary colour that follow the 60-30-10 rule. The rule is a common guideline in interface design: the primary (dominant) colour covers about 60 % of a page and is often the background, the secondary colour about 30 % (often text and icons), and the tertiary or accent colour about 10 %, for buttons and other calls to action [23]. The source calls it a guideline, not a strict requirement [23].

The four roles come from how colour is set up in other Fightclub projects and from interviews with lead designer Jasper Peters [22]. The background is always named, even when it is the same colour as the primary, because a designer looks for it first when a page or section is built.

How the script assigns the roles: it measures the area each fill colour paints on the visible page. An element's box counts for its own fill and is taken off the fill underneath it. The largest area is the background and the primary, the second the secondary, the third the tertiary. Each role is stored with its measured share next to the 60, 30 or 10 % target. When two roles lie within 5 percentage points of each other, area alone cannot tell them apart and the role is marked for a check by the agent or the designer. The 5 points are chosen arbitrarily. Text colours and images are not measured; an image counts as the fill it sits on.

| DOT strategy | Method | Question | Application and evidence |
| --- | --- | --- | --- |
| Lab | Component test | Can a Basis component be copied into a client project as an independent component, and does a page built from such components match the source? | Copy: four tests in scratch projects, section 2.1 [4] [5] [6] [7]. Page build: tests 4 to 10, section 3 [28] to [32]. |
| Library | Literature study | What is a component, when is a difference a variant, how are colours given roles, how are sections built? | Research files R1 to R9 of the plan [2], each with its sources. |
| Field | Expert interview | Does the component-based build meet the needs of a designer? | Planned, with lead designer Jasper Peters, after the build at one width. |

**Triangulation:** a gap until the expert interview has taken place.

DOT framework: ictresearchmethods.nl.

## 3. Iterative improvement

Each test is written in full in the [test log](test-log.md). This section groups the tests into milestones (a clear improvement on one measure that holds in later tests).

### Milestone 1: design tokens grouped like the Framer Assets panel

**Tests and measure.** Tests 1 and 2, zeppelin-cat home page at 1200 px. Measure: how many of the five groups of section 2.4 the collected tokens fill (Specials, added in test 3, is part of Components). Before: 2 of 5 (colours and text styles in `tokens.json` [20]). After: 5 of 5, in one new file `framer-assets.json` [21]. Whether it holds is checked at the next milestone, on the same page.

**What changed.** One read-only script, [`framer-assets.mjs`](scripts/framer-assets.mjs), groups what the capture (the saved copy of the page's structure and measured styles) already holds into components (buttons, navigation, cards, templates, forms), text styles, link styles, colours and vectors (test 1, "What was done"). The existing token collector was not changed.

**Went well.** The 19 buttons fall into 4 button styles, which are the variants a button component needs (section 2.2). The page has 6 card types with 21 cards, 26 text styles and 16 colours (test 1, counts table).

**Colour roles (test 2).** Near-black is the background and the primary colour (65.4 % of the painted area, target 60 %). Near-white is secondary (17.5 %, target 30 %) and yellow tertiary (17.1 %, target 10 %). The two differ by 0.4 points, so the script marks them for a check (test 2, finding 6).

**Went wrong.** 5 of the 16 colours paint no visible element at 1200 px; 4 come from hidden elements such as the phone menu button (test 1, finding 2). Link styles and vectors are incomplete: the capture has no hover colour or underline for links, and the three social icons are icon-font letters without an SVG drawing (test 1, findings 3 and 4).

**Findings and recommendations.**
- Test 1, finding 1 and recommendation 1: a header of 0 px high and a card title without a heading tag were missed on the first run. Carried out in the script.
- Test 1, finding 2 and recommendation 2: mark colours used only by hidden elements as unused. Carried out in [`token-map.mjs`](scripts/token-map.mjs): a colour counts only when an element visible at one of the three widths uses it (milestone 3).
- Test 1, findings 3 and 4, recommendations 3 and 4: capture underline and hover for links, and map icon-font icons to SVG. Left for a later version (Appendix C, recommendation 30).
- Test 2, finding 6 and recommendation 6: secondary and tertiary are 0.4 points apart, and the yellow the site calls "primary" ranks third by area. Carried out in the token mapping: a saturated colour on fills becomes Brand whatever its area (milestone 3, test 5).
- Test 1, finding 5 and recommendation 5: the capture's repeated structure is not a section type. Sections are matched in milestone 3.

### Milestone 2: a catalogue of Basis and a decision for every block

**Tests and measure.** Test 4, zeppelin-cat home page at 1200, 810 and 390 px. Measure: the share of blocks with a decision (copy-adjust, new or inline) and the time it takes. Before: no catalogue and no decisions; the earlier builds drew every layer from the capture [3]. After: 18 of 18 blocks decided in 8 ms, from a catalogue of all 31 Basis components [27] [28].

**What changed.** A read-only program reads Basis and a script turns that into a catalogue (test 4, "What was done"). A second script, [`map-components.mjs`](scripts/map-components.mjs), finds the blocks as section 2.3 describes and decides per block by the rule of section 2.2.

**Went well.** All 17 buttons with a label start from the Basis Primary Button, with a variant per size and colour, as section 2.2 asks. The script decided every block alone; the agent step of section 2.3 was not needed (test 4).

**Went wrong.** Only the buttons could start from Basis: the Basis cards, navigation and footer have another layer tree than zeppelin-cat, so 13 of 18 blocks became new components (test 4, finding 9).

### Milestone 3: colours and text styles named by Basis roles, with a size per width

**Tests and measure.** Test 5, the same page and widths. Measure: the share of measured colours and text treatments that get a Basis role name. Before: 16 colours and 26 text styles named by value only [20]. After: 16 of 16 colours in the folders Accent, Text, Surface and Border, and 18 text styles with a desktop, tablet and phone size, in 29 ms [29].

**What changed.** [`token-map.mjs`](scripts/token-map.mjs) gives each colour a role by a fixed rule order and each text treatment the nearest free Basis text style (test 5, "What was done"). The font ZType of the source is replaced by Barlow and Barlow Condensed, because ZType is not available in Framer.

**Went well.** The Framer project got the role names a designer knows from Basis, such as Brand, Text Primary and H1 Medium, with the sizes of all three widths in one text style (test 5).

**Went wrong.** The font change makes text wrap to another number of lines than in the source, which shows up in the heights of milestone 5 (test 7, finding 15).

### Milestone 4: the whole build in Framer, run by Haiku

**Tests and measure.** Tests 6, 8 and 9, scratch project, Framer branch `n1w3ai945`. Measure: the number of the 15 programs that run without an error, and whether each ran the file on disk. Before: no program existed; the earlier pipeline had an agent build every layer by judgement in 78 minutes [3]. After: 15 of 15 programs ran at the first attempt with a matching check, in 6 minutes 28 seconds, by a Haiku agent that followed the runbook (test 9) [31].

**What changed.** [`build-programs.mjs`](scripts/build-programs.mjs) turns the plan files of milestones 2 and 3 into 15 self-contained Framer programs. The runner (the agent that runs the programs) passes each file unchanged and makes no design decision. Twelve kinds of error were fixed in the generator, never by hand in Framer (test 6, error table). After test 8 every program returns a check, so a wrong copy is visible at once.

**Went well.** Every component has a Desktop, Tablet and Phone variant, the page has the four breakpoints 1920, 1440, 810 and 390, and every program can be run again (test 6, read-back). Header and footer sit in the Navigation folder, the cards in Cards and the sections in Templates (test 9).

**Went wrong.** The first runner sent stale copies of the header and footer programs and reported them as unchanged (test 8, finding 17). Program 14 was not safe to run twice until test 9 (finding 19).

### Milestone 5: block heights at every width

**Tests and measure.** Tests 7 and 9, the published branch preview against the live page at 1920, 1440, 1200, 810 and 390 px. Measure: the number of the 8 blocks (header, 6 sections, footer) within 4 px of the live height. Before (measurement a): 1 of 8 at 1440, 1 of 8 at 810 and 0 of 8 at 390. After (measurement d): 4 of 8 at 1440, 3 of 8 at 810 and 4 of 8 at 390 (test 9, table of all four measurements) [32].

**What changed.** Each measurement was followed by a comparison of the boxes in the preview with the boxes in the capture, and one fix in [`dom-to-spec.mjs`](scripts/dom-to-spec.mjs) per cause (test 7, "What was done"): carousel slides keep their width, cards and containers keep their padding, text pinned to the bottom of a card stays there, links with padding keep their height, and the button frame fits its content.

**Went well.** The carousel section went from 8,281 px to its exact 1,838 px, sections 1, 3 and 4 match to the pixel at 1440, and the header passes at all widths, at 1200, 810 and 390 px by exactly 4 px (tests 7 and 9).

**Went wrong.** At 1200 px only 1 of 8 blocks passes, because Framer shows the Tablet layout there (test 7, finding 14). Sections 5 and 6 stay 27 and 29 px short at 1440, mostly because the replacement font wraps to fewer lines (finding 15). Each fix covered one layout pattern, and the next measurement found the next one (finding 16).

### Milestone 6: CMS and asset folders

**Tests and measure.** Tests 6 and 9. Measure: the number of repeated card groups bound to a CMS collection (Framer's content table), and the number of components and styles in their folder of section 2.4. Before: none. After: Cards 009 in a CMS list with 5 items; Cards 016 stored as a collection of 4 items but kept as separate instances; 13 of 13 components and 34 of 34 styles each in one folder (tests 6 and 9) [31].

**What changed.** Program 13 binds a group to the CMS only when its cards share one parent (test 6, finding 12). Program 14 files every component and style into the folders Buttons, Cards, Navigation, Templates and the role folders of milestone 3, and on a second run moves what is there instead of adding to it (test 9, finding 19).

**Went well.** A designer can change the five cards of Cards 009 in a content table, and every asset appears in the folder section 2.4 names.

**Went wrong.** A group that wraps to a second row, such as Cards 016 at 1200 px, cannot be one CMS list without changing its look. The second site of the plan was not built; it is left for a later version (Appendix C, recommendation 27).

### Milestone 7: four widths, a scripted Basis-first run and a new direction

**Tests and measure.** Tests 11 and 12. Measure: blocks within 4 px per width, program checks matched, and Framer refusals per component.

**What changed.** The base width moved to 1440 px, with 1920, 810 and 390 px around it; 1200 px was dropped. The generator fixed six causes of lost height: margins of a card, hidden elements that keep their space, spacers, formatting-only paragraphs and fixed image sizes [33]. Components are placed side by side on the canvas instead of on top of each other. A font gate lists the site's fonts and the files a person must upload, because no Framer call can upload a font [34].

**Went well.** A second Haiku run matched 17 of 17 program checks in 8 minutes 5 seconds (test 11). The scripted Basis-first run matched 22 of 22 checks on its own Framer branch (test 12).

**Went wrong.** Heights stayed at 5 of 8 blocks within 4 px at 1920, 4 of 8 at 1440 and 2 of 8 at 810 and 390. Most gaps are one line of text, because Framer uses Barlow until the ZType font is uploaded (test 11). In the Basis-first run Framer refused six kinds of adjustment: removing unused Basis variants, one property on every card, the icon button's link and colour, spacing on frames without a stack, and the arrow icons (test 12). Haiku also ran out of context at the 51 KB footer program.

**Decision.** On 10 December the author set two hard rules. The kit must work for any website and any site architecture, with no site-specific code. The kit copies the Basis components, and the agent decides how to adjust each copy from the extracts it is given. The scripted adjustment of milestones 4 to 7 breaks both rules: it holds rules for one framework and some values of one site, and a script that writes everything ahead cannot react when Framer refuses a change. The next version follows the split of the main pipeline: scripts capture, copy and check, and one agent per component adjusts its Basis copy in small steps and checks each one on the branch preview. The proposal, with the parts of this build that are kept, is in [redesign-agent-led.md](redesign-agent-led.md) [35]. Whether adjusting a copy takes less work than building new is measured there with two arms on the same components; the scripted run cannot answer it, because no agent made the adjustments.

### Milestone 8: the agent-led kit and a first pilot

**Tests and measure.** Test 13. Measure: height within 4 px at each width, exec calls (one Framer program sent by the agent), and refusals.

**What changed.** The scripted adjustment was replaced by a kit with no site-specific code [37]. A cookbook (a list of short Framer calls, each run in Framer on 10 December before it was written down) gives one tested call per kind of change, and notes that Framer reports most refused values in the result instead of stopping the program. A copy script copies a Basis component into the project and makes its nested Basis parts local; it changes nothing else. An extract script writes the source block per width (layers, sizes, text, images, styles and layout). The component worker skill (the instructions one agent follows) has the agent map the copy to the extract, decide between adjusting the copy and building new inside it, make the changes in small calls, and measure the result on the branch preview.

**Went well.** Haiku adjusted the Basis Feature Card into the site's card in 18 exec calls with 1 refusal. The heights matched at 1920 and 1440 px (316 of 316 px). The agent decided to adjust, because 4 of 7 source parts paired with layers of the copy (test 13) [38].

**Went wrong.** The first instructions blocked the check: they named the check scripts but told the agent to read only the brief's files. The tablet and phone heights were 34 and 54 px short, because the fallback font wraps differently from the site's font (milestone 7). The extract holds no icon name, so the Basis icon stayed.

**Decision.** The kit is kept, and the three gaps the pilot found in the skill and the cookbook were fixed on the same day. The next step is the comparison of adjusting a copy against building new, on more components, as planned in [35].

### Milestone 9: adjusting a Basis copy against building new

**Tests and measure.** Test 14. Measure per run: minutes from the result file, exec calls, refusals, tokens (the amount of text the model read and wrote), and height against the source at each width.

**What changed.** Nothing in the method. A mapper skill (the instructions for the agent that picks a Basis component for each repeated block) and a script that lists three Basis candidates per block were added first, and a Haiku mapper mapped the 14 blocks of the page in 1 minute 8 seconds [39]. Then two components ran 3 times in each of two arms: arm A copied the Basis component and adjusted it, arm B started from an empty component with the same brief, extract and skill [39]. Between the batches, three gaps in the kit were fixed (test 14).

**Went well.** All 12 runs finished, each in 2.7 to 5.6 minutes and 12 to 21 exec calls. On the Feature Card the two arms gave the same heights at every width in all 6 runs (test 14).

**Went wrong.** Building new was not slower: arm B took 2.7 to 4.6 minutes and 109k to 135k tokens per run, arm A 3.5 to 5.6 minutes and 122k to 162k tokens. No run was within 4 px at 810 and 390 px, because of the fallback font (milestone 7). Batch 1 showed every preview instance in its main variant, so the tablet and phone checks of that batch measured nothing.

**Decision.** Adjusting a copy is kept as the default, because it gave the same result on the Feature Card and the closest News Card (16 px short at 810 and 390, against 28 px for the best new build), and the copy keeps Basis layer names and properties for the designer. It is not kept for speed: on these two cards building new was as fast or faster. The comparison is repeated on a component with more parts, such as the header, before the mapper rule "new only when no role match" is changed.

## 4. Limitations

**One site and one run per change.** Every result comes from the zeppelin-cat home page, and each of the four measurements followed a change of the generator, so there is no spread across repeated runs. The 3 runs per side planned in section 2 did not take place: the time went into fixing the build until it ran without errors (milestones 4 and 5). Whether the method holds on a second site is not shown.

**The replacement font changes the heights.** ZType is not available in Framer, so Barlow is used (milestone 3). Barlow wraps text to another number of lines, which accounts for most of the 27 and 29 px of sections 5 and 6 at 1440 (test 7, finding 15). The height check therefore mixes errors of the build with an effect of the font, and the two cannot be fully separated on this page.

**The check measures height only.** A block passes when its height is within 4 px of the live block. Width, position, colour and the content inside the block are not compared, so a block can pass while a line inside it differs (test 7). The read-back of the components (test 10) shows structure, not looks.

**Three of the four measurements mixed changes with runner errors.** Measurements a to c of the header and footer rest partly on stale programs sent by the first runner (test 8). Only measurement d rests on programs that were confirmed by the check (test 9). The improvement from c to d for the header and footer is therefore not the effect of one change.

**The baseline is not a like-for-like comparison.** The baseline built the page at 1200 px with three breakpoints and an agent that judged every layer in 78 minutes [3]. This build has four breakpoints, shows the Tablet layout at 1200 (test 7, finding 14), and its 6 minutes 28 seconds leave out the time spent writing and fixing the generator. Time is compared as an indication only (section 2).

## 5. Recommendations

Recommendations 1 to 20 are in the test log, each with its test. The recommendations below are numbered on from there.

### Overall direction (first priority)

| Recommendation | Evidence | Effort | Success measure |
| --- | --- | --- | --- |
| 21. Keep the build from components, and capture the layout properties (display, justify-content, align-items, width and max-width) at each width before fixing more layout cases one by one. Every fix of milestone 5 covered one pattern that these properties would have told directly. | Milestone 5; test 7, finding 16; plan [2] | 1 to 2 days, estimate | 8 of 8 blocks within 4 px at 1440 and 810 px on zeppelin-cat, with the font effect excluded |

This does not change the requirement in the header. The order of the work is agreed with the lead designer at the expert review of section 7.

### Ways of working that worked

| What worked | Evidence | Recommendation for the next features | Success measure |
| --- | --- | --- | --- |
| Every judgement in a script, and the AI model only runs fixed programs | Milestone 4: Haiku ran 15 of 15 programs at the first attempt in 6 minutes 28 seconds (test 9) | 22. Put each new feature into the generator, so a small model can run it from the runbook | A fresh Haiku runner completes the runbook without help |
| A measured check after every change instead of the agent's eye | Milestone 5: from 1 to 4 of 8 blocks at 1440 in four measurements (tests 7 and 9) | 23. Measure after every change of the generator and fix the largest difference first | The number of blocks within 4 px never goes down between two measurements |
| A check that the runner sent the right program | Test 8 found two stale programs; test 9 confirmed 15 of 15 | Carried out (recommendation 18) | No mismatch goes unnoticed |

### Changes to the tool (Must)

| Priority | When | Effort | Finding | Next change or test | Success measure |
| --- | --- | --- | --- | --- | --- |
| 24 | Now | 1 hour, estimate | Test 7, finding 14: the 1200 px window shows the Tablet layout | Put the Laptop breakpoint at the desktop start of the source (1200 on zeppelin-cat) | At 1200 px at least as many blocks pass as at 1440 |
| 25 | Now | 1 day, estimate | Test 8, finding 17: a model that copies programs can send stale copies | Test whether a script can send the program files to Framer without a model copying them; until then keep the check and a fresh runner per run | No check mismatch in 3 runs in a row |
| 26 | Together with the overall direction | Half a day, estimate | Test 7, finding 15: the font wraps differently | Measure once with the real font where the client has a licence, or accept a tolerance per line of text, so the font effect is separated from build errors | Sections 5 and 6 explained to within 4 px plus the font tolerance |

Should and Could changes are in Appendix C.

## 6. Conclusion

The hypothesis is partly supported. The page was built only from components, with every repeated block as an instance of a shared component and no link left to Basis (test 10), but 4 of 8 blocks are within 4 px of the source at 1440 px, against 10 of 10 bands in the baseline [3]. The answer is not stronger because each result comes from one run on one site, and the replacement font affects the heights (section 4).

| Criterion | Result (test 10) |
| --- | --- |
| Repeated blocks are instances of shared components | Met: 27 instances of 13 components |
| No link to Basis | Met: no instance points outside the project |
| Every block within 4 px of the source | Not met: 4 of 8 at 1440, 3 of 8 at 810, 4 of 8 at 390, 1 of 8 at 1200 |
| A run under 80 minutes | Met: 6 minutes 28 seconds |

By the stop rule of the plan, the build as it is now fails the height check that the current pipeline passes (section 1). The direction is kept because the structure, the time and the trend of the heights all improved, and the largest remaining causes are known (section 5, recommendation 21).

What was shown: a Basis button can be the start of every button on the page (milestone 2), colours and text styles get Basis role names with a size per width (milestone 3), and a small AI model can build the whole page from fixed programs (milestone 4). The changes that helped most were the box comparison after each measurement (milestone 5) and the check on what the runner sent (test 8). The biggest limitation is that the results rest on one site and one run per change (section 4).

## 7. Expert validation

To be completed by the expert, lead designer Jasper Peters, after a review of the built page on the branch preview. The DOT row "Field" and the triangulation stay planned until then.

**Relevant learning outcome(s):**
1. Realise-S2: Develop and test software components according to specifications. Address requirements and unexpected issues, and integrate the components with existing ICT infrastructure.
2. Manage & Control-S2: Oversee software development, improve performance, ensure compatibility with existing systems, and deal with uncertainties when needed.
3. Analysis-S2: Analyze software development processes and products in varied environments. Solve problems creatively and independently using basic and advanced concepts.
4. Advise-S2: Advise on organizing processes and information for new software. Adapt to changes, select from a limited range of approaches, and tailor solutions to constraints.

## Appendices

- **Appendix C, Improvements for a later version:** below.
- **Appendix D, Test log:** every test in full, in [test-log.md](test-log.md).
- **Appendix E, References:** the sources this report rests on.

### Appendix C. Improvements for a later version

| Number | Improvement | Why it is left for a later version |
| --- | --- | --- |
| 27 | Build a second site with the same generator (milestone 8 of the plan [2]) | The first site does not yet pass the height check; a second site makes sense once recommendation 21 is done |
| 28 | Remove unused external modules after the button copy (test 10, recommendation 20) | Harmless on the page; whether removal is safe is not tested |
| 29 | Keep bold and other styled parts inside one text | The generator writes one style per text, so bold parts inside a sentence are lost; it affects few blocks on zeppelin-cat |
| 30 | Link hover and underline, and icon-font icons as SVG (test 1, recommendations 3 and 4) | No block height depends on them |
| 31 | A CMS list for groups that wrap to a second row (test 6, finding 12) | The static instances look right; only the editing in the content table is lost |
| 32 | A fixed header and working forms | The plan treats interactions as out of scope (section 1) |

### Appendix E. References

1. B. Kaszuba, "Component test: breakpoints", report of 2026-12-04, section 5 and reference [37] (interview with lead designer Jasper Peters). [docs/component-tests/2026-11-25-three-breakpoints/report.md](../component-tests/2026-11-25-three-breakpoints/report.md). Supports the requirement and the advice to build components first (section 1).
2. Atomic reuse: plan v2, 2026-12-07, with research results of 2026-12-08. [plan.md](plan.md). Supports the scope, the goal, Basis as the starting kit, the stop rule and the milestones (sections 1 and 2).
3. Component-first build: what plan v2 still uses, 2026-12-09. [2026-12-02-component-first-build/synthesis.md](2026-12-02-component-first-build/synthesis.md). Supports the baseline (78 minutes, 10 bands, 472 layers) and the 73 of 100 repeated copies (sections 1 and 2).
4. R7: copying a component between Framer projects, 2026-12-08. [research/r7-copy-test.md](research/r7-copy-test.md). Supports the Framer documentation summary and the first copy test (section 2.1, steps 1 and 2).
5. Framer tests for atomic reuse, test 1, 2026-12-08. [research/framer-tests.md](research/framer-tests.md). Supports the failed nested copy (section 2.1, step 3).
6. R7b: full copy of a Basis component into another project, 2026-12-09. [research/r7b-full-copy.md](research/r7b-full-copy.md). Supports the recipe, the 19 seconds, the 120 of 175 layers and the limits (section 2.1, step 4).
7. Session log of Claude Code, 2026-12-09 (asset import into project `sckmTWLLB030NfY4ViYR`, and the copy-and-paste question). No separate result file exists; the counts in section 2.1, step 5 can be checked only in that session log and in the Framer project itself.
8. R1: variant or new component, 2026-12-08. [research/r1-variant-or-component.md](research/r1-variant-or-component.md). Supports the rule in section 2.2 and the use of the HTML element as its first check (proposed rule, row 1).
9. Framer Academy (Framer), "How to use Component Variants in Framer", 15 Sep 2026. https://www.framer.com/academy/lessons/component-variants-in-framer . Variants inherit structure from the primary variant and change only what differs (section 2.2).
10. Figma Help Center (Figma), "Explore component properties", no date. https://help.figma.com/hc/en-us/articles/5579474826519-Explore-component-properties . Variants for state, colour or size; a show or hide property for an optional layer instead of an extra variant (section 2.2).
11. VA.gov Design System (US Department of Veterans Affairs), "Contributing to the design system", 25 Sep 2025. https://design.va.gov/about/contributing-to-the-design-system/ . A variant when the difference is mainly visual; a new component when it differs in more than one major way (section 2.2).
12. Atlassian Design System (Atlassian), "Evolving button and links", 18 Mar 2025. https://atlassian.design/whats-new/evolving-button-and-links . One large button split into purpose-built components, buttons and links among them (section 2.2).
13. S. Dennis (Clip Content), "Design System Breakdown: Button", 23 Nov 2022. https://clipcontent.substack.com/p/design-system-breakdown-button-22-11-08 . The icon-only button split off from the button for accessibility (section 2.2).
14. R2: script or agent for matching captured blocks to Basis components, 2026-12-08. [research/r2-matching-swot.md](research/r2-matching-swot.md). Supports the block count, the hybrid, the 3 candidates and the estimate of 1 to 4 minutes per page (section 2.3).
15. B. Atil et al., "Non-Determinism of 'Deterministic' LLM Settings", arXiv, 2024 (v5 2025-04-02), abstract read. https://arxiv.org/abs/2408.04667 . Accuracy varied by up to 15 % across runs of models set to be deterministic (section 2.3).
16. N. F. Liu et al., "Lost in the Middle: How Language Models Use Long Contexts", TACL 2023, abstract read. https://arxiv.org/abs/2307.03172 . Information in the middle of a long input is used less reliably (section 2.3).
17. T. Wang et al., "Match, Compare, or Select? An Investigation of Large Language Models for Entity Matching", COLING 2025, abstract read. https://arxiv.org/abs/2405.16884 . Choosing from a candidate list beat pairwise matching (section 2.3).
18. Basis inventory, read on 2026-12-07 from the Basis project with a read-only program. [research/basis-inventory.md](research/basis-inventory.md). Supports the 31 Basis components, among them Navigation and Footer (test 1).
19. Captures of the zeppelin-cat home page at 1200, 810 and 390 px. `Database/digest/nesting/zeppelin-cat/<width>/default/` (`structure.json`, `computed.json`, `components.json`). Not committed. Supports the input of test 1 (1200 px) and of tests 4 to 7 (all three widths).
20. Design-token file of zeppelin-cat at 1200 px, made by `scripts/design-tokens/` (commit `1e71a97`). `Database/digest/tokens/zeppelin-cat/1200/tokens.json`. Not committed. Supports the "before" of milestone 1 (16 colours, 26 text styles).
21. Output of [`scripts/framer-assets.mjs`](scripts/framer-assets.mjs), 2026-12-09. `Database/digest/tokens/zeppelin-cat/1200/framer-assets.json`. Not committed; the script writes the same file again from references 19 and 20. Supports every count in test 1 and milestone 1.
22. The author, account of the colour set-up in other Fightclub projects and of interviews with lead designer Jasper Peters, given in the Claude Code session of 2026-12-09. No written record of the interviews is part of this report. Supports the four colour roles and the need for a background colour (section 2.5).
23. F. Olohijere (freeCodeCamp), "The 60-30-10 Rule in Design", 15 May 2023. https://www.freecodecamp.org/news/the-60-30-10-rule-in-design/ . The roles and shares of the 60-30-10 rule, called a guideline, not a strict requirement (section 2.5).
24. The author, check of how the Assets panel of a real Framer project is divided, given in the Claude Code session of 2026-12-09. The project is not named in the report. Supports the five groups and the five component groups (section 2.4).
25. The author, decision on component levels and folders (R4 and R8), given in the Claude Code session of 2026-12-09. Supports the folder rule, search bars under Navigation and the Specials folder (section 2.4).
26. R4 and R8: component levels and the Framer template, 2026-12-08. [research/r4-r8-component-levels.md](research/r4-r8-component-levels.md). Supports the disagreement between sources on molecule and organism (section 2.4).
27. Basis catalogue, 2026-12-09, made by [`basis-catalog.mjs`](scripts/basis-catalog.mjs) from two read-only programs run on the Basis project ([`00-basis-catalog.js`](scripts/framer/00-basis-catalog.js), [`00-basis-text-layers.js`](scripts/framer/00-basis-text-layers.js)). `Database/basis/catalog.json`. Not committed. Supports the 31 components, 25 colour styles and 25 text styles of milestone 2 (test 4).
28. Block plan, made by [`map-components.mjs`](scripts/map-components.mjs). `Database/atomic/zeppelin-cat/components-plan.json`. Not committed; the script writes the same file again from references 19 and 27. Supports the 18 blocks and their decisions (test 4).
29. Token map, made by [`token-map.mjs`](scripts/token-map.mjs). `Database/atomic/zeppelin-cat/token-map.json` and `token-map.md`. Not committed. Supports the 16 colour styles, 18 text styles and the font change (test 5).
30. Build programs and their index, made by [`build-programs.mjs`](scripts/build-programs.mjs) with [`dom-to-spec.mjs`](scripts/dom-to-spec.mjs) and [`capture-lib.mjs`](scripts/capture-lib.mjs). `Database/atomic/zeppelin-cat/programs/` (`01-styles.js` to `15-verify.js`, `index.json` with the size and check of each program). Not committed. The runner's instructions are in [`runbook.md`](runbook.md). Supports tests 6 and 8.
31. Transcripts of the Haiku runners, 9 and 10 December, in the Claude Code session of the author (subagent transcripts of the session `87ddc2de`). Not part of the repository; the error table of test 6, the program times, the read-back and the comparison of test 8 can be checked only there.
32. Height measurements of the published branch preview, made by [`measure-page.mjs`](scripts/measure-page.mjs). `Database/atomic/zeppelin-cat/measure-2026-12-10-a.json` to `-d.json` (measurements a, b and c of test 7 and d of test 9). Not committed. Supports every height in tests 7 and 9.
33. Height diagnosis of 10 December. [research/height-diagnosis-2026-12-10.md](research/height-diagnosis-2026-12-10.md). Supports the six causes of lost height (milestone 7).
34. Custom fonts in Framer, 2026-12-10. [research/custom-fonts.md](research/custom-fonts.md). Supports the font gate and the manual upload (milestone 7).
35. Redesign: agents adjust Basis copies, 2026-12-10. [redesign-agent-led.md](redesign-agent-led.md). Supports the decision of milestone 7.
36. Run reports of 10 December: `Database/atomic/zeppelin-cat/run-2026-12-10-default-2.md` and `run-2026-12-10-basis.md` (programs 16 to 22; programs 00 to 15 are in the runner transcript [31]). Supports tests 11 and 12.
37. Agent-led kit, 2026-12-10: [`.cursor/SKILLS/ATOMIC/FRAMER-COOKBOOK.md`](../../.cursor/SKILLS/ATOMIC/FRAMER-COOKBOOK.md), [`.cursor/SKILLS/ATOMIC/COMPONENT-WORKER.md`](../../.cursor/SKILLS/ATOMIC/COMPONENT-WORKER.md), [`scripts/kit/copy-programs.mjs`](scripts/kit/copy-programs.mjs) and [`scripts/kit/extract.mjs`](scripts/kit/extract.mjs). Supports milestone 8.
38. Pilot result of 10 December: `Database/atomic/kit-test/results/02-feature-card.result.md` and the measured boxes in `.scratch/kit-pilot/` (not committed). Supports test 13.
39. Comparison of 10 December: `Database/atomic/zeppelin-cat/ab/` (plan `components.json`, briefs, extracts and the 12 result files) and the measured boxes in `.scratch/ab/` (not committed); minutes, exec calls and tokens per run in `.scratch/ab/metrics.tsv`, taken from the result files and the agent reports [31]. The mapper skill [`.cursor/SKILLS/ATOMIC/MAPPER.md`](../../.cursor/SKILLS/ATOMIC/MAPPER.md), [`scripts/kit/candidates.mjs`](scripts/kit/candidates.mjs) and its output `Database/atomic/zeppelin-cat/components.json`. Supports milestone 9 and test 14.
