# R5: section structure for migrated sections

Date written: 2026-12-08. All sources read on 2026-12-08. Status: research synthesis, nothing implemented.

## Question

What section structure should a migrated section component use so that it (a) reproduces the source container widths, gutters and padding exactly at 1920, 1440, 810 and 390, and (b) stays fluid and maintainable between those breakpoints? Sub-questions: how CSS container, max-width, padding and grid rules translate into Framer layout settings; whether container width belongs on the section, a wrapper or a shared component or variable; how Framer breakpoints interact with component variants; how far wrappers can be flattened; how other design-to-site tools handle it.

## Answer in short

The most common structure in the sources is three levels: a full-width band that carries background and vertical padding, one centred wrapper that carries the maximum width and the horizontal padding, and the content (stack or grid) inside it [3][8][10][11]. In Framer this maps to a section component set to Fill (100 % of the parent) in width and Fit (wraps its content) in height, a container layer set to Fill with a maximum width equal to the captured source container width, and a stack or grid with the captured gap [1][2][5]. Fixed pixel widths are then only the caps (max-width), not the layer sizes, which matches the expert advice to use Fill. Between breakpoints, the cap plus Fill gives fluid behaviour; at each breakpoint, the captured values are applied as overrides or as a breakpoint variant. Two points are not settled by the sources and need a small Framer test before the structure is fixed: whether the max-width in Framer includes the padding, and whether component internals can follow page breakpoints (the sources say text styles cannot [7]). The wrapper should be kept at all widths, because layers can only be added on the primary breakpoint and cannot be added later [see 3, 6 and the breakpoints recommendations file].

## Common trends

1. **Band, then centred container, then content.** Webflow's course teaches Section, Container, Content, where the section gives the full-width background and the container limits and centres the content [10]. Webflow's Flowkit uses the same split with a section class for vertical padding and a container class with max-width and internal horizontal padding [11]. Bootstrap makes the container a required element of its grid and gives it width 100 %, horizontal padding and auto side margins [8]. Relume's output follows the same pattern, with a padding wrapper and a container inside each section [12].
2. **Container max-width steps per breakpoint, and is 100 % below the first step.** Bootstrap 5.3 defines `.container` as 100 % wide below 576 px and then 540, 720, 960, 1140 and 1320 px at the sm, md, lg, xl and xxl steps (the breakpoints at 576, 768, 992, 1200 and 1400 px) [8]. The width is a cap that changes at set screen widths, not a fluid percentage.
3. **Gutters live in the columns, not the container.** In Bootstrap each column has horizontal padding (default 1.5 rem, 24 px, split 12 px per side) and the row has a negative margin that cancels the outer half, so content aligns with the container edge [9]. The container itself carries its own horizontal padding; large gutters may need matching container padding or the layout overflows [9].
4. **Fill plus bounds is the fluid pattern.** Framer defines Fill as sharing the space left in a stack or grid, Relative as a percentage of the parent, Fit as wrapping children, and says width and height may use different modes, for example Fill in width and Fit in height for a section [2]. Min and max values are meant to stop Fill or Relative layers from stretching or squashing [1]. Figma uses the same vocabulary: Fill container, Hug contents, plus Add min and Add max on the width dropdown [14].
5. **Mixing Fit and Fill on the same axis breaks.** A Fit parent with a Fill child on the same dimension leaves both unresolved, and Framer may switch one to Fixed [2]. Figma reports the same behaviour: a Fill child makes a Hug parent become Fixed on that axis [14].
6. **Breakpoints are overrides on an inherited layout.** Framer breakpoints inherit from the primary breakpoint; each smaller one overrides only what it needs (type size, stack direction, gap, padding, width, visibility), and adding a breakpoint is advised only when flexible sizing cannot do the job [3][4]. Structure (nesting) is shared across breakpoints; only style differences are per breakpoint (community threads summarised in a search result, not read in full, so treated as indicative).
7. **Responsive components use variants named like the breakpoints.** Framer's library guidance says to name component variants Desktop, Tablet and Phone so that the right one is chosen automatically at each breakpoint, and to set minimum and maximum width and height on components [6]. Framer's help states that text style breakpoints do not work inside components because a component cannot see the page breakpoints [7].
8. **Grids for two-dimensional alignment, stacks for flow.** Framer's lesson recommends a grid when rows and columns share tracks, with gap and minimum column width set on the parent, and a stack when items flow in one direction [5].
9. **Source and design tool containers drift apart when not exact.** In Relume's kit the Figma container (1312 px, 64 px side padding at 1440) differed from the Webflow container (1280 px), and designers had to fix padding by hand per section [12]. This is the same class of error that the 4 px target is meant to catch.

## Disagreements

