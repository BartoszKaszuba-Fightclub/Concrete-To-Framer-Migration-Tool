---
name: atomic-framer-cookbook
description: Tested Framer MCP exec snippets for adjusting a copied Basis component. Read by the component worker and the section worker before their first Framer call. Every snippet was run in Framer on the date shown. Holds no site-specific values.
---

# Framer cookbook

Each recipe does one thing. Copy it, replace the `<…>` values with ids from your own tree dump, and run it with the Framer exec tool (`program` = the code, `session` = the handle you were given).

## Read the result of every call

Framer does **not** throw on most refused values. The call returns `"ok"` and the refusal appears in the tool result under `tree.errors`, keyed by the message, with the node ids. After every call:

1. Read `tree.errors`. Every entry is a change that did not happen.
2. Read `tree.renamedIds`. A node you inserted with id `"x"` gets a new id. Use the new id from then on.
3. Read `tree.linter.errors`. "Ground nodes overlap" means variants or components sit on top of each other on the canvas: place them side by side (recipe 12).
4. Ignore `tree.linter.warnings` unless they name your layer and a real problem (text contrast on a temporary colour is normal while you work).

Throws and timeouts do not undo earlier writes in the same program. Read the nodes again before you retry; never rerun a whole program.

Official Framer docs, when a recipe is not enough: `read_docs` with `references/project/components/part-1.md`, `references/project/replicas/part-1.md`, `references/project/icons/part-1.md`, `references/project/layout/part-1.md`, `references/script/node-properties/part-1.md`.

## 1. Read a component (tested 2026-12-10)

```js
const s = await api.tree.serialize("<component id>", { depth: 99 })
return JSON.stringify(s)
```

- `$variants`: every variant, the primary first. A variant with `gesture: "hover"` or `"pressed"` is a hover or press state of the variant it `$inheritsFrom`.
- `variables`: the component's properties. A layer bound to one shows `{ type: "reference", id: "<variable id>" }`.
- A layer inside a replica (a non-primary variant) has the id `<variant id><layer id>`, for example `G5Qihc2PT` + `nuFXmJDkC` → `G5Qihc2PTnuFXmJDkC`.
- `$rect` sizes of auto-height frames are placeholders (often 200). Never measure in Framer; measure on the preview (worker skill, "Check").

## 2. Remove a Basis variant (tested 2026-12-10)

Remove the hover and press variants **first**, then the plain variant they inherit from. Removing a variant that another variant inherits from fails with "The target does not exist".

```js
const { tree } = api
for (const id of ["<hover variant of B>", "<variant B>"]) tree.remove(id)
const s = await tree.serialize("<component id>", { depth: 0, attributeFilter: ["$variants"] })
return JSON.stringify(s.$variants)
```

Never remove the primary variant (`$isPrimary: true`). Adjust it instead.

## 3. Remove a property (variable) (tested 2026-12-10)

`tree.remove(<variable id>)` fails. Remove it by its index in the `variables` array:

```js
const { tree } = api
const s = await tree.serialize("<component id>", { depth: 0, attributeFilter: ["variables"] })
const i = s.variables.findIndex(v => v.name === "<property name>")
tree.patch("<component id>", { ["variables." + i]: null })
```

Remove one per call: the indexes shift after each removal. First unbind every layer that uses it (recipe 9 or 10).

## 4. Add a property (tested 2026-12-10)

```js
const v = api.tree.var("<component id>", { type: "string", name: "<Name>", initialValue: "<text>" })
return v.id
```

Types: `string`, `image`, `link`, `boolean`, `number`, `color`. A `link` property takes no `initialValue` ("Link variables do not have an initial value"): leave it out. Bind it with `api.tree.ref(v.id, "<component id>")` (recipe 10). The instance key is `$control__<variable id>`, never the name.

## 5. Layout of a frame (tested 2026-12-10)

Padding and gap work only on a stack or grid. Set `layout` in the **same** patch:

```js
api.tree.patch("<frame id>", { layout: "stack", stackDirection: "vertical", stackDistribution: "start", stackAlignment: "start", gap: "16px", padding: "24px 32px" })
```

Refused values seen:
- `padding` or `gap` on a frame without `layout: "stack"` or `"grid"` → "Cannot apply `padding` to FrameNode".
- `gap` with `stackDistribution` `space-between`, `space-around` or `space-evenly` → "Expected gap with start, center, or end stack distribution". Send no gap with those.

