# Atomic reuse: plan v2

Date: 2026-12-07, updated 2026-12-09 (component folders replace component levels; R5 and R9 results adopted) and 2026-12-10 (four capture and check widths; layout capture; content check; work order after the first build; variant rule recorded). Git branch `atomic-reuse`. All work for this plan stays on this branch; other branches and `main` are not touched.

This plan extends the component-first proposal ([component-first synthesis](2026-12-02-component-first-build/synthesis.md)): components are built first, and Basis (the Framer Agent UI Kit, a ready-made Framer project with 31 components, 25 colour styles and 25 text styles) is the source those components start from.

## Goal

Rebuild an existing website in Framer so that it matches the source exactly and a designer can maintain it as a design system.

- **Exact match.** Every section within 4 px of the source. Same colours, same text styles, same heading tags (H1 to H6), same meta data, same content.
- **Accuracy always wins.** A Basis component is only the starting point. When Basis and the source differ, the source wins.
- **Maintainable.** Every reusable part is a Framer component in one of the folders of the Framer Assets panel: Buttons, Navigation, Cards, Templates, Forms and Specials (report, section 2.4). Whether a part is a molecule or an organism does not matter. A designer finds every used text style and colour style in the Assets panel and can apply them anywhere.
- **Judged by** the designer, by eye and by metric.

## Stop criteria

The direction is dropped when a run fails a metric the current pipeline already passes (for example band height within 4 px of its slot), or when a run takes longer than 80 minutes.

## Decisions

