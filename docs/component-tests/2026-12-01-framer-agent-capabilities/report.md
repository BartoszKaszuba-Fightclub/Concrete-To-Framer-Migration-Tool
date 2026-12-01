**Commit:** `a5c336e`. The working tree already had other uncommitted changes. This test added `docs/component-tests/2026-12-01-framer-agent-capabilities/` and did not edit pipeline code.
**Date:** 2026-12-01
**Author:** Bartosz Kaszuba. `git config user.name` was empty. The name is the one the Framer session returned.
**Related requirement or research question:** Which of the twelve Framer agent operations in the 2026-12-01 request can an external Cursor agent actually perform through the Framer MCP?

## Introduction

This document reports one component test in Fightclub's Concrete-to-Framer migration project. The project explores an AI-assisted pipeline that helps recreate Concrete CMS websites in Framer while preserving visual quality, responsive behaviour, and native editability. See the 39 - Project plan 2.0 for the wider context.

The test asked whether twelve operations are available to an external agent. It did not change the pipeline. Each check was run once, on a new throwaway project, except the first look at the free-plan project.

## 1. Assumption and hypothesis

**Why this test?** The migration agent will call Framer to create CMS items, pages, components, code, branches, and assets. The request listed twelve operations, including Server API names (`getManagedCollections`, `addItems`) and `setLocalizationData`. The decision this test supports is which of those calls the pipeline can rely on. The problem evidence is the request itself, quoted in [evidence/prompts/phase-1-parent.md](evidence/prompts/phase-1-parent.md).

**Hypothesis:** This test was conducted to investigate whether an external Cursor agent, using the Framer MCP `exec` tool, could complete all twelve operations and read the results back.

**Variable under test:** Which operation was called. The twelve operations were not one variable. They are recorded below as separate checks. No pipeline file was changed between them.

**Also changed (confounds):** Each subagent created its own project. One early project was on the free plan. The later projects were in the Fightclub workspace on the agency plan. All of the agents were Cursor Grok 4.7. No second agent product was run. Nobody published.

**Success criterion:** A check is a pass when the call returns a value that a later read confirms, or when the Framer doc and the thrown error agree that the operation is unavailable. One run cannot show that the same call works every time. The plan was one run per check.

## 2. Methodology

I opened a new Framer project and ran two scripts myself: a read of the API surface, and one CMS item. I then sent four Cursor agents the remaining checks. Each agent created its own project in workspace `4bc88d5f-2d97-4904-88ed-d58d571007a3`, called `open_project`, read the Framer docs the task named, and wrote a findings file. The prompts for those four agents were sent through the Task tool and were not copied into `evidence/prompts/`.

Tools: Framer MCP `list_projects`, `list_workspaces`, `create_project`, `open_project`, `read_docs`, `exec`, `create_upload_url`, `view_image`. No `npx @framer/agent`. `publishing.publish` and `deployToProduction` were not called.

**Baseline:** There is no earlier run of these twelve checks. Commit `a5c336e` is the repo state the agents read. Framer itself has no commit in this repo.

**Comparable?** Same MCP credential and the same model. Different projects, different sessions, and one free-plan project against four agency-plan projects. No manual edits in the Framer editor.

**Number of runs (required):** 1 per check. A repeat was not run.

| DOT strategy | Method | Question | Application and evidence |
| --- | --- | --- | --- |
| Lab | Component test on throwaway Framer projects | Can the external agent perform each named operation and read it back? | Six probes on 2026-12-01. Findings are linked from section 3. |
| Library | Framer project docs read in the session, plus the repo's capture scripts | Do the docs already say the operation is missing or present? | I read the CMS, project API, tree API, localization, and hosting docs in the probe session. Subagents quoted the code-component, vector, analytics, and CMS-import docs in their findings. |
| Expert review | Expert validation | Do these one-run results match what a person sees in the Framer editor? | Planned. Section 7 is empty. |
| Field | Not used | | Left out. No published site and no editor session. |

**Triangulation:** Gap. The lab results and the localization doc agree that localization calls are unavailable. Nobody has reviewed the projects in the editor, so the lab results and an expert reading are not yet compared.

DOT framework: ictresearchmethods.nl.

## 3. Iterative improvement

