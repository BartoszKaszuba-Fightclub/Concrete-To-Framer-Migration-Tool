# Content styles

## Description

The template worker uses this when placing a digest node on a Framer layer: text, tags, images, borders, and colour from that node, and the preset whose name matches the run.

## Input files

Read the build-root digest files your brief names: `Database/digest/nesting/<slug>/<width>/default/digests/<file>.json`. Skip the digests the brief lists under Nested. Style ids are in `framer-api.md`. Open `Database/digest/tokens/<slug>/<width>/tokens.json` only for a style id that file does not name.

On each node (`nodes.<id>`), read:

- visible text in `text.exact` and `text.runs`
- `tag`, and the parent tag on `nodes.<parentId>.tag`
- `styles.typography.value`: `fontFamily`, `fontSize`, `fontWeight`, `lineHeight`, and the run's letter-spacing
- the run's colour style: the id in `framer-api.md` whose name matches the run; open `tokens.json` only when that name is missing there
- the text style name in `framer-api.md` that matches the run on font, size, weight, line-height, and colour
- `styles.shadow.value` when its status is `value` (a CSS box-shadow string)
- `layout.opacity` when its value is below 1
- `styles.fill.backgroundColor`
- the asset whose `nodeId` is this node: `assets[].usablePath`, `assets[].alt`, and `assets[].kind` when that kind is `mask`, `mask::before`, or `mask::after`
- a side in `styles.border.value` whose width is not `0px`: the width, the style, and the colour token id in `styles.border.colourRefs`
- a corner in `styles.border.value` whose radius is not `0px`, including a percentage

## Steps

1. Set the layer colour to the Framer color style named by the run's `colorStyle`, including alpha.
2. Border, radius, and shadow use the matching token entries. When every border width is `0px` and a corner is not `0px`, set the frame `radius`. A percentage corner is a pixel radius from that node's geometry. `50%` is half the shorter side. When every side, including a side of `0px`, shares one width, one style, and one colour, set `borderWidth`, `borderStyle`, and `borderColor` to those strings. When the painted sides differ, record each side under Missing in your result file.
3. Set the layer's `opacity` from `layout.opacity` when it is below 1. When the plan gave the node a wrapper, the opacity goes on the wrapper. Set `boxShadows` from `styles.shadow.value` when its status is `value`.
4. Set `htmlTag` on the frame to the digest node tag when that tag is `header`, `nav`, `main`, `footer`, `section`, `div`, or `button`.
5. Upload each local `usablePath` with Framer `create_upload_url` and set that asset on a frame's image. When the digest asset kind is `mask`, upload that file and set the photo frame's `masks` to one entry: `mask` is the uploaded asset, `maskMode` is `alpha`, and `maskResize` is `cover`.
6. Set `altText` after the image fill is on the layer; Framer rejects it before. Take it from the digest asset `alt` on every image layer that belongs to one image. When several instances share one frame, the alt stays on that instance's image variable. Each photo keeps its image variable and the captured alt. On a variant photo, `altText` is the alt of the slide that variant shows. Copy each `alt-missing` warning into Missing.
7. Set the text layer's line-height, font, size, and weight from the run that holds the glyphs. Set `fontName` from `styles.typography.value.fontFamily` (`fontFamily` in the digest, `fontName` in Framer). When `proposal.name` matches the run on font, size, weight, line-height, and `colorStyle`, apply that text style. When the name is missing or any of those values differ, set `fontName`, font size, weight, line height, and `textColor` from the run.
8. When the run's letter-spacing is `normal` and the preset is unset, set the layer letter-spacing to `0em`.
9. After the preset is on the layer, set `tag` to the digest node's tag when it is `h1` through `h6`, or to the nearest ancestor's tag when that is `h1` through `h6`. In every other case keep the tag the text style brings. Framer text always has a tag, so `p` on link or list text is expected.
10. For each digest link, include the label, destination status, kind, href, reason, and whether the anchor is an inline run inside a parent text node.

## Constraints

### Text

Font, size, and weight come from the glyph run. A parent style or a larger heading is the wrong source. When the preset matches, that edit contains only the text style. When the name is missing or any value differs, leave the preset unset. A text node that is 1×1 with overflow hidden is not visible text and gets no rich-text layer.

### Tags

Setting `tag` on the layer does not change the text style. Send `tag` in a separate patch after the style, because a tag sent with the style is replaced by the style's tag. An `a` or an `li` frame keeps an empty `htmlTag`.

### Images

Leave the local path out of a text layer. A digest asset whose kind is `mask` is not that image and not a frame. A mask asset is not its own layer. A painting `::before` stays its own layer. Leave image variables as the asset string. When a slide is already a variant, leave a second photo layer unset. The images line is a gap when a stored alt was not placed.

### A text node that is also a box

A text node with its own fill, border, or radius (a button or a badge whose label is the node itself) is two layers: the plan's `wrapper` frame carries the fill, border, radius, and padding, and the text layer inside it carries the type.

### Values Framer cannot bind

Colour inside SVG markup cannot use a colour style. Write the literal colour; it must equal a colour style's value. A shadow has no Framer style: set `boxShadows` from `styles.shadow.value`. Record neither as Missing. A gradient comes from the plan's `fill`, not from `styles.fill.backgroundImage`; if the plan has no `fill` for it, its note says to record it under Missing.

### Borders

When every border width is `0px` and a corner is not `0px`, leave `border` unset. When the painted sides differ, leave the border unset. When every side, including a side of `0px`, shares one width, one style, and one colour, `border` stays the string Framer stores.

### Colour

Leave any other colour off the layer.

## Goal

Each visible node is a Framer layer with the run's colour, type, border or radius, image, alt, and tags. Missing holds each unequal border side, each `alt-missing` warning, and a gap on the images line when a stored alt was not placed, and each digest link includes the label, destination status, kind, href, reason, and whether the anchor is an inline run inside a parent text node.