Sizes: `width`/`height` take `"120px"`, `"1fr"` (fill), `"auto"` (fit; needs a stack on a frame), or `"100%"`. `maxWidth: "1200px"` caps a fill-width frame. Other frame keys: `fill`, `radius` (corner radius; `borderRadius` is refused), `borderWidth`, `borderStyle`, `borderColor`, `boxShadows`, `overflow` (`"clip"`, `"visible"`), `opacity`, `position` (`"relative"`, `"absolute"` with `top`/`left`/`right`/`bottom`), `zIndex`, `aspectRatio`.

## 6. Colour and text styles (tested 2026-12-10)

Find the ids of the styles setup made (match them by name with `token-map.md`):

```js
const { tree } = api
return JSON.stringify({
  colours: tree.getNodesOfTypes("ColorStyleTokenNode").map(n => [n.id, n.name, n.light]),
  text: tree.getNodesOfTypes("TextStylePresetNode").map(n => [n.id, n.name, n.fontSize]),
})
```

Setup creates the site's styles once, like this:

```js
const { tree } = api
const c = tree.insert("ColorStyleTokenNode", "c1", { name: "<Role name>", light: "rgb(255, 204, 0)" })
const t = tree.insert("TextStylePresetNode", "t1", { name: "<Role name>", fontName: "<Family>", fontWeight: 700, fontSize: "24px", lineHeight: "1.2em", letterSpacing: "0em" })
```

A text style takes `fontName` and `fontWeight`, never `font`. Use a style on a layer:

```js
api.tree.patch("<frame id>", { fill: api.tree.token("<colour style id>") })
api.tree.patch("<text id>", { textStylePreset: "<text style id>", textColor: api.tree.token("<colour style id>") })
```

While a text style is set, `fontSize`, `fontWeight`, `lineHeight`, `letterSpacing`, `fontName` and the other type keys are refused ("Cannot apply preset-controlled text properties"). To change the type, change the style (or use another style); to use raw values, send `textStylePreset: null` in the same patch.

## 7. Text (tested 2026-12-10)

```js
api.tree.patch("<text id>", { text: "<new text>", tag: "h2" })
```

`tag`: `"h1"` … `"h6"`, `"p"`. One `h1` per page. Insert a new text layer:

```js
const n = api.tree.insert("RichTextNode", "t", { parent: "<frame id>", name: "Heading – <first words>", text: "<text>", textStylePreset: "<text style id>", width: "1fr" })
```

Never set `padding` on a text layer.

## 8. Image (tested 2026-12-10)

```js
const a = await api.tree.assetReference("<image url from the capture>")
api.tree.patch("<frame id>", { fill: a })
```

## 9. Remove, insert, move, rename a layer (tested 2026-12-10)

```js
const { tree } = api
tree.remove("<layer id>")                       // in a replica it hides the layer instead
tree.move("<layer id>", "<new parent id>", 0)   // index 0 = first child
tree.patch("<layer id>", { name: "Card grid" })
const f = tree.insert("FrameNode", "f", { parent: "<frame id>", name: "Button row", layout: "stack", stackDirection: "horizontal", gap: "12px", width: "auto", height: "auto", fill: "rgba(0, 0, 0, 0)" })
```

A new FrameNode has a white fill unless you send one.

## 10. Bind a layer to a property (tested 2026-12-10)

```js
const { tree } = api
tree.patch("<text id>", { text: tree.ref("<variable id>", "<component id>") })
tree.patch("<frame id>", { fill: tree.ref("<image variable id>", "<component id>") })
tree.patch("<frame id>", { link: { href: tree.ref("<link variable id>", "<component id>") } })
```

To clear a Basis link, send `{ link: null }` alone first. Never copy a Basis `link` object back in.

## 11. Icons (tested 2026-12-10)

Install the set first; names are the catalogue names with spaces ("Arrow Right", "Chevron Left"), never "ArrowRight". Without the install, every name is refused ("Expected a vector available in the configured set").

```js
const { tree } = api
const setId = await tree.installIconSet("Y7SpbVH16cWqMhj75z1M")   // Lucide, the set Basis uses
const names = await api.icons.listIcons(setId)                    // check your name is in it
tree.patch("<icon id>", { icon: "Arrow Right" })
tree.patch("<icon id>", { "$control__P_DcoRcrY": tree.token("<colour style id>") })  // Lucide colour control
const n = tree.insert("IconNode", "i", { parent: "<frame id>", set: setId, icon: "Chevron Left", height: "16px" })
```

