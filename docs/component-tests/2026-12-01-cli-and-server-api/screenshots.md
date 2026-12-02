# Screenshots by test

Date: 2026-12-01. Each row is one check that finished with a result. The middle column says what was tested, how, and the result. The picture is on the right.

External-agent project `i02Z09lrSNnCMRSiyxty`, branch `stf9txqrj`. The page shot for CLI-9 is on branch `k4cjx0sw9`. CLI-21 merged branch `s113rrzrg` into `main`. Server API project `B64kxxljgwceYGrBUPBt`, branch `rry31keix`.

## External agent

### Selection

| Test | What was tested, how, and the result | |
| --- | --- | --- |
| CLI-2. Named layer | Tested: finding a layer by name and changing it.<br>How: the script was given the name `Kestrel-frame-4f2c` and the fill was set to `#E24B4A`.<br>Result: a later read of frame `gNh7t6omr` returned that fill. | ![CLI-2 named layer in red](evidence/cli/images/CLI-2.jpg) |

### Local data

| Test | What was tested, how, and the result | |
| --- | --- | --- |
| CLI-4. CSV | Tested: reading a CSV file from disk.<br>How: `rows.csv` was written, then read with the file reader.<br>Result: the rows were alpha/probe and beta/check. | ![CLI-4 parsed CSV](evidence/cli/images/CLI-4.png) |
| CLI-5. JSON | Tested: reading a JSON file from disk.<br>How: `rows.json` was written, then read with the file reader.<br>Result: the same two rows came back, alpha/probe and beta/check. | ![CLI-5 parsed JSON](evidence/cli/images/CLI-5.png) |
| CLI-6. Commands that ran | Tested: which Framer commands this agent actually called.<br>How: the calls from this run were listed. One of them read the named frame back.<br>Result: the card lists those calls. The fill on that read was `#E24B4A`. | ![CLI-6 called methods](evidence/cli/images/CLI-6.png) |
| CLI-7. Saved value across sessions | Tested: whether a stored value survives a new session.<br>How: `api.store("cli7-retry", "cli7-retry-value")` ran, then a new `open_project` called `api.load("cli7-retry")`.<br>Result: store returned `undefined`. Load threw `could not find key "cli7-retry"`. The note on disk was still there. | ![CLI-7 store and load](evidence/cli/images/CLI-7.png) |
| CLI-8. Skill across sessions | Tested: whether an installed skill is still readable in a later session.<br>How: `skills/code-components/part-1.md` was read, the project was opened again, and the same path was read.<br>Result: both reads start with `# Skill: code-components` and end with `End of skills/code-components/part-1.md.` | ![CLI-8 both skill reads](evidence/cli/images/CLI-8.png) |

### Pages and components

| Test | What was tested, how, and the result | |
| --- | --- | --- |
| CLI-9. Page path | Tested: changing a page path.<br>How: page `x9vkldUg3` was inserted at `/probe-route`, then the path was patched.<br>Result: the path read back as `/probe-route-edited`, and the page shows that text. | ![CLI-9 edited path on the page](evidence/cli/images/CLI-9.jpg) |
| CLI-10. Component from a layer | Tested: turning a frame into a component.<br>How: `createComponentFromFrame` ran on a black frame named `Probe Card`.<br>Result: the returned node was `CZd0SmSwQ`, type `ComponentNode`. | ![CLI-10 component](evidence/cli/images/CLI-10.jpg) |
| CLI-11. Flatten | Tested: turning a component instance back into a frame.<br>How: `flattenComponentInstance` ran on instance `atigTX9Sa`.<br>Result: the node was `cKdFonZkg`, type `FrameNode`, fill `#111111`. | ![CLI-11 flattened frame](evidence/cli/images/CLI-11.jpg) |
| CLI-12. Redirect | Tested: adding a redirect and reading it back.<br>How: a redirect node was inserted, then read.<br>Result: `XSVCIAMzp` goes from `/probe-from` to `/probe-to`. A screenshot of that node failed because its viewport was 0×0. | ![CLI-12 redirect result](evidence/cli/images/CLI-12.png) |

### Code

