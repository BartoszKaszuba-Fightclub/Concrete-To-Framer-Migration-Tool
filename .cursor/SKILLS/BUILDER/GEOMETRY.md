# Place geometry

## Description

The template worker uses this to place its own template's layers inside its component. Positions and sizes come from the measured geometry, through a layout plan. CSS spacing fields are for checking only.

## Why a plan

The digest stores CSS declarations (margins, padding, gap, flex, box-sizing) and the measured border box of every node. Framer stacks are a different layout engine: borders sit inside the frame, there are no negative margins, margins do not collapse, a gap cannot be combined with space-between, and text has no padding. Translating CSS declarations into Framer by hand gives a different answer each time. The measured boxes are the result the source browser produced, so the plan rebuilds that result directly.

## Input files

- The build-root digest files your brief names: `Database/digest/nesting/<slug>/<width>/default/digests/<file>.json`.
- The layout plan of each build root and of the first source digest of each component under `Create`, written by:

```bash
node scripts/digest/layout-plan.mjs Database/digest/nesting/<slug>/<width>/default/digests/<file>.json --out Database/digest/nesting/<slug>/<width>/default/build/plans/plan-<file>.json
```

Run it once per build root and once per `Create` component's first source digest, before step 1. Plans are data for later phases, so they go in the build folder in `Database`, never in the scratch folder. If the plan file exists already, read it instead of writing it again. Each plan entry has an `id` and a `kind`:

- `frame`: a container. `layout` is `stack` or `grid`. A stack has `direction`, `padding`, `gap`, `distribution`, `alignment`, `order`, and sometimes `spacers` (when a stack has spacers its gap is 0, so a spacer is the whole space). `rowFrames` lists extra horizontal row frames for wrapping content; build each one as listed. `ownText` means the node's own glyphs need a text layer in this frame next to its element children. A grid has `gridColumnCount`, `gap` as "row column", `order`, and `gridColumnWidth` when every item has the same width. `width` and `height` are the frame's own size (`auto` or px). `absoluteChildren` lists children placed by `left` and `top` inside this frame. `fill`, when present, is the frame's gradient in the notation Framer draws right. Set it exactly as written. It already includes the colour under the gradient, so set no other fill.
- `text`: a text layer. `width` is `auto` (hug), `1fr`, or px. `widthNote` says why or what to read from the screenshot. `lines` is the source line count. `wrapper` is present when the text node has its own padding, border, fill, or radius, or when it has a `layer`; it gives the wrapper's padding. A wrapper's `fill` follows the `frame` rule.
- `leaf`: a box with no children (image, svg, empty shape) at `width` × `height`. Its `fill`, when present, follows the `frame` rule.
- `layer`: a `::before` or `::after` of the source, drawn as a frame of its own with no children. `fill` is its colour, or its gradient set by the `frame` rule; `opacity` goes on this frame only. The host lists it in `absoluteChildren` (of its `wrapper` for a text), and `order` there says which layers it lies above and below. A Framer frame draws its children in order, so a later child lies on top.
- `instance`: a button or a card the plan stopped at. Place the component the brief names for that button look or for that card look. Set the instance properties from that occurrence's digest. Do not build its children as layers. Name the instance with the plan `name`, such as `Card Officiële CAT dealer n-000263`.
- `skip`: no layer. A pass-through wrapper, a folded wrapper, a text column, a text shell, an absolute holder, and an unpainted component root are skip. The kept child takes that place in the parent `order`. A text column is an unpainted frame around one text, on a row or a column. The text keeps its measured width, and the parent takes the inset as padding when every sibling can share one alignment.
- `componentRoot`: the frame the component starts from. When the digest root is an unpainted wrapper, this is the painted child.
- `notes`: cases the plan could not express. Do what each note says, and record it under Missing.

## Steps

1. When the brief has more than one build root, sort them by y. A root whose box overlaps an earlier root's box (a control or label laid over a band, such as carousel arrows) is placed with `position: absolute` at its offset from the component's top-left (root x minus Bounds start x, root y minus Bounds start y). The other roots stack vertically: set the space between two of them from the difference of their y values, the component's top padding to the first root's y minus the Bounds start y, and its bottom padding to the Bounds end y minus the bottom of the last stacked root. The component height then equals the Bounds height.
2. Build each `frame` with the plan's values exactly: `layout`, `direction`, `padding`, `gap`, `distribution`, `alignment`, `width`, `height`. Add its children in the plan's `order`.
3. Do not build a spacer as a layer. A spacer only holds a gap, and the gap belongs on the parent. When every spacer in that list is the same size, add that size to the parent gap. When they differ, add each size as the leading padding of the child named in `before`.
4. Place each entry in `absoluteChildren` with `position: absolute` and the plan's `left`, `top`, `width`, and `height`.
5. Build each `text` entry at the plan's `width`. When it has a `wrapper`, put the text inside a frame with that padding, give the wrapper the text's place in the parent, and give the text width `1fr` inside it. When `widthNote` asks for text alignment, read left, centre, or right from the screenshot crop.
6. Build each `leaf` at its width and height. A photo keeps its height.
7. Set overflow from `effects.clipping` on the node. An overflow note does not change that: it only tells you the children reach outside the box in the source too.

## Constraints

### The plan over CSS, the screenshot over the plan

Padding, gap, spacers, alignment, and distribution come from the plan, not from CSS fields. Do not add a margin, a border width, or a CSS gap on top of them: the plan's numbers already include them.

The plan is computed, and it can be wrong. When the check shows a frame at a different size or place than the screenshot crop, fix that frame once, then write a line `Plan: <node id> <plan value> -> <value used> because <what the screenshot showed>` in the result file. Those lines are how the plan script gets fixed.

### Borders

A CSS border sits inside the measured box. Framer draws its border inside the frame too, and the plan's padding already counts the border width. Set the border from CONTENT-STYLES and leave the padding as planned.

### Text width

Use the plan's width. The plan hugs single-line inline text and gives block text its column width. Framer's glyphs can measure a little wider than the browser's: when a text layer wraps to more lines than `lines`, set its width to `auto`, keep its alignment through the parent stack, and record it. Keep the plan width when `auto` makes the published text wider than its parent.

## Goal

Every node on this template's layer list is a layer in its component, at the place the plan gives it. Each layer uses the plan `name`, such as `Section`, `Title`, `Cards`, `Card title`, or `Logo`, with the capture id at the end. Frame sizes, padding, gaps, alignment, and text widths are the plan's values, and every note is resolved or recorded.
