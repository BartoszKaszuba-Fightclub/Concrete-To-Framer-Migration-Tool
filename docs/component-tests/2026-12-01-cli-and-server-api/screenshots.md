# Screenshots by test

Date: 2026-12-01. One image per check. The external-agent project is `i02Z09lrSNnCMRSiyxty`. The Server API project is Enchanting Whoever, `B64kxxljgwceYGrBUPBt`, branch `rry31keix`.

## External agent

### Selection

CLI-1. The editor opened on the login wall. The selection block had an empty canvas, and the script was not given the layer name.

![CLI-1 login wall and empty selection](evidence/cli/images/CLI-1.png)

CLI-2. With the name `Kestrel-frame-4f2c`, the fill read back as `#E24B4A`.

![CLI-2 named layer in red](evidence/cli/images/CLI-2.jpg)

CLI-3. Given the screenshot URL as text, the script could not name the layer. `response.arrayBuffer is not supported in script fetch.`

![CLI-3 screenshot used as input](evidence/cli/images/CLI-3.jpg)

### Local data

CLI-4. The CSV parsed as alpha/probe and beta/check.

![CLI-4 parsed CSV rows](evidence/cli/images/CLI-4.png)

CLI-5. The JSON file parsed to the same two rows.

![CLI-5 parsed JSON rows](evidence/cli/images/CLI-5.png)

CLI-6. The methods actually called during these checks. The card shows the named frame’s fill reading back as `#E24B4A`.

![CLI-6 called methods](evidence/cli/images/CLI-6.png)

CLI-7. `api.store` returned `undefined`. After a new session, `api.load` threw `could not find key "cli7-retry"`.

![CLI-7 store return and load error](evidence/cli/images/CLI-7.png)

CLI-8. The code-components skill was read in two sessions. Both reads start with `# Skill: code-components` and end with `End of skills/code-components/part-1.md.`

![CLI-8 both skill reads](evidence/cli/images/CLI-8.png)

### Pages and components

CLI-9. The page path changed from `/probe-route` to `/probe-route-edited`. The page shows that path.

![CLI-9 page with the edited path](evidence/cli/images/CLI-9.jpg)

CLI-10. `createComponentFromFrame` returned component `CZd0SmSwQ`.

![CLI-10 component from a frame](evidence/cli/images/CLI-10.jpg)

CLI-11. The instance flattened to frame `cKdFonZkg`.

![CLI-11 flattened frame](evidence/cli/images/CLI-11.jpg)

CLI-12. Redirect `/probe-from` to `/probe-to` read back. The screenshot call failed: viewport `0x0`.

![CLI-12 redirect and screenshot error](evidence/cli/images/CLI-12.png)

### Code

CLI-13. Override file `ProbeOverride.tsx` read back as `codeFile/y67KE_W:withProbe`.

![CLI-13 override source](evidence/cli/images/CLI-13.png)

CLI-14. The layer’s `codeOverride` read back as `codeFile/y67KE_W:withProbe`.

![CLI-14 layer with the override](evidence/cli/images/CLI-14.jpg)

CLI-15. The editor was still the login wall, so no manual assignment was clicked.

![CLI-15 login wall](evidence/cli/images/CLI-15.png)

### Localization

CLI-16. No locale existed. `api.setLocalizationData` threw `is not a function`. The update did not run.

![CLI-16 missing setLocalizationData](evidence/cli/images/CLI-16.png)

CLI-17. `api.createLocale` and `api.tree.createLocale` both threw `is not a function`. The locale list stayed empty.

![CLI-17 missing createLocale](evidence/cli/images/CLI-17.png)

### Branches

CLI-18. `createBranch` returned `stf9txqrj`, title `probe-cli`.

![CLI-18 created branch](evidence/cli/images/CLI-18.png)

CLI-19. Active branch, branch list, and branch changes for `probe-cli`.

![CLI-19 branch inspection](evidence/cli/images/CLI-19.png)

CLI-20. Branch preview version `af4b89b2e`. No approval prompt appeared. Production was not deployed.

![CLI-20 branch preview](evidence/cli/images/CLI-20.jpg)

CLI-21. Raw `mergeBranch` result: previous branch `cli-21-disposable`, active branch `main`. The later list contains only `main`.

![CLI-21 merge tool JSON](evidence/cli/images/CLI-21.png)

### Client tools

CLI-22. `api.images.search` for `red ceramic cup` returned two photos.

![CLI-22 image search result](evidence/cli/images/CLI-22.jpg)

CLI-23. `https://example.com` returned status 200.

![CLI-23 example.com](evidence/cli/images/CLI-23.jpg)

CLI-24. `fonts.get` found Inter and Satoshi and returned null for a fake name. `fonts.search` returned `This operation is unavailable.`

![CLI-24 font lookups](evidence/cli/images/CLI-24.png)

## Server API

### Collections

API-1. `getManagedCollections` was empty, then returned `eQ67sykkT` / `probe-api-items`.

![API-1 managed collections](evidence/server-api/images/API-1.png)

### Items

API-2. `setFields` and `addItems` for `probe-api-item` did not throw.

![API-2 addItems arguments](evidence/server-api/images/API-2.png)

API-3. `getItems` read slug `probe-api-item`, title `Alpha`, note `One`.

![API-3 item read-back](evidence/server-api/images/API-3.png)

API-4. The same id then had slug `probe-api-item-renamed` and note `Two`. Title stayed `Alpha`.

![API-4 updated item](evidence/server-api/images/API-4.png)

### Fields and sync

API-5. Field `note` kept its id and changed from string to number.

![API-5 field type change](evidence/server-api/images/API-5.png)

API-6. The same payload twice. Counts stayed 2. 97 ms, then 95 ms.

![API-6 two syncs](evidence/server-api/images/API-6.png)

### Canvas

API-7. `createFrameNode` returned frame `zHXCwq97m`, name `probe-api-frame`.

![API-7 created frame](evidence/server-api/images/API-7.png)

API-8. `getChildren` returned one child, `kr8xPvNia`.

![API-8 frame and child](evidence/server-api/images/API-8.png)

API-9. `getRect` returned `{ x: 0, y: 0, width: 240, height: 140 }`.

![API-9 measured frame](evidence/server-api/images/API-9.png)

### Localization

API-10. Locale `l44URWyG8` already existed, so it was not created again. The Dutch read-back is status `done`, value `<p dir="auto">probe-api hallo</p>`.

![API-10 locale read-back](evidence/server-api/images/API-10.png)

### Preview

API-11. `publish()` returned deployment `a32c23a25`, status `optimizing`, on the branch hostname. The preview shows `probe-api hello`.

![API-11 branch preview](evidence/server-api/images/API-11.png)

API-12. The frame was renamed to `probe-api-frame-renamed`. `getChangedPaths` added `/` and `/probe-api-locale`.

![API-12 changed paths](evidence/server-api/images/API-12.png)

### Batching

API-13. Batches of 1, 5, and 20 items took 94, 96, and 99 ms. Counts after each were 3, 8, and 28. No errors.

![API-13 batch timings](evidence/server-api/images/API-13.png)
