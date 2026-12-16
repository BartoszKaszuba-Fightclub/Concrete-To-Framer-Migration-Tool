# R7b: Full copy of a Basis component into another project

## Answer

A Basis component can be copied into another project in the same workspace as a fully independent component. The copy includes all layers, variants (the different looks of one component), variables (the editable properties) and nested components (components placed inside the component). No link to Basis remains.

The copy runs in about 19 seconds through the Framer MCP (the tool connection Claude uses to edit Framer). That time covers the Card and the Navigation, including the five nested components of the two. The Navigation is a large component with three breakpoints (layouts for desktop, tablet and phone).

After the copy, 120 of 175 layers match Basis exactly, property by property. The remaining differences come from 4 known limits (listed below) and from key-order noise (the same data written in a different order). The noise does not change anything in the project.

## Setup

- Date: 2026-12-09.
- Source: Basis, project `zmm42Emmcm0KXNBsi52q`. Read only. No write call was made.
- Target: "Atomic reuse copy test 2 (scratch)", project `o3XS3ZjctZfuGrUCLKt4`, Fightclub workspace. URL: https://framer.com/projects/Atomic-reuse-copy-test-2-scratch--o3XS3ZjctZfuGrUCLKt4-9lvFK?branch=yslv2icm0&node=augiA20Il. The MCP moved the work to the branch `velvet-fjord` on the first change. Nothing was published.
- Components: Card (share URL `https://framer.com/m/Card-aUwruW.js@mw315biwbi6tiNZ9HxL9`) and Navigation (share URL `https://framer.com/m/Navigation-OfhmtZ.js@iPMjlSEqhRTWcLvjDJhM`).
- The first scratch project ("Atomic reuse copy test (scratch)", `tEIPhNTLcyahnEnODq54`) was used to find the method. Its copies have known gaps (missing text colours and image pins). This report uses the second project, where the full recipe ran once from start to end.

## Approaches tried

| Approach | Result |
|---|---|
| External instance only (`installComponent`, then insert) | Not editable. The instance stays linked to Basis. See [r7-copy-test.md](r7-copy-test.md). |
| Make the top-level instance local (`makeExternalComponentLocal` with `replaceAll: false`) | The top component becomes local. Nested components stay linked to Basis. |
| Make each nested component local one by one, without `replaceAll` | Throws "unlink did not complete", creates a duplicate on every call, and leaves the parent pointing at Basis. See [framer-tests.md](framer-tests.md), Test 1. |
| Library route (add Basis as a library, insert, detach) | Not needed. The share-URL route below does the same, without a library setting. |
| **Install, insert, make local with `replaceAll: true`, repeat for nested components** | **Works.** Every component becomes local and every parent points at the local copies. |

## Recipe

The recipe has three steps: copy, styles, repair.

### Step 1: Copy (9.0 s for Card and Navigation)

For each component:

1. Resolve the share URL: `api.modules.lookup(url)`.
2. Install the component: `tree.installComponent(identifier)`. Without this step the insert fails.
3. Insert one instance on the page.
4. Make it local: `tree.makeExternalComponentLocal(instanceId, { replaceAll: true })`. `replaceAll: true` points every instance of that component at the new local copy.
5. Walk the new local component. Every nested instance that still points at an external component is made local the same way, again with `replaceAll: true`. The walk repeats until no external instance is left (at most 6 passes; 2 were needed).

```js
const lk = await api.modules.lookup(URL)
const installed = await tree.installComponent(lk.identifier)
const inst = tree.insert("ComponentInstanceNode", "copy", { parent: breakpointId, component: installed })
const rootId = await tree.makeExternalComponentLocal(inst.id, { replaceAll: true })
const tried = new Set()
for (let pass = 0; pass < 6; pass++) {
  const locals = new Set(tree.getNodesOfTypes("ComponentNode").map(c => c.id))
  const todo = [], queue = [rootId], seen = new Set()
  while (queue.length) { const cid = queue.shift(); if (seen.has(cid)) continue; seen.add(cid)
    for (const n of tree.walk(cid)) if (n.type === "ComponentInstanceNode" && n.component) {
      if (locals.has(n.component)) queue.push(n.component); else if (!tried.has(n.component)) todo.push(n) } }
  if (!todo.length) break
  const byComp = new Map(); for (const n of todo) if (!byComp.has(n.component)) byComp.set(n.component, n.id)
  for (const [comp, nodeId] of byComp) { tried.add(comp)
    try { await tree.makeExternalComponentLocal(nodeId, { replaceAll: true }) } catch (e) {} }
}
```

Result: 7 local components (Card, Badge, Navigation, Mobile Trigger, Nav Link, Secondary Button, Primary Button). No external component remains.

