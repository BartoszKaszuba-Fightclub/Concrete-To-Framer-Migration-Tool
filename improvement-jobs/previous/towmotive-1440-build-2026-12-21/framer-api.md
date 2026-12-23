# Framer API
Tools: list_projects, open_project, exec, read_docs, create_upload_url
Project: Enchanting Whoever
Project id: B64kxxljgwceYGrBUPBt
Project URL: https://framer.com/projects/Enchanting-Whoever--B64kxxljgwceYGrBUPBt-g99uS
Session: Ep1NxA
Run branch: azure-quartz (lz3omf18r)
Preview page: fTe18Ejgo, /agent-preview
Preview breakpoint: CV2SA63uc, Desktop, 1440px, stack vertical, height auto
Assets folder: assetsEntityRoot
Buttons: TyjVyqb0S
Navigation: eyXvTm7e6
Cards: BEoj0CudY
Templates: PF9fZyWj5
Forms: jt2gpL5SB
Specials: OqxSmDj2a
Colors: jk4tnprFF

Workers use session Ep1NxA. Do not open the project. Do not create another branch.

## Open the branch
These calls worked in this session. open_project with the project URL opened main. The run branch was created and switched before any style write.

```js
const created = tree.createBranch({ baseId: "main" })
const switched = await tree.switchBranch(created.id)
const active = tree.getActiveBranch()
```

created.id, switched.id, and active.id were lz3omf18r. active.title was azure-quartz. active.baseId was main. active was not main.

Reopen this branch only if the session handle is refused. Pass the branch to open_project:

```js
open_project({ projectId: "https://framer.com/projects/Enchanting-Whoever--B64kxxljgwceYGrBUPBt-g99uS", branch: "lz3omf18r" })
```

Then read the branch back with tree.getActiveBranch() and stop if the id is main.

## Folder
Worked. Parent is the Assets folder assetsEntityRoot.

```js
tree.insert("VirtualFolderNode", "folder-buttons", {
  parent: "assetsEntityRoot",
  name: "Buttons",
})
```

Returned ids: Buttons TyjVyqb0S, Navigation eyXvTm7e6, Cards BEoj0CudY, Templates PF9fZyWj5, Forms jt2gpL5SB, Specials OqxSmDj2a, Colors jk4tnprFF.

## Folder reference
Worked. A reference to a component or colour style uses VirtualReferenceNode.

```js
tree.insert("VirtualReferenceNode", "cref-" + id, {
  parent: folderId,
  reference: id,
})
```

Colour style yRRjcG42N came back as entity-ref-yRRjcG42N under Colors jk4tnprFF.

## Apply a colour style
```js
fill: tree.token(colorNode)
textColor: tree.token(colorNode)
```

Colour ids are in run.md.

## Apply a text style
```js
textStylePreset: "JjmvCAvjE"
```

Then set tag in a separate patch when the digest tag is h1 through h6.

## Create a colour style and a text style
Already done in setup. Do not recreate them.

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

Use a unique insert id. Truncating the style name to 40 characters collided on the -2 colour variants.

## Preview page
Worked.

```js
const page = tree.insert("WebPageNode", "page-agent-preview", { parent: tree.root, name: "agent preview", path: "/agent-preview" })
tree.patch(breakpointId, { name: "Desktop", width: "1440px", height: "auto", layout: "stack", stackDirection: "vertical" })
```

Page id fTe18Ejgo. Breakpoint id CV2SA63uc.

## Create a component
```js
const component = tree.insert("ComponentNode", "component-name", { parent: tree.root, name: "Primary Button" })
```

Then put a VirtualReferenceNode in the folder named in the brief.

Missing font: swiper-icons. Do not substitute a font. If a layer needs that style, set the captured values on the layer and write a Missing line.

Skipped: text/button/poppins-0px-400-0px-0em-none (fontSize 0px). It was not created.

No Framer program takes a screenshot. Publish only with scripts/framer/publish-preview.js. Measure with node scripts/framer/preview.mjs.
