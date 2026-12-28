# R4 and R8: component levels and the Framer template

Date: 2026-12-08. All sources read on 2026-12-08 (date read). Dates in the source list are publication dates as shown on the page; where a page shows two conflicting dates, both are given. Numbers in square brackets refer to the source list at the end.

## Questions

- **R4.** What is a component, and where does each Atomic Design level end: atom (smallest functional element), molecule (small group of atoms), organism (larger group of molecules and atoms), section, template, page? Starting position of the author: "Larger components such as cards and search bars are organisms."
- **R8.** In Framer, should a page template be a component, a Framer layout template (a Framer feature that shares navigation, footer and other page shell across pages), or both?
- **Combined.** One level model with a boundary rule per level and the Framer construct each level uses.

## Decision of the author (2026-12-09)

The pipeline follows the folders of the Framer Assets panel (report, section 2.4): Buttons, Navigation, Cards, Templates, Forms and Specials. Whether a component is a molecule or an organism does not matter, as long as it is in one of the folders. Search bars go to Navigation. Everything that fits no other folder goes to Specials. The level model below is kept as background and is not used to sort components.

## Answer in short

A component is a reusable unit with one shared definition (Framer, Figma) that is built from smaller parts and can hold content as properties [9][15][16]. The experts agree on the direction of the levels (small parts nest in larger ones, templates arrange, pages are templates with real content) but not on the labels in the middle: the book places a search form at molecule level [1], real systems treat search as one component without a level [11], and several practitioners call the molecule/organism debate a distraction [10]. The author's position holds for a group of repeated cards and for navigation, but fails for a single card made of atoms and for a search bar. Section is not an Atomic Design level; it comes from section-based page builders such as Shopify themes [13]. In Framer, the layout template carries only the shared shell (navigation, footer, a content slot) [14]; molecules, organisms and sections are components; whether the section order of a page also becomes a component is not answered by any source read, and is decided here as a conditional rule.

## Definitions of "component" across sources

| Source | Definition summary |
| --- | --- |
| Frost, Atomic Design ch. 2 [1] | No single word "component"; five stages from atoms (labels, inputs, buttons) to pages. Molecules are small groups of atoms acting as one unit; organisms are bigger interface sections made from molecules, atoms or other organisms. |
| Josh Clark, Full Stack Design System [6] | Components are the smallest building blocks (the "words", equal to atoms); patterns are groups of components (the "sentences"). A design system is more than the parts: it carries principles, voice and code. |
| Nathan Curtis, Components as Data [9] | A component can be described as structured data (anatomy, props, styles, layout, variants) in a neutral format, independent of design tool or code. |
| Carbon [11] | A component is a building block that solves one specific interface problem and works together with others as parts of a whole. Patterns are a separate section. |
| GOV.UK [12] | Patterns are solutions for a user task or page type that usually combine one or more components; the page does not define "component" itself. |
| Shopify themes [13] | Section: modular unit for a whole area of a page, reorderable by the merchant. Block: modular unit inside a section for repeatable or optional content. Both called "modular components". |
| Figma [19] | A component is a reusable element made from any group of layers; instances link to the main component; variants group similar components in one set. |
| Framer Academy [18] | A component gives a repeated element one shared definition; instances update when the source changes; variants hold alternate styles or states; variables let each instance have its own text, icon, colour or link. |
| Dan Mall [7][8] | No formal definition. Practical stance: scope a component to a few teams first, and find the small parts by breaking down a large composed piece, not by building atoms first. |
| Qt (Rohles) [10] | The lasting idea of Atomic Design is hierarchical composition (smaller components nested in larger ones); the labels are a mental model, with meaning-based names preferred. |

## Where each level ends, common trends

1. **Composition by nesting.** Every source that defines levels builds them by nesting: smaller parts inside larger ones [1][3][10][13]. A level is defined by what it contains, not by its size on screen.
2. **Atom ends where the element cannot lose a part without losing its function** (button, input, label) [1].
3. **Molecule ends at a small group with one job.** Frost's later link post gives a working test from Kholmatova: if the parts are basic elements (image, heading, paragraph, button) the group is a molecule; if the parts are themselves components (cards, media objects, share lists) it is an organism [4].
4. **Organism ends where the group is a distinct region of an interface.** The book names the header (logo, navigation, search form) and a product grid of repeated cards [1].
5. **Template ends where content starts.** The template is the page-level layout that shows the content structure; the page is the template filled with realistic content, used to test the system [1].
6. **Section is a different axis.** Section-based systems (Shopify) call a whole area of a page a section, made of blocks, and a page template is an ordered list of sections [13]. Section groups hold shared areas such as header and footer outside the page template [14]. GOV.UK keeps page-level solutions in patterns, not in components [12].
7. **Levels are not a build order.** Frost states that the five stages are a mental model to be used together, not steps [2]. Mall goes further: build the large composed piece first, then break it down [8]. Frost also allows teams to rename the stages [3].
8. **Do not over-split.** Shopify advises grouping related elements in one block instead of one block per tiny element [13]. Qt calls arguments about the label a distraction [10].