| Topic | Decision |
| --- | --- |
| Starting kit | Basis only. |
| Use of Basis | The pipeline copies only the Basis components the page needs into the target project, then changes them freely until they match the source. Useful built-in options stay: variants, properties, links to colour and text styles. |
| Style values | Basis colour and text styles keep their role names, and their values are overwritten with the measured values of the source. Responsive text sizes are overwritten per breakpoint too. Unused colours and text styles are deleted. |
| Variant or new component | Decided by the author 2026-12-09, after R1: a **variant** is the same thing in another state, size or style; a **new component** is a different purpose or meaning, or a different HTML element (for example a button against an H1, a link against a button). When a layer must be added, the block becomes a new component; a layer needed only at another breakpoint is added to the main component as a hidden layer. New components live in the project, so the client project becomes its own design system. |
| Unique blocks | Blocks that appear once are also matched to a Basis component. |
| Basis first | Decided by the author 2026-12-10: every component except a section starts from a Basis component, always (buttons, cards, navigation, footer, forms and the rest): the nearest Basis candidate is copied and adjusted until it matches the source, adding layers where needed. A **section** is not drawn from Basis; it is assembled from the components already built (instances of buttons, cards and so on) inside the Section > Container > Content structure (R5). The test compares build time and accuracy with the earlier build, where 13 of 18 blocks were built new. |
| Human approval | None. The mapping runs without a person checking it. |
| Sections | Sections are components, built in three layers (R5): **Section** (width Fill, height Fit, background and vertical padding) > **Container** (width Fill, max-width = captured container width, horizontal padding) > **Content** (stack or grid with the captured gap, columns Fill or Fit). The Basis wrapper capped at 1440 px is not used. Horizontal padding always sits on the Container. Framer's max-width includes the padding (Framer test 3), so the captured container width is used as is. |
| Section layer tree | One tree for all four breakpoints, because layers can only be added at the primary breakpoint. Where the source container is 100 % wide (390, often 810), the Container's max-width is removed, not the layer. Bootstrap `row` and `col` wrappers are dropped: the row becomes the Content stack or grid and the column padding becomes its gap. A column wrapper with one child is removed; one with several children, a background or padding stays. A Fit parent never gets a Fill child on the same axis (R5). |
| Component folders | Decided 2026-12-09: components are sorted into the folders Buttons, Navigation, Cards, Templates, Forms and Specials, not by Atomic Design level. Search bars go to Navigation; whatever fits no other folder goes to Specials. Templates holds the page sections. Canvas layout, standing directive of the author 2026-12-10 (both modes): components sit next to each other on the Framer canvas, never on top of each other. One row per folder in the order Buttons, Navigation, Cards, Forms, Specials, Templates (the layout template ends the Templates row), 200 px between components and between rows, inside a component its variants side by side, 100 px apart (Framer keeps the position on each variant frame, not on the component). The folders program places them, so a re-run gives the same positions; the verify program counts overlapping frames (target 0). Framer reports 200 px for an auto-height frame, so the canvas heights come from the capture at each variant's width. |
| Fonts | Author directive 2026-12-10: the client's real fonts and colours always win. A font gate (research/custom-fonts.md section 3) captures the site's fonts (`font-capture.mjs`, files outside the repository), checks what Framer lists (`00-fonts`, read-only) and lets the token map use the real family where Framer has it, else the Barlow fallback, with the reason in a "Font substitutions" table. Framer has no font upload API, so one human step uploads the WOFF2 files in Workspace Settings → Fonts. A weight the site fakes (synthetic bold) follows `kit-config.json` `syntheticBold`: `regular` (default, pending the author's choice), `static-bold` or `fallback`. The verify program reads back each text style's font. |
| Layer names | Author directive 2026-12-10: the kit must work for a small model alone and a human designer must maintain the result, so every layer has a readable name (role plus first words, at most 40 characters) and no capture id; `layer-names.json` keeps the pairing with the capture. |
| Template | The page sections are components in the Templates folder. How they relate to the Framer layout template (Main Template) is answered by R8: the layout template holds only the shell. |
| Navigation and footer | Recreated from the source, starting from the Basis Navigation and Footer. |
| Breakpoints | 1920, 1440, 810 and 390, as the expert asked. Basis's 1200 is replaced. Decided 2026-12-10: the page is captured, built and checked at exactly these four widths; 1200 is no longer captured or measured, because Framer shows the Tablet layout from 810 up to 1439 px and a 1200 check would test a width no breakpoint stands for. Component variants: Desktop from the 1440 capture (used by the 1920 and 1440 breakpoints), with a Wide variant only where the 1920 capture differs, Tablet from 810 and Phone from 390. Fill plus a max-width keeps a section fluid between them; at each breakpoint the captured max-width, padding, gap and column count are set. A component's breakpoint variant is set on each breakpoint copy of the instance, because Framer did not pick variants by name (Framer test 4). Heading and text sizes per breakpoint come from variants or overrides, because text styles store sizes in fixed width slots, not in page breakpoints (Framer test 5). |
| Broken source layouts | Copied as they are, for example overflow on a phone. |
| Pages | One page per site for now. |
| CMS | Hybrid (R9): repeated and editor-owned content (cards, FAQs, testimonials, logos, news) goes into collections, one collection per content type, one item per occurrence. One-off content (hero, intro, unique banners) stays in component properties; a one-item collection only when the client needs CMS editing and the plan's collection limit allows it (Basic 2, Pro 10). No "sections" collection that picks a component per item. |
| CMS fields | Field names equal the Basis variable names (Title, Description, Link, New Tab, Image). Shared details (author, category) become their own collection with a reference. An optional part (icon, badge, button) is shown with "Is Set" instead of a boolean. A design difference between items is an Option field converted to a variant; alternating layouts use the CMS Index. Colours, radius and spacing never go into the CMS. String, rich text, image, link and boolean bind; a number does not bind to text, and multi-reference and array fields do not bind as values (Framer test 6), so rows inside an item use a List field with Repeat. |
| Interactions | Captured later. Out of scope for now. |
| Leftovers | Only what the site uses stays. Unused Basis components and styles are deleted. The Basis documentation pages may stay as a base where useful. |
| Project | One Framer project per site. At first the pipeline works in existing projects. Fresh projects come later. Basis components are copied into the project through the existing Framer MCP; no dedicated MCP server is needed (R7, R7b). |
| Basis updates | Each client copy is frozen. Basis updates are not passed on. |
| Licence | Basis may be used for client work. |
| Test sites | zeppelin-cat plus a second site that looks clearly unlike a SaaS page. |

## Uncertainties to research

Each uncertainty is settled before the step that depends on it is built.

"Research" here means a web search for sources that answer the question, followed by a synthesis of the common trends and answers, each tied to its sources. Research results are written to `docs/atomic-reuse/research/`, one file per question. The Basis component list the research refers to is in [research/basis-inventory.md](research/basis-inventory.md).

| ID | Uncertainty | Method | Author's starting position | Blocks |
| --- | --- | --- | --- | --- |
| R1 | When does a difference become a variant, and when a new component? | Web research on variant versus new component guidance. | When a layer must be added, the block becomes a new component. Exception: a layer needed only at another breakpoint is added to the main component as a hidden layer. | Builder |
| R2 | How is the Basis component found that needs the fewest changes to become the source block, in under 10 minutes per page? | SWOT analysis (strengths, weaknesses, opportunities, threats) of a matching script against an agent that reads a catalogue, with sources. | none | Mapping |
| R3 | How does a measured colour get its role (Text Primary, Surface Secondary, Border Default and so on)? | Web research. | none | Tokens |
| R4 | What is a component, and where does the organism end and the section begin? | Web research: sites and experts that define components and the Atomic Design levels. Sources are listed for the author to review. | Larger components such as cards and search bars are organisms. | Mapping, Sections |
| R5 | What section structure replaces the Basis capped wrapper, so that sections match the source and still adapt to 1920, 1440, 810 and 390? | Web research. | none | Sections, Breakpoints |
| R6 | Which metrics are pass or fail, and which are only reported? | Postponed. | none | Measurement |
| R7 | How are Basis components copied into an existing project? | Practical test in Framer on a scratch project. If no tool can do it, a dedicated MCP server is scoped. | none | Everything; checked first |
| R8 | Is the template a Framer component, a Framer layout template, or both? | Web research, combined with R4 in one synthesis. | Template is a component. | Assembly |
| R9 | How is CMS content mapped to components? | Web research. | All content becomes a CMS collection. | CMS step |

## Research results (2026-12-08)

Each result is a proposal for the author's review. None is adopted until the author decides.

| ID | File | Result in short | Effect on the author's position |
| --- | --- | --- | --- |
| R1 | [r1-variant-or-component.md](research/r1-variant-or-component.md) | A variant is the same thing in another state, size or style. A new component is a different purpose or meaning (link versus button) or a different set of parts. An optional layer is a show/hide property. Proposed: a 7-step ordered rule with a cap of 12 variants and 6 properties per component (estimated, not measured). | "Layer added means new component": refine, because splitting on every added layer creates near-duplicates. Breakpoint hidden-layer exception: supported. |
| R2 | [r2-matching-swot.md](research/r2-matching-swot.md) | Hybrid. A script scores every block against the catalogue and keeps the top 3 Basis candidates; an agent decides only close calls or no-fit blocks. Estimated 1 to 4 minutes per page (not measured). The catalogue needs slots, layer structure, sizes per breakpoint, linked styles, cost rules and a labelled test set. | Fits the 10-minute target on paper; needs a timed test. |
| R3 | [r3-colour-roles.md](research/r3-colour-roles.md) | No source has a tested automatic method. Proposed: the CSS property picks the folder, usage weight then contrast picks the slot, a fixed sort breaks ties, overflow becomes a new style in the same folder, brand colours go to Accent/. `tokens.json` lacks per-colour usage by property, background pairing and source CSS variable names. | none |
| R4 | [r4-r8-component-levels.md](research/r4-r8-component-levels.md) | Sources define levels by what a unit contains, not by size. A single card or a search bar is a molecule; a grid, slider or list of cards is an organism. A section is not an Atomic Design level; it comes from section-based site builders. The file holds the source list for the author's review. | "Cards and search bars are organisms": partly contradicted. Decision 2026-12-09: the level no longer matters; components follow the Assets folders, search bars go to Navigation, the rest to Specials. |
| R5 | [r5-section-structure.md](research/r5-section-structure.md) | Section (Fill width, background, vertical padding) > Container (Fill, max-width = captured container width, captured side padding) > content stack or grid (captured gap, columns Fill). Same layer tree at all four breakpoints; at 390 and often 810 the max-width is removed instead of the layer. | Adopted 2026-12-09 in Decisions (Sections, Section layer tree, Breakpoints), with Framer tests 3 to 5: no grid with flexible side columns, variants set per breakpoint copy, text sizes from variants or overrides. |
| R7 | [r7-copy-test.md](research/r7-copy-test.md) | Works partly. Share URL lookup, external instance, then `makeExternalComponentLocal` gives an editable local Card with all 8 variables and 4 variants. `installComponent` gives only an uneditable external instance. Nested Badge stays linked to Basis. All 11 colour and text styles are lost. Scratch project: https://framer.com/projects/sckmTWLLB030NfY4ViYR | A dedicated MCP server is likely not needed for components. Styles must be recreated and re-linked by the token step. |
| R7b | [r7b-full-copy.md](research/r7b-full-copy.md) | Works. Install, insert, then `makeExternalComponentLocal` with `replaceAll: true` (every instance is pointed at the new local copy), repeated on nested instances until none is external. Card and Navigation gave 7 local components (5 nested) in 9.0 s. A style step recreates the 13 colour and 7 text styles used and re-links them (9.3 s). 120 of 175 layers match Basis exactly; the rest are key-order noise or known limits: shadows cannot link to a colour style, an all-zero shadow is rejected, links to Basis pages are dropped. Scratch project: https://framer.com/projects/o3XS3ZjctZfuGrUCLKt4 | No dedicated MCP server is needed. The builder runs copy, styles and repair in about 19 s for two large components. |
| R8 | [r4-r8-component-levels.md](research/r4-r8-component-levels.md) | The Framer layout template holds only the shell: navigation, footer and the content slot. Navigation and Footer stay components. A component for the section order only pays off when two or more pages share that order. | "Template is a component": refine. With one page per site, the page holds the section instances directly. |
| R9 | [r9-cms-to-components.md](research/r9-cms-to-components.md) | CMS fields bind to component variables in Collection Lists and on detail pages. Text, rich text, image, link, boolean and option fields map cleanly onto Basis variable types; option fields can pick variants. No documented "sections" collection that picks a component per item. Plan limits (Basic 2 collections, Pro 10; third-party source) make one collection per one-off block costly. Proposed hybrid: repeated and editor-owned content in collections, one-off hero and intro as component properties or a one-item collection. | "All content becomes CMS": refined and adopted 2026-12-09 as "all repeated and editor-owned content is CMS; one-off content is component properties" (Decisions: CMS, CMS fields), with Framer test 6. |

### Framer test results (2026-12-08)

Run on main of the R7 scratch project, because its plan has no branching. Nothing was published. Full report: [research/framer-tests.md](research/framer-tests.md).

| Test | Verdict | Consequence for the pipeline |
| --- | --- | --- |
| 1 Nested Badge local | partly | `makeExternalComponentLocal` on a nested instance throws "unlink did not complete" but still creates a local Badge, and a duplicate on every call. The Card's Badge instances stay external. Without `replaceAll` the nested copy fails. With `replaceAll: true` it works and every instance moves to the local copy (R7b). |
| 2 Hidden layers in variants | yes | A layer added to the primary variant appears in every variant. `visible: false` on one variant leaves the primary visible. The breakpoint hidden-layer exception in R1 works as intended. |
| 3 Sizing | partly | `maxWidth` includes padding (600 px cap with 40 px side padding gives 600 px, not 680). Percent min and max widths work. Grids have no per-column flexible or capped definition, so the R5 three-column grid is out; the Container layer with `maxWidth` stays. `getRect` returns placeholder sizes for Fill and auto children, so sizes are checked on a published preview. |
| 4 Breakpoints 1920, 1440, 810, 390 | partly | All four work, with media ranges set automatically. Automatic variant choice by breakpoint name was not visible. Setting the variant on each breakpoint copy of the instance works. |
| 5 Text styles and breakpoints | could not test | Text styles store sizes in fixed width slots: 1200, 810, 640, 540 and 0 px, not in page breakpoints. So a style cannot give different sizes at 1920 and 1440. Text inside a component carries no media query, which agrees with the Framer note in R5 but is not proven. Needs a published-page measurement. |
| 6 CMS bindings | partly | String, rich text, image, link and boolean bind. Number does not bind to text, and multi-reference and array fields do not bind as values. A Collection List inside a component works. No field limit was reached up to 400 fields. |
| 7 Layout template | yes | A layout template holds component instances, and a page using it holds section component instances. A layout template cannot become a component or an instance. This confirms R8: layout template for the shell, page for the sections. |

Test objects and duplicate Badges remain in the scratch project; the report lists them.

### Framer tests (original list)

The sources could not settle these. Each was run on the R7 scratch project; results are above.

1. Does `makeExternalComponentLocal` on the nested Badge make it local too? (R7)
2. Do Framer variants hold every layer, hidden where unused? (R1)
3. Does Framer's max-width include padding? Do percentage min and max values work? Do grids accept flexible side columns around a capped centre column? (R5)
4. Does variant-name matching work for custom 1920 and 1440 breakpoints? (R5)
5. Can text styles inside a component follow page breakpoints, or do heading sizes at 810 and 390 need variants or overrides? (R5; affects the decision to overwrite responsive text sizes)
6. Can rich text, number and array properties be bound to CMS fields? Do multi-reference fields and a Collection List inside a component work? What is the real field limit per collection? (R9)
7. How does a Framer layout template relate to components? (R8)

## Pipeline changes

| Step | Today | After |
| --- | --- | --- |
| Basis catalogue (new, one-time) | none | A script lists each Basis component's properties, variants, sizing, layer structure and linked styles in `Database/basis/catalog.json`, plus the colour and text style roles. |
| Orchestration | Build into a given project | Work in an existing project. Copy the needed Basis components in first (R7). |
| Collector | Capture, tokens, digests | Captures at 1920, 1440, 810 and 390 (one run of the extractor per width). A layout capture per width adds the properties the extractor does not store: display, justify-content, align-items, align-self, flex-grow, flex-basis, width, max-width, min-width, min-height, box-sizing, grid-template-columns and text-align, matched to the capture nodes by selector. Unchanged otherwise, plus the repeated-group detection of experiment E1 (v2 script) as a normal output, and meta data (title, description, social image) for the exact-match goal. Per section and breakpoint also: the container's max-width, width, side margins, side padding and box-sizing; row negative margins and column padding (to separate gutter from container padding); column share (such as 6 of 12) and wrap; `min-height`; the scrollbar width and the container's left and right offsets (R5). |
| Tokens (TOKENGEN) | New styles from `tokens.json` | Measured values written into Basis's role-named styles (R3), responsive sizes overwritten, unused styles deleted. Writes `token-map.md`. |
| Mapping (new, replaces SECTIONS) | One band is one "organism" with pixel bounds | For each block: the nearest Basis component and the changes it needs (R2), or "variant", or "new component" (R1). Each component gets a folder: Buttons, Navigation, Cards, Templates, Forms or Specials (R4 decision). Writes `components-plan.json`. Target: under 10 minutes per page. |
| Builder | One component per band, every layer drawn | 1. Copy and adjust the matched Basis components, smallest first. 2. Make variants and new components. 3. Build section components from instances in the Section > Container > Content structure (R5). 4. Build the template component and place it on the page (R8). 5. Bind CMS for repeated content by the CMS field rules (R9). |
| Breakpoints | Rebuild per width | Adjust components and sections at 1920, 1440, 810 and 390 (R5): set max-width, padding, gap, column count and text sizes per breakpoint, never add a layer. Source layouts are copied, faults included. |
| Clean-up (new) | none | Delete unused Basis components, colour styles and text styles. File the rest into the Assets folders Buttons, Navigation, Cards, Templates, Forms and Specials. |
| Check | Pixel check per band on the preview page | Height check per block at 1920, 1440, 810 and 390 (`measure-page.mjs`), plus a check of colours, text styles, heading tags, meta and content against the live page (`check-page.mjs`), plus the metrics chosen in R6. |

## Milestones

1. **R7: copy test.** Copy one Basis component (Card) into a scratch project and edit it. If no tool can do it, scope the MCP server.
2. **Basis catalogue.** Script and `catalog.json`.
3. **Mapping test, no Framer writes.** Map zeppelin-cat to the catalogue (R2, R1, R4). Ran at 1200, the base width at the time; since 2026-12-10 the base is 1440 (Breakpoints). Report how many blocks map directly, as a variant or as a new component, and the time taken.
4. **Token mapping** (R3) on zeppelin-cat.
5. **Build at one width.** Builder changes, measured against the 27 November baseline (78 minutes, 10 of 10 bands within 0 px).
6. **Breakpoints** at 1920, 1440, 810 and 390 (R5). Watch the R5 risks to the 4 px rule: scrollbar width (a 15 to 17 px scrollbar moves the centre by half of it), rounding of Fill columns, and the outer half-gutter that Framer cannot model as a negative margin. Text sizes are measured on a published preview (Framer test 5).
7. **CMS** (R9). First the bindings Framer test 6 did not cover: a number field to a number property such as Truncate, and an icon property to a field. Then check the collection count against the plan limit before creating collections.
8. **Second site**, unlike a SaaS page, to test whether the rules hold in general.

Each milestone ends with an entry in the test log, following the existing report format.

### Work order after the first build (2026-12-10)

Milestones 1 to 7 ran on zeppelin-cat (report, section 3). The build reached 4 of 8 blocks within 4 px at 1440 px. Still to do, in this order:

9. **Four widths.** Capture 1920 and 1440; drop 1200 from the token map, the mapping, the build and the measurement.
10. **Layout capture** (report, recommendation 21). Read the layout properties of the Collector row and build the Section > Container > Content structure from them instead of from box positions: Fill or fixed width, max-width, distribution and alignment, Bootstrap `row` and `col` wrappers dropped with the column padding as gap (R5).
11. **Content check.** Meta, heading tags, text, links, colours and text styles against the live page.
12. **Layout template** (R8): header and footer in the layout template; the page holds only the sections.
13. **Navigation and footer from Basis**, and a Forms folder for the form; unused external modules and Basis leftovers removed (Clean-up row).
14. **R5 risks and text sizes** measured on the preview: scrollbar width, Fill-column rounding, half-gutter, text sizes per breakpoint (Framer test 5).
15. **CMS bindings** not yet tested: a number field to a number property, an icon property to a field (milestone 7).
16. **Runner without copying** (report, recommendation 25): a script passes the program files to Framer.
17. **Second site** (milestone 8).
18. **Basis first, before the second site** (Decisions: Basis first). Every component except a section is copied from its nearest Basis candidate and adjusted; sections are assembled from the built components. Measured against the current build: time per program and per run, heights within 4 px, and the content check.
