# External agent (Framer CLI)

Project title: Probe CLI proper 2026-12-01
Project id: `i02Z09lrSNnCMRSiyxty`
Workspace: `4bc88d5f-2d97-4904-88ed-d58d571007a3`
Branch id: `stf9txqrj`
Branch title: `probe-cli`

`deploy` and `deployToProduction` were not called. Publish ran only from the branch.

## CLI-1

Call: inserted a frame, opened `https://framer.com/projects/i02Z09lrSNnCMRSiyxty?branch=stf9txqrj&node=gNh7t6omr` in the browser, called `open_project` again on that project and branch, then ran an exec script that was not given the layer name or id.

Browser result: the editor never opened. The page was the login wall at `https://framer.com/login/?origin=framer-web&redirect=https%3A%2F%2Fframer.com%2Fprojects%2Fi02Z09lrSNnCMRSiyxty%3Fbranch%3Dstf9txqrj%26node%3DgNh7t6omr` with the heading "Welcome to Framer". No layer was selected.

Raw selection block from the reopen:

```
<user-selection> {"codeFile":null,"canvas":[],"cms":{"collection":null,"table":null,"arrayTable":null,"overlay":null},"analytics":null} </user-selection>
```

Exec result, with no name and no id in the script:

```
identifiedLayer: null
selectionOnApi: []
selectionOnTree: []
reason: No layer name or id was supplied, and this program has no selection value to read.
```

The created layer was `Kestrel-frame-4f2c` (`gNh7t6omr`). That name was not in the identification script.

Image: `evidence/cli/images/CLI-1.png`

## CLI-2

Call: `api.tree.walk` to find the layer named `Kestrel-frame-4f2c`, then `api.tree.patch` of `fill` to `#E24B4A`, then `api.tree.get` and `api.tree.screenshot`.

Read-back: id `gNh7t6omr`, type `FrameNode`, name `Kestrel-frame-4f2c`, fill `#E24B4A`.

Image: `evidence/cli/images/CLI-2.jpg`

## CLI-3

Call: exec was given the screenshot URL `https://framerusercontent.com/screenshots/on-demand/2ac48306-8f73-4d3f-b44a-803361425ce8.jpg` and was not given the layer name or id.

The script received that URL as text. It did not receive the image. First fetch error: `response.arrayBuffer is not supported in script fetch.` A second fetch via `text()` returned status `0` and body length `0`. The script could not name the layer.

The input image is saved.

Image: `evidence/cli/images/CLI-3.jpg`

## CLI-4

Call: wrote `evidence/cli/fixtures/rows.csv` and read it with the file reader.

File contents:

```
name,role
alpha,probe
beta,check
```

Parsed rows: `{ name: "alpha", role: "probe" }`, `{ name: "beta", role: "check" }`.

Image: `evidence/cli/images/CLI-4.png`

## CLI-5

Call: wrote `evidence/cli/fixtures/rows.json` and read it with the file reader.

Parsed rows: `{ name: "alpha", role: "probe" }`, `{ name: "beta", role: "check" }`.

Image: `evidence/cli/images/CLI-5.png`

## CLI-6

Call: the checks below, and only these `api.*` methods were actually used.

- `api.tree.createBranch`
- `api.tree.switchBranch`
- `api.tree.listBranches`
- `api.tree.get`
- `api.tree.patch`
- `api.tree.insert`
- `api.tree.screenshot`
- `api.tree.walk`
- `api.tree.createComponentFromFrame`
- `api.tree.flattenComponentInstance`
- `api.tree.getActiveBranch`
- `api.tree.getBranchChanges`
- `api.tree.mergeBranch`
- `api.tree.createLocale` (threw)
- `api.store`
- `api.load` (threw)
- `api.files.create`
- `api.files.read`
- `api.setLocalizationData` (threw)
- `api.createLocale` (threw)
- `api.images.search`
- `api.fonts.get`
- `api.fonts.search` (threw)
- `api.screenshot`
- `api.publishing.status`
- `api.publishing.publish`

One command result on the image: the named frame's fill read back as `#E24B4A`.

Image: `evidence/cli/images/CLI-6.png`

## CLI-7

Call: session A `api.store("cli7-retry", "cli7-retry-value")`. Then `open_project` started session B and called `api.load("cli7-retry")`.

Store return value: `undefined`
Store return type: `undefined`

Load error: `Error: api.load could not find key "cli7-retry". Available keys: (none).`