## Disagreements

| Topic | Positions |
| --- | --- |
| Search bar | Frost's book: the search form (label, input, button) is a molecule, which then sits in a header organism [1]. Carbon: Search is one component, usable on its own, at page level or inside another component such as a data table, with no level given [11]. Under the molecule/organism rule of Kholmatova [4] a search form made of input and button is a molecule. No source read places a search bar at organism level. |
| Card | Frost's book: a grid of repeated cards is an organism [1]. Kholmatova's rule [4] calls an organism a group whose parts are components such as cards, so one card of basic elements is a molecule. Qt names the card question as one that wastes time and gives no answer [10]. Shopify treats the unit by its job (block or section), not its chemistry [13]. |
| Are the levels fixed? | Frost: rigid dogma is not intended, rename freely [3]. Qt and Mall move the focus to naming by purpose and to scope by team need [7][10]. |
| Order of work | Frost: all levels together, not a sequence [2]. Mall: big first, then break down [8]. |
| Where pages and sections sit | Atomic Design stops at template and page and has no section [1]. Shopify has template, section, block, with header and footer as separate section groups [13][14]. |
| Component, pattern, or both | Clark: components are atoms, patterns are groups [6]. Carbon and GOV.UK list patterns next to components, as guidance combining components [11][12]. |

Gaps: the Material 3 and Atlassian pages could not be used (the Material pages returned only titles; the Atlassian foundations page did not describe components). The Kholmatova book itself, Nathan Curtis's article on subcomponents and the FutureLearn post that Frost links to were not readable (access blocked or search result only); the Kholmatova rule is taken from Frost's link post [4]. Polaris was reached only as a redirect.

## Test of the author's position

Position: "Larger components such as cards and search bars are organisms."

- **Search bar: not supported.** The book calls the search form a molecule [1]; Kholmatova's parts test gives the same result when the parts are an input and a button [4]; Carbon treats it as one component with no level [11]. Only a team that counts the search as "a distinct region" would call it an organism, and no source read does.
- **Card: depends on the contents.** A card of basic elements (image, text, link, badge as a layer) is a molecule by [4]. A group of cards is an organism by [1]. The R3 rule of proposal v1 (2026-12-02, since replaced by this file; see [the synthesis](../2026-12-02-component-first-build/synthesis.md)) already placed the repeating group (grid, slider, list) at organism level; this result agrees with it and supports calling the single card a molecule.
- **Larger is not the test.** No source uses size; all use what a unit contains [1][4][10]. A rule of "larger" cannot be applied by a script, whereas "contains components or repeats a group" can.
- **What holds from the position:** Complex cards that nest other components (for example a pricing card holding a button component and a feature list) are the middle case. The nested button is an atom, so [4] keeps the card a molecule. If a card nests another molecule, it becomes an organism.
- **Conclusion:** the position needs to be changed to "a card is a molecule when it holds only atoms; an organism when it holds a molecule or a repeated group; a search bar is a molecule". Frost himself accepts that teams may choose their own wording [3], so this is a pipeline rule, not a claim about the book.

## R8: Framer layout template vs component

**Facts from Framer documentation**

