# Probe: assets and inspection

Date: 2026-12-01. Agent: Cursor Grok 4.7, via the Framer MCP. A second agent product was not run. Nobody edited the project by hand in Framer.

Project: "Probe assets inspection", id `AhnYQ2c0loIDKx9q3Gvh`.

https://framer.com/projects/Probe-assets-inspection--AhnYQ2c0loIDKx9q3Gvh-1JMJe?branch=t9hbu6ce9

## Branch

`api.tree.createBranch({ title: "assets-inspection" })` then `api.tree.switchBranch` succeeded. Active branch id `t9hbu6ce9`, title `assets-inspection`, baseId `main`, joined true. `publishing.publish` was not called.

## Verdicts

| Check | Result |
| --- | --- |
| 7 Assets and files | pass |
| 8 Project inspection | pass |
| 9 External access | pass |
| 12 Recreation | pass |

## 7. Assets and files

`create_upload_url` for `probe.png` returned an upload URL. PUT of the 8×8 PNG returned HTTP 201 and this body URL:

https://framerusercontent.com/images/FYnAvL3sdWjF7qC66w0RlyErkM.png

`tree.assetReference` of that URL returned `data:framer/asset-reference,FYnAvL3sdWjF7qC66w0RlyErkM.png?originalFilename=probe.png&width=8&height=8`. A later `tree.get` of frame `yYvCX5_cu` still had that same string as `fill`. The frame measured `{ x: 560, y: 323, width: 80, height: 80 }`.

`api.fonts.get("Inter")` returned a font object, not null. Weights: 100, 200, 300, 400, 500, 600, 700, 800, 900. Styles: normal, italic.

Custom font upload was not available. The docs read in this session (README, workflow, cms-import, cms, CMS reference, style, hosting, analytics, recreate-from-reference) do not name a method for uploading a font file. No font file was uploaded.

CSV/JSON: `skills/cms-import` describes mapping and merging. It does not name a binary attachment API. `references/project/cms` says to parse a client-local CSV or JSON file with the client's tools, then pass the records into a program. Two rows from `rows.json` were inserted into collection `HEo85luj9` "Probe rows" that way. No binary attachment API was used.

- `JAxuYfuZt`: Title "Probe row one", Body "First JSON row for the assets check.", slug `probe-row-one`
- `zGfZ00cXE`: Title "Probe row two", Body "Second JSON row for the assets check.", slug `probe-row-two`

`view_image` schema: `urls` has `maxItems` 10. The tool was called with 2 URLs. Eleven images were not uploaded.

## 8. Project inspection

Home `augiA20Il`, path `/`. Serialize depth 2 after the build: page `$rect` `{ x: 0, y: 0, width: 0, height: 0 }`. Child Desktop `WQLkyLRf1` is a vertical stack, fill `#eeeeee`, width `1200px`, height `auto`, measured `$rect` `{ x: 0, y: 0, width: 1200, height: 483 }`. Its children at this depth are Example card `lkIrfMByK` and Probe image frame `yYvCX5_cu`. The card's descendants were truncated (`$descendantCount` 6).

`tree.getRect("yYvCX5_cu")` returned `{ x: 560, y: 323, width: 80, height: 80 }`. `tree.getRect("lkIrfMByK")` returned `{ x: 300, y: 80, width: 600, height: 211 }`.

`api.components.list()` returned an object. `project.canvas` was `[]` and `project.code` was `{}`. `external` was `[]`. `additional` is a catalog of built-in components (Carousel, Slideshow, and others); the return was truncated in the script summary after those names.

Text style `OkSM5_DjY` "Probe body": fontName Inter, fontWeight 400, fontSize `18px`, tag `p`. Color style `ovnLiEmMo` "Probe ink": light `rgb(51, 51, 51)`.

`tree.screenshot("yYvCX5_cu")`: https://framerusercontent.com/screenshots/on-demand/a8ac9106-cb3a-46b0-8be3-6351b11516e6.jpg

Saved as `probe-image-frame.jpg`.

Analytics guide `guides/Analytics/part-1.md` was read first. The project was created in this session and `publishing.publish` was not called. One query was run:

```sql
SELECT countIf(eventType = 'pageview') AS pageviews FROM events_v2 LIMIT 1
```

