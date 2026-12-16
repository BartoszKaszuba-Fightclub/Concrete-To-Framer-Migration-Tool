# Framer tests for atomic reuse, round 2

Date: 2026-12-10.

These tests answer three open items of the work order in [plan.md](../plan.md), section "Work order after the first build": item 12 (layout template), item 15 (CMS bindings not yet tested) and the clean-up part of item 13 (unused external modules). Test 4 covers page metadata and site language for the content check (item 11).

## Setup

- Project: the scratch project `IgsjoecQY9pkIl25Xjea`, branch `supple-grove` (id `n1w3ai945`, a Framer branch: a separate copy of the project for safe edits). The session handle was the already-open `8S9OJ6`. No other project was opened.
- The project holds a built page: `Home` with 4 breakpoints (Desktop, Laptop, Tablet, Phone), and the components Header, Footer, Section 1 to 6, Card 009/011/012/016 and Primary Button. This page was not touched.
- Every test node got a name starting with `zz-test`. All of them were removed at the end (see "Clean-up").
- No publishing, no screenshots. All results are read-backs of the editor tree (the node structure that programs read and write), not rendered pages.
- Docs read before the first program: README, context, workflow, tree-api, project-apis (2 parts), node-properties (2 parts), layout-templates, replicas, components, cms, variables-and-computed-values, icons, and the skills `cms`, `component`, `breakpoint`, `vectors`.
- Error reporting. A `tree.patch` with a refused value does not throw. The program goes on, the node keeps its old value, and the exec result lists the refusal under `tree.errors`. The texts quoted below come from that list.

## Summary table

| Test | Question | Verdict | Consequence |
| --- | --- | --- | --- |
| 1 | Can a program build a layout template with a component instance above and below the content slot and assign it to a page? | yes | Header and Footer instances can go into one `LayoutTemplateNode`; pages get `layoutTemplate: <template id>`. Breakpoints do not carry over: the page needs its own breakpoints. |
| 2a | Does a number field bind to a number property of a component instance in a Collection List? | yes | `$control__<number var>: tree.ref(<number field>, <list>)` works. A number field also binds straight to `textTruncation`. Type mismatches are refused. |
| 2b | Do an icon field and an image field bind to icon and image properties? | yes, with one condition | Image binds to an image property and to a frame `fill`. An icon field (`vectorsetitem`) binds to an icon property and to an `IconNode`, but the field needs an `initialValue` at creation. |
| 3 | Can an unused external module be removed by the API, and does the local copy still work afterwards? | yes | `tree.remove(<ExternalModuleNode id>)` removes it; the local component stays unchanged. Of the 4 existing modules, Circle Small is in use (29 nodes); Primary Button, Arrow Left and Arrow Right have no users. |
| 4 | Can a program set the page metadata that the live check compares: title, description, site language, social image? | yes (language untested by choice) | Title, description and social image are per page: `patch(page, { metadata: {...} })`. The language is site-wide (`tree.root.baseLocale`), not set today; the call is reported but was not run. |

## Test 1. Layout template

Question: can a program create a layout template (the "Main Template" kind that pages use), put an instance of a component above and below the page content slot, and assign that template to a page? Which node types and attributes are involved, and do the page's breakpoints follow the template?

Program (shortened to the calls that matter; each step ran inside a try/catch):