- A layout template holds shared page structure: navigation menus, footers, sidebars, announcement banners, plus a content slot where each page's own content goes. Everything outside the slot is shared [15].
- A layout template is created from an existing page (Template section, plus icon). If created from the Home page, Framer applies it to all compatible pages [15].
- Pages inherit it: edits to the template update every page that uses it. Each page may use a different template; a page can remove it; deleting a template leaves its pages without a template [15].
- Responsive: Tablet and Mobile breakpoints can be added in the template (from the Templates section of the Assets panel) and customised independently, for example a hamburger menu on mobile [15].
- Template variables can be set per page in the Template section of the properties panel, for example to hide a sidebar on some pages [15].
- Limit: pages must use a vertical Stack layout (a Framer container that arranges children in a column) to take a template [15]. The docs read give no numeric limits, and do not describe how templates relate to components or how they work with CMS pages. The Academy lesson advises checking CMS detail pages after every template change [16], and notes it predates the June 2026 update (Agents, Branching, CMS) [16].
- Components: one shared definition, instances linked, variants for alternate styles and states, variables for per-instance content [18]. Component placement is per instance on a page or in another component.
- Framer's own announcement frames layout templates as navigation and page layout for sites at scale, applied to all pages without editing each page [Framer update, 5 Feb 2025, as shown in the page body; not in the source list below].
- No Framer page read states whether a layout template can itself be a component or be placed inside one. The existing Basis project shows the pattern that works: one layout template (Main Template) whose content is the Navigation and Footer components (see basis-inventory.md).

**Trade-offs**

| Option | Strengths | Weaknesses |
| --- | --- | --- |
| Layout template only | Inheritance across all pages with one edit; its own tablet and mobile breakpoints; per-page variables; native for navigation and footer [15]. | Holds a shell, not the order of sections; one page per site means no reuse benefit; requires vertical Stack pages; appears in the Templates section, not the Components section designers browse [15]. |
| Component only (section order as one component) | Appears in Assets with variants and properties [18]; fits the plan's goal that every level is a component. | Gives no inheritance of the shell across pages; the section order of a single page is used once, so the shared definition adds no reuse. |
| Both | Template for the shell (navigation and footer components inside), component for a page type's section order when two or more pages share it (for example CMS detail pages, with CMS bound in the later step). | More objects to maintain; not described in the docs read, so behaviour of a component inside a template slot has to be tested. |

## Combined level model for the pipeline

Rules are written so a script can test them from the captured structure. Examples come from the Basis inventory (31 components, one layout template).

| Level | Boundary rule | Example from Basis | Framer construct |
| --- | --- | --- | --- |
| Atom | One element or a tight single-purpose element with no component inside it. Styled only by text and colour styles. | Primary Button, Badge, Tagline, Status, Nav Link, Logo Cell, List Item | Component with variants and variables when it repeats; plain layer with a text or colour style when it appears once. |
| Molecule | A group with one job whose parts are atoms or basic layers only. Works alone and holds its own content as variables. A single card belongs here. A search bar belongs here. | Feature Card, Card, Metric Card, Pricing Card, Nav Card, Price Row, Testimonial Card, Row Card | Component; atoms inside it as nested component instances. |
| Organism | A group that holds at least one molecule, or repeats a molecule or atom group as a grid, slider, list or ticker, or is a landmark region (navigation, footer, form). Works without the text around it. | Metric List, Logo Ticker, Link List, Nav Menu, Navigation, Footer, Form, Accordeon | Component; molecules inside as nested instances. Repetition stays as layout inside the component, or as a CMS collection later. |
| Section | A full-width band of the page: one or more organisms plus what belongs only to the band (intro heading, background, decoration). Reorderable as a whole. Inner width structure is decided in R5. | Not in Basis as a component; the documentation page "section-examples" shows the pattern | Component built from organism instances; named by position or role. |
| Template | What is shared by several pages and what orders sections: shell (navigation, footer, banners, content slot) and, for page types used more than once, the order of sections. | Main Template (Navigation and Footer) | Framer layout template for the shell. A component for the section order only when two or more pages share it; with one page per site, the page holds the section instances directly. |
| Page | The template filled with real content. | The home page, `/` | Framer page. |

Notes on the table:

- The levels follow the nesting test of [4] and the repeat test of R3; "larger" is not used as a rule [1][4][10].
- Section and template are not interchangeable with Atomic Design's organism and template: the section comes from section-based builders [13], and Shopify keeps shared header and footer in separate section groups [14], the same split that the Framer layout template makes.
- Not tested yet: the plan's rule that the template is a component. Evidence read supports a layout template for the shell; the page-order component is a pipeline choice that needs a test.
- Frost's later guidance supports applying the model in both directions, so the pipeline may find molecules by taking apart a captured band [2][8].

## Source list for the author's review

