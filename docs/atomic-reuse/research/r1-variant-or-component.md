# R1: variant or new component

Date read: 2026-12-08. Branch `atomic-reuse`. Scope: web research only; nothing was tested in Framer. Sources already used in the R4 table of proposal v1 (2026-12-02, now condensed in [the synthesis](../2026-12-02-component-first-build/synthesis.md)) (Brad Frost, Figma "Create and use variants", Figma "Explore component properties" as a general reference, Framer Academy on variables) are not repeated, except that Figma's property article is read again for its boolean (show or hide) rule [4].

## Question

When should a difference between two versions of a component become a variant (a named alternative state of the same component, such as a heavier heading) of the same component, and when a separate new component?

The author's starting position, tested below: "When a layer must be added, the block becomes a new component. Exception: a layer needed only at another breakpoint is added to the main component as a hidden layer."

## Answer in short

The sources agree that a variant fits when the two versions are the same thing in a different state, size or style, and that a new component fits when the versions have a different purpose, different meaning for assistive technology (such as screen readers), or a different set of parts. A missing or extra layer on its own is not the dividing line: an optional layer is handled with a show or hide property, and Framer keeps every layer in every variant (hidden where unused), so adding a layer to a variant is technically possible. The author's rule is therefore a workable pipeline default but needs refinement: "a layer must be added" should be replaced by "the added part changes what the component is, or the variant matrix would grow beyond a readable size". The breakpoint exception is supported, with the caveat that hiding keeps the layer in the page unless the hidden layer is checked at build time. A checkable rule is given at the end.

## Common trends

**T1. Variants are for one thing in different states, styles or sizes; different things are separate components.** Figma's help text lists style, size and state as variant axes (a variant axis is one property, such as size, with a fixed list of values) [4][13]. A Figma tips article separates "visually or structurally distinct states" (variants) from content-level changes (properties) [13]. The VA.gov design system (US Department of Veterans Affairs) treats a design as a new component when it differs from existing ones in more than one major way, and as a variant when the difference is mainly visual, such as colour or format [10]. Ouriach asks whether people would actually switch between the options; if the choice reflects a different use case, the options become separate components [6].

**T2. Optional parts are properties (show or hide), not extra variants.** Figma recommends a boolean property (an on or off setting) to show or hide a layer, for example an icon, instead of making a variant for each state [4]. Figma's tips article says content-level properties avoid multiplying the number of variants [13]. The Figma community write-up by Riddering uses booleans as the first and safest use of properties, and warns that they hide the full list of possible states, so documentation is needed [12]. Steve Dennis's button breakdown keeps kind, variant, state and disabled as properties on one button, and handles the icon as a property too [8].

**T3. Variant explosion is the main warning sign for splitting.** Variant explosion means the number of variants multiplies because every new axis multiplies the existing combinations. A Figma-focused note lists "separated components" (split by one property) as the first of four remedies [11]. Ouriach calls an overloaded properties panel "prop soup" and prefers separate components named by intended use, even at the price of some repetition [6]. Yuschick lists growing conditionals, invalid combinations and props that only make sense together as signs that a component carries too much [7]. Curtis describes the same pressure: adding properties for rare cases makes a component brittle, because properties conflict and combinations multiply [5].

**T4. Different parts or different semantics justify a split.** Curtis moves from configuration to composition (building a variation from smaller parts) when a component cannot cover reordering, added elements or changed layout [5]. His rule of thumb: very common needs are configurable, uncommon needs are composable [5]. Yuschick gives the same direction: pieces such as a modal header or footer are included only where needed, instead of conditional props [7]. Two production systems split the icon-only button from the standard button, one for accessibility [8], one because the single button component was too large, slow and heavily customised [9]. Atlassian also separated link-styled buttons so that a developer must choose deliberately between a link and a button [9].

**T5. In Framer, variants share structure through the primary variant, and every variant carries all layers.** Every standard variant inherits layer structure and shared values from the primary variant; a change in another variant is an override (a local difference, shown in purple) that can be reset [1]. A designer-engineer's early write-up (no exact date, about 2022) reports that each variant holds the layers of all other variants, hidden where unused, and that editing a copy of a layer can propagate to the original [11b]. Breakpoints in Framer follow the same inheritance: a new breakpoint inherits from the primary breakpoint, and visibility is among the properties to change there [2]. Framer's own pages checked here do not state whether a layer added in a non-primary variant appears (hidden) in all others [1][2][3].