```js
const { tree } = api
const c = tree.insert("ComponentNode", "zzt-comp", { parent: tree.root, name: "zz-test Bar" })
const v = tree.insert("FrameNode", "zzt-comp-v", { parent: c, layout: "stack", stackDirection: "horizontal", padding: "16px", width: "1200px", height: "auto" })
tree.insert("RichTextNode", "zzt-comp-t", { parent: v, text: "zz-test bar" })

const t = tree.insert("LayoutTemplateNode", "zzt-tpl", { parent: tree.root, name: "zz-test Template" })
const bp = tree.insert("FrameNode", "zzt-tpl-bp", { parent: t, name: "zz-test Template Desktop", fill: "#ffffff", layout: "stack", stackDirection: "vertical", stackDistribution: "start", stackAlignment: "center", gap: "0px", width: "1200px", height: "1000px" })
tree.insert("PlaceholderNode", "zzt-tpl-ph", { parent: bp })
tree.insert("ComponentInstanceNode", "zzt-tpl-top", { parent: bp, index: 0, component: c.id, width: "1fr", height: "auto" })
tree.insert("ComponentInstanceNode", "zzt-tpl-bottom", { parent: bp, index: 2, component: c.id, width: "1fr", height: "auto" })

const p = tree.insert("WebPageNode", "zzt-page", { parent: tree.root, name: "zz-test Page", path: "/zz-test-page" })
const pbp = tree.insert("FrameNode", "zzt-page-bp", { parent: p, name: "zz-test Page Desktop", width: "1200px" })
tree.patch(p.id, { layoutTemplate: t.id })
tree.insert("FrameNode", "zzt-page-content", { parent: pbp, layout: "stack", stackDirection: "vertical", width: "1fr", height: "auto", padding: "40px" })
```

A second program added breakpoints (variants of the primary breakpoint, each with its own width):

```js
tree.createVariant(tpl.bp, "zzt-tpl-tab", { gesture: null, name: "zz-test Template Tablet", width: "810px", left: "1300px" })
tree.createVariant(page.bp, "zzt-page-tab", { gesture: null, name: "zz-test Page Tablet", width: "810px", left: "1300px" })
tree.createVariant(page.bp, "zzt-page-ph", { gesture: null, name: "zz-test Page Phone", width: "390px", left: "2200px" })
tree.patch(page.bp, { fill: "#ff0000" })
tree.patch(tpl.bp, { fill: "#fafafa" })
```

Result from Framer:

- All steps returned `ok`. The template read back as:

```json
{"id":"vBb02tFwI","type":"LayoutTemplateNode","name":"zz-test Template",
 "$breakpoints":[{"id":"DjhCYPD5l","name":"zz-test Template Desktop"}],
 "children":[{"id":"DjhCYPD5l","type":"FrameNode","$isPrimary":true,"height":"1000px","layout":"stack","stackDirection":"vertical","width":"1200px",
   "children":[{"id":"jsd0IRCad","type":"ComponentInstanceNode","name":"zz-test Bar top","component":"VxALZ8Zfg"},
               {"id":"Uc2k5xUlf","type":"PlaceholderNode","name":null},
               {"id":"PbJ6iVrkW","type":"ComponentInstanceNode","name":"zz-test Bar bottom","component":"VxALZ8Zfg"}]}]}
```

- The page after `patch(layoutTemplate)`:

```json
{"id":"Tqbsq6uT4","type":"WebPageNode","layoutTemplate":"vBb02tFwI","$layoutTemplateId":"vBb02tFwI","$layoutTemplateDisplayName":"zz-test Template",
 "children":[{"id":"CTqPGsDAE","type":"FrameNode","$isPrimary":true,"$layoutTemplateId":"vBb02tFwI","fill":"#FFFFFF","gap":"0px","height":"1080px","layout":"stack","stackDirection":"vertical","width":"1200px"}]}
```

- After the template got a tablet breakpoint, the page still had one: `"pageAfterTemplateBp":{"$breakpoints":[{"id":"CTqPGsDAE","name":"zz-test Page Desktop"}]}`.
- After the page got its own breakpoints: template `(min-width: 1200px)`, `(max-width: 1199.98px)`; page `(min-width: 1200px)`, `(min-width: 810px) and (max-width: 1199.98px)`, `(max-width: 809.98px)`. Each page breakpoint, also the phone one that has no template counterpart, reads `"$layoutTemplateId":"vBb02tFwI"`. No warning or error was returned for the phone breakpoint.
- `patch(page.bp, { fill: "#ff0000" })` was accepted and reads back `"fill":"#ff0000"`, although the layout-template doc says the template breakpoint owns the fill. A later fill change on the template (`#fafafa`) did not change the page value.
- `api.controls.layoutTemplates([tpl.id])` returned `{"vBb02tFwI":{"controls":{}}}` (the template has no variables yet).
- The existing `Home` page reads `layoutTemplate: null`: it uses no template today.