| Test | What was tested, how, and the result | |
| --- | --- | --- |
| CLI-13. Create an override | Tested: creating a code override.<br>How: `ProbeOverride.tsx` was created with `files.create`, then read back.<br>Result: the override id is `codeFile/y67KE_W:withProbe`. Diagnostics were empty. | ![CLI-13 override source](evidence/cli/images/CLI-13.png) |
| CLI-14. Assign the override | Tested: assigning that override to a layer.<br>How: layer `Override target` (`WfQQF5ghm`) was patched with `codeOverride` set to that id.<br>Result: a later read still had `codeOverride` set to `codeFile/y67KE_W:withProbe`. | ![CLI-14 layer with override](evidence/cli/images/CLI-14.jpg) |

### Localization

| Test | What was tested, how, and the result | |
| --- | --- | --- |
| CLI-16. Update a translation | Tested: updating a translation in an existing locale.<br>How: the tree was checked for locales, then `api.setLocalizationData` was called.<br>Result: no locale existed. The call threw `is not a function`. No translation was written. | ![CLI-16 missing translation call](evidence/cli/images/CLI-16.png) |
| CLI-17. Create a locale | Tested: creating a locale, as a separate call from the translation update.<br>How: `api.createLocale` and `api.tree.createLocale` were each called with Dutch (`nl`).<br>Result: both threw `is not a function`. `locales` stayed empty. | ![CLI-17 missing locale call](evidence/cli/images/CLI-17.png) |

### Branches

| Test | What was tested, how, and the result | |
| --- | --- | --- |
| CLI-18. Create | Tested: creating a branch.<br>How: `createBranch` was called with the title `probe-cli`, then the branch was switched to.<br>Result: the returned id was `stf9txqrj`, base `main`. | ![CLI-18 created branch](evidence/cli/images/CLI-18.png) |
| CLI-19. Inspect | Tested: reading the active branch, the branch list, and the changes.<br>How: `getActiveBranch`, `listBranches`, and `getBranchChanges` were called.<br>Result: the active branch was `probe-cli`. The list held `main` and `probe-cli`. Changes included Home, `/probe-route-edited`, Probe Card, redirects, and `ProbeOverride.tsx`. | ![CLI-19 branch inspection](evidence/cli/images/CLI-19.png) |
| CLI-20. Preview | Tested: publishing a branch preview.<br>How: `publishing.status` was read, then `publish()` ran while the branch was active. Production deploy was not called.<br>Result: version `af4b89b2e`, target branch. No approval prompt appeared. | ![CLI-20 branch preview](evidence/cli/images/CLI-20.jpg) |
| CLI-21. Merge | Tested: merging a branch.<br>How: branch `cli-21-disposable` (`s113rrzrg`) was created and `mergeBranch` was called. `listBranches` ran afterwards.<br>Result: merge returned `main`. The later list contained only `main`. | ![CLI-21 merge JSON](evidence/cli/images/CLI-21.png) |

### Client tools

| Test | What was tested, how, and the result | |
| --- | --- | --- |
| CLI-22. Image search | Tested: image search in this agent.<br>How: `api.images.search` was called with `red ceramic cup` and a count of 2.<br>Result: two photos came back. The first id was `6AYFVyOX_GM`. | ![CLI-22 search photo](evidence/cli/images/CLI-22.jpg) |
| CLI-23. Web access | Tested: reading a public page.<br>How: `fetch("https://example.com")` ran, and `api.screenshot` captured the page.<br>Result: status 200, with an HTML slice of the page. | ![CLI-23 example.com](evidence/cli/images/CLI-23.jpg) |
| CLI-24. Font search | Tested: looking up fonts, including one that is not installed.<br>How: `fonts.get` and `fonts.search` were called for Inter, Satoshi, and `Not A Real Font Zzz`.<br>Result: `fonts.get` returned Inter and Satoshi, and `null` for the fake name. `fonts.search` returned `This operation is unavailable.` for all three. | ![CLI-24 font lookups](evidence/cli/images/CLI-24.png) |

## Server API

### Collections

| Test | What was tested, how, and the result | |
| --- | --- | --- |
| API-1. Managed collections | Tested: which collections `getManagedCollections` returns.<br>How: it was called on the branch, then again after `createManagedCollection("probe-api-items")`.<br>Result: the first list was empty. The second list was `eQ67sykkT` / `probe-api-items`. | ![API-1 collections](evidence/server-api/images/API-1.png) |