Image: `evidence/cli/images/CLI-7.png`

## CLI-8

Call: session A `read_docs` of `skills/code-components/part-1.md`. Then `open_project` for session B, and `read_docs` of the same path.

Session A, first two lines:

```
# Skill: code-components

```

Session A, last line: `End of skills/code-components/part-1.md.`

Session B, first two lines:

```
# Skill: code-components

```

Session B, last line: `End of skills/code-components/part-1.md.`

The second line of each read is empty. The skill was still available in session B.

Image: `evidence/cli/images/CLI-8.png`

## CLI-9

Call: `api.tree.insert("WebPageNode", ...)` with path `/probe-route`, read `path`, `api.tree.patch` to `/probe-route-edited`, read `path` again. On branch `k4cjx0sw9` (`cli-9-path`), a text layer was added on page `x9vkldUg3` with the text `/probe-route-edited`, then `api.tree.screenshot` of that page was downloaded and opened.

Page id: `x9vkldUg3`. Path before: `/probe-route`. Path after: `/probe-route-edited`.

The downloaded file shows a blue card with the white text `/probe-route-edited` on the page. It is not blank.

Image: `evidence/cli/images/CLI-9.jpg`

## CLI-10

Call: `api.tree.createComponentFromFrame` on a black frame, name `Probe Card`, then `api.tree.get`.

Component id: `CZd0SmSwQ`. Type: `ComponentNode`. Name: `Probe Card`.

Image: `evidence/cli/images/CLI-10.jpg`

## CLI-11

Call: `api.tree.flattenComponentInstance` on instance `atigTX9Sa` (`ComponentInstanceNode`, component `CZd0SmSwQ`), then `api.tree.get`.

Node id: `cKdFonZkg`. Type: `FrameNode`. Name: `Probe Card`. Fill: `#111111`.

Image: `evidence/cli/images/CLI-11.jpg`

## CLI-12

Call: `api.tree.insert("RedirectNode", ...)` then `api.tree.get`.

Id: `XSVCIAMzp`. From: `/probe-from`. To: `/probe-to`.

Screenshot error: `api.tree.screenshot failed with {"id":"XSVCIAMzp"}: Assertion Error: Screenshot viewport must be positive, got 0x0`

Image: `evidence/cli/images/CLI-12.png`

## CLI-13

Call: `api.files.create("ProbeOverride.tsx", source)` then `api.files.read("ProbeOverride.tsx")`.

Override id: `codeFile/y67KE_W:withProbe`. Display name: `withProbe`. Type: `override`. Diagnostics: `[]`. Source length read back: `312`.

Image: `evidence/cli/images/CLI-13.png`

## CLI-14

Call: `api.tree.patch` of the layer `Override target` with `codeOverride: "codeFile/y67KE_W:withProbe"`, then `api.tree.get`.

Read-back: id `WfQQF5ghm`, type `FrameNode`, name `Override target`, `codeOverride` `codeFile/y67KE_W:withProbe`. The patch did not throw.

Image: `evidence/cli/images/CLI-14.jpg`

## CLI-15

Call: none in the API. The comparison is the editor. The browser was still on the Framer login wall, so the layer was not clicked and no manual override was assigned.

Image: `evidence/cli/images/CLI-15.png`

## CLI-16

Call: walked the tree for locale nodes, read `root.locales`, then `api.setLocalizationData({ localeId: "nl", key: "probe", value: "probe-nl" })`. This ran before CLI-17.

Existing locale nodes: none. `root.locales` length: `0`.

Verbatim error: `TypeError: api.setLocalizationData is not a function`

The update did not run.

Image: `evidence/cli/images/CLI-16.png`

## CLI-17

Call, separate from CLI-16: `api.createLocale({ code: "nl", name: "Dutch", slug: "nl" })`, then `api.tree.createLocale({ code: "nl", name: "Dutch", slug: "nl" })`, then read `root.locales`.

Verbatim errors:

`TypeError: api.createLocale is not a function`

`TypeError: api.tree.createLocale is not a function`

`locales` after the calls: `[]`.

Image: `evidence/cli/images/CLI-17.png`

## CLI-18

Call: before any node write, `api.tree.createBranch({ title: "probe-cli" })` then `api.tree.switchBranch`.

Returned id: `stf9txqrj`. Returned title: `probe-cli`. `baseId`: `main`. `joined`: `true`. Active branch after the switch: id `stf9txqrj`, title `probe-cli`.