Card took 3.3 s. Navigation took 5.5 s.

The copy keeps the following straight away: text colours, the absolute pins (the left, top, right and bottom offsets) on the Card image, variants, variables, hover states and interactions.

### Step 2: Styles (9.3 s)

The copy keeps the Basis style IDs in its properties, but the styles themselves do not exist in the target. Text style links are dropped. The style step fixes this:

1. Read from Basis the colour styles (13) and text styles (7) that the components use.
2. Create each one in the target with the same name and value.
3. Replace every Basis colour-style ID in the copied properties with the new ID. A colour-style ID looks like `var(--token-<id>)`.
4. Set the text style on each text layer again. Layers are matched by their position in the tree walk. Walk order and layer count are the same in both projects.
5. Install the Lucide icon set (`tree.installIconSet("Y7SpbVH16cWqMhj75z1M")`), which the icons in Badge, Nav Link and the buttons use.
6. Check every local component for a style ID that does not exist. This found two gaps, handled in step 3.

### Step 3: Repair (under 1 s)

- Mobile Trigger uses a colour style "White" (`rgb(253, 253, 253)`) from a third project, not from Basis. The style was created in the target and the four lines of the icon were re-linked.
- Box shadows were set as plain colours (see limits).
- The link style "Link Underline Gray" and the inline-code style "Code" were created and set on the 16 text layers that use them in Basis.

## Check method

Each layer of the copy was compared with the same layer in Basis. Layers were matched by their position in the tree walk.

1. Each layer was serialized (written out as data).
2. Fields that always differ were removed: IDs, names, canvas positions and parent links.
3. Style IDs were replaced by style names. Layer IDs were replaced by component name and position, for example `@Card#4`.
4. Each property got a short hash (a fingerprint of its value), and the hashes of the two projects were compared.

## Results

| Measure | Value |
|---|---|
| Components copied | 2 requested, 7 local in total (5 nested) |
| Layers compared | 175 |
| Layers identical to Basis | 120 |
| Total time | about 19 s (copy 9.0 s, styles 9.3 s, repair under 1 s) |
| Components still linked to Basis | 0 |

The 55 layers that differ fall into these groups:

| Difference | Layers | Cause |
|---|---|---|
| Key order in icon controls and variables | Card, Badge, Secondary, Primary, Nav Link instances | Noise. Same values in a different order. |
| Link and inline-code style IDs on text | 16 | Fixed in step 3. The comparison still flags them because the IDs differ and the check maps only colour and text-style IDs to names. |
| `visible: true` missing on button text | 8 | Default value. Set again in step 3. |
| Navigation links to Basis pages | link controls in the Navigation | Expected. The Basis pages do not exist in the target. The links must be set to the target's own pages. |
| Mobile Trigger reference | 3 (one per breakpoint) | Expected. The Navigation now points at the local Mobile Trigger. |
| Box shadows | 8 button layers | Limit 1 below. |

## Limits

1. **Shadows cannot link to a colour style.** The MCP lowercases the style ID inside a box shadow and then rejects it. Every format tried failed: plain `var()`, `var()` with a fallback, a `/Name` reference, an object reference, an uppercase ID and a spaced form. Shadows are set as plain `rgb()` values with the same colour. A theme change does not update them.
2. **A shadow of all zeros is rejected.** `0px 0px 0px 0px <colour>` fails validation ("Expected one CSS box shadow"). The resting state of the Primary Button uses `0px 0px 0px 0.01px rgb(69, 69, 69)`, which looks the same.
3. **The inline-code style keeps a 6 px radius** (Basis uses 8 px). The API refuses `radius` on that style type.
4. **Navigation links point nowhere.** The links to Basis pages are dropped. The builder must set them to the target's pages.

## Verdict

**Works.** A dedicated MCP server is not needed to copy Basis components. The builder can run the three steps through the existing Framer MCP. The steps need only the share URL of each component and read access to Basis.

The builder needs these rules:

- Always install first, then insert, then make local with `replaceAll: true`.
- Repeat the make-local step on nested instances until none is external.
- Recreate only the styles the copied components use. Match them by name, so a second copy reuses styles that already exist.
- Re-set text styles by walk position after the copy.
- Write shadows as plain colours.
- Check for missing style IDs before reporting success.

## Projects

- Full recipe (reference): https://framer.com/projects/Atomic-reuse-copy-test-2-scratch--o3XS3ZjctZfuGrUCLKt4-9lvFK?branch=yslv2icm0&node=augiA20Il
- Method search: https://framer.com/projects/Atomic-reuse-copy-test-scratch--tEIPhNTLcyahnEnODq54-4Tv7G?branch=sq1rqqktl&node=augiA20Il
