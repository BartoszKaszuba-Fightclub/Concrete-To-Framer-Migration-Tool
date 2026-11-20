# Place geometry

## Description

The organism worker uses this to place its own organism's layers inside its component. Sizes, spacing, and type come from that node's digest fields.

## Input files

Read the build-root digest files your brief names: `Database/digest/nesting/<slug>/<width>/default/digests/<file>.json`. Skip the digests the brief lists under Nested.

On each node (`nodes.<id>`), read:

- the box in `geometry`: `x`, `y`, `width`, `height`. `x` is the content box x
- padding in `styles.spacing.value`: `paddingTop`, `paddingRight`, `paddingBottom`, `paddingLeft`, and alignment
- `rowGap` and `columnGap` in `styles.spacing.value`, with status
- the four margin sides in `styles.spacing.value`: `marginTop`, `marginRight`, `marginBottom`, `marginLeft`
- the glyph run in `text.runs` or `labelNodes`: `styles.typography.value.lineHeight`, `fontFamily`, font size, weight, letter-spacing, `colorStyle`, and `proposal.name`
- the node `tag`, and ancestor tags when the node itself is not `h1` through `h6` or `p`

## Steps

1. Walk the layer list through every build root, in brief order. The organism is done only when the last node of the last root is placed. When the brief has more than one build root, stack them vertically in the component, and set the space between two roots from the difference of their root node y values. Set the component's top padding to the first root's y minus the Bounds start y, and its bottom padding to the Bounds end y minus the bottom of the last root. A root narrower than the Bounds keeps its x offset from the Bounds start x. The component height then equals the Bounds height.
2. Place each layer with auto layout. Set padding and alignment from that node.
3. Set the stack gap from that node's `rowGap` or `columnGap` when the status is `value`. Set the keyword `normal` and status `zero` to `0px`. When the status is `missing`, record it.
4. Set each frame's width from `geometry.width`. Set a photo's height from `geometry.height`.
5. Place each direct child's positive margin as one spacer sibling, using that child's own margin. When the margin is the space before the next sibling, the spacer sits between those two layers.
6. Set the section's horizontal inset from the content box x.
7. Put the space between a heading and the next block outside the heading box.

## Constraints

### Scope

The layer list decides which nodes become layers. Box size is for placement.

### Gap

The gap is this node's `rowGap` or `columnGap`. Leftover width in the parent is a different measurement. A nested stack keeps its own gap. A margin is a separate measurement. Status `missing` has no length.

### Padding

Padding stays on the node that owns it. Padding does not collapse. Leave a neighbour's margin off this padding and off the other margin. Padding on a heading frame sits inside that frame's border box. The space before the next block is outside the heading padding. The heading stays the text node. A width of `0px` is not a border. Do not invent one from a colour stored on that side.

### Margins

Write a positive margin only, as that child's spacer. Leave a negative margin unwritten. The spacer stays separate from padding already on the parent. A margin already used as the section inset stays the inset. One sibling's margin stays on that sibling. Measured column widths stay the measured widths. Leave a margin that belongs to a nested row inside that row.

### Section

The horizontal inset is the content box x, set on the section itself. Keep each column at its measured width. The section band stays on the organism's place on the page. Absolute position is for an overlay or a shape that crosses the section.

## Goal

Every node on this organism's layer list is a layer in its component. Frame sizes, gaps, padding, spacers, and type match that node's digest fields.