Image: `evidence/cli/images/CLI-18.png`

## CLI-19

Call: `api.tree.getActiveBranch()`, `api.tree.listBranches()`, `api.tree.getBranchChanges()`.

`getActiveBranch`: id `stf9txqrj`, title `probe-cli`, baseId `main`, joined `true`.

`listBranches`: `main` (joined `true`); `stf9txqrj` title `probe-cli`, baseId `main`, joined `true`.

`getBranchChanges` lineage: `probe-cli`, then `main`. Changes: page `Home` `augiA20Il`; page `/probe-route-edited` `x9vkldUg3`; component `Probe Card` `CZd0SmSwQ`; siteSettings `Redirects`; codeFile `ProbeOverride.tsx`.

Image: `evidence/cli/images/CLI-19.png`

## CLI-20

Call: `api.publishing.status()`, then `api.publishing.publish()` because `target` was `branch`. `deploy` and `deployToProduction` were not called.

Status before publish: `ready`, target `branch`, `stagingEnabled` false, errors `[]`.

Publish result: target `branch`, version id `af4b89b2e`, preview `https://gracious-oval-031073--probe-cli-stf9txqrj.framer.app`.

No approval prompt appeared.

Image: `evidence/cli/images/CLI-20.jpg`

## CLI-21

Call: `api.tree.createBranch({ title: "cli-21-disposable" })` returned id `s113rrzrg`, then `switchBranch`, then `mergeBranch()` with no other nodes added. `listBranches()` was a separate call afterwards. `deploy` was not called.

`mergeBranch` tool result:

```json
{"output":{"result":{"id":"main","title":"main","joined":true},"tree":{"changedNodeCount":0}},"branchChange":{"previousBranch":{"id":"s113rrzrg","title":"cli-21-disposable","url":"https://framer.com/projects/Probe-CLI-proper-2026-12-01--i02Z09lrSNnCMRSiyxty-5mLfZ?branch=s113rrzrg&node=augiA20Il"},"activeBranch":{"id":"main","title":"main","url":"https://framer.com/projects/Probe-CLI-proper-2026-12-01--i02Z09lrSNnCMRSiyxty-5mLfZ?node=augiA20Il"}}}
```

`listBranches` tool result:

```json
{"output":{"result":[{"id":"main","title":"main","joined":true}],"tree":{"changedNodeCount":0}}}
```

Image: `evidence/cli/images/CLI-21.png`

## CLI-22

Call: `api.images.search({ query: "red ceramic cup", count: 2 })`.

Return: query `red ceramic cup`, count `2`. First result id `6AYFVyOX_GM`, alt `person holding red solo cups`, 4000×5000, url `https://images.unsplash.com/photo-1561150547-f70dea3fa4f3?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85`.

Image: `evidence/cli/images/CLI-22.jpg`

## CLI-23

Call: `fetch("https://example.com")` and `api.screenshot("https://example.com")`.

Status: `200`. Body length: `577`. Body slice: `<!doctype html><html lang=en><head><meta charset=utf-8><link rel=icon href=data:,><meta name=viewport content="width=device-width,initial-scale=1"><title>Example Domain</title><style>html{color-scheme:light dark;backgrou`

Image: `evidence/cli/images/CLI-23.jpg`

## CLI-24

Call: `api.fonts.get` for `Inter`, `Satoshi`, and `Not A Real Font Zzz`. `api.fonts.search` exists (`get`, `list`, `install`, `search`), so it was called for the same three names. There is no separate Fontshare method.

`api.fonts.get("Inter")`: name `Inter`, weights `100, 200, 300, 400, 500, 600, 700, 800, 900`, styles `normal, italic`, category `sans-serif`.

`api.fonts.get("Satoshi")`: name `Satoshi`, weights `300, 400, 500, 700, 900`, styles `normal, italic`, category `sans-serif`.

`api.fonts.get("Not A Real Font Zzz")`: `null`.

Verbatim search errors:

`AgentScriptApiError: api.fonts.search failed with {"query":"Inter","limit":5}: This operation is unavailable.`

`AgentScriptApiError: api.fonts.search failed with {"query":"Satoshi","limit":5}: This operation is unavailable.`

`AgentScriptApiError: api.fonts.search failed with {"query":"Not A Real Font Zzz","limit":5}: This operation is unavailable.`

Image: `evidence/cli/images/CLI-24.png`