- **Where horizontal padding sits.** Webflow Flowkit puts it in the container [11]; Finsweet Client-First (reported in a search result, not read in full) puts it on the section; Bootstrap puts it on the container and the gutter on the columns [8][9]. For the pipeline this is a naming choice, since the capture records measured values; the structure must pick one place and always use it.
- **Max-width wrapper versus grid with flexible side tracks.** Josh Comeau argues for a grid of `1fr, min(width, 100 %), 1fr` because a single centred wrapper constrains every child and blocks full-bleed children [13]. Bootstrap, Webflow and Relume use the plain wrapper [8][10][11][12]. Sources for Framer's grid do not confirm that Framer grids accept this track definition (the Framer developer reference was only seen in search results, not read).
- **Component internals versus page-level layout.** Framer recommends breakpoint variants "where necessary" [6]; a community post (seen in a search result only) argues for keeping columns and grids on the page and using the component only for the item. Framer's own text style note [7] shows the limit: a component cannot read page breakpoints.
- **Number of breakpoints.** Framer says to add breakpoints only when the layout fails [3][4]; the project is fixed at four by the expert's request. Not a source conflict, but the sources' advice to keep overrides few applies.
- **Min and max in percent.** Figma's help describes min and max as pixel values [14]; no Framer source read states whether percentages are accepted. Treated as unknown.

## Proposed section structure for the pipeline

Layer tree (names are suggestions; one tree for all breakpoints, because layers can only be added at the primary breakpoint and a replica variant cannot add or move layers):

```
Section (component)            width Fill, height Fit, stack vertical, align centre
                               background = band colour/image; padding-top/bottom = band padding
└─ Container                   stack (vertical), width Fill, max-width = container width,
                               padding-left/right = container padding, centred in parent
   └─ Content (stack or grid)  width Fill, height Fit, gap = row gap / column gap
      ├─ Column / card instances  width Fill (1fr) or Relative, per column span
      └─ ...
```

Sizing per layer and per breakpoint (the four values are the captured ones; none is invented):

| Layer | 1920 | 1440 | 810 | 390 |
| --- | --- | --- | --- | --- |
| Section width | Fill | Fill | Fill | Fill |
| Section height | Fit | Fit | Fit | Fit |
| Section vertical padding | captured top, bottom | captured | captured | captured |
| Container width | Fill | Fill | Fill | Fill |
| Container max-width | captured container width at that breakpoint (for example 1320) | captured (for example 1320 or 1140) | captured (for example 720) | none, or the viewport if the source is 100 % |
| Container horizontal padding | captured container padding | captured | captured | captured |
| Content gap | captured column gap | captured | captured | captured |
| Column track | 12-column share as Fill (1fr) in a grid of N columns, or Fill with a fraction in a stack | same | same, may change span | usually one column |

Mapping from captured CSS to Framer settings:

| Source CSS | Framer setting |
| --- | --- |
| Full-width band: `width: 100%`, background | Section width Fill; fill colour or image on Section |
| Band `padding-top/bottom` | Section padding (vertical) |
| `max-width: 1170px` with `margin: 0 auto` | Container max-width 1170, width Fill, centred in the section stack |
| `width: 100%` below a step (container-md style) | Container max-width removed (or set to the viewport width) at that breakpoint |
| Container `padding-left/right` (Bootstrap 12 px) | Container padding left and right |
| Row negative margin and column padding (gutter 24 px) | No negative margin in Framer: content gap = 24 and Container padding = container padding + 12 − 12 handled as measured; first and last column edges are taken from the captured boxes |
| `.col-6`, `.col-md-4` (share of 12) | Grid with N equal columns Fill, column span; or Fill with the same fraction in a stack |
| `.col-auto`, content-sized column | Fit |
| `flex-wrap`, equal cards that wrap | Grid with auto-fill and a minimum column width (supported by the plugin API; panel behaviour untested) |
| Fixed pixel image or icon | Fixed, or Relative to the column when the source uses `width: 100%` |
| Fixed `height` on the band | Fit with a minimum height only when the source sets a `min-height`; a pure `height` becomes Fit if the content decides it, Fixed otherwise |
| `display: none` at a breakpoint | Layer hidden at that breakpoint (a hidden layer in the main component, as in plan R1) |