Conclusion: works. A program can build the whole shell. The template is a `LayoutTemplateNode` with one primary breakpoint `FrameNode` (vertical stack, fixed px height). Inside it sit the content slot, a `PlaceholderNode`, and the shared parts around it. A page gets the template with the writable attribute `layoutTemplate`, and reads it back as the read-only `$layoutTemplateId` on the page and on each of its breakpoints. Breakpoints are not shared: the template and every page each need their own, created with `createVariant`. The pipeline must give the template the same widths as the page (1920, 1440, 810, 390 in the plan). Which template breakpoint Framer picks for a page breakpoint without a match, such as the phone case above, cannot be seen in the tree; it needs a preview check. The `fill` on the page breakpoint is stored but probably not rendered; the pipeline should set background, gap and padding on the template breakpoint only.

Working calls:

```js
const t = tree.insert("LayoutTemplateNode", "<id>", { parent: tree.root, name: "Main Template" })
const bp = tree.insert("FrameNode", "<id>", { parent: t, layout: "stack", stackDirection: "vertical", gap: "0px", width: "1920px", height: "<fixed>px" })
tree.insert("PlaceholderNode", "<id>", { parent: bp })
tree.insert("ComponentInstanceNode", "<id>", { parent: bp, index: 0, component: "<Header id>", width: "1fr", height: "auto" })
tree.insert("ComponentInstanceNode", "<id>", { parent: bp, index: 2, component: "<Footer id>", width: "1fr", height: "auto" })
tree.createVariant(bp.id, "<id>", { gesture: null, name: "1440", width: "1440px" })   // repeat per width
tree.patch("<page id>", { layoutTemplate: t.id })
```

## Test 2. CMS bindings not covered before

Question: (a) does a number field of a collection bind to a number property (variable) of a component instance inside a Collection List, for example a line limit (Truncate)? (b) does an icon field or an image field bind to a matching property?

Setup made by the programs:

- `zz-test Icons`: a local vector set (a set of drawn icons stored in the project) with two icons, `zz-test Square` and `zz-test Circle`. A local set was used so that no icon module had to be installed and removed.
- `zz-test Collection`: fields Title (string), Slug, Count (number), Image (image), Icon (vectorsetitem, the icon field type). Two items: A (Count 1, Square) and B (Count 3, Circle), both with a 1×1 px PNG image.
- `zz-test Card`: a component with variables Title (string), Lines (number, default 2), Icon (vectorsetitem), Image (image). Inside: a text bound to Title with `textTruncation` bound to Lines, an `IconNode` bound to Icon, and a frame whose `fill` is bound to Image.
- `zz-test List`: a Collection List (a frame that repeats one child per collection item) on the test page, with a row holding one `zz-test Card` instance, a text, an `IconNode` and a frame.

Program (the binding part):

