# Framer API
Tools: list_projects, open_project, exec, read_docs, create_upload_url
Project: Enchanting Whoever
Project id: B64kxxljgwceYGrBUPBt
Project URL: https://framer.com/projects/Enchanting-Whoever--B64kxxljgwceYGrBUPBt-g99uS
Session: PP3kBB
Run branch: waitlist-build-towmotive-2026-12-23 (ot6jjr3lh)
Preview page: XDgFgQLur, /agent-preview
Preview breakpoint: bqOvrr7rl, Desktop, 1440px, stack vertical, height auto
Assets folder: assetsEntityRoot
Buttons: ezcelvqe1
Navigation: gaqpS9HUb
Cards: tQjdL0JlU
Templates: PDCNv9jHc
Forms: ltLDeu2yi
Specials: UIuJ04QXE
Colors: QvLxQPVae
Text: axWkrTSVe

Workers use session PP3kBB. Do not open the project. Do not create another branch.

## Open the branch
Reopen this branch only if the session handle is refused. Pass the branch to open_project:

```js
open_project({ projectId: "B64kxxljgwceYGrBUPBt", branch: "ot6jjr3lh" })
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

Colour ids:
- color/rgba-0-0-0-0-15 (l9FYfqhVB)
- color/rgba-0-0-0-0 (Xk9SoAbt_)
- color/rgba-0-0-0-1 (mrcQJYW_B)
- color/rgba-108-117-125-1 (l25npw9XP)
- color/rgba-13-110-253-1 (Rb6qNlK3l)
- color/rgba-227-6-19-1 (jOHJk7QZz)
- color/rgba-248-248-248-1 (T0TChstOs)
- color/rgba-255-255-255-0-35 (KaDkC7jYD)
- color/rgba-255-255-255-0-5 (S_K1KD5N8)
- color/rgba-255-255-255-0-7 (RIEhxiAAD)
- color/rgba-255-255-255-1 (zW4sk0fOp)
- color/rgba-33-37-41-1 (IMm6n9NsO)
- color/rgba-33-41-53-1 (M_5sDopdE)
- color/rgba-51-51-51-1 (iV6DnpLpx)
- color/rgba-91-91-91-1 (ES5uONWSc)

## Apply a text style
```js
textStylePreset: "<id from run.md>"
```

Then set tag in a separate patch when the digest tag is h1 through h6.

Text ids:
- text/h2/poppins-56px-700-64-4px-0em-none (MIjQLPWh7)
- text/body/poppins-17-008px-400-28-0132px-0em-none (Mv8I8xujm)
- text/body/poppins-17px-700-28px-0em-none (MKCuuMe8Y)
- text/link/poppins-18px-600-27px-0em-none-2 (fQvfz9aXh)

## Create a colour style and a text style
Already done in setup. Do not recreate them.

## Preview page
Worked. Page id XDgFgQLur. Breakpoint id bqOvrr7rl.

## Create a component
```js
const { tree } = api
const component = tree.insert("ComponentNode", "component-name", { parent: tree.root, name: "Primary Button" })
```

Then put a VirtualReferenceNode in the folder named in the brief.

Missing font: swiper-icons. Do not substitute a font. If a layer needs that style, set the captured values on the layer and write a Missing line.

Skipped: text/button/poppins-0px-400-0px-0em-none (fontSize 0px). It was not created.

No Framer program takes a screenshot. Publish only with scripts/framer/publish-preview.js. Measure with node scripts/framer/preview.mjs.