**T6. A small, controlled number of properties per component, and a place to send the exceptions.** Several systems limit the cost of new components by routing needs through a gate: VA.gov asks whether existing components already solve the problem, and a new component must be useful across more than one product [10]. Ouriach advises deciding on scalability when usage shows the need, not before [6].

## Disagreements

- **Variants for structural differences.** Figma's tips article permits variants for "structurally distinct" states [13], which allows different layers in one component set. Other sources prefer a split or composition once the parts differ [5][7][11]. The difference is a matter of degree; none gives a number.
- **Splitting by use versus keeping one component.** Ouriach prefers separate primary, secondary, error and warning components to remove a decision from the designer [6]. Dennis and Riddering keep such differences as properties of one component [8][12]. Figma notes a cost of one-component booleans: no prototype link between the states [4].
- **Cost of splitting.** One source says splitting is harder to maintain as component hierarchies grow [11]. Another accepts repetition for clarity [6]. Neither gives a measurement.
- **Performance of one large component.** Atlassian reports a large single button was slow [9]; a Figma forum thread (seen only in search results, not read) was mixed on memory, so no claim is made here.
- **Hidden layers.** Figma describes hiding as a normal use of booleans [4]; the Framer sources do not describe how hidden layers behave per breakpoint [2][3]. This is untested.

## Test of the author's position

**Part 1: "When a layer must be added, the block becomes a new component." Verdict: refine.**

- Supported: a different set of parts is a recognised reason to split [5][7], and the pipeline can detect it from the element tree.
- Contradicted in its general form: an optional layer is the standard use of a show or hide property [4][13], and a single extra layer (for example an icon) is not a different component [8]. Splitting for every added layer would create many near-duplicates (the variant explosion of T3, moved into the Assets panel) and would remove the benefit of one definition that designers maintain.
- Missing reasons: different meaning (link versus button, icon-only versus labelled) and different purpose [6][8][9], which a pure layer check does not see. The pipeline can approximate this with the element tag (`a`, `button`, `h2`) and the link target.

**Part 2: "A layer needed only at another breakpoint is added to the main component as a hidden layer." Verdict: supported, with a check.**

- Supported by the Framer model: breakpoint and variant alternatives inherit from a primary and change only what differs, and visibility is a normal per-breakpoint change [1][2]. Framer's variants are reported to hold all layers, hidden where not needed [11b], which matches the rule.
- Refine: the hidden layer must exist in the primary structure and be shown only at the breakpoint that needs it, otherwise a variant-only layer may appear in all others [1][11b]. Whether Framer's current version behaves this way is not stated in the Framer pages read and needs a test on a scratch project.

## Proposed rule for the pipeline

Decide per pair of versions (A is the component, B is the block that differs). Apply in order; the first row that matches decides.

| # | Condition (checkable from the capture) | Decision |
| --- | --- | --- |
| 1 | The element tag or role differs (for example `a` against `button`, `h2` against `div`), or the link or action type differs. | New component. |
| 2 | B has the same layers as A. Only style values differ (colour, size, spacing, weight), and not more than 2 axes would be needed. | Variant of A. |
| 3 | B has all layers of A plus or minus **one optional layer** (an icon, a badge, a subtitle), the same tag, and the same layout direction. | Same component, with a show or hide property for that layer. |
| 4 | B differs from A only at one breakpoint (a layer present at 1920 but not at 390, or the reverse), and the layer is also in the primary structure. | Same component. The layer is hidden in the breakpoints that do not need it. |
| 5 | B has two or more layers that A lacks, or lacks two or more of A's layers, or the layout direction differs in the base state. | New component, built from the same smaller components where possible. |
| 6 | Adding B as a variant or property would take the number of variants above 12, or the number of properties above 6. | New component. The limits are set from the examples in [6][11], not measured; they can be tuned in a later test. |
| 7 | B appears once and shares no smaller component with A. | Plain layers or one-off component, per R4. |

Further conditions:

- The decision is logged per block in `components-plan.json` with the matching row number, so a test can count how often each row fires.
- A variant is added only when a second source block needs it (the decision follows usage [6]); the first block is the primary.
- After a hidden layer is added (row 4), the check confirms that the layer is hidden at every other breakpoint in the Framer output and does not move any visible layer by more than 4 px.
- Rows 2 and 3 apply when the added or changed part sits inside a Basis component that is copied (R7): the copy keeps its structure and gets a variant or property; a Basis component whose structure differs by row 5 is copied under a new name.