1. Brad Frost. *Atomic Design*, chapter 2 "Atomic Design Methodology". Self-published book site. 2016. https://atomicdesign.bradfrost.com/chapter-2/ . Defines atoms, molecules, organisms, templates and pages; the search form is a molecule inside a header organism.
2. Brad Frost. "From Template to Atoms". bradfrost.com. 6 Oct 2023. https://bradfrost.com/blog/link/from-template-to-atoms/ . The five stages are a mental model for working on parts and wholes together, not a linear sequence.
3. Brad Frost. "Extending Atomic Design". bradfrost.com. 10 Jul 2019. https://bradfrost.com/blog/post/extending-atomic-design . Scope is deliberately narrow; labels are not rigid and teams may rename the stages.
4. Brad Frost (commenting on Alla Kholmatova). "Making sense of atomic design: molecules and organisms" (link post). bradfrost.com. 30 Nov 2015. https://bradfrost.com/links/post/making-sense-of-atomic-design-molecules-and-organisms/ . Parts test: basic elements make a molecule, smaller components such as cards make an organism.
6. Josh Clark. "The Full Stack Design System". Big Medium. 9 Apr 2017. https://bigmedium.com/ideas/links/the-full-stack-design-system.html . Components are words, patterns are sentences, the design system is the story.
7. Dan Mall. "The Sweet Spot for Design System Work". Dan Mall Teaches (Substack). 8 Dec 2023. https://danmallteaches.substack.com/p/the-sweet-spot-for-design-system . Do not start with atoms or tokens; limit a new component to about three teams first.
8. Ridd (Dive), summarising Dan Mall. "7 insights about design systems". Dive Club. 31 Aug 2023 (page metadata shows 9 Oct 2026). https://www.dive.club/ideas/7-insights-about-design-systems . Atomic Design is usually applied backwards: build the large composed piece first, then break it down.
9. Nathan Curtis. "Components as Data". Substack (EightShapes author). 23 Sep 2025. https://nathanacurtis.substack.com/p/components-as-data-2be178777f21 . A component defined as structured data: anatomy, props, styles, layout, variants.
10. Peter Rohles. "Atomic Design Systems: Why the Labels Don't Matter". Qt Software Insights. 26 Nov 2025, updated 25 Mar 2026. https://www.qt.io/blog/atomic-design-systems-why-the-labels-dont-matter . Debates over card or button group as molecule distract; keep hierarchical composition, name by purpose.
11. Carbon Design System (IBM). "Components overview" and "Search usage". carbondesignsystem.com. No date shown. https://carbondesignsystem.com/components/overview/ and https://carbondesignsystem.com/components/search/usage/ . Components solve one interface problem each; Search is one component used at global, page or embedded level.
12. GOV.UK Design System. "Patterns". Government Digital Service. No date shown. https://design-system.service.gov.uk/patterns/ . Patterns are solutions for tasks and page types that combine components.
13. Shopify. "Templates, sections, and blocks" (theme best practices) and "Section groups". shopify.dev. No date shown. https://shopify.dev/docs/storefronts/themes/best-practices/templates-sections-blocks and https://shopify.dev/docs/storefronts/themes/architecture/section-groups . Sections for whole page areas, blocks for repeatable parts inside, section groups (up to 25 sections) for header and footer; avoid over-granular blocks. (Used as [13] and [14] in the text.)
15. Framer. "Using layout templates". Framer Help. Updated 15 Sep 2026 (page metadata also shows 7 Dec 2026). https://www.framer.com/help/articles/using-layout-templates/ . What a layout template holds, how to create and apply it, breakpoints, variables, vertical Stack requirement.
16. Framer. "Using layout templates in Framer". Framer Academy. Byline 7 Apr 2025 (metadata shows 7 Dec 2026). https://www.framer.com/academy/lessons/framer-fundamentals-layout-templates . Shared shell for navigation and footer; test every page type, including CMS pages, after changes.
18. Framer. "Components" fundamentals lesson. Framer Academy. 15 Sep 2026 (metadata shows 7 Dec 2026). https://www.framer.com/academy/lessons/framer-fundamentals-components . One shared definition, instances, variants, variables.
19. Figma. "Create components and variants" (help article). Figma Help Center. No date shown. https://help.figma.com/hc/en-us/articles/360038663154 . A component is a reusable element from any layers; variants group similar components.

Numbering note: gaps (5, 14, 17) belong to sources merged or dropped (Kholmatova's book, which was not readable; Shopify section groups, merged into 13; the Framer update post, cited inline in R8 and not listed separately).