```js
// inside the component
tree.patch(text.id,  { textTruncation: tree.ref(lines, comp) })
tree.patch(icon.id,  { icon: tree.ref(iconVar, comp) })
tree.patch(frame.id, { fill: tree.ref(imageVar, comp) })

// inside the Collection List
tree.patch(list.id, { collectionList: { collection: col.id, repeatedDescendantId: row.id } })
tree.patch(inst, { [`$control__${comp.title}`]: tree.ref(col.title, list.id) })
tree.patch(inst, { [`$control__${comp.lines}`]: tree.ref(col.count, list.id) })   // (a)
tree.patch(inst, { [`$control__${comp.image}`]: tree.ref(col.image, list.id) })   // (b) image
tree.patch(inst, { [`$control__${comp.icon}`]:  tree.ref(colIcon.id, list.id) })  // (b) icon
tree.patch(rowText, { textTruncation: tree.ref(col.count, list.id) })              // direct, no component
tree.patch(rowIcon, { icon: tree.ref(colIcon.id, list.id) })                        // direct
tree.patch(rowFrame, { fill: tree.ref(col.image, list.id) })                        // direct
// type-mismatch probes
tree.patch(inst, { [`$control__${comp.title}`]: tree.ref(col.count, list.id) })   // number field -> string property
tree.patch(inst, { [`$control__${comp.lines}`]: tree.ref(col.title, list.id) })   // string field -> number property
tree.patch(inst, { [`$control__${comp.icon}`]:  tree.ref(col.image, list.id) })   // image field -> icon property
tree.patch(inst, { [`$control__${comp.image}`]: tree.ref(colIcon.id, list.id) })  // icon field -> image property
```

Result from Framer:

- The instance read back with all four bindings in place:

```json
{"id":"TQYYonhNd","type":"ComponentInstanceNode","name":"zz-test Card instance",
 "$control__c4DeLGwRq":{"type":"reference","id":"RA__apa61","providerId":"Ynsagj8Hl"},
 "$control__Tm_lNgA2X":{"type":"reference","id":"nWhKWlnXw","providerId":"Ynsagj8Hl"},
 "$control__Qv1lMhHaC":{"type":"reference","id":"TwJ3UPsIa","providerId":"Ynsagj8Hl"},
 "$control__RO_itNh4q":{"type":"reference","id":"OsfWYJW4Z","providerId":"Ynsagj8Hl"}}
```

  (`c4DeLGwRq` Title ← `RA__apa61` Title, `Tm_lNgA2X` Lines ← `nWhKWlnXw` Count, `Qv1lMhHaC` Icon ← `TwJ3UPsIa` Icon field, `RO_itNh4q` Image ← `OsfWYJW4Z` Image field.)
- Direct bindings read back: `"direct_count_to_textTruncation":{"type":"reference","id":"nWhKWlnXw","providerId":"Ynsagj8Hl"}`, `"direct_image_to_fill":{"type":"reference","id":"OsfWYJW4Z",...}`, row `IconNode` `"icon":{"type":"reference","id":"TwJ3UPsIa","providerId":"Ynsagj8Hl"}`.
- Inside the component: `textTruncation`, `icon` and `fill` all read back as references to the component variables.
- The four type-mismatch probes were refused; the instance kept its earlier binding:
  - `Invalid value { $control__c4DeLGwRq: {"type":"reference","id":"nWhKWlnXw",...} }. Expected a variable resolving to string.`
  - `Invalid value { $control__Tm_lNgA2X: {"type":"reference","id":"RA__apa61",...} }. Expected a variable resolving to number.`
  - `Invalid value { $control__Qv1lMhHaC: {"type":"reference","id":"OsfWYJW4Z",...} }. Expected a variable resolving to vectorsetitem.`
  - `Invalid value { $control__RO_itNh4q: {"type":"reference","id":"TwJ3UPsIa",...} }. Expected a variable resolving to responsiveimage.`
- The first try to add the icon field without an initial value was refused: `api.tree.var failed with {"parentId":"IW7sPrQco","type":"vectorsetitem","name":"Icon","index":"undefined"}: Invalid value { "variables.3.initialValue": undefined }. Expected an initial value.` With `initialValue: "zz-test Square"` the field was created (it reads back `initialValue: ""` and `set: "sKPbJaqDj"`). Because the field was missing in the first run, the item patch also failed: `Cannot apply $control__null to CollectionItemNode.`
- Item icon values are stored as module identifiers, not names: `"local-module:vector/bDfAdyJRv:default"` (Square) and `"local-module:vector/wyE8bgEaV:default"` (Circle).
- `api.controls.components` right after creating the component returned `Could not load controls for component "eUEpTqoL8". The component module may be unavailable or may have failed to evaluate.` In the next program it returned the controls `string` (title), `number` (lines), `responsiveimage` (image) and `variant`. The icon variable `Qv1lMhHaC` is not in that list, yet binding it with `$control__Qv1lMhHaC` worked.

