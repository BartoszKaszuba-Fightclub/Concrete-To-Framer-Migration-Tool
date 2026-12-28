# Framer tests for atomic reuse

Date: 2026-12-08.

## Setup

- Project: `https://framer.com/projects/sckmTWLLB030NfY4ViYR` ("R7 copy test (scratch)"), a throwaway project. All tests wrote directly on its `main`.
- Branch: none. A Framer branch (a separate copy of the project for safe edits) could not be created. Note: `api.tree.createBranch({ title: "framer-tests" })` failed with `BranchingError: Branching is not included in this project's plan`. After the rule change, work continued on `main`. No branch id and no preview URL exist.
- Publishing: none. No `publish-preview.js`, no Playwright, no screenshots. Test 5 is therefore a canvas read-back (the editor's tree), not a published-page measurement.
- Docs read: README, context, workflow, tree-api, components, replicas, layout-templates, node-properties (2 parts), layout, cms, project-apis (2 parts), and the skills `component`, `breakpoint`, `cms`.
- Test page: `/tests` (id `CZL5Zvpb5`). Primary breakpoint (the main page width that others inherit from) `e0ZiC7yt2`, renamed `1920`, width 1920 px, vertical stack, height auto.
- Measuring caveat for the whole report. `getRect` (the tree call that returns a node's size) returned declared sizes only. Auto heights, `1fr` widths (one share of free space) and grid children came back as a default 200 x 200 or 200 x 50. The values for `100%`, `maxWidth` and `minWidth` on top-level nodes were computed. Child sizes inside padded or grid parents are not reliable.

## Summary table

| Test | Question | Verdict | Consequence |
| --- | --- | --- | --- |
| 1 | Does `makeExternalComponentLocal` on the nested Badge make it local? | partly | A local Badge appears, but the call reports an error, creates one duplicate per call, and the Card's Badge instances stay external. No styles arrive. |
| 2 | Do variants hold every layer, hidden where unused? | yes | A layer added to the primary variant exists in all variants, visible. Hide per variant with `visible: false` on the replica layer. |
| 3 | Does max-width include padding? Do percent min/max and flexible grid columns work? | partly | Frame with `maxWidth` 600 px and 40 px side padding is 600 wide. Percent min and max are accepted and resolve. A per-column grid definition does not exist in the documented grid properties. |
| 4 | Does variant-name matching work for custom breakpoints? | partly | Adding 1920, 1440, 810, 390 works. The tree shows no automatic variant on replica instances. Setting the variant on each replica instance works. |
| 5 | Do text styles inside a component follow page breakpoints? | could not test | A text style with breakpoint sizes can be created. The canvas does not expose a resolved font size, so the component case is unmeasured. |
| 6 | Which CMS bindings work? | partly | String, rich text, image, link, boolean bind. Number to text, multi-reference and array do not. A Collection List inside a component works. No field limit found up to 400. |
| 7 | How does a layout template relate to components? | yes | A template holds component instances and pages hold instances in its content slot. A template cannot become a component or an instance. |

## Test 1. Nested Badge

Question: after `makeExternalComponentLocal` on one Badge instance with `replaceAll: true`, is there a local Badge, do all Badge instances in the 4 Card variants reference it, and did the Badge styles arrive?

Start state: local Card `xPaytHYfy`, 4 variants (`NKLAkNC6p`, `LjY_iE_ze`, `yydD4FlJ8`, `kpG8XHtMD`). Each holds one Badge instance of external component `nWiTUOCYwBA04uPGho9v`. Instance ids: `rx70G2sbQ` (primary) and the compound ids (an id made of the variant id plus the primary node id) `LjY_iE_zerx70G2sbQ`, `yydD4FlJ8rx70G2sbQ`, `kpG8XHtMDrx70G2sbQ`. Colour styles: 0. Text styles: 0.

Program:

```js
const { tree } = api
const out = {}
try { out.newId = await tree.makeExternalComponentLocal("rx70G2sbQ", { replaceAll: true }) } catch(e) { out.err = String(e.message||e) }
out.local = tree.getNodesOfTypes("ComponentNode").map(c => c.id + ":" + c.name)
```

Read back:

- The call threw: `Failed to make the component local. The unlink operation did not complete.`
- The immediate read showed only the Card as local.
- Retry with `replaceAll: false` threw the same error. After it, a local ComponentNode `Badge` (`J5Djhxonx`) existed. A later read showed a second one, `Badge 2` (`a4_lWEvBV`). So each call created a local copy even though it reported failure, and the copies appeared with a delay.
- The local Badge `J5Djhxonx` has variants `M` and `S`, and 4 variables: Title (string), Show Icon (boolean), Icon (vector set item), Background (colour). Its layers, sizes, font (Geist 14/12 px, weight 500) and icon module reference are present.
- All 4 Card Badge instances still reference the external `nWiTUOCYwBA04uPGho9v`. None references a local Badge. The `component` attribute is fixed at insertion, so the instances cannot be repointed by `patch`.
- Styles: 0 colour styles and 0 text styles in the project. The Badge Background default is a string `var(--token-kvx0OOVWn, rgb(250, 250, 250))` whose token node does not exist (`tree.get("kvx0OOVWn")` is null). Only the fallback colour value remains.

Verdict: partly. A local Badge definition can be produced, but the Card does not use it.

Consequence: the copy step needs another way to relink nested instances. Options not tested: insert a fresh instance of the local Badge in each Card variant and remove the old one, or rebuild the Card from its serialized tree against the local Badge. Duplicates (`Badge`, `Badge 2`) must be deleted by the pipeline. Styles must be recreated, as already found in R7.

## Test 2. Hidden layers in variants

Question: do variants hold every layer, hidden where unused?

Program (a):

```js
const n = tree.insert("RichTextNode", "t2a-primary-only", { parent: "rLr0M9fXG", name: "t2a-primary-only", text: "T2A primary only", position: "relative", width: "auto", height: "auto" })
```

Read back (a): new layer `VTHeFh4Ye` in the primary variant. In the other three variants it exists as `LjY_iE_zeVTHeFh4Ye`, `yydD4FlJ8VTHeFh4Ye`, `kpG8XHtMDVTHeFh4Ye`. All 4 have `visible: true` and the same text.

Program (b), two attempts:

```js
tree.insert("RichTextNode", "t2b-elevated-only", { parent: "LjY_iE_zerLr0M9fXG", ... })  // parent is a replica descendant
tree.insert("RichTextNode", "t2b2-elevated-root", { parent: "LjY_iE_ze", ... })          // parent is the replica variant itself
```

Read back (b):

- Insert into a replica descendant: rejected. `Parent LjY_iE_zerLr0M9fXG does not exist.`
- Insert into the non-primary variant root `LjY_iE_ze`: accepted. The new layer got the id `LjY_iE_zeHAUq1Yo5X` with `$originalId` `HAUq1Yo5X`. The primary variant now has child `HAUq1Yo5X` (name `t2b2`). The Default hover and Elevated hover variants also have it, visible. So a layer inserted "into one variant" is added to the primary and all variants.

Program (c):

```js
tree.patch("LjY_iE_zeVTHeFh4Ye", { visible: false })
```

Read back (c): primary `VTHeFh4Ye` visible true. Elevated `LjY_iE_zeVTHeFh4Ye` visible false. Default hover `yydD4FlJ8VTHeFh4Ye` visible true. Elevated hover `kpG8XHtMDVTHeFh4Ye` visible false (it inherits from Elevated).

Verdict: yes. Every variant holds every layer. A layer meant for one variant is added once and hidden in the others by `visible: false` on the replica layer. A gesture variant (hover) inherits the hide from the variant it follows.

Consequence: "a variant with extra layers" is built as a union of layers, with `visible: false` where unused, as the replicas doc says. Sub-variants that differ only by layers can share one component.

## Test 3. Sizing

Setup: `/tests` primary breakpoint set to stack (vertical, height auto, width 1920 px after test 4; 1200 px when these sizes were read).

(a) Program:

```js
const a = tree.insert("FrameNode", "t3a-maxwidth-padding", { parent: bp, width: "100%", maxWidth: "600px", height: "auto", layout: "stack", stackDirection: "vertical", padding: "10px 40px 10px 40px", fill: "#ddd" })
tree.insert("FrameNode", "t3a-child-fill", { parent: a, width: "1fr", height: "50px", fill: "#09f" })
tree.insert("FrameNode", "t3a2-child-percent", { parent: a, width: "100%", height: "30px", fill: "#06c" })
```

Read back: frame `uvP9DtMVE` width `100%`, `maxWidth` 600 px, `paddingLeft` 40 px, `paddingRight` 40 px. `getRect` width 600. The frame is 600 wide, not 680. Max-width therefore includes padding (the box is measured edge to edge). The child rects are not usable: the `1fr` child read 200 and the `100%` child read 600 (equal to the frame, ignoring padding).

Linter warning: "A section background or border stops short of the browser edges on screens wider than its maxWidth."

(b) Program:

```js
tree.insert("FrameNode", "t3b-percent-minmax", { parent: bp, width: "100%", maxWidth: "50%", minWidth: "20%", height: "50px" })
tree.insert("FrameNode", "t3b2-min-wins", { parent: bp, width: "10%", minWidth: "20%", height: "50px" })
```

Read back: values stored as written (`maxWidth` "50%", `minWidth` "20%"), no error. Breakpoint width 1200: `getRect` width 600 for the first (50% max wins over 100%). Second: 240 (20% min wins over 10%). Percent min and max work.

(c) Program:

```js
const g = tree.insert("FrameNode", "t3c-grid", { parent: bp, width: "100%", height: "auto", layout: "grid", gridColumnCount: 3, gridColumnMinWidth: "50px", gridRowCount: 1, gridRowHeightType: "auto" })
// children: width "1fr"; centre child also maxWidth "400px"
```

Read back: grid stores `gridColumnCount` 3 and `gridColumnMinWidth` 50 px. The centre child stores `maxWidth` 400 px, no error. `getRect` of the three children: 200 x 50 each (and 200 x 200 in a second grid with fixed height). That is the default size, not a layout result, so the real column widths are unknown. The documented grid properties are `gridColumnCount`, `gridColumnMinWidth`, `gridColumnWidth`, spans and alignment. None defines one track (a single grid column) as flexible and another as capped. A `minmax` or per-column track string was not tried because it is not documented.

Verdict: partly. (a) yes. (b) yes. (c) no documented way to set "flexible sides, capped centre" per column. A capped centre child inside equal columns is accepted but unmeasured.

Consequence: the max-width wrapper pattern (one centred frame with `maxWidth`, padding inside it) is safe: the cap includes padding, so the source container width equals the `maxWidth` value. Percent min and max can be used. The grid pattern with `1fr, minmax, 1fr` from R5 cannot be written; use a stack with a capped wrapper instead.

## Test 4. Custom breakpoints

Program (breakpoints):

```js
tree.patch("e0ZiC7yt2", { name: "1920", width: "1920px" })
tree.createVariant("e0ZiC7yt2", "t4-bp-1440", { gesture: null, name: "1440", width: "1440px", left: "2020px" })
// the same for 810 (left 3560) and 390 (left 4470)
```

Read back: `$breakpoints` lists 1920 `(min-width: 1920px)`, 1440 `(min-width: 1440px) and (max-width: 1919.98px)`, 810 `(min-width: 810px) and (max-width: 1439.98px)`, 390 `(max-width: 809.98px)`. Replica ids: 1440 `eawmM95vt`, 810 `SxVf6rT1o`, 390 `ihYauI4TR`. The media query ranges come from the widths automatically.

Component `t4-responsive-comp` (`XCO8AvJdu`): variants named `1920` (`DCJ7XPqwj`), `1440` (`cjEH_IjUt`), `810` (`quUvrrqjC`), `390` (`C3_rooh8O`), each with a text layer "variant <name>". Instance `iTVrmLiP2` placed on the 1920 breakpoint. Replica instances: `eawmM95vtiTVrmLiP2`, `SxVf6rT1oiTVrmLiP2`, `ihYauI4TRiTVrmLiP2`.

Read back, before any manual setting: `$control__variant` was unset on the primary and on all three replica instances (`api.controls.components` exposes a `variant` control with options `1920`, `1440`, `810`, `390`). Whether the published page switches variants by name cannot be seen in the tree. Name matching is not proven.

Manual method:

```js
tree.patch("eawmM95vtiTVrmLiP2", { "$control__variant": "cjEH_IjUt" })
tree.patch("SxVf6rT1oiTVrmLiP2", { "$control__variant": "quUvrrqjC" })
tree.patch("ihYauI4TRiTVrmLiP2", { "$control__variant": "C3_rooh8O" })
```

A first try with the variant name (`"1440"`) was rejected: `Expected one of DCJ7XPqwj, cjEH_IjUt, quUvrrqjC, C3_rooh8O.` Variant ids work. Read back: the three replicas hold the three variant ids, the primary instance stays unset.

Verdict: partly. Custom breakpoints work. Setting the variant per replica instance works and can be read back. Automatic name matching is neither confirmed nor refuted.

Consequence: the pipeline should set `$control__variant` explicitly on each replica instance (by variant id), instead of relying on name matching.

## Test 5. Text styles and breakpoints

Canvas measurement only. It is not a published-page measurement.

How the style stores sizes: a `TextStylePresetNode` has a `breakpoint` object with slots keyed by label. The slots read back as `default` (min width 1200 px), `large` (810 px), `medium` (640 px), `small` (540 px), `extraSmall` (0 px). `default` is the largest. Adding `large` created the other three slots automatically, with a warning. The slot widths are page (viewport) widths, not the breakpoint names of a page.

Program:

```js
const st = tree.insert("TextStylePresetNode", "t5-style", { parent: tree.root, name: "t5-heading", fontName: "Geist", fontWeight: 600, fontSize: "48px", lineHeight: "1.2em", tag: "h2" })
tree.patch(st.id, { "breakpoint.large": { minWidth: "810px", fontSize: "40px" } })
tree.patch(st.id, { "breakpoint.default.fontSize": "48px", "breakpoint.large.fontSize": "40px", "breakpoint.medium.fontSize": "32px", "breakpoint.small.fontSize": "28px", "breakpoint.extraSmall.fontSize": "28px" })
```

Read back (style `HUIifTqVG`): `default` 1200 px / 48 px, `large` 810 px / 40 px, `medium` 640 px / 32 px, `small` 540 px / 28 px, `extraSmall` 0 px / 28 px. A first try put the 28 px into `default`, which made the largest width 28 px. The order is largest first.

Layers: (a) text `qrFLXOftL` on the page primary, `textStylePreset` `HUIifTqVG`, width 300 px, height auto. (b) component `t5-text-comp` (`fgLZO1Dfw`) with text `NKdG6ht68` using the same style, instance `sSwQkcL_P` on the page.

Read on the breakpoints 1920, 1440, 810 and 390:

- The page text on every breakpoint serializes with `textStylePreset` `HUIifTqVG` and no `fontSize`. The replica text nodes carry `$mediaQuery` (for example `(max-width: 809.98px)` on 390). The text inside the component serializes with no `$mediaQuery`.
- `getRect` height was 200 for the page text on all four breakpoints and 200 for the component text. Heights do not track font size here (auto height is not computed).

Verdict: could not test. The canvas gives no resolved font size, so neither (a) nor (b) changes can be read. The only observed difference is structural: page text carries a media query, component text does not. This agrees with the Framer help note cited in R5 (text style breakpoints do not work inside components) but does not prove it.

Consequence: the decision to overwrite responsive heading sizes stays open. A published-page check is needed (computed `font-size` at 1440 and 390 for both texts). Until then, plan component text sizes as variants or overrides.

## Test 6. CMS bindings

Collections: `Test Refs` (`JsF9TcKmD`, title and slug, items Ref A `edhc5qiUV`, Ref B `CpzSdEbhI`). `Test Items` (`W4xb9wfFb`) with fields: Title (string), Slug, Body (richtext), Count (number), Photo (image), Featured (boolean), Kind (enum, cases Alpha `t8XUTxN7V`, Beta `MXkL0Tds9`), Tags (multi-reference to Test Refs), Main Ref (single reference), Specs (array), Url (link). Two items: `ilQk1FKFc`, `baB13FaLl`.

Field creation findings:

- All types were created. The link field was first rejected with an initial value: `Link variables do not have an initial value.` Created without one.
- Enum case ids are regenerated on creation. Writing the item value `"k1"` failed with `Expected one of t8XUTxN7V, MXkL0Tds9.` Use the ids read back.
- The array field accepted an item field (`Spec`, string).

Component `t6-item-card` (`daODGARWo`) with variables of types string, richtext, number, image, link, boolean, enum, multi-reference and array. All were created. Variants `Alpha` (`dYDblDHsz`) and `Beta` (`l8xjdKiDo`). A new component already holds one variant frame ("Variant"). Layers bound inside the component: image fill, string text, richtext text, boolean `visible`, link `href`. The number variable to a text layer was rejected: `Expected a variable resolving to string or richtext.` The instance exposes controls only for variant, string, richtext, image, link and boolean (the used variables). Number, enum, multi-reference and array variables are not exposed as instance controls when no layer uses them.

Page list: Collection List `yEVStzCDF` on the 1920 breakpoint bound to `Test Items`, row `PhnYQbhkU`, instance `MS02rEzd1` inside. Program for each binding:

```js
tree.patch("MS02rEzd1", { ["$control__" + controlId]: tree.ref(collectionVariableId, "yEVStzCDF") })
```

| Component control | Collection field | Result |
| --- | --- | --- |
| string | string | accepted |
| richtext | richtext | accepted |
| image | image | accepted |
| link | link | accepted |
| boolean | boolean | accepted |
| variant | enum | accepted by the tree (stored as a reference); not checked in a render, and the enum case ids differ from the variant ids |
| string | number | rejected: `Expected a variable resolving to string.` |
| string | multi-reference | rejected, same message |
| string | array | rejected, same message |

Other attempts:

- Text bound to the single-reference path `Main Ref.Title`: accepted (stored as `k6Ou4kLjW.YkV5Du6F9`).
- Text bound to the multi-reference path `Tags.Title`: rejected: `The variable does not exist in the target node's scope`.
- A nested Collection List inside the row bound to `Test Refs`: accepted, but it lists all Ref items. Filtering it by the multi-reference field was rejected: `The transform does not accept multicollectionreference input.` A `containsAny` filter was also rejected (`Expected a variable reference`).
- A Collection List inside a component (`t6b-list-comp`, `qGFqCBjH0`) bound to `Test Items`, with a text bound to the Title field: accepted. Instance `hfFH8UFy2` placed on the page. The render was not checked.
- Field limit. Program: a loop adding string fields to `Test Limit` (`cx7kcaJsI`), stopping at the first error:

```js
for (let i = 1; i <= 100; i++) { try { tree.var(lim, { type: "string", name: "F" + i, initialValue: "" }); count = i } catch(e) { out.firstError = ...; break } }
```

  Result: 100 reached with no error; the collection also holds an automatic Slug field (101 variables). A second loop to 400 also ended without error. No limit was found up to 400 string fields.

Verdict: partly. Rich text binds to a rich text control. Number and array do not bind to string controls. Multi-reference works as a field and as a nested list source, but not as a text path or a filter.

Consequence: map CMS numbers to string fields (or computed values, not tested). Treat multi-reference and arrays as separate lists, not control values. Keep field counts out of the plan as a constraint (400 was not a limit).

## Test 7. Layout template vs component

Template `t7-layout-template` (`nomW4gjHx`) with breakpoint `1920` (`VXvoci0hQ`), header `cs3AT0v2x`, a placeholder (`gVlSnARRQ`, the slot where page content renders), footer `ujmUOc9mj`. Replica breakpoints 1440, 810, 390 were added with `createVariant` (same names as the page breakpoints). Applied with `tree.patch("CZL5Zvpb5", { layoutTemplate: "nomW4gjHx" })`.

Read back:

- Component instances in the header: accepted. The header holds an instance of the local Card (`EIOhMJRO7`) and an instance of the responsive test component (`DKnFUOK2H`). All four template breakpoints show two component instances in the header.
- Page content in the slot: the page still holds its own children (10 per breakpoint) including component instances `t4-instance`, `t5b-instance`, `t6b-instance` on all four breakpoints. So section component instances can sit in the page content.
- Convert to component: `createComponentFromFrame("VXvoci0hQ", ...)` failed: `Frame VXvoci0hQ cannot be converted to a ComponentNode.`
- Place as an instance: `insert("ComponentInstanceNode", { component: "nomW4gjHx" })` failed: `Expected a locally available component when inserting ComponentInstanceNode.`
- Controls: `api.controls.layoutTemplates(["nomW4gjHx"])` returned `{ controls: {} }`.
- Breakpoints: the page reports `$layoutTemplateId` `nomW4gjHx`. Page and template both list 1920, 1440, 810, 390 with the same media ranges. Per the layout-templates doc, fill, gap, padding, overflow and alignment of the page breakpoint now belong to the template breakpoints. A render check of the inheritance was not made.

Verdict: yes for contents, no for conversion.

Consequence: a layout template is not a component. It can hold instances in its header and footer and wrap the page content, but it cannot be nested or reused as an instance. The "template" level in the pipeline needs a template node for page chrome and components for sections. Breakpoint names should match between template and pages.

## Not tested

- Published-page behaviour of any test (font size of text in components at 1440 and 390, automatic variant switching by name, grid and max-width rendering). Reason: publishing and Playwright are forbidden in this run.
- `minmax` or per-column grid definitions (test 3c). Reason: not in the documented grid properties.
- Computed (converted) values to bind a number to text (test 6). Reason: outside the documented binding path; the plain reference was rejected.
- Rendering of the enum-to-variant binding and the Collection List inside a component (test 6). Reason: no render allowed.
- Branch isolation. Reason: branching is not in the plan of the project.

## Objects left in the project

On `main` of the scratch project: page `/tests`; components `t4-responsive-comp`, `t5-text-comp`, `t6-item-card`, `t6b-list-comp`, local `Badge` and `Badge 2` (duplicates from test 1); text style `t5-heading`; collections `Test Refs`, `Test Items`, `Test Limit`; layout template `t7-layout-template`; test layers on `/tests` named `t3...` to `t7...`.