## Sources

Date read for all sources: 2026-12-08.

1. Framer Academy (Framer), "How to use Component Variants in Framer", 15 Sep 2026 (page metadata also shows 7 Dec 2026). https://www.framer.com/academy/lessons/component-variants-in-framer . Variants inherit structure and shared values from the primary variant; overrides can be reset; variants hold deliberate differences. The page says nothing on added layers or hidden layers.
2. Framer Academy (Framer), "Creating breakpoints in Framer", Apr 2025 (byline; metadata shows 7 Dec 2026, conflicting). https://www.framer.com/academy/lessons/framer-fundamentals-breakpoints . A breakpoint inherits from the primary breakpoint; only what the narrower layout needs is changed; visibility is a per-breakpoint change.
3. Framer, "Breakpoint Variant" (dictionary), 7 Dec 2026 (metadata). https://www.framer.com/dictionary/breakpoint-variant . Breakpoint variant is a version of a component or layout per screen size; elements may be hidden or restacked. No details on inheritance.
4. Figma Help Center (Figma), "Explore component properties", no date. https://help.figma.com/hc/en-us/articles/5579474826519-Explore-component-properties . Boolean property shows or hides a layer, instead of separate variants; variant properties for state, colour or size; no prototype link between states of one component.
5. N. Curtis (EightShapes), "Subcomponents", 20 Jul 2022. https://nathanacurtis.substack.com/p/subcomponents-753ce9f6600a . Configuration breaks down with rare-case properties; composition for uncommon needs.
6. L. Ouriach (Smashing Magazine), "Building Components For Consumption, Not Complexity (Part 2)", 18 Dec 2023. https://www.smashingmagazine.com/2023/12/building-components-consumption-not-complexity-part2/ . Separate components for different use cases; prop soup; decide on scale from usage.
7. D. Yuschick (Smashing Magazine), "The Key To Good Component Design Is Selfishness", 20 Jan 2023. https://www.smashingmagazine.com/2023/01/key-good-component-design-selfishness/ . Composable parts instead of conditional props; warning signs of an overloaded component.
8. S. Dennis (Clip Content newsletter), "Design System Breakdown: Button", 23 Nov 2022. https://clipcontent.substack.com/p/design-system-breakdown-button-22-11-08 . Kind, variant, state and icon stay properties of the button; icon-only button split off for accessibility.
9. Atlassian Design System (Atlassian), "Evolving button and links", 18 Mar 2025. https://atlassian.design/whats-new/evolving-button-and-links . One large button was split into purpose-built components for performance, consistency and accessibility.
10. VA.gov Design System (US Department of Veterans Affairs), "Contributing to the design system", last updated 25 Sep 2025. https://design.va.gov/about/contributing-to-the-design-system/ . New component when it differs in more than one major way; variant when mainly visual.
11. Rebyron (helo.rebyron.work, author not named), "4 ways to reduce Variant explosion in Figma", 6 Jul 2026. https://helo.rebyron.work/notes/4-ways-to-reduce-variant-explosion-in-figma . Splitting by a property is one of four remedies; maintenance cost grows with hierarchy depth. Secondary source.
11b. D. Hollick (Typefully thread), "Framer components", no date (about 2022, "4 years ago" on the page). https://typefully.com/DanHollick/framer-components-Y1XT7N4 . Each Framer variant holds all layers of the others, hidden where unused. Informal and old; to be verified against the current Framer version.
12. M. Riddering, "Design Tactics #8: 4 strategies for component properties", 31 May 2022. https://ridd.substack.com/p/design-tactics-8-4-strategies-for . Booleans first; document the hidden states; reluctance to turn variants into separate components.
13. Figma Help Center (Figma), "Components collection: Tips for component management", no date. https://help.figma.com/hc/en-us/articles/39747637290263-Components-collection-Tips-for-component-management . Variants for visually or structurally distinct states; properties for content-level changes.

Pages that could not be read and are therefore not cited: Nathan Curtis "Configuration collapse" (blocked), Faire's modal split (blocked), Microsoft Fluent contribution guide (page held no guidance), Polaris contributing page (moved), GOV.UK propose-a-component page (no criteria on the page), Wikimedia Codex new-component page (not found). Carbon, Material and Brad Frost's own pages were not searched further, since the Frost sources are in the R4 table.
