# Probe: CMS, locale, memory

Date: 2026-12-01. Agent: Cursor Grok 4.7, via the Framer MCP `exec` tool.

Project title passed to `create_project`: "Probe CMS locale memory". Workspace id `4bc88d5f-2d97-4904-88ed-d58d571007a3`. Returned project id `53eOAWrDZ9TdMKJgE3Ih`. Create URL `https://framer.com/projects/53eOAWrDZ9TdMKJgE3Ih`.

First session handle from `open_project`: `JC3eHS`.

## Branch

`api.tree.createBranch({ title: "probe-cms-locale-memory" })` returned `{ id: "o8j7sk0qo", title: "probe-cms-locale-memory", baseId: "main", joined: true }`.

`api.tree.switchBranch("o8j7sk0qo")` returned the same object. No error.

Tool `branchChange.activeBranch.url`: `https://framer.com/projects/Probe-CMS-locale-memory--53eOAWrDZ9TdMKJgE3Ih-flFPG?branch=o8j7sk0qo&node=augiA20Il`

`publishing.publish` was not called.

## Check 1. CMS Server API

CMS skill read: `skills/cms/part-1.md` (one part, last part). It does not name `getManagedCollections` or `addItems`. Collection creation followed `references/project/cms/part-1.md`: `tree.insert("CollectionNode")`, `tree.var` for string, slug, and string, then `tree.insert("CollectionItemNode")` with `$control__` keys on the insert. The slug value was not passed and was not patched.

Method names on `api` and `api.tree` whose names contain managed, item, collection, or locale (own keys, enumerable keys, and prototype names):

- `api`: `toLocaleString` (function)
- `api.tree`: `toLocaleString` (function)

No other name matched. `typeof api.getManagedCollections` was `"undefined"`. `typeof api.addItems` was `"undefined"`. Neither was called, because the check was to call them only if they exist. There is no call error and no return value.

Branch methods seen on `api.tree` while looking up the branch call: `createBranch`, `deleteBranch`, `getActiveBranch`, `getBranchChanges`, `joinBranch`, `leaveBranch`, `listBranches`, `mergeBranch`, `renameBranch`, `switchBranch`. All functions.

Collection `RlCodMq0B`, name "Probe notes". Variables:

- Title `L0uGzLzFV`, type string, initialValue ""
- Slug `QmyhGSTr4`, type slug, initialValue "", associatedStringVariable `L0uGzLzFV`
- Body `U8Gy9VC71`, type string, initialValue ""

Item temporary id `first-note` was renamed to `phzXGxhi0`. Collection temporary id `probe-notes` was renamed to `RlCodMq0B`. Tool `tree.changedNodeCount` was 3. The tool result had `output.result`, `output.tree.changedNodeCount`, `output.tree.renamedIds`, and `branchChange`. No timing field was in that result.

`tree.get("phzXGxhi0")` on a later exec:

- `id` `phzXGxhi0`
- type `CollectionItemNode`
- name null
- `$control__L0uGzLzFV` typeof string, json `"Readback note"`
- `$control__U8Gy9VC71` typeof string, json `"Field check"`
- `$control__QmyhGSTr4` was an own key and was included by `Object.keys`, and its value was `undefined` (`typeof "undefined"`, `isUndefined: true`). `JSON.stringify` of that value was omitted by the tool, so the script reported the value as `<undefined>`.

The slug value did not appear without a patch. The key is present because `tree.get` enumerated the full attribute set, including `$control__id`, `$control__createdAt`, `$control__updatedAt`, `$control__previousItemId`, and `$control__nextItemId`, all of which were also `undefined`.

That readback exec reported `tree.changedNodeCount` 0. No timing field was in that result.

## Check 2. Localization

`references/project/localization/part-1.md` (one part), quoted in full:

> Framer has built in Localization functionality that cannot currently be implemented with the current tools or `exec` calls using `api.tree` available. You should not translate existing text into another language when asked to 'localize'.

No page copy was translated.

One-level search of `api` children, plus `api`, `api.ui`, `api.updateProject`, and `api.tree`, for names containing locale, localization, or translation. The only match on each object that had any match was `toLocaleString` (function), inherited from `Object`. `api.updateProject` is a function and had no match. No method named for creating a locale or updating translations was found. Those two actions were not available as separate operations in this session, and they were not available as one combined operation either.

`typeof api.setLocalizationData` was `"undefined"`. The one call `await api.setLocalizationData()` threw:

