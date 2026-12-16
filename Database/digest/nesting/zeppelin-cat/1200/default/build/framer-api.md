# Framer API
Tools: list_projects, open_project, exec, read_docs
Project: Enchanting Whoever
Project id: B64kxxljgwceYGrBUPBt
Run branch: zeppelin-cat-nl (f6noi5hv9)
Child branch: none
Session from this setup is not reusable. Open the project again and pass the run branch id.

## Open the branch

Setup opened the project URL, which landed on main, then created the branch and switched before any folder or style write.

```js
const before = api.tree.getActiveBranch()
const created = api.tree.createBranch({ title: "zeppelin-cat-nl", baseId: before.id })
const switched = await api.tree.switchBranch(created.id)
const active = api.tree.getActiveBranch()
```

Read back: `active.id` is `f6noi5hv9`, `active.title` is `zeppelin-cat-nl`, `active.baseId` is `main`.

Workers open the same branch. Do not create another one.

```js
open_project({ projectId: "B64kxxljgwceYGrBUPBt", branch: "f6noi5hv9" })
```

`open_project` returns the session. Pass that session to `exec`.

## Assets folders

```js
api.tree.insert("VirtualFolderNode", "folder-templates", { parent: "assetsEntityRoot", name: "Templates" })
api.tree.insert("VirtualFolderNode", "folder-organisms", { parent: "assetsEntityRoot", name: "Organisms" })
api.tree.insert("VirtualFolderNode", "folder-design-tokens", { parent: "assetsEntityRoot", name: "Design tokens" })
```

Ids read back:

- Assets: `assetsEntityRoot`
- Templates: `zacFMugHb`
- Organisms: `MzDuM3TA3`
- Design tokens: `v_UEx2oi9`

## Folder reference

This call placed color style `color/rgba-0-0-0-1` in Design tokens. The same call, with the component id, is how a component goes in Organisms.

```js
api.tree.insert("VirtualReferenceNode", "ref-cs-color-rgba-0-0-0-1", {
  parent: "v_UEx2oi9",
  reference: "f_ySmPeay",
})
```

Framer stored the reference as `entity-ref-f_ySmPeay`. Design tokens then had 42 children: 16 color styles and 26 text styles.

## Colour style

```js
const color = api.tree.insert("ColorStyleTokenNode", "cs-color-rgba-0-0-0-1", {
  name: "color/rgba-0-0-0-1",
  light: "rgba(0, 0, 0, 1)",
})
```

Read back: id `f_ySmPeay`, light `rgba(0, 0, 0, 1)`.

Applied on a frame, then the proof component was removed:

```js
const frame = api.tree.insert("FrameNode", "style-proof-frame", {
  parent: component.id,
  name: "Style proof frame",
  layout: "stack",
  width: "160px",
  height: "48px",
  fill: api.tree.token("f_ySmPeay"),
})
```

Read back: `fill` is `var(--token-f_ySmPeay)`.

## Text style

```js
const textStyle = api.tree.insert("TextStylePresetNode", "ts-text-h2-ztypevar-40px-700-40px-0em-none", {
  name: "text/h2/ztypevar-40px-700-40px-0em-none",
  fontName: "ZTypeVar",
  fontWeight: 700,
  fontSize: "40px",
  lineHeight: "40px",
  letterSpacing: "0em",
  textTransform: "none",
  textColor: api.tree.token("xu8rTBMYy"),
  tag: "h2",
})
```

Framer rejected `fontName: "ZTypeVar"` (`No available font variant matches the requested font settings`) and stored `fontName: "Inter"`. The weight did not stick in that insert. This later call did, and the read back was `fontWeight: 700`:

```js
api.tree.patch("zXoovx6VF", { fontWeight: 700 })
```

Applied on a rich text node:

```js
api.tree.insert("RichTextNode", "style-proof-text", {
  parent: frame.id,
  name: "Style proof text",
  text: "Proof",
  textStylePreset: "zXoovx6VF",
})
```

Read back: `textStylePreset` is `zXoovx6VF`. The proof component was then `tree.remove`d. `tree.get` of that component returned null.

Do not send a different font family. The five missing families are in `run.md`. Apply a text style with `textStylePreset` set to the id in `run.md`.
