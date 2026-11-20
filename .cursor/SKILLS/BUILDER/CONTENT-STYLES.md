# Content styles

## Description

The organism worker uses this when placing a digest node on a Framer layer: text, tags, images, borders, and colour from that node, and the preset whose name matches the run.

## Input files

Read the build-root digest files your brief names: `Database/digest/nesting/<slug>/<width>/default/digests/<file>.json`. Skip the digests the brief lists under Nested. A preset name that matches the run is in `Database/digest/tokens/<slug>/<width>/tokens.json`.

On each node (`nodes.<id>`), read:

- visible text in `text.exact` and `text.runs`
- `tag`, and the parent tag on `nodes.<parentId>.tag`
- `styles.typography.value`: `fontFamily`, `fontSize`, `fontWeight`, `lineHeight`, and the run's letter-spacing
- the run's `colorStyle`
- `tokens[styles.typography.ref].proposal.name`
- `styles.fill.backgroundColor` and `styles.fill.backgroundImage`
- the asset whose `nodeId` is this node: `assets[].usablePath`, `assets[].alt`, and `assets[].kind` when that kind is `mask`, `mask::before`, or `mask::after`
- a side in `styles.border.value` whose width is not `0px`: the width, the style, and the colour token id in `styles.border.colourRefs`
- a corner in `styles.border.value` whose radius is not `0px`, including a percentage

## Steps

1. Set the layer colour to the Framer color style named by the run's `colorStyle`, including alpha.
2. Border, radius, and shadow use the matching token entries. When every border width is `0px` and a corner is not `0px`, set the frame `radius`. A percentage corner is a pixel radius from that node's geometry. `50%` is half the shorter side. When every side, including a side of `0px`, shares one width, one style, and one colour, set `borderWidth`, `borderStyle`, and `borderColor` to those strings. When the painted sides differ, record each side under Missing in your result file.
3. Set `htmlTag` on the frame to the digest node tag when that tag is `header`, `nav`, `main`, `footer`, `section`, `div`, or `button`.
4. Upload each local `usablePath` with Framer `create_upload_url` and set that asset on a frame's image. When the digest asset kind is `mask`, upload that file and set the photo frame's `masks` to one entry: `mask` is the uploaded asset, `maskMode` is `alpha`, and `maskResize` is `cover`.
5. Set `altText` from the digest asset `alt` on every image layer that belongs to one image. When several instances share one frame, the alt stays on that instance's image variable. Each photo keeps its image variable and the captured alt. On a variant photo, `altText` is the alt of the slide that variant shows. Copy each `alt-missing` warning into Missing.
6. Set the text layer's line-height, font, size, and weight from the run that holds the glyphs. Set `fontName` from `styles.typography.value.fontFamily` (`fontFamily` in the digest, `fontName` in Framer). When `proposal.name` matches the run on font, size, weight, line-height, and `colorStyle`, apply that text style. When the name is missing or any of those values differ, set `fontName`, font size, weight, line height, and `textColor` from the run.
7. When the run's letter-spacing is `normal` and the preset is unset, set the layer letter-spacing to `0em`.
8. After the preset is on the layer, set `tag` from the digest node when it is `h1` through `h6` or `p`. Otherwise use the nearest ancestor whose tag is in that range.
9. For each digest link, include the label, destination status, kind, href, reason, and whether the anchor is an inline run inside a parent text node.

## Constraints

### Text

Font, size, and weight come from the glyph run. A parent style or a larger heading is the wrong source. When the preset matches, that edit contains only the text style. When the name is missing or any value differs, leave the preset unset. A text node that is 1×1 with overflow hidden is not visible text and gets no rich-text layer.

### Tags

`tag` on the rich-text layer leaves the preset on the style already applied. The preset tag stays what the collector wrote. Leave `framer.tag` and roles out of the rich-text tag. An `a` or an `li` keeps an empty `htmlTag`. Leave `p` unset on an `a` or an `li`.

### Images

Leave the local path out of a text layer. A digest asset whose kind is `mask` is not that image and not a frame. A mask asset is not its own layer. A painting `::before` stays its own layer. Leave image variables as the asset string. When a slide is already a variant, leave a second photo layer unset. The images line is a gap when a stored alt was not placed.

### Borders

When every border width is `0px` and a corner is not `0px`, leave `border` unset. When the painted sides differ, leave the border unset. When every side, including a side of `0px`, shares one width, one style, and one colour, `border` stays the string Framer stores.

### Colour

Leave any other colour off the layer.

## Goal

Each visible node is a Framer layer with the run's colour, type, border or radius, image, alt, and tags. Missing holds each unequal border side, each `alt-missing` warning, and a gap on the images line when a stored alt was not placed, and each digest link includes the label, destination status, kind, href, reason, and whether the anchor is an inline run inside a parent text node.