```
TypeError: api.setLocalizationData is not a function
    at eval (agent-script-cell-8.js:6:42)
    at eval (agent-script-cell-8.js:11:4)
    at https://framer.com/s/app.b599969dd8e14af58c15f6b12ef50937d6815388/agentScriptStreamingExecutionExecutorWorker.js:80:61
    at CU (https://framer.com/s/app.b599969dd8e14af58c15f6b12ef50937d6815388/agentScriptStreamingExecutionExecutorWorker.js:67:304301)
    at YU (https://framer.com/s/app.b599969dd8e14af58c15f6b12ef50937d6815388/agentScriptStreamingExecutionExecutorWorker.js:77:150)
    at $at (https://framer.com/s/app.b599969dd8e14af58c15f6b12ef50937d6815388/agentScriptStreamingExecutionExecutorWorker.js:75:42569)
    at _at (https://framer.com/s/app.b599969dd8e14af58c15f6b12ef50937d6815388/agentScriptStreamingExecutionExecutorWorker.js:75:38246)
    at https://framer.com/s/app.b599969dd8e14af58c15f6b12ef50937d6815388/agentScriptStreamingExecutionExecutorWorker.js:75:36924
```

That exec reported `tree.changedNodeCount` 0. No timing field was in that result.

`api` child types recorded in the same exec: analytics object, analyze function, apps object, automations object, comments object, components object, connectors object, controls object, extractDesignPatterns function, files object, fonts object, getCapabilities function, getFontDefinition function, getUserName function, guides object, icons object, images object, load function, members object, modules object, paginate function, publishing object, replaceText function, screenshot function, search function, serialize function, serializeNodes function, skills object, store function, tree object, ui object, updateProject function, workspace object.

## Check 10. Memory and scale

Session A is `JC3eHS`, already on branch `o8j7sk0qo`.

`await api.store("probe", { n: 1 })` did not throw. `typeof api.store` was `"function"`. The return value was `undefined` (script label `<undefined>`). `tree.changedNodeCount` was 0. No timing field was in that result.

A second exec on session A called `await api.load("probe")`. It did not throw. Return value json `{"n":1}`. `tree.changedNodeCount` was 0. No timing field was in that result.

`open_project` was called again with project id `53eOAWrDZ9TdMKJgE3Ih` and branch `o8j7sk0qo`. Session B handle `qfR6zT`. The opened context said the branch id was `o8j7sk0qo`, title `probe-cms-locale-memory`, baseId `main`, joined true. `api.tree.getActiveBranch()` in the load exec returned id `o8j7sk0qo`, title `probe-cms-locale-memory`, baseId `main`, joined true, `lastEditedAt` `2026-12-01T10:42:48.028Z`.

`await api.load("probe")` on session B threw:

```
Error: api.load could not find key "probe". Available keys: (none).
    at DG (https://app.framerstatic.com/chunk-2OS6W2C5.mjs:313:100885)
    at https://app.framerstatic.com/chunk-2OS6W2C5.mjs:313:81789
    at Z (https://app.framerstatic.com/chunk-2OS6W2C5.mjs:313:103881)
    at Object.load (https://app.framerstatic.com/chunk-2OS6W2C5.mjs:313:81668)
    at MessagePort.r (https://app.framerstatic.com/chunk-DJKIZNTN.mjs:21:3883)
    at MessagePort.r (https://app.framerstatic.com/chunk-ZN33X2PR.mjs:18:5859)
```

`tree.changedNodeCount` was 0. No timing field was in that result.

Scale used session B on the same branch. Both scripts inserted `CollectionItemNode` children of `RlCodMq0B` with `$control__L0uGzLzFV` and `$control__U8Gy9VC71` set in the insert. The slug was not patched.

Three items, one script. `requested` 3, `inserted` 3, `error` null. Ids: `jmmNfIz0f` (temp `scale3-1`), `V2tXYtdSW` (`scale3-2`), `DwHo4kloG` (`scale3-3`). Tool `tree.changedNodeCount` was 4. `renamedIds` had those three temps. No timing field was in that result.

Thirty items, a second script. `requested` 30, `inserted` 30, `error` null. Ids in insert order: `vaIa1YvZs`, `IYsreqI1k`, `zz27_shCt`, `ozjpFIqRm`, `BblDeiy1F`, `A33wfxpDU`, `lgtLRFKMK`, `hI5ie7fa1`, `jdqHzSVbR`, `l4B2722tV`, `xhUJrpKkd`, `ArM1vJDKb`, `BBDxf8qdz`, `bHmSi4Llv`, `CxgdSZdjp`, `bp21VML3L`, `xN1ehuLG_`, `SVi96f8lm`, `Zr9VVLoET`, `t0PVPh6q6`, `wHmHjIuaa`, `azOpAoXjX`, `l4_WODfth`, `tKGf60vdx`, `aT_4nLpqY`, `Rc_d33FPP`, `vShVS3j2G`, `CfWGZ75jP`, `G_O9r_xOI`, `UMJdCsB2b`. Tool `tree.changedNodeCount` was 31. `renamedIds` mapped `scale30-1` through `scale30-30` onto those ids. No timing field was in that result.

`publishing.publish` and `members.add` were not called.
