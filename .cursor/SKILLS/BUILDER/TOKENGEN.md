# Token generation

## Description

This file has two parts that run at different times.

- Part A runs once, in the builder's setup phase, before any template exists. It creates the Assets folders and the color and text styles.
- Part B runs in each template worker, after its layers exist. It binds variables, makes variants, and sets links on that template only.

## Input files

Read `Database/digest/tokens/<slug>/<width>/tokens.json`.

Part B reads the build-root digest files the brief names, `Database/digest/nesting/<slug>/<width>/default/digests/<file>.json`. Part A reads no digest.

A colour token is one `colours[]` entry: `framer.name` and `framer.light`. The digest points at it with `nodes.<id>.styles.fill.ref`, `styles.typography.colourRef`, and `styles.border.colourRefs`. The colour token id on a painted side is `nodes.<id>.styles.border.colourRefs` in that digest file.

A typography token is one `textStyles[]` entry. The digest name is `tokens[styles.typography.ref].proposal.name` in the template digest. Measurements on `framer` are `tag`, `fontFamily`, `fontWeight`, `fontSize`, `lineHeight`, `letterSpacing`, `transform`, and `colorStyle`. Heading tags use `roles`.

## Part A: styles, in setup

1. Create these Assets folders. Reuse a folder that already has that name. Do not create Organisms, Design tokens, or Sections.

| Folder | What goes there |
| --- | --- |
| Buttons | Buttons, grouped by look (fill, text colour, border, radius, font) |
| Navigation | Header, footer, and any search bar |
| Cards | Repeated block with text plus an image, a heading, a button, or the class card |
| Templates | Page sections. The author first called this Sections, then renamed it |
| Forms | Visible forms, with their fields |
| Specials | Anything that fits none of the five above |
| Colors | Color styles. Not components |
| Text | Text styles. Not components |

2. From `tokens.json`, create one color style per `colours` entry (`framer.name`, `framer.light`) and one text style per `textStyles` entry. Read `tag`, `fontFamily`, `fontWeight`, `fontSize`, `lineHeight`, `letterSpacing`, `transform`, and `colorStyle` from `framer`. When `letterSpacing` is `normal`, send `0em`. A stored `0em` is sent as that length. Create a heading tag only when `roles` includes it. Skip a text style whose `fontSize` is `0px`. It draws no glyphs. Write its name under Notes in `run.md`.

Put every color style in Colors. A `VirtualReferenceNode` whose parent is the Colors folder and whose `reference` is the color style id. Reuse a reference that already points at that style. A color style is not left outside a folder. Put every text style in Text the same way. A text style is not left outside a folder.

3. A missing font is one line under Notes in `run.md`.

## Part B: bindings, in the template worker

Work only inside your own component. Each missing item is one line under Missing in your result file.

4. Write the captured text and image on the layer. Add a variable when the brief names that property. Bind the matching text, image, or logo layer to it. The default is the first occurrence's captured value. A string variable drops a line break and an inline link run, so those layers stay literal.

5. When sibling layers in one template share a box, exactly one of them has opacity 1, and the others do not, those layers become one variant per layer, in hierarchy order. Each variant shows only that layer. Shared controls that sit outside those siblings are overridden per variant. On each later variant, the control whose hidden label means previous targets the previous variant id. The control whose hidden label means next keeps `cycle`. The tap is the native variant interaction.

6. A button or a card whose instances need different destinations gets a link property. Bind the wrapping frame to that property, and set the property on each instance from that occurrence's digest href. A link variable cannot hold a default, so the first occurrence's href is set on the first instance. A layer that is not inside such a component keeps the literal digest href on `link.href` (step 7). When the status is uncertain or missing, or the href is empty, write the digest reason in the result file instead. Framer rejects `link` on a component instance.

7. When the status is `value` and the anchor is not an inline run, `link.href` goes on the wrapping frame as the literal digest href. A link whose node is an svg or img sets `link.href` on that layer. A node with role `control` and a link whose `destination.status` is `value` stays a visible frame, including when the band is a wrapped grid, and `link.href` is `destination.href`. A `tel` or `mailto` link stays on the wrapping frame. The href of an anchor wrapped only by a list item and a label span belongs on that wrapping frame.

8. An inline link stays inside its parent text, in source order, as its own text range. Each range `link.href` is the literal digest URL. fontName stays the run's family.

9. Anchors omitted because their parent was kept become hidden frames on that component, `visible` false, each with the literal digest URL on `link.href`.

## Constraints

### Styles

`spacing`, `borders`, `radii`, and `shadows` are applied by the template workers. They are not color or text styles. Do not substitute a font.

### Variants

Do not add variants when the capture has one state, except when sibling layers in one template share a box, exactly one of them has opacity 1, and the others do not. A card or a button keeps the 1440 layout. Add a Tablet or Phone variant only when that component's own layout changes at that width. Name it Tablet or Phone. Do not place a second copy. On the first variant, the control whose hidden label means previous has no tap. Do not add a code override. Do not add an href on the tap. A control that only changes a slide stays a variant tap and receives no href. After the variants exist, run `scripts/framer/place-canvas.js` so they sit side by side on the canvas, below the pages.

### Links

Do not add a frame for an href that is `#` or a duplicate of its parent URL. The paragraph layer's `link.href` stays empty. Do not apply a text style that replaces the run's family. A link variable is used only where that call accepts one. When the status is uncertain or missing, or the href is empty, `link.href` stays empty. Do not use a code badge. A destination with kind `anchor` stays unlinked when that target is in no digest on the page. Do not open `structure.json` to read a class or an href.

### Hidden anchors

The hidden frames for anchors omitted because their parent was kept get no stack slot. Do not draw a `display: none` panel as visible layers.

## Goal

Part A: color and text styles and the Buttons, Navigation, Cards, Templates, Forms, Specials, Colors, and Text folders exist before any worker starts. Every color style is in Colors. Every text style is in Text. A missing font is one line in `run.md`.

Part B: in each template, text, image, logo, and link properties, variants for sibling layers that share a box, and hrefs are set from the digest. Omitted anchors are hidden frames.
