# R7: Copying a component between Framer projects

## Question

Can a component from one Framer project (the Basis UI kit) be copied into another Framer project and then be edited freely there?

## Setup

- Date: 2026-12-08.
- Source project (Basis, read-only): `https://framer.com/projects/Basis-Framer-Agent-UI-Kit-copy--zmm42Emmcm0KXNBsi52q-4D08s`. Session handle `SwNgTU`. Project ID `zmm42Emmcm0KXNBsi52q`.
- Target project (scratch): `R7 copy test (scratch)`, created in the personal workspace "Bartosz's Workspace". Session handle `uFYEm7`. Project ID `sckmTWLLB030NfY4ViYR`. URL: `https://framer.com/projects/sckmTWLLB030NfY4ViYR`.
- Component under test: "Card", node ID `Y0_K4Srz0` in the source.
- The source was read only. No write call was made in the source session.

### Source findings (step 1 and 2)

The documentation in the source project states the following.

- A component from another project is reached through its share URL. The share URL is read with `api.components.url(id)`.
- The share URL is resolved with `api.modules.lookup(url)`. The lookup returns a component identifier.
- The identifier is passed to `api.tree.installComponent(identifier)` or used directly as the `component` value of a `ComponentInstanceNode`. Either route creates an external (linked) instance.
- `makeExternalComponentLocal` converts an external instance into a local component.

The read of the Card returned the following.

- Share URL: `https://framer.com/m/Card-aUwruW.js@mw315biwbi6tiNZ9HxL9`.
- Eight variables: Image, Badge, Headline, Description, Truncate, Link, New Tab, Labels.
- Four variants: Default, Elevated, and a second Default and Elevated for the hover state.
- Nested instance: a Badge instance (component `qu9uSs70W`) in each variant.
- Styles referenced: 8 colour styles and 3 text styles (listed in the check results below).
- The instance search (`getDescendantReferencesOfTypes` for `ComponentInstanceNode`) returned an empty list. The serialized tree still shows the Badge instances, so the serialized tree is the reliable source for this point.

### Target project setup (step 3)

The scratch project was created with `create_project` in workspace `7a255ff7-5c21-4294-9633-ca99e4fda43e`. The Fightclub workspace was not used. The scratch project was not deleted.

## Methods tried

| Method | Program summary | Result | Time |
|---|---|---|---|
| A: `installComponent` | Resolve share URL with `modules.lookup`, call `tree.installComponent` on the returned identifier, insert a `ComponentInstanceNode` on the first breakpoint of the home page. | Success. Created an external instance (`ExternalModuleNode`). No local component created. | Program 1,074 ms. `installComponent` 982 ms. |
| B: insert by module identifier, then make local | Resolve share URL with `modules.lookup`, insert a `ComponentInstanceNode` with the identifier as `component` (no install), then call `makeExternalComponentLocal(id, { replaceAll: false })`. | Success. The instance became a local Card component (`xPaytHYfy`). | Program 1,622 ms. Insert 87 ms. |
| C: rebuild from serialized tree | Not run. Methods A and B did not fail. | Not run. | Not run. |

The programs were as follows.

Method A, program in the target:

```js
const t0 = Date.now();
const out = { method: "A" };
const url = "https://framer.com/m/Card-aUwruW.js@mw315biwbi6tiNZ9HxL9";
try {
  out.lookup = await api.modules.lookup(url);
  out.lookupMs = Date.now() - t0;
  out.installedId = await api.tree.installComponent(out.lookup.identifier);
  out.installMs = Date.now() - t0;
} catch (e) { out.installError = String(e && e.message || e); }
try {
  const pages = await api.tree.getNodesOfTypes("WebPageNode");
  out.pages = pages.map(p => ({ id: p.id, name: p.name, path: p.path }));
  const home = pages.find(p => p.path === "/" || p.path === "" || p.path === "index") || pages[0];
  out.homeId = home && home.id;
  const ser = await api.tree.serialize(home.id, { depth: 1 });
  out.homeChildren = (ser.children || []).map(c => ({ id: c.id, type: c.type, name: c.name }));
  const bp = (ser.children || [])[0];
  if (bp && out.installedId) {
    out.instanceId = api.tree.insert("ComponentInstanceNode", "r7-card-instance-a", { parent: bp.id, component: out.installedId, position: "relative", width: "auto", height: "auto" });
  }
} catch (e) { out.insertError = String(e && e.message || e); }
out.totalMs = Date.now() - t0;
return out;
```

