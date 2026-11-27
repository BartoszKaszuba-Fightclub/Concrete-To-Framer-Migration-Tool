# Framer API
Tools: list_projects, open_project, exec, read_docs, view_image, create_upload_url
Project: Enchanting Whoever
Project id: B64kxxljgwceYGrBUPBt
Run branch: plush-ridge (yx12hw3c9)
Assets folder: assetsEntityRoot
Templates: kFRqwmgX6
Organisms: ZNdhwlcvD
Design tokens: UevS9vsfy

## Open the branch
These calls worked in this session. open_project without a branch opened main. The run branch was created and switched before any style write.

```js
const created = tree.createBranch({ baseId: "main" })
const switched = await tree.switchBranch(created.id)
const active = tree.getActiveBranch()
```

created.id, switched.id, and active.id were yx12hw3c9. active.title was plush-ridge. active.baseId was main. active was not main.

Reopen this branch. Do not create another one. Pass the branch to open_project:

```js
open_project({ projectId: "B64kxxljgwceYGrBUPBt", branch: "yx12hw3c9" })
```

Then read the branch back with tree.getActiveBranch() and stop if the id is main.

## Folder
Worked. Parent is the Assets folder assetsEntityRoot. Returned ids: Templates kFRqwmgX6, Organisms ZNdhwlcvD, Design tokens UevS9vsfy.

```js
tree.insert("VirtualFolderNode", "folder-design-tokens", {
  parent: "assetsEntityRoot",
  name: "Design tokens",
})
```

## Folder reference
Worked. A reference to color style rqrb0TlJb came back as entity-ref-rqrb0TlJb under Design tokens UevS9vsfy.

```js
tree.insert("VirtualReferenceNode", "cref-rqrb0TlJb", {
  parent: "UevS9vsfy",
  reference: "rqrb0TlJb",
})
```

## Apply a colour style
Worked on a frame. fill read back as var(--token-rqrb0TlJb) for color/rgba-0-0-0-0-15 (rqrb0TlJb). The probe component was removed after the read-back.

```js
fill: tree.token(colorNode)
```

The same call sets a text style colour. textColor read back as var(--token-<colorId>).

```js
textColor: tree.token(colorNode)
```

## Apply a text style
Worked on a RichTextNode. textStylePreset read back as kViSPq6gM for text/h1/poppins-48px-700-55-2px-0em-none.

```js
textStylePreset: "kViSPq6gM"
```

## Create a colour style and a text style
Worked, except the swiper-icons text style below.

```js
tree.insert("ColorStyleTokenNode", alias, { name, light })
tree.insert("TextStylePresetNode", alias, {
  name,
  tag,
  fontName,
  fontStyle: "normal",
  fontWeight,
  fontSize,
  lineHeight,
  letterSpacing,
  textTransform,
  textColor: tree.token(colorNode),
  textAlignment: "start",
  textDecoration: "none",
})
```

Style ids are listed in run.md. Do not recreate them.

Missing font: swiper-icons. Framer rejected fontName "swiper-icons" on text/body/swiper-icons-16px-400-16px-0em-none and stored Inter. That style was removed. Do not substitute a font. If a layer needs that style, set the captured values on the layer and write a Missing line.

Skipped: text/button/poppins-0px-400-0px-0em-none (fontSize 0px). It was not created.