Where the container width lives: on the Container layer inside the section component, as a max-width per breakpoint. A shared component or variable for the container is not recommended as the first step: container values differ by site and by band (a narrow text band inside a wide page, as in Webflow's multiple container classes [10]), and the sources show no way to bind a Framer variable per page breakpoint (not tested). A shared Container component (a wrapper with a width property) is a later option once at least two sites show the same container values.

Interaction with component variants and breakpoint overrides:

- Fluid first: the Section component works at any width because it uses Fill plus a cap. Between breakpoints no override is needed.
- At each breakpoint the captured values (max-width, padding, gap, column count) are applied. Two routes exist: a Desktop, Tablet and Phone variant set inside the component, named so Framer selects them automatically [6]; or one variant with component properties changed by overrides on the instance. Text sizes must follow the first route, because text style breakpoints do not work inside components [7]. Whether a four-breakpoint page (1920, 1440, 810, 390) selects variants by name for the custom breakpoints is not confirmed by the sources and needs a test.
- Variants add no layers: a layer needed only at another width exists in the main variant and is hidden elsewhere, consistent with the breakpoints recommendations file.

How far wrappers can be flattened without losing accuracy:

- The Container can be merged into the Section (padding on the Section) only where the container is `100 %` and there is no max-width, as at 390 and often at 810. That is a per-breakpoint value, not a per-site structure: the layer stays and its max-width is removed, so the tree is identical at all widths.
- At widths where the container is capped, the centred cap needs its own layer in Framer unless the Section is a grid with side tracks [13], which is not confirmed in Framer.
- Bootstrap's `row` and `col` wrappers are dropped: the row becomes the Content stack or grid with a gap, and the column padding becomes gap. Single-child column wrappers (cell wrappers) can be removed; a column wrapper that holds several children, or that has its own background or padding, stays.
- A wrapper that is needed at any one breakpoint (for example a card wrapper at 810) must exist at the primary breakpoint, as the breakpoints recommendations file already states.

How other tools handle it:

- html.to.design applies auto layout while importing and gives a page at several screen sizes as separate frames; its own page does not say how fixed and fill sizes are chosen [15].
- Relume, Webflow and Bootstrap use a fixed container class system with max-width per variant (large, small, full-width) [8][11][12]. Relume's mismatch between design and site [12] shows that the container width must be taken from one measured source.
- No source describes a tool that converts a source container into Framer Fill plus max-width automatically.

## What the capture must record at each breakpoint

For every section at 1920, 1440, 810 and 390 (same page state, as the breakpoints recommendations file requires):

1. Band: bounding box (left, width), computed `padding-top/bottom`, background (colour, image, gradient), `min-height` if set, and whether height is auto.
2. Container: the nearest ancestor with a `max-width` or fixed width; its computed `max-width` (or none), `width`, `margin-left/right`, `padding-left/right`, and `box-sizing` (border-box or content-box), plus the class names (for example `container`, `container-fluid`).
3. Gutters: for each row, the computed negative margins and the horizontal padding of its columns (so that the gutter and the outer half-gutter can be separated).
4. Grid: for each row, `display` (flex or grid), `flex-wrap`, `gap` or column padding, the column class or the width share (for example 6 of 12, or 33.333 %), `justify-content`, and the ordering.
5. Per child: bounding box, computed `width` and `height` in px and in the source declaration (percent, auto, fixed), `flex-grow`, `flex-shrink`, `flex-basis`, `min-width`, `max-width`.
6. Visibility: `display`, `visibility`, and whether the node exists in the DOM at that width.
7. Viewport context: the viewport width used, the scrollbar width (a vertical scrollbar of 15 to 17 px changes the container's centre by half of it), and whether the page has horizontal overflow.
8. Computed container left and right offsets from the viewport edge, so that the centring can be checked.

## Risks to the 4 px target

- **Box model.** Bootstrap's container width includes padding; if Framer's max-width does not include padding (or the reverse), every column shifts by the padding. Test on one band before the structure is fixed. Not settled by any source read.
- **Between-breakpoint steps.** The source steps (for example 960, 1140, 1320) happen at widths other than 1920, 1440, 810 and 390. The 4 px target applies at the four widths only; between them the fluid result may differ from the source. Not a failure of the target, but it is visible.
- **Scrollbar width.** A page measured with a scrollbar has a content width 15 to 17 px smaller than the viewport; a Framer preview with an overlay scrollbar does not. Container left offsets can differ by 8 px.
- **Negative margins and gutters.** Framer stacks do not have negative margins. The outer half-gutter must be modelled through padding, otherwise the first column starts 12 px too far left or right.
- **Fill with rounding.** Fill columns split free space by fractions; column widths such as 33.333 % can differ by a pixel after rounding. Cumulatively this can exceed 4 px over many columns.
- **Fit and Fill on one axis.** A Fit container with a Fill child can silently turn to Fixed [2], which breaks fluid behaviour at the next width.
- **Text in components.** Text style breakpoints do not apply in components [7], so heading sizes at 810 and 390 must come from variants or overrides; an error in line wrap changes band height by a full line.
- **Layers added late.** A layer or wrapper needed at a narrow width cannot be added by a breakpoint variant; it must be in the main structure [see breakpoints recommendations file and 3].
- **Custom breakpoints.** The four-breakpoint set is not Framer's default (Desktop, Tablet, Phone); whether variant name matching works for the extra breakpoint is untested.
- **Dates on Framer pages.** Framer's pages show page dates that conflict with their metadata (see Sources); instructions may reflect a UI changed by the June 2026 update, which the Academy pages mention.

## Sources

Date format: stated date, then, where relevant, a metadata date that conflicts. All read 2026-12-08.

1. Joseph. "Min and max sizing in Framer". Framer Academy. Byline Feb 8, 2025; page metadata Dec 7, 2026. https://www.framer.com/academy/lessons/framer-fundamentals-min-and-max-sizing. Supports: min and max bounds on Fill or Relative layers, test across the full width range, child and parent limits can conflict.
2. Joseph. "Build layouts that resize correctly in Framer" (sizing modes). Framer Academy. Sep 15, 2026; metadata Dec 7, 2026. https://www.framer.com/academy/lessons/sizing-modes. Supports: Fixed, Relative, Fill, Fit, Viewport; Fill only in stack or grid; Fit parent with Fill child conflict.
3. Joseph. "Creating breakpoints in Framer". Framer Academy. Apr 27, 2025; metadata Dec 7, 2026. https://www.framer.com/academy/lessons/breakpoints. Supports: breakpoints inherit from the primary one, overrides per breakpoint, add one only when needed.
4. Joseph. "Designing fluid layouts in Framer". Framer Academy. Apr 26, 2025; metadata Dec 7, 2026. https://www.framer.com/academy/lessons/framer-fundamentals-designing-fluid-layouts. Supports: let containers distribute space, check between breakpoints, add breakpoints sparingly.
5. Joseph. "Choose between Stacks and grids in Framer". Framer Academy. Feb 5, 2025; metadata Dec 7, 2026. https://www.framer.com/academy/lessons/layout-sizing. Supports: stack versus grid choice, gap and minimum column width on the parent, clear wrappers.
6. Framer. "Best practices for setting up a component library". Framer Help. Updated Sep 15, 2026; metadata Dec 7, 2026. https://www.framer.com/help/articles/best-practices-for-setting-up-a-component-library/. Supports: name variants Desktop, Tablet, Phone for automatic matching; set min and max sizes on components.
7. Framer. "Why aren't my text style breakpoints working in components?". Framer Help. Updated Sep 15, 2026; metadata Dec 7, 2026. https://www.framer.com/help/articles/why-aren-t-my-text-style-breakpoints-working-in-components/. Supports: components cannot read page breakpoints, so text style breakpoints do not apply inside them.
8. Bootstrap team. "Containers" (v5.3.9). Bootstrap documentation. No date shown. https://getbootstrap.com/docs/5.3/layout/containers/. Supports: container types, max-width per breakpoint (540 to 1320 px), container mixin with padding and auto margins.
9. Bootstrap team. "Gutters" (v5.3.9). Bootstrap documentation. No date shown. https://getbootstrap.com/docs/5.3/layout/gutters/. Supports: 1.5 rem default gutter as column padding, row negative margin, container padding to match large gutters.
10. Webflow University. "Container" (video). Webflow. Uploaded Jul 15, 2026. https://university.webflow.com/videos/container. Supports: Section, Container, Content pattern; 940 px default max-width; multiple container classes.
11. Webflow. "Page Structure" (Flowkit). Webflow Developers. No date shown. https://developers.webflow.com/flowkit/structure/page-structure. Supports: section for vertical padding, container with max-width variants and internal horizontal padding.
12. Jordan S. and Matt J. "The v2.7 Figma components have a container width of 1312px". Relume Community. Nov 27, 2024. https://community.relume.ai/the-v27-figma-components-have-a-container-width-of-1312px-nSfspTtNWqLn. Supports: a design and a built site with different container widths and padding (1312 px with 64 px against 1280 px).
13. Josh W. Comeau. "Full-Bleed Layout Using CSS Grid". joshwcomeau.com. Oct 5, 2020, updated Dec 13, 2025. https://joshwcomeau.com/css/full-bleed/. Supports: grid with flexible side tracks and a capped centre track as an alternative to a max-width wrapper; padding handling options.
14. Figma. "Auto layout resizing: min/max width, fill container, hug contents". Figma Help Center. No date shown. https://help.figma.com/hc/en-us/articles/360040451373. Supports: Fill, Hug, Add min and Add max; Fill child turns Hug parent Fixed.
15. html.to.design. "How to convert a website into Figma designs". html.to.design (Divriots). No date, copyright 2022-2026. https://html.to.design/blog/how-to-convert-website-into-figma-designs. Supports: import with automatic auto layout, same page at several viewports; no detail on sizing rules.

Search results used but not read in full (indicative only, not cited as support): Finsweet Client-First padding approach; Framer developer reference for gridColumnCount, gridColumnMinWidth and gridColumnWidthType; Framer community threads on breakpoint structure.