Conclusion: works. (a) A number field binds to a number property of an instance in a Collection List, and directly to `textTruncation`, so a CMS-driven line limit is possible both through a component and without one. (b) An image field binds to an image property (`responsiveimage`) and to a frame `fill`. An icon field binds to an icon property and to an `IconNode`, as long as field and property use the same vector set (the test used one set; a mismatch between sets was not tried). Every binding is type-checked: a field only binds to a property of the same type. Three practical points for the pipeline: give every `vectorsetitem` field an `initialValue` when creating it; read component controls in a later program than the one that creates the component; and do not rely on `api.controls.components` to list icon variables, but use the variable ids returned by `tree.var`. A free SVG (`SVGNode`) has no bindable source; only icons from a vector set can be CMS-driven.

Working calls:

```js
const icon = tree.var(col.id, { type: "vectorsetitem", name: "Icon", set: "<vector set id>", initialValue: "<icon name>" })
tree.patch("<item id>", { [`$control__${icon.id}`]: "<icon name>" })
tree.patch("<instance id>", { [`$control__<number var id>`]: tree.ref("<number field id>", "<list id>") })
tree.patch("<instance id>", { [`$control__<icon var id>`]:   tree.ref(icon.id, "<list id>") })
tree.patch("<instance id>", { [`$control__<image var id>`]:  tree.ref("<image field id>", "<list id>") })
tree.patch("<text id>",     { textTruncation: tree.ref("<number field id>", "<list id>") })
```

## Test 3. Removing an unused external module

Question: the project lists 4 `ExternalModuleNode` entries (an external module is a link to a component or icon kept in another project): Primary Button, Circle Small, Arrow Left, Arrow Right. Can an unused external module be removed by the API, and does a local component made with `makeExternalComponentLocal` (the API form of "Unlink") still work afterwards? The test used a copy of the Basis component Tagline (3 layers, no nested components) from the share URL in `Database/basis/catalog.json`. The Basis project was not opened, and the 4 existing modules were not removed.

Program (3 runs):

```js
// a. install, place, make local
const lk = await api.modules.lookup("https://framer.com/m/Tagline-NqlHbp.js@JTcRHUqnP9eFIZmXws3a")
const id = await tree.installComponent(lk.identifier)
const inst = tree.insert("ComponentInstanceNode", "zzt-tagline", { parent: "<content frame>", name: "zz-test Tagline", component: id })
const local = await tree.makeExternalComponentLocal(inst.id, { replaceAll: false })

// b. inspect the local copy, remove the module
tree.patch(local, { name: "zz-test Tagline local" })
const before = await tree.serialize(local, { depth: 6 })
tree.remove("8VXwPFIuxSZibDbMcRxu")          // the Tagline ExternalModuleNode
const after = await tree.serialize(local, { depth: 6 })

// c. new program: read back, and count references to the 4 existing modules (read-only)
for (const n of tree.walk()) { /* JSON of each node searched for each module id */ }
```

Result from Framer:

