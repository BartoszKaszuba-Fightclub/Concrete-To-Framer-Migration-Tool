# Framer API
Tools: list_projects, open_project, exec, read_docs, create_upload_url
Project: Enchanting Whoever
Project id: B64kxxljgwceYGrBUPBt
Project URL: https://framer.com/projects/Enchanting-Whoever--B64kxxljgwceYGrBUPBt-g99uS
Session: YGRsar
Run branch: speed-page-verify-towmotive-2026-12-22 (zuvksfzm8)
Preview page: TR7xx3DPY, /agent-preview
Preview breakpoint: Wr7FbffBl, Desktop, 1440px, stack vertical, height auto
Assets folder: assetsEntityRoot
Buttons: TbZZJLCw4
Navigation: wxwc1brdn
Cards: MH1L4dJEB
Templates: yBoxivHHl
Forms: BDgKJ3Gh4
Specials: Ck4h7cTSL
Colors: RG0SpeZr7

Workers use session YGRsar. Do not open the project. Do not create another branch.

## Open the branch
Reopen this branch only if the session handle is refused. Pass the branch to open_project:

```js
open_project({ projectId: "B64kxxljgwceYGrBUPBt", branch: "zuvksfzm8" })
```

Then read the branch back with tree.getActiveBranch() and stop if the id is main.

## Folder reference
Worked. A reference to a component or colour style uses VirtualReferenceNode.

```js
tree.insert("VirtualReferenceNode", "cref-" + id, {
  parent: folderId,
  reference: id,
})
```

## Apply a colour style
```js
fill: tree.token(colorNode)
textColor: tree.token(colorNode)
```

Colour ids are in run.md.

## Apply a text style
```js
textStylePreset: "<id from run.md>"
```

Then set tag in a separate patch when the digest tag is h1 through h6.

## Create a colour style and a text style
Already done in setup. Do not recreate them.

Use a unique insert id. Truncating the style name to 40 characters collided on the -2 colour variants.

## Preview page
Worked. Page id TR7xx3DPY. Breakpoint id Wr7FbffBl.

## Create a component
```js
const { tree } = api
const component = tree.insert("ComponentNode", "component-name", { parent: tree.root, name: "Primary Button" })
```

Then put a VirtualReferenceNode in the folder named in the brief.

Missing font: swiper-icons. Do not substitute a font. If a layer needs that style, set the captured values on the layer and write a Missing line.

Skipped: text/button/poppins-0px-400-0px-0em-none (fontSize 0px). It was not created.

No Framer program takes a screenshot. Publish only with scripts/framer/publish-preview.js. Measure with node scripts/framer/preview.mjs.