Each check below is one probe. "Pass" means the named call returned a value that a later read confirmed, or the doc and the error agree the call is unavailable. These probes have no page sections and no viewport widths. A line that would have been a section score says that instead.

The four subagent prompts were not written to `evidence/prompts/`. The parent prompt is in [evidence/prompts/phase-1-parent.md](evidence/prompts/phase-1-parent.md).

### Parent inspection, 2026-12-01

1. **Test setup.**
   - The prompt was my own first script, after the user asked for a couple of tests to build context. It is not saved as a separate file. The user wording is in [evidence/prompts/phase-1-parent.md](evidence/prompts/phase-1-parent.md).
   - No sections and no widths. The read was the empty Home page.
   - Result: the API read returned. `getManagedCollections`, `addItems`, and `setLocalizationData` were missing. Branch creation on the free plan threw. There is no section score.
2. **What was done.** I ran this on project `7TiNSt60v6HwDoPHRgx9` in Bartosz's Workspace, on main, read only. Findings: [evidence/probe-inspection/findings.md](evidence/probe-inspection/findings.md).
3. **Screenshots.** No screenshot. The script only listed pages, capabilities, and method names.
4. **Findings and recommendations.**
   - **Finding 1.** `typeof api.getManagedCollections`, `api.addItems`, and `api.setLocalizationData` were `"undefined"`. `api.publishing.status()` returned `ready`, target `production`, staging off.
   - **Recommendation 1.** Carried out in the later probe scripts. They used `api.tree` for CMS and did not call the three names. The pipeline was not changed.
   - **Finding 2.** `api.tree.createBranch` threw `BranchingError: Branching is not included in this project’s plan`.
   - **Recommendation 2.** Carried out from the parent CMS readback onward. Those projects were created in the Fightclub workspace.

### Parent CMS readback, 2026-12-01

Scope change: this probe moved to the Fightclub workspace because recommendation 2 of the parent inspection was to leave the free plan, where `createBranch` throws.

1. **Test setup.**
   - The prompt was the second script I ran. It is described in [evidence/probe-cms/findings.md](evidence/probe-cms/findings.md). The user asked to call `getManagedCollections` and `addItems`, then read the item's id, slug, and fields.
   - No sections and no widths.
   - Result: the item id and two string fields read back. The slug read back only after a patch.