- `modules.lookup` returned `"identifier":"module:8VXwPFIuxSZibDbMcRxu/JTcRHUqnP9eFIZmXws3a/dUbc7sU5z.js:default"` with controls variant (Paragraph, H1, H2, H3), title, showIcon. `installComponent` added a fifth `ExternalModuleNode`, `{"id":"8VXwPFIuxSZibDbMcRxu","name":"Tagline"}`.
- `makeExternalComponentLocal` returned `"w5yjWmJjA"` without an error (in round 1 the same call threw on a nested Badge). The instance now reads `"component":"w5yjWmJjA"`. The local component has 4 variants, the variables Title (string), Show Icon (boolean), Icon (vectorsetitem) and 32 nodes.
- The local copy still references one external module: `"moduleRefs":["module:sH1fDPjY6tTN9bNft5D7/xq4nIuZftofO0FUBKNvI/Psr0D6T43.js:default"]`. That id is the existing Circle Small module.
- `tree.remove("8VXwPFIuxSZibDbMcRxu")` returned without error. Afterwards: `"getAfterRemove":"null"`; the module list is back to Primary Button, Circle Small, Arrow Left, Arrow Right; `"localStillSame":true` (the serialized local component is identical before and after, apart from the rename); the instance reads `"component":"w5yjWmJjA","$componentDisplayName":"zz-test Tagline local"`; `api.controls.components(["w5yjWmJjA"])` still returns variant, title and showIcon. A new program confirmed the same state.
- The install also created a `VirtualReferenceNode` (an entry in an Assets folder) `entity-ref-8VXwPFIuxSZibDbMcRxu`, still pointing at the removed module. It was removed in the clean-up. `api.components.list().external` kept listing `{"id":"8VXwPFIuxSZibDbMcRxu","displayName":"Tagline"}` even after both removals, within this session.
- Read-only usage count of the existing modules (nodes whose attributes contain the module id): Primary Button `5WNdRckyk4vuVjyS2pCa` 0; Circle Small `sH1fDPjY6tTN9bNft5D7` 29 (for example `Primary Button > Primary Button`, `Card 009 > Button`, `Card 011 > Button`); Arrow Left 0; Arrow Right 0.

Conclusion: works. An external module that no instance uses can be removed with `tree.remove(<ExternalModuleNode id>)`, and a component made local before that keeps its structure, variables and controls. Two things to know first. Basis components with an icon point at the Circle Small module even after they are made local, so Circle Small is in use (29 nodes on the built page) and must stay. Primary Button, Arrow Left and Arrow Right have no users in this project and are candidates for the Clean-up row of the plan. The module catalog from `api.components.list()` lags behind; the tree (`getNodesOfTypes("ExternalModuleNode")` and `tree.get`) is the reliable check. Removing a module should also remove any `VirtualReferenceNode` whose `reference` is the module id.

Working calls:

```js
const users = []
for (const n of tree.walk()) if (n.type !== "ExternalModuleNode" && JSON.stringify(n, (k, v) => k === "children" ? undefined : v).includes("<module id>")) users.push(n.id)
if (users.every(id => tree.get(id).type === "VirtualReferenceNode")) {
  users.forEach(id => tree.remove(id))
  tree.remove("<module id>")
}
```

## Test 4. Page metadata and site language

Question: can a program set the page metadata that the live check compares: page title, meta description, site language (the live site uses `lang="nl"`; the Framer build serves `en-US`) and the social image (the `og:image` shown when a link is shared)? Per-page values were tested on a new `zz-test Meta` page. A site-wide setting was only read, not changed.

Program:

```js
const { tree } = api
out.rootRead = await tree.serialize(tree.root, { depth: 0, attributeFilter: ["baseLocale","locales","metadata"] })
out.homeRead = await tree.serialize("augiA20Il", { depth: 0, attributeFilter: ["metadata","path"] })
const p = tree.insert("WebPageNode", "zzt-meta-page", { parent: tree.root, name: "zz-test Meta", path: "/zz-test-meta" })
tree.insert("FrameNode", "zzt-meta-bp", { parent: p, name: "zz-test Meta Desktop", width: "1200px", layout: "stack", stackDirection: "vertical", height: "auto" })
const img = await tree.assetReference("data:image/png;base64,...")      // 1x1 px PNG
tree.patch(p.id, { metadata: { title: "zz-test Titel | Towmotive", description: "zz-test omschrijving van de pagina." } })
tree.patch(p.id, { "metadata.socialImage": img })
tree.patch(p.id, { "metadata.noIndex": true })
tree.patch(p.id, { baseLocale: { code: "nl" } })                        // probe: language on a page
```