Method A, check (read only):

```js
const comps = await api.tree.getNodesOfTypes("ComponentNode");
const list = await api.components.list();
const out = {
  localComponents: comps.map(c => ({ id: c.id, name: c.name })),
  catalog: { canvas: list.project.canvas, external: list.external },
};
```

Method A, edit test:

```js
try { api.tree.patch("r15aaSITOo8xVY9KBLCW", { padding: "40px" }); } catch (e) { /* recorded */ }
const r = await api.tree.serialize("r15aaSITOo8xVY9KBLCW", { depth: 1 });
```

Method B, program in the target:

```js
const t0 = Date.now();
const out = { method: "B" };
const url = "https://framer.com/m/Card-aUwruW.js@mw315biwbi6tiNZ9HxL9";
const lk = await api.modules.lookup(url);
out.identifier = lk.identifier;
out.instanceId = api.tree.insert("ComponentInstanceNode", "r7-card-instance-b", { parent: "WQLkyLRf1", component: lk.identifier, position: "relative", width: "auto", height: "auto" });
const id = out.instanceId.id || out.instanceId;
out.makeLocal = await api.tree.makeExternalComponentLocal(id, { replaceAll: false });
out.totalMs = Date.now() - t0;
return out;
```

Note on the method B check: the first read-only check of method B failed with a network error (`net::ERR_INTERNET_DISCONNECTED`). The program was run once more without change and succeeded. This is a connection failure, not a fault of the method.

## Check results

### Method A (external instance)

a. Local ComponentNode named "Card": none. The target has no local component. The catalog lists "Card" only under `external` (ID `r15aaSITOo8xVY9KBLCW`).

b. Variables: not readable. There is no local component to read.

c. Variants: not readable for the same reason.

d. Nested components: not copied. The Card remains an external module reference.

e. Colour and text styles: none arrived in the target.

f. Edit test: the patch on the external component's padding was rejected by the tree. The linter reported `Cannot apply padding to ExternalModuleNode`. The read-back shows the node type `ExternalModuleNode` with no padding change. No colour style was present to test.

### Method B (module identifier, then made local)

a. Local ComponentNode named "Card": yes. ID `xPaytHYfy`. The catalog lists it under `project.canvas`.

b. Variables: all 8 are present (Image, Badge, Headline, Description, Truncate, Link, New Tab, Labels).

c. Top-level variants: 4 are present (Default, Elevated, Default, Elevated).

d. Nested components: the Badge did not become local. Each of the four Badge instances still references component `nWiTUOCYwBA04uPGho9v`, which is listed under `external`. The Badge stays linked to the Basis module.

e. Colour and text styles: none arrived. The target contains 0 `ColorStyleTokenNode` nodes and 0 `TextStylePresetNode` nodes. The source Card references 8 colour styles (Surface Tertiary, Text Secondary, Neutral/500, Text Tertiary, Border Default, Surface Secondary, Text Primary, Border Strong) and 3 text styles (Headlines/H3, Body/Body Small, Label/Label Small). All were lost as styles. The one fill that refers to a variable in the source (`OW9wLEWUA`, the Image variable) is still a variable reference in the target.

f. Edit test: the local Card's Wrapper padding was patched from 12px to 16px in the Default variant (node `fnwN3Fddx`). The read-back returned `16px` for `padding`, `paddingLeft` and `paddingTop`. The edit stuck. The colour-style edit was not run because no colour style arrived.

## Verdict

Works partly.

- The Card can be brought into another project and made local (method B). Its variables, variants and layout are present, and a padding edit on the local copy stuck.
- The nested Badge stays external. It is still linked to the Basis source, so the copy is not fully independent. This run did not test whether `makeExternalComponentLocal` on the Badge instance would make it local. That is the next thing to test.
- No colour or text styles arrived. Style links are lost.
- An external instance (method A) cannot be edited. The tree rejects edits to it.

What a dedicated MCP server would need to do, based on this run:

1. Resolve the share URL of each component, then convert every external dependency to a local component, recursively, not only the top-level one.
2. Copy the colour and text styles that the component uses, by name and value, into the target. Re-link the copied nodes to the copied styles.
3. Verify each copy with an edit test before reporting success.
4. Report any dependency that remains external.

Not run: method C (rebuild from serialized tree), because methods A and B did not fail.

## Scratch project

`https://framer.com/projects/sckmTWLLB030NfY4ViYR` (kept, not deleted; nothing was published).
