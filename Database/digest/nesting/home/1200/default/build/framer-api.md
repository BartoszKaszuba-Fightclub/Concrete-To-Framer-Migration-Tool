# Framer API
Tools: list_projects, open_project, exec, read_docs, view_image, create_upload_url
Project: Enchanting Whoever
Project id: B64kxxljgwceYGrBUPBt
Run branch: Towmotive-sprint 4 (fd50g3anl)
Child branch: none
Session: T5SmLB
Preview page: wMVCJS3FP, /agent-preview
Desktop breakpoint: m2_EHatS2, 1200px, height auto, layout stack, stackDirection vertical

Use session T5SmLB for every Framer call. Do not open the project while this handle is accepted. If a call is refused because the session is unknown or expired, open the project again on this same branch and retry the failed call once:

```js
open_project({ projectId: "B64kxxljgwceYGrBUPBt", branch: "fd50g3anl" })
```

Do not create another branch. Style ids are in run.md. Do not recreate them.

## Open the branch

Setup opened project id B64kxxljgwceYGrBUPBt, which landed on main, then created the branch and switched before any folder or style write.

```js
const before = api.tree.getActiveBranch()
const created = api.tree.createBranch({ title: "Towmotive-sprint 4", baseId: "main" })
const switched = await api.tree.switchBranch(created.id)
const active = api.tree.getActiveBranch()
```

Read back: `active.id` is `fd50g3anl`, `active.title` is `Towmotive-sprint 4`, `active.baseId` is `main`.

## Assets folders

```js
api.tree.insert("VirtualFolderNode", "folder-templates", { parent: "assetsEntityRoot", name: "Templates" })
api.tree.insert("VirtualFolderNode", "folder-organisms", { parent: "assetsEntityRoot", name: "Organisms" })
api.tree.insert("VirtualFolderNode", "folder-design-tokens", { parent: "assetsEntityRoot", name: "Design tokens" })
```

Ids read back:

- Assets: `assetsEntityRoot`
- Templates: `nn9AtozWt`
- Organisms: `n5fcUepmf`
- Design tokens: `qHeZzm8tk`

## Folder reference

This call placed color style `color/rgba-0-0-0-1` in Design tokens. The same call, with the component id, is how a component goes in Organisms.

```js
api.tree.insert("VirtualReferenceNode", "cref-c2", {
  parent: "qHeZzm8tk",
  reference: "KWBGWnBwN",
})
```

Framer stored the reference as `entity-ref-KWBGWnBwN`. Design tokens then had 42 children: 15 color styles and 27 text styles.

## Colour style

```js
const color = api.tree.insert("ColorStyleTokenNode", "cs-c2", {
  name: "color/rgba-0-0-0-1",
  light: "rgba(0, 0, 0, 1)",
})
```

Read back: id `KWBGWnBwN`, light `rgba(0, 0, 0, 1)`.

Applied on a frame, then the proof frame was removed:

```js
const frame = api.tree.insert("FrameNode", "style-proof-frame-2", {
  parent: "m2_EHatS2",
  name: "Style proof frame",
  layout: "stack",
  stackDirection: "vertical",
  width: "160px",
  height: "48px",
  fill: api.tree.token("KWBGWnBwN"),
})
```

Read back: `fill` is `var(--token-KWBGWnBwN)`.

## Text style

```js
const textStyle = api.tree.insert("TextStylePresetNode", "ts-t0", {
  name: "text/h1/poppins-48px-700-55-2px-0em-none",
  fontName: "Poppins",
  fontStyle: "normal",
  fontWeight: 700,
  fontSize: "48px",
  lineHeight: "55.2px",
  letterSpacing: "0em",
  textTransform: "none",
  textColor: api.tree.token("NAYJRcsel"),
  textAlignment: "start",
  textDecoration: "none",
  tag: "h1",
})
api.tree.patch(textStyle.id, { fontWeight: 700 })
```

Read back: id `na6HWBnuy`, fontName `Poppins`, fontWeight `700`, textColor `var(--token-NAYJRcsel)`, tag `h1`.

Applied on a rich text node. `get` does not return `textStylePreset`. `serialize` does.

```js
const text = api.tree.insert("RichTextNode", "style-proof-text-2", {
  parent: frame.id,
  name: "Style proof text",
  text: "Proof",
})
api.tree.patch(text.id, { textStylePreset: "na6HWBnuy" })
```

Serialize read back: `textStylePreset` is `na6HWBnuy`. The proof frame was then `tree.remove`d. `tree.get` of that frame returned null.

Do not send a different font family. `text/body/swiper-icons-16px-400-16px-0em-none` was not kept. `text/button/poppins-0px-400-0px-0em-none` was not created. Both are noted in `run.md`. Apply a text style with `textStylePreset` set to the id in `run.md`.

## Preview page

```js
const page = api.tree.insert("WebPageNode", "page-agent-preview", {
  name: "agent preview",
  path: "/agent-preview",
})
```

The page arrived with one breakpoint. It was patched, not given an 810 or 390 replica:

```js
api.tree.patch("m2_EHatS2", {
  name: "Desktop",
  width: "1200px",
  height: "auto",
  layout: "stack",
  stackDirection: "vertical",
})
```

Read back: page `wMVCJS3FP`, path `/agent-preview`, one child `m2_EHatS2`.
