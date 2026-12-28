# Framer API
Tools: list_projects, open_project, exec, read_docs, create_upload_url
Project: Enchanting Whoever
Project id: B64kxxljgwceYGrBUPBt
Project URL: https://framer.com/projects/Enchanting-Whoever--B64kxxljgwceYGrBUPBt-g99uS
Session: 8vByOt
Run branch: clean-layers-towmotive-2026-12-22 (y1nxmqzup)
Preview page: JM9sLxzun, /agent-preview
Preview breakpoint: BvV_C8biV, Desktop, 1440px, stack vertical, height auto
Assets folder: assetsEntityRoot
Buttons: Hu5I5zr6q
Navigation: PbnyJyRwK
Cards: e8wLI1OSw
Templates: kVopK2_vV
Forms: pYnCLWPRp
Specials: gvSuGljiT
Colors: rfWg5DOv3
Text: UnBmt0xkT

Workers use session 8vByOt. Do not open the project. Do not create another branch.

## Open the branch
Reopen this branch only if the session handle is refused. Pass the branch to open_project:

```js
open_project({ projectId: "B64kxxljgwceYGrBUPBt", branch: "y1nxmqzup" })
```

Then read the branch back with tree.getActiveBranch() and stop if the id is main.

## Folder reference
Worked. A reference to a component, colour style, or text style uses VirtualReferenceNode.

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

## Colour ids
- color/rgba-0-0-0-0-15 (ksoI0rLq0)
- color/rgba-0-0-0-0 (y02VXAxgb)
- color/rgba-0-0-0-1 (V2X9Ed_js)
- color/rgba-108-117-125-1 (O0XyMCWvz)
- color/rgba-13-110-253-1 (C4QORQXVY)
- color/rgba-227-6-19-1 (tuMeyG5Z9)
- color/rgba-248-248-248-1 (sbUFQJamw)
- color/rgba-255-255-255-0-35 (YUml36HIE)
- color/rgba-255-255-255-0-5 (bH8Rtr6oy)
- color/rgba-255-255-255-0-7 (adbBLMl3Z)
- color/rgba-255-255-255-1 (w0CBVV1dD)
- color/rgba-33-37-41-1 (LnAHDCtop)
- color/rgba-33-41-53-1 (usOorG2UE)
- color/rgba-51-51-51-1 (nvJcHgLmc)
- color/rgba-91-91-91-1 (ARA552isJ)

## Apply a text style
```js
textStylePreset: "<id from this file>"
```

Then set tag in a separate patch when the digest tag is h1 through h6.

## Text ids
- text/h1/poppins-48px-700-55-2px-0em-none (q5tcgmku3)
- text/h2/poppins-24px-700-27-6px-0em-none (GQgBsOQBK)
- text/h2/poppins-56px-700-64-4px-0em-none (Vv8ouA2Q4)
- text/h2/poppins-56px-700-64-4px-0em-none-2 (xqvww8bZf)
- text/h3/poppins-40px-700-46px-0em-none (U2um77HmC)
- text/h5/poppins-28px-700-32px-0em-none (RVasdLDAC)
- text/h6/poppins-20px-700-23px-0em-none (Dh8S1XKrh)
- text/button/poppins-16px-400-24px-0em-none (BodgXtTBj)
- text/button/poppins-20px-400-20px-0em-none (DCkffrBPx)
- text/link/poppins-16px-400-24px-0em-none (A2Ek3MajG)
- text/link/poppins-16px-400-24px-0em-none-2 (GHSM3YCgF)
- text/link/poppins-16px-600-30px-0em-none (ItgYgvpod)
- text/link/poppins-17-008px-400-25-512px-0em-none (ncEObTuGL)
- text/link/poppins-17-008px-400-25-512px-0em-none-2 (YidXnwwm2)
- text/link/poppins-18px-600-27px-0em-none (IhXZqG_2v)
- text/link/poppins-18px-600-27px-0em-none-2 (Mjr7vNrMi)
- text/body/poppins-15-008px-400-22-512px-0em-none (InWkgsmEH)
- text/body/poppins-15px-400-26px-0em-none (ra2SuB_eJ)
- text/body/poppins-16px-400-24px-0em-none (UiVAsneCF)
- text/body/poppins-16px-600-24px-0em-none (zAub9L2TL)
- text/body/swiper-icons-16px-400-16px-0em-none (JvGIyB5c_)
- text/body/poppins-17-008px-400-28-0132px-0em-none (spyxy5BU5)
- text/body/poppins-17-008px-400-28-0132px-0em-none-2 (ZDNkqtmlU)
- text/body/poppins-17-008px-700-25-512px-0em-none (CT2CeoNRc)
- text/body/poppins-17px-700-26px-0em-none (oDu7uVfa2)
- text/body/poppins-17px-700-26px-0em-none-2 (tG59lhzaH)
- text/body/poppins-17px-700-28px-0em-none (FoLibnA5M)
- text/body/poppins-28px-900-32px-0em-none (KYpP6IoYs)

## Create a colour style and a text style
Already done in setup. Do not recreate them.

Use a unique insert id. Truncating the style name to 40 characters collided on the -2 colour variants.

## Preview page
Worked. Page id JM9sLxzun. Breakpoint id BvV_C8biV.

## Create a component
```js
const { tree } = api
const component = tree.insert("ComponentNode", "component-name", { parent: tree.root, name: "Primary Button" })
```

Then put a VirtualReferenceNode in the folder named in the brief.

Missing font: swiper-icons. Do not substitute a font. If a layer needs that style, set the captured values on the layer and write a Missing line.

Skipped: text/button/poppins-0px-400-0px-0em-none (fontSize 0px). It was not created.

No Framer program takes a screenshot. Publish only with scripts/framer/publish-preview.js. Measure with node scripts/framer/preview.mjs.