`from` was `new Date("2026-11-24T00:00:00")`. The call returned `[{ "pageviews": 0 }]`. There was no error string.

`tree.patch` on the breakpoint rejected one key. Verbatim: `Cannot apply `minHeight` to breakpoint node. Apply it to a direct child section instead.` The other breakpoint keys applied.

### Scripting APIs actually called

- `api.tree.createBranch`
- `api.tree.switchBranch`
- `api.fonts.get`
- `tree.serialize`
- `tree.patch`
- `tree.insert`
- `tree.var`
- `tree.token`
- `tree.assetReference`
- `tree.get`
- `tree.getRect`
- `tree.screenshot`
- `api.components.list`
- `api.screenshot`
- `api.analytics.query`
- `fetch` inside the exec, for `https://example.com`

Not called: `api.fonts.list`, `api.images.search`, `api.files`, `api.store`, `api.load`, `publishing.publish`, `members.add`.

## 9. External access

`api.screenshot("https://example.com")` returned https://framerusercontent.com/screenshots/on-demand/75cb297f-f4c9-4082-a424-0735a3315eb5.jpg

Saved as `example-com.jpg`.

`fetch("https://example.com")` inside exec returned HTTP status 200. The body was not read and was not returned.

Redirect `A2I2DnjqS`: `from` `/old-probe`, `to` `/new-probe`, read back with `tree.get`. No private URL was fetched.

Concrete CMS sync, from the repo, with no live Concrete call: there is no `sync` entry in `docs/`, `.cursor/`, or `changelog/`. The path that is written down is a one-way capture of a public page, then a Framer build.

- `.cursor/SKILLS/COLLECTOR.md` runs `npm run extract:generic -- <url>` and writes HTML, CSS, screenshots, and assets under `Database/`.
- `scripts/generic-extractor/cli.ts` line 52 opens that URL with `page.goto(url, { waitUntil: "load", timeout: 60_000 })`.
- `.cursor/SKILLS/ORCHESTRATION.md` sends the capture to the section agent and the builder, and says not to publish.
- `docs/requirements.md` must-have 1 is automatic capture of source-page HTML, CSS, screenshots, links, metadata, and assets. Must-have 8 is CMS text population of approved collections.

## 12. Recreation

The example.com screenshot was the reference. The page that was built is Home, with a heading "Example Domain" and one paragraph: "This domain is for use in documentation examples without needing permission. Avoid use in operations." Both are `RichTextNode`s inside frame `lkIrfMByK`. Screenshot: https://framerusercontent.com/screenshots/on-demand/626e7d53-eef4-46bf-ae37-8e5141c3bfd6.jpg

Saved as `example-card.jpg`. `view_image` was called with the example.com screenshot and this card screenshot.

The card is a white, left-aligned block with a large heading and a short gray paragraph. The example.com screenshot is a gray page, text centered, with a book icon, a bold English paragraph that is a different sentence, several translations, and a blue "Learn more" link. The two pictures do not show the same layout. The text is readable and is not clipped.

The result is editable canvas layers (`FrameNode` and `RichTextNode`). It is not a code component. `project.canvas` was empty. The only apply error on this page is the `minHeight` rejection quoted above. All of the writing was done by this agent through the Framer MCP. A second agent product was not run.

## Verbatim errors

`api.createBranch` on the first try:

```
Agent script line 1, column 26: TypeError: api.createBranch is not a function. `api` has no `createBranch`. Use `api.tree.createBranch`.
```

`changedNodeCount` was 0. The retry used `api.tree.createBranch`.

`page.getChildren` before any write:

```
Agent script line 30, column 25: TypeError: page.getChildren is not a function
```

`changedNodeCount` was 0. The page was then read with `tree.serialize`.

Breakpoint patch, one rejected key:

```
Cannot apply `minHeight` to breakpoint node. Apply it to a direct child section instead.
```

Node id `WQLkyLRf1`.

## Files

- `probe.png`, the 8×8 file that was PUT
- `uploaded-probe.png`, the same image downloaded from the public URL
- `rows.json`, the two JSON rows
- `probe-image-frame.jpg`, `example-card.jpg`, `example-com.jpg`