The `set` of an existing icon cannot be changed. For other sets: `api.icons.list()` lists them, `api.controls.iconSets([setId])` gives the control ids. An icon control on an instance: read its id with `api.controls.components(["<component id>"])`.

## 12. A size per width: breakpoint variants (tested 2026-12-10)

The primary variant is the 1440 layout. Make one variant per other width, then override only what differs:

```js
const { tree } = api
const tab = tree.createVariant("<primary variant id>", "v", { gesture: null, name: "Tablet", width: "810px" })
// use tab's id from tree.renamedIds; layer ids in it are <tablet id><layer id>
tree.patch("<tablet id>" + "<frame id>", { stackDirection: "vertical", gap: "12px" })
tree.patch("<tablet id>" + "<text id>", { textStylePreset: "<smaller text style id>" })
tree.patch("<tablet id>" + "<layer id>", { visible: false })
tree.resetOverrides("<tablet id>" + "<layer id>")   // undo all overrides of that layer
```

Variant names: Wide (1920), Desktop (1440, the primary), Tablet (810), Phone (390). A layer that only one width needs is added to the primary with `visible: false` and shown in that variant.

A variant root takes a fixed px width only; `"1fr"` is refused ("Expected a fixed pixel size on ground or variant-root nodes").

Place the variants side by side, 100 px apart, so Framer's "Ground nodes overlap" warning goes away. Patch each variant root (the ids in `$variants`, the primary and hover variants included; a ComponentNode's `children` holds only the primary), not the ComponentNode, which refuses `left`/`top`:

```js
const { tree } = api
const s = await tree.serialize("<component id>", { depth: 0, attributeFilter: ["$variants"] })
const roots = await tree.serializeNodes(s.$variants.map(v => v.id), { depth: 0, attributeFilter: ["width", "gesture"] })
let x = 0
for (const v of roots) { tree.patch(v.id, { left: x + "px", top: "0px" }); x += (parseInt(v.width) || 400) + 100 }
```

## 13. Copy a Basis component (tested 2026-12-10; setup does this for you)

```js
const { tree } = api
const lk = await api.modules.lookup("<Basis share url>")
const installed = await tree.installComponent(lk.identifier)
const host = "<primary breakpoint id of a page>"   // never a frame inside a component
const inst = tree.insert("ComponentInstanceNode", "cb", { parent: host, component: installed })
const compId = await tree.makeExternalComponentLocal(inst.id, { replaceAll: true })
tree.remove(inst.id)
```

Nested Basis parts (for example a Badge inside a Card) stay external. Make each local the same way: insert an instance of its `component` id on the page host, `makeExternalComponentLocal(…, { replaceAll: true })`, remove the instance. `replaceAll` makes the nested instances point to the local copy.

## 14. Instances of a finished component (tested 2026-12-10)

```js
const { tree } = api
const ctl = await api.controls.components(["<component id>"])   // control ids and variant options
const i = tree.insert("ComponentInstanceNode", "x", { parent: "<frame id>", component: "<component id>", "$control__<title variable id>": "<text>", width: "1fr" })
```

Pick a variant with `"$control__variant": "<variant id>"`: the **id** from the component's `$variants`, never its name. The option names that `api.controls.components` lists can be stale (for example "Variant 1") and a name is refused ("Expected one of <ids>"). An instance shows its component's primary variant at every width until this key is set; on a page whose breakpoint differs, Framer warns "Component variant does not match its breakpoint", which is expected.

## 15. A new, empty component (tested 2026-12-10)

```js
const { tree } = api
const f = tree.insert("FrameNode", "f", { parent: "<primary breakpoint id of the preview page>", name: "<Name>", width: "<box width>px", height: "auto", layout: "stack", stackDirection: "vertical", fill: "rgba(0, 0, 0, 0)" })
const id = await tree.createComponentFromFrame(f.id, "<Name>")
const pg = await tree.serialize("<primary breakpoint id>", { depth: 1, attributeFilter: ["component"] })
const inst = pg.children.find(c => c.component === id)
if (inst) tree.remove(inst.id)      // the frame was replaced by an instance; remove it
const s = await tree.serialize(id, { depth: 1, attributeFilter: ["$variants"] })
return JSON.stringify({ id, primary: s.$variants[0].id })
```

The primary variant is called "Variant 1": rename it "Desktop".

## Not possible through the API

- Uploading a font file. A person uploads it in Workspace Settings → Fonts; until then use the fallback in `token-map.md`.
- Screenshots of the canvas for checking (banned in this kit). Measure the published preview.
- Changing a variable's type. Add a new property and remove the old one.