2. **What was done.** I created project `578uRJOQiTuLpyont6In` in the Fightclub workspace, branched to `probe-cms` (`a1intg3xi`), and inserted one collection item. [Branch](https://framer.com/projects/Agent-capability-probe-2026-12-01--578uRJOQiTuLpyont6In-9XlAS?branch=a1intg3xi).
3. **Screenshots.** No screenshot. The check was a CMS read, and the collection has no canvas frame.
4. **Findings and recommendations.**
   - **Finding 1.** Recommendation 1 of the parent inspection was in place for this script: the Server API names were still missing, and the item was created with `api.tree`. Collection `R9vhEkKIX`, item `j6r8RDquX`. Title `Readback note` and body `Field check` were on the item. The slug control was absent until `tree.patch` set `$control__SgXxH3zNu` to `readback-note`. The same get then returned that slug.
   - **Recommendation 1.** Still open. When a migration script needs a slug, it should write the slug control itself. Associating the slug variable with the title was not enough for the read.
   - **Finding 2.** `publishing.status()` on the branch returned target `branch` and status `ready`. `publish()` was not called.
   - **Recommendation 2.** No change needed.

### CMS, localization, and memory, 2026-12-01

1. **Test setup.**
   - The agent was told to search for the Server API names, create one item the documented way, try `setLocalizationData` once, then `store`/`load` in one session and again after a new `open_project`, and to insert 3 items and 30 items. The full prompt was not saved.
   - No sections and no widths.
   - Result: documented CMS create and the batch inserts returned. Localization and cross-session load threw.
2. **What was done.** Cursor agent [CMS locale and memory](3dbd4be5-b16f-49a8-ab4e-9ca926fb4eb3) on project `53eOAWrDZ9TdMKJgE3Ih`, branch `o8j7sk0qo`. [Branch](https://framer.com/projects/Probe-CMS-locale-memory--53eOAWrDZ9TdMKJgE3Ih-flFPG?branch=o8j7sk0qo&node=augiA20Il). Findings: [evidence/cms-locale-memory/findings.md](evidence/cms-locale-memory/findings.md).
3. **Screenshots.** No screenshot. The checks did not draw a page.
4. **Findings and recommendations.**
   - **Finding 1.** Check 1 failed for the Server API. Recommendation 1 of the parent inspection was in place here: the names were not called. The CMS skill that the agent read does not name `getManagedCollections` or `addItems`. Both were `"undefined"`. The tree path created item `phzXGxhi0` with title `Readback note` and body `Field check`. `$control__QmyhGSTr4` was present and its value was `undefined` without a patch. Recommendation 1 of the parent CMS readback was not yet in place.
   - **Recommendation 1.** No change needed. The slug action stays recommendation 1 of the parent CMS readback.
   - **Finding 2.** Check 2 failed. The localization doc says localization cannot currently be implemented with `exec` or `api.tree`. `await api.setLocalizationData()` threw `TypeError: api.setLocalizationData is not a function`. No method for creating a locale, and no method for updating translations, showed up one level down `api`. The two operations could not be tested separately because neither exists on this API. No page text was translated. This is the same gap as recommendation 1 of the parent inspection.
   - **Recommendation 2.** No change needed.
   - **Finding 3.** Check 10 failed for memory across sessions. On session `JC3eHS`, `api.store("probe", { n: 1 })` and a later `api.load("probe")` returned `{"n":1}`. After `open_project` (session `qfR6zT`) the load threw `Error: api.load could not find key "probe". Available keys: (none).` Three inserts reported `changedNodeCount` 4. Thirty inserts reported `changedNodeCount` 31. Both batches completed with `error` null. How long each batch took was left out, because the tool result had no timing field.
   - **Recommendation 3.** Still open. Keep values the next script needs inside the script result or the project tree. `api.store` did not survive a new session.

### Pages, components, selection, and code, 2026-12-01

1. **Test setup.**
   - The agent was told to rename a page path, convert a frame to a component, flatten the instance, make one library component local, record `user-selection`, and create a code component plus an override. The full prompt was not saved.
   - No sections and no widths. One page, `/probe-renamed`, on a 1200px desktop frame.
   - Result: the path, the component, the flatten, the local library component, and the override attribute read back. The canvas selection stayed empty. Pass for those reads. The selection check did not receive a selected layer.
2. **What was done.** Cursor agent [Pages code and selection](54e60596-a6c5-4aae-96d7-8dd81fe07328) on project `aCIXmh8e3WyRABScUjpJ`, branch `z32lir2j4` (`smooth-grain`). [Branch](https://framer.com/projects/Probe-pages-code-selection--aCIXmh8e3WyRABScUjpJ-asIaS?branch=z32lir2j4&node=augiA20Il). Findings: [evidence/pages-code-selection/findings.md](evidence/pages-code-selection/findings.md).
3. **Screenshots.** The page screenshot shows the flattened beige frame, the black probe frame, and the accordion that came from the library component. There is no live site to put beside it. Nobody had this page open in the editor, so the right-hand cell is empty.

| The beige frame, the black frame, and the accordion rows are the layers the script created. | |
| --- | --- |
| ![Probe page](evidence/pages-code-selection/probe-page.jpg) | No editor or live capture. The script never opened the Framer UI. |

4. **Findings and recommendations.**
   - **Finding 1.** Page `UCR7eyX_O` read `/probe-start`, then `/probe-renamed` after the patch. `createComponentFromFrame` returned component `rp4plCR5v` and instance `Bc1bZCLlS`. `flattenComponentInstance` returned frame `CIboYYkx7`, and the instance was gone from the serialize. `api.workspace.components.list()` returned four entries. The first, Accordion - Framer, was installed, and `makeExternalComponentLocal` with `replaceAll: false` returned local component `H4GmKCLVK`. A later read of instance `abBFBHRWZ` pointed at that local id.
   - **Recommendation 1.** No change needed for these four tree calls, on this one run.
   - **Finding 2.** Both `open_project` results had `canvas: []`. The scope stayed Home `augiA20Il`, including after the probe page existed. No `api` or `api.tree` method name contained `select`. Inside `exec`, `typeof selection` was `"undefined"`. The fill of frame `eTo_AP8sP` changed from `#111111` to `#E10600` only because the script passed the id.
   - **Recommendation 2.** Still open. Pass node ids in the prompt. Do not expect the Framer canvas selection to arrive in `exec`.
   - **Finding 3.** `ProbeLabel.tsx` (`codeFile/PYcXTF3:default`, type `component`) and `withProbeBehavior.tsx` (`codeFile/Ai2ytYq:withProbeBehavior`, type `override`) were created and `files.read` returned the source. The code-components doc, as quoted in the findings, tells the agent to attach the override id with `codeOverride`. The patch on `eTo_AP8sP` did not throw, and a later read still showed `codeOverride` `codeFile/Ai2ytYq:withProbeBehavior`. The request said Framer documents override assignment as unsupported for external agents. The quoted skill text says the opposite, and the attribute read back. I did not re-read that skill in this session. Nobody looked at the override in the editor.
   - **Recommendation 3.** Still open. Repeat the override on one frame and look at it in the Framer UI before the pipeline trusts `codeOverride`.
   - **Finding 4.** One exec returned `exec needs the session handle open_project returned. Call open_project first, then call exec again with it.` The retry used a new session. Two later exec calls failed the same way because the session argument was missing. Those calls did not change the project.
   - **Recommendation 4.** Still open. Every `exec` needs the current session handle.

### Branches, publishing, and recovery, 2026-12-01

Scope change: the user asked for this check on each agent, and for the approval prompt before publishing. This session only has the Framer MCP, so one agent interface was available. `publish()` was not called, because the component-test skill says not to publish a Framer site.

1. **Test setup.**
   - The agent was told to create, switch, inspect, and merge a branch, to call `publishing.status()` and not `publish()`, to look for undo, to delete a page it had just created, and to export one vector as SVG. The full prompt was not saved. The user asked to test this for each agent and to check approval prompts before publishing. This run had one agent interface.
   - No sections and no widths.
   - Result: one clean create, switch, inspect, and merge returned. `publish()` was not called, so no approval prompt appeared. Undo is missing. The page delete and a later `toSVG` returned.
2. **What was done.** Cursor agent [Branches publish and recovery](26e6aeca-ee8b-4d15-a5ea-5727780006c5) on project `Gf8j2ghzte90Umk7puWr`. The completed branch was `uu5gucfnl` (`crisp-prism`). Findings: [evidence/branches-recovery/findings.md](evidence/branches-recovery/findings.md).
3. **Screenshots.** No screenshot. The checks were branch metadata, a page delete, and an SVG string.
4. **Findings and recommendations.**
   - **Finding 1.** Two early scripts aborted with `Assertion Error Updates may have partially applied` and `Assertion Error`. Branch `d3t16wgji` (`lucid-cove`) then disappeared. `getBranchChanges("d3t16wgji")` threw `Branch not found: d3t16wgji`. Branch `ub8lqeb5r` (`amber-horizon`) was left behind with `changes: []`. `deleteBranch` was not called.
   - **Recommendation 1.** Still open. Keep branch scripts short. A long script here aborted after a partial write. Cleanup of the leftover branch `amber-horizon` is left out. `deleteBranch` was not called.
   - **Finding 2.** A later script created `uu5gucfnl` (`crisp-prism`), switched to it, and inserted frame `WmIYr6K56`. `getBranchChanges()` listed one page change on Home `augiA20Il`. `publishing.status()` matched finding 2 of the parent CMS readback: `ready`, target `branch`. New in this run: `urls` was `{ "production": "" }`, with errors `[]` and warnings `[]`, and there was no `branch` preview URL. Recommendation 2 of the parent CMS readback was "No change needed" for the status read. `switchBranch("main")` and `mergeBranch("uu5gucfnl")` returned `main`. The frame was still on Home afterwards. The next `getBranchChanges("uu5gucfnl")` threw `Branch not found: uu5gucfnl`. No tool result contained an approval prompt. The publishing doc says publish "Resolves only on success."
   - **Recommendation 2.** Still open. A preview URL and a publish approval prompt still need a run that is allowed to call `publish()` on a throwaway project. This run refused that call.
   - **Finding 3.** 121 method names were collected. None matched `/undo/i`. Page `kMQnOTcn6` at `/probe-delete` was read, removed, and `tree.get` returned `null`. Home `augiA20Il` remained. That page script did not call `createBranch`, and the tool still reported a switch to a new branch `u3mz7fzsq` (`airy-foil`). The first `toSVG` calls threw `Node … doesn't exist` in the same script as the insert. A later script returned `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none"><path d="M 4 4 L 20 4 L 20 20 L 4 20 Z" fill="#111111"></path></svg>`. The hosting doc, quoted in the findings, says proxies, custom headers, static files, and invites cannot be done from these tools. `tree.root.metadata` was read and not written. Its keys were `appleTouchIcon`, `description`, `favicon`, `faviconDark`, `googleAnalyticsTrackingId`, `preserveQueryParams`, `reducedMotion`, `socialImage`, `title`.
   - **Recommendation 3.** Still open. This only changes the order of steps: call `toSVG` in a later script than the insert. No other fix was tried. Do not plan on an undo call.
   - **Recommendation 4.** The unexpected switch to `airy-foil` is left out. The hosting limits (proxies, custom headers, static files, invites) are left out. The hosting doc already says those calls are unavailable, and this test did not try them.

### Assets, inspection, external access, and recreation, 2026-12-01

Scope change: the representative page is example.com, not a Concrete page. I sent that URL so this agent would not open a client project.

1. **Test setup.**
   - The agent was told to upload one PNG, read Inter, insert two JSON rows, inspect the tree, query analytics without publishing, screenshot `https://example.com`, add a redirect, and rebuild a heading and paragraph from that screenshot. The full prompt was not saved. A representative Concrete page was not used. I sent example.com so the agent would not open a client project.
   - No section grid. The built page is one card on the Home desktop frame.
   - Result: the upload, font read, JSON rows, measurements, analytics query, fetch, and redirect read back. The rebuilt card does not match the example.com screenshot. Pass for the API reads. Fail for visual match.
2. **What was done.** Cursor agent [Assets inspection and recreate](4fa0c415-2d20-4c66-805e-953c4044e5c6) on project `AhnYQ2c0loIDKx9q3Gvh`, branch `t9hbu6ce9`. [Branch](https://framer.com/projects/Probe-assets-inspection--AhnYQ2c0loIDKx9q3Gvh-1JMJe?branch=t9hbu6ce9). Findings: [evidence/assets-inspection/findings.md](evidence/assets-inspection/findings.md). I looked at both screenshots.
3. **Screenshots.**

| The Framer card is a left-aligned heading and one short paragraph. example.com is centered, with an icon, more sentences, translations, and a link. | |
| --- | --- |
| ![Framer card](evidence/assets-inspection/example-card.jpg) | ![example.com](evidence/assets-inspection/example-com.jpg) |

4. **Findings and recommendations.**
   - **Finding 1.** PUT of the 8×8 PNG returned HTTP 201 and `https://framerusercontent.com/images/FYnAvL3sdWjF7qC66w0RlyErkM.png`. Frame `yYvCX5_cu` still had `data:framer/asset-reference,FYnAvL3sdWjF7qC66w0RlyErkM.png?originalFilename=probe.png&width=8&height=8` as its fill. `api.fonts.get("Inter")` returned weights 100 through 900, styles normal and italic. The docs the agent read do not name a custom font upload. Two JSON rows were inserted into collection `HEo85luj9` after the client parsed `rows.json`. The findings record slugs `probe-row-one` and `probe-row-two`. They do not say whether the slug control was patched. Recommendation 1 of the parent CMS readback was not yet in place. No binary CSV or JSON attachment API was called. `view_image` allows at most 10 URLs. Eleven images were not uploaded, so the limit was read from the tool schema and not exercised.
   - **Recommendation 1.** Still open. Try an 11th image only if a later test needs the limit itself. Custom fonts need a documented upload method before the pipeline can send them. The slug action remains recommendation 1 of the parent CMS readback.
   - **Finding 2.** Home's page rect was still `{ width: 0, height: 0 }`. Desktop `WQLkyLRf1` measured 1200 by 483. The image frame measured 80 by 80. `components.list()` returned no project canvas or code components. Text style `OkSM5_DjY` and color style `ovnLiEmMo` were created and read. Analytics, after the analytics guide was read, returned `[{ "pageviews": 0 }]` with no error. The site was not published. A breakpoint patch rejected `minHeight` with `Cannot apply minHeight to breakpoint node. Apply it to a direct child section instead.`
   - **Recommendation 2.** No change needed for serialize, getRect, screenshot, styles, or the zero pageview query.
   - **Recommendation 3.** Still open. Put `minHeight` on a direct child section. The breakpoint rejected it. When the page rect is 0 by 0, measure a frame.
   - **Finding 3.** `api.screenshot("https://example.com")` returned an image. `fetch("https://example.com")` inside exec returned HTTP 200. Redirect `A2I2DnjqS` read back `from` `/old-probe` and `to` `/new-probe`. No private URL was fetched. The repo's capture path is `npm run extract:generic`, which `scripts/generic-extractor/cli.ts` line 52 implements as `page.goto(url, { waitUntil: "load", timeout: 60_000 })`. I read that line. The agent also cited `.cursor/SKILLS/COLLECTOR.md` and `.cursor/SKILLS/ORCHESTRATION.md`. I did not re-read those two files for this report. No Concrete API was called.
   - **Recommendation 4.** Still open. A private or authorized source, and a Concrete collection payload, were not part of this run.
   - **Finding 4.** The card is a `FrameNode` and two `RichTextNode`s. The heading is "Example Domain". The paragraph is one shortened sentence. The example.com image I looked at is centered, gray, with a book icon, a longer English paragraph, several translations, and a "Learn more" link. The text is readable. The layout was not reproduced. `project.canvas` was empty. All of the writing was this agent through the MCP.
   - **Recommendation 5.** Still open. Run the same comparison on one captured Concrete section, with the live crop and the Framer crop at the same width.

### Other changes before the next run

None in the pipeline. The new Framer projects remain in the Fightclub workspace and in Bartosz's Workspace.

Open at the end of this run:

- Recommendation 1 of the parent CMS readback (write the slug control). Still open.
- Recommendation 3 of the CMS, localization, and memory test (`api.store` does not survive a new session). Still open.
- Recommendations 2, 3, and 4 of the pages test (pass node ids, check the override in the editor, send the session handle). Still open.
- Recommendations 1, 2, and 3 of the branches test (short branch scripts, a publish run, `toSVG` in a later script). Still open. Recommendation 4 of that test left the `airy-foil` switch and the hosting limits out.
- Recommendations 1, 3, 4, and 5 of the assets test (font upload and the image cap, `minHeight` on a child, a private source, a Concrete section). Still open.

Recommendation 1 of the parent inspection and recommendation 2 of the parent inspection were carried out in the later probes. Recommendation 2 of the parent CMS readback and recommendation 2 of the CMS, localization, and memory test needed no further change. Recommendation 1 of the pages test and recommendation 2 of the assets test needed no further change.

## 4. Limitations

Each check ran once. A second run could fail where this one returned.

`publish()` was not called, so the approval prompt and the branch preview URL were not observed. `publishing.status()` on a branch returned an empty production URL.

Canvas selection was empty because nobody selected a layer in the Framer editor. The test shows what `open_project` and `exec` receive in that case.

Override assignment read back as an attribute. It was not confirmed in the editor. The request's note that assignment is unsupported, and the skill quote in the findings, were not reconciled by a second reading of the skill in this session.

The ten-image limit was taken from the `view_image` schema (`maxItems` 10). No eleventh image was sent.

Localization, undo, custom font upload, and the Server API methods were missing on this credential. A different Framer plan or a plugin token might expose them. This run did not try another credential.

The recreation used example.com, not a Concrete page. Visual quality on a client page is untested. Only Cursor through the Framer MCP was run.

Cross-session memory failed once. Same-session `store`/`load` worked once.

The page-delete script reported an unexpected branch switch to `airy-foil` even though the script did not call `createBranch`. I cannot tell from the findings why the tool did that.

Subagent prompts were not saved as files.

## 5. Recommendations

| Priority | Finding and evidence | Next change or test | Success measure |
| --- | --- | --- | --- |
| Must | Server API names are missing. [CMS findings](evidence/cms-locale-memory/findings.md) | Call `tree.insert` and `tree.var` for collections. Write the slug control in the same script. | A read returns the id, the slug string, and the field strings without a follow-up patch. |
| Must | `setLocalizationData` is not a function. Same file. | Keep locales out of the agent scripts until Framer documents a call. | A documented method returns a locale id, then a second call changes one translation. |
| Must | `api.load` lost the key in a new session. Same file. | Pass data through the project tree or the script result. | A new `open_project` can read the value from the tree. |
| Should | Free-plan `createBranch` throws. [Inspection](evidence/probe-inspection/findings.md) | Create probe and migration projects in the Fightclub workspace. | `createBranch` returns an id. |
| Should | `user-selection.canvas` stayed `[]`. [Pages findings](evidence/pages-code-selection/findings.md) | Put the node id in the prompt. | The script changes the named id, and the selection block is quoted either way. |
| Should | Branch preview URL and publish approval were not observed. [Branches findings](evidence/branches-recovery/findings.md) | On a throwaway project, call `publish()` once and stop if a prompt appears. | The prompt text, or the published branch URL, is in the evidence. |
| Could | The example.com card does not match the screenshot. [Assets findings](evidence/assets-inspection/findings.md) | Repeat on one captured Concrete section. | The Framer crop and the live crop at the same width show the same blocks. |
| Could | `codeOverride` read back, and the editor was not opened. [Pages findings](evidence/pages-code-selection/findings.md) | Open the frame in Framer and record whether the override is attached. | A screenshot of the override field, or a note that it is empty. |

## 6. Conclusion

The hypothesis is not supported. An external Cursor agent completed some of the twelve operations once, and several of the named calls are not on this API.

The tree CMS path, page path edits, component create and flatten, making one library component local, code file creation, an override attribute, branch create/switch/merge, page removal, SVG export, image upload, Inter, JSON rows parsed in the client, measurements, a zero pageview query, a public fetch, and a redirect all returned values that a later read confirmed. `getManagedCollections`, `addItems`, and `setLocalizationData` are not functions. Localization cannot be split into create and update because neither call exists. `api.store` lasted for one session. No undo method was found. Canvas selection was empty. The example.com recreation is editable text and does not match the page. Publishing was not attempted, so the approval prompt is untested.

The strongest limit is the single run, and the unpublished, unopened editor.

## 7. Expert validation

**Expert / role / date:** To be completed by the expert

**Relevant learning outcome(s):** To be completed by the expert

**Feedback and evidence:** To be completed by the expert

**Suggested improvement:** To be completed by the expert

## Appendix: References

Framer, project docs returned by `open_project` and `read_docs` on 2026-12-01. I read these in the probe session:

- CMS and Lists, `references/project/cms/part-1.md`. Supports the tree collection steps in section 3.
- Script Project APIs, `references/script/project-apis/part-1.md`. Supports `publishing.status`, `store`, `load`, and the absence of the Server API names from the typed API.
- Script Tree API, `references/script/tree-api/part-1.md`. Supports `createBranch`, `createComponentFromFrame`, `flattenComponentInstance`, `makeExternalComponentLocal`, `getRect`, and `toSVG`.
- Localization, `references/project/localization/part-1.md`. The doc says localization cannot currently be implemented with `exec` or `api.tree`. Quoted in [evidence/cms-locale-memory/findings.md](evidence/cms-locale-memory/findings.md).
- Hosting and Site Features, `references/project/hosting/part-1.md`. Supports redirects, and the statement that proxies, custom headers, static files, and invites are not available.

Quoted by a subagent, and not re-read by me for this report:

- `skills/code-components/part-1.md` and `references/project/components/part-1.md`, quoted in [evidence/pages-code-selection/findings.md](evidence/pages-code-selection/findings.md).
- `skills/vectors/part-1.md`, cited in [evidence/branches-recovery/findings.md](evidence/branches-recovery/findings.md).
- `guides/Analytics/part-1.md` and `skills/cms-import`, cited in [evidence/assets-inspection/findings.md](evidence/assets-inspection/findings.md).

Repo:

- `scripts/generic-extractor/cli.ts` line 52, `page.goto(url, { waitUntil: "load", timeout: 60_000 })`. I read that line. It supports the capture description in section 3.

ICT Research Methods, DOT framework, https://ictresearchmethods.nl. Supports the method table in section 2.

The four Task prompts are missing as files. The parent note is [evidence/prompts/phase-1-parent.md](evidence/prompts/phase-1-parent.md).
