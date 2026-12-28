# SVG

## Description

The template worker uses this skill when `boundary.kind` is `svg`, or when a node has a painting `::before` or `::after`. It draws that inline SVG and those pseudos from the digest.

## Input files

Read the build-root digest files your brief names: `Database/digest/nesting/<slug>/<width>/default/digests/<file>.json`. Skip the digests the brief lists under Nested.

On each node (`nodes.<id>`), read `boundary.markup` when `boundary.kind` is `svg`.

On a painting `::before` or `::after` in `pseudos.elements`, read `width` and `height`; `opacity`, `color`, `backgroundColor`, and `backgroundImage`; and `left`, `top`, `transform`, and `position`. Read `content` when that value is a `url()`.

Read the asset whose `nodeId` is this node and whose kind is `content::before` or `content::after`.

## Steps

1. Draw each inline SVG once, from `boundary.markup`, at its measured box. The markup is the icon. Use the path in that markup and keep a single paint.

2. `fill="currentColor"` takes the svg node's typography colour, the `value` of `styles.typography.value.color`. Paint any other fill or stroke in the markup with the colour style that matches that colour. That colour is the used solid colour already written into `boundary.markup`.

3. Record a custom property that is still in the markup under Missing.

4. Draw a painting `::before` or `::after` that has a fill, a background image, or forms a divider. Also draw a `::before` or `::after` whose `content` status is `value` and whose value is a `url()`. The image is the digest asset on that node whose kind is `content::before` or `content::after`. A `::before` or `::after` with a `layer` entry in the plan is built from that entry (`GEOMETRY.md`); this skill covers the others.

5. Place that pseudo at its measured width and height. Use the asset's natural size when the measured width or height is `auto`.

6. Place from the stored `left` and `top` when `position` is `absolute`, `fixed`, or `sticky` and the value is a length, and apply the stored `transform` as well. When `left` and `top` are not lengths, the `transform` is the offset.

7. Keep the parent overflow clip.

   An inline `::before` or `::after` in front of text (an icon or a bullet before list text): when the plan gave the text a `wrapper`, the wrapper's leading padding already holds the icon's space, so place the icon inside the wrapper with `position: absolute` at its measured offset. Without a wrapper, put the icon and the text in a horizontal stack and take the gap from the screenshot. Framer text cannot flow around a box, so wrapped lines start under the text, not under the icon. Record that once per template.

   A pseudo whose `content` is a glyph from an icon font that Framer does not have is not drawn. Record it once.

   Draw a pseudo at its measured box, but keep the image at its natural aspect ratio inside that box; a measured box taller than the image is line-height, not image.

8. A link on an svg sets `link.href` on that svg.

## Constraints

### Inline SVG

An svg that has markup gets no `unsupported-boundary` warning. Do not skip the icon because of that warning. Do not paint the shape again and do not add the shapes as layers. A custom property that is still in the markup is not a colour. Do not invent black. The svg stays the boundary. Its children stay out of the digest and are not drawn again. Do not draw `::before` glyphs for an svg that has markup.

### Placement

A static pseudo stays on the element's border box, and elements stay on their border box. `left` and `top` apply only to `::before` and `::after`. Do not apply the parent opacity a second time. The 1×1 span stays off the list.

## Goal

Each inline SVG is drawn once from `boundary.markup` at its measured box, and each painting `::before` or `::after` is placed from its measured size and its stored `left`, `top`, and `transform`. A link on an svg has `link.href`, and a custom property still in the markup is recorded under Missing.