Result from Framer:

- Site root before the test (read-only): `{"type":"RootNode","locales":[],"metadata":{"title":"My Framer Site","description":"Made with Framer","adaptLayoutToTextDirection":true,"automaticLocale":false,"fontDisplaySwap":"auto",...}}`. `baseLocale` is absent (reads `null`), so Framer falls back to its default `en-US`.
- `Home` has no own `metadata`: it shows the site defaults "My Framer Site" and "Made with Framer".
- The test page read back:

```json
{"id":"s2vXkfwb8","type":"WebPageNode","name":"zz-test Meta","path":"/zz-test-meta",
 "metadata":{"title":"zz-test Titel | Towmotive","description":"zz-test omschrijving van de pagina.",
   "socialImage":"data:framer/asset-reference,srvnY8fhgox1DVP3hVBwmmqGb4.png?originalFilename=imported.png&width=1&height=1",
   "noIndex":true,"noIndexSite":true}}
```

- The language probe on the page was refused: `Cannot apply baseLocale to WebPageNode.`
- `noIndexSite: true` appeared without being set. It is read-only in this result and probably reflects the site-wide setting on this scratch branch; it was not investigated.

Conclusion: works for the three per-page values. Title, description and social image belong to the `WebPageNode` in `metadata`; the dot form (`"metadata.socialImage"`) changes one key and keeps the others. The social image must be an asset reference from `tree.assetReference(<url>)`, not a raw URL. The site language is not a page value: it is `tree.root.baseLocale`, a site-wide setting, and it is not set in this project. Following the instruction for site-wide settings, the call below was not run. The localization doc warns that changing a locale code can break links on a published site; with no target locales (`locales: []`) there are no locale paths yet, but the change still needs the owner's approval. Whether `baseLocale.code: "nl"` changes the `<html lang>` attribute of the published page needs a preview check after the change. The site defaults (`tree.root.metadata.title` and `description`) are also still the Framer placeholders; per-page metadata on `Home` overrides them for that page.

Working calls:

```js
const img = await tree.assetReference("<image url>")
tree.patch("<page id>", { metadata: { title: "<title>", description: "<description>", socialImage: img } })
// site-wide, not run in this test:
tree.patch(tree.root, { baseLocale: { code: "nl", title: "Dutch" } })
```

## Clean-up

The test 4 page `zz-test Meta` (`s2vXkfwb8`) was removed in its own clean-up program (no `VirtualReferenceNode` pointed at it). For tests 1 to 3, the clean-up program removed the `VirtualReferenceNode` `entity-ref-8VXwPFIuxSZibDbMcRxu` and the 7 top-level test nodes: `zz-test Page`, `zz-test Template`, `zz-test Card`, `zz-test Bar`, `zz-test Tagline local`, `zz-test Collection`, `zz-test Icons`. Children (breakpoints, placeholder, instances, items, the Collection List) went with them. Each removal was guarded by a check that the name starts with `zz-test`. Result: `"errors":[]`, `"leftZz":[]`.

A final read-only listing after test 4 returned no node named `zz-test…` or `Tagline`. Top-level content is `Home` plus the 13 original components. The external modules are Primary Button, Circle Small, Arrow Left and Arrow Right. `Home` still has Desktop, Laptop, Tablet and Phone, the site `baseLocale` is still `null`, and the result showed `"tree":{"changedNodeCount":0}`.

Left behind: the 1×1 px PNG uploaded with `tree.assetReference` for tests 2 and 4 (the same asset both times) may stay in the project's asset storage; the documented API has no call to delete an uploaded asset. The stale `Tagline` entry in `api.components.list().external` (see test 3) was still listed at the end of the session.