### Items

| Test | What was tested, how, and the result | |
| --- | --- | --- |
| API-2. Add an item | Tested: adding an item with an id, a slug, and fields.<br>How: `setFields` created `title` and `note`, then `addItems` wrote id `probe-api-item`, slug `probe-api-item`, title `Alpha`, note `One`.<br>Result: the call did not throw. | ![API-2 addItems](evidence/server-api/images/API-2.png) |
| API-3. Read it back | Tested: reading that item’s id, slug, and fields.<br>How: `getCollection(id).getItems()` was called.<br>Result: id `probe-api-item`, slug `probe-api-item`, title `Alpha`, note `One`. | ![API-3 read-back](evidence/server-api/images/API-3.png) |
| API-4. Update the same id | Tested: updating an item by sending the same id again.<br>How: `addItems` was called with id `probe-api-item`, slug `probe-api-item-renamed`, and note `Two`.<br>Result: the slug and note changed. The title stayed `Alpha`. | ![API-4 updated item](evidence/server-api/images/API-4.png) |

### Fields and sync

| Test | What was tested, how, and the result | |
| --- | --- | --- |
| API-5. Field type | Tested: changing a field’s type while keeping its id.<br>How: `setFields` kept ids `title` and `note` and changed `note` from string to number. `getFields` ran afterwards.<br>Result: `note` was a number. `title` was still a string. | ![API-5 field type](evidence/server-api/images/API-5.png) |
| API-6. Same sync twice | Tested: running one small sync twice.<br>How: the same `addItems` payload, id `probe-api-sync`, was sent twice. `getItemIds` counted the items after each call.<br>Result: the count stayed 2. The calls took 97 ms and 95 ms. | ![API-6 two syncs](evidence/server-api/images/API-6.png) |

### Canvas

| Test | What was tested, how, and the result | |
| --- | --- | --- |
| API-7. Create a frame | Tested: whether `createFrameNode` is available and returns a frame.<br>How: a design page `probe-api-canvas` was created, then `createFrameNode` ran on it.<br>Result: node `zHXCwq97m`, type `FrameNode`, name `probe-api-frame`. | ![API-7 frame](evidence/server-api/images/API-7.png) |
| API-8. Children | Tested: retrieving a frame’s children.<br>How: a child frame `probe-api-child` was added, then `getChildren` ran on the parent.<br>Result: one child, `kr8xPvNia`. | ![API-8 child](evidence/server-api/images/API-8.png) |
| API-9. Measurement | Tested: measuring a frame.<br>How: `getRect` was called on `probe-api-frame`.<br>Result: `{ x: 0, y: 0, width: 240, height: 140 }`. | ![API-9 measurement](evidence/server-api/images/API-9.png) |

### Preview

| Test | What was tested, how, and the result | |
| --- | --- | --- |
| API-11. Publish | Tested: publishing from the branch and recording the deployment id.<br>How: `publish()` ran while branch `rry31keix` was active. Production deploy was not called.<br>Result: deployment `a32c23a25`, status `optimizing`, on the branch host. The page shows `probe-api hello`. | ![API-11 preview](evidence/server-api/images/API-11.png) |
| API-12. Changed paths | Tested: which paths `getChangedPaths` reports after a known change.<br>How: the frame was renamed to `probe-api-frame-renamed`, then `getChangedPaths` was called.<br>Result: added `/` and `/probe-api-locale`. The rename itself is not a path, so it is not in that list. | ![API-12 changed paths](evidence/server-api/images/API-12.png) |

### Batching

| Test | What was tested, how, and the result | |
| --- | --- | --- |
| API-13. Batch sizes | Tested: errors, duration, and counts for the same kind of item in different batch sizes.<br>How: `addItems` ran in batches of 1, 5, and 20, with distinct ids so the batches did not overwrite each other.<br>Result: 94 ms, 96 ms, and 99 ms. Counts after each batch were 3, 8, and 28. No batch threw. | ![API-13 batches](evidence/server-api/images/API-13.png) |
