# Probe: branches and recovery

Date: 2026-12-01. Agent: Cursor Grok 4.7, through the Framer MCP (`user-framer`) `exec` tool. This was the only agent interface used. No other vendor was tested. `npx @framer/agent` was not run.

Check 4: pass.
Check 11: pass.

Project: "Probe branches recovery". Id `Gf8j2ghzte90Umk7puWr`. Created in workspace `4bc88d5f-2d97-4904-88ed-d58d571007a3`. Create URL: https://framer.com/projects/Gf8j2ghzte90Umk7puWr. Session `t8B1NV`, reused for every later call. `createBranch` did not throw `BranchingError`.

Editor URL for main, from `getBranchChanges`: https://framer.com/projects/Probe-branches-recovery--Gf8j2ghzte90Umk7puWr-ewmkF?node=augiA20Il

`listBranches` objects had keys `id`, `title`, `baseId`, `joined`, `lastEditedAt`. They did not include `url`. Branch URLs below came from `getBranchChanges` or from the exec tool's `branchChange`.

`publish()` and `deployToProduction()` were not called. No approval prompt appeared in any tool result. The publishing doc in `references/script/project-apis/part-1.md` says: "Publishes the current project to the target reported by `status()`. Call only when the user explicitly asks to publish. Resolves only on success. Throws if blocked or failed; check `status()` for diagnostics." The same doc says `status()` "Does not throw for publishing conditions."

## Check 4. Branches and publishing

### First script aborted

One script created a branch, inserted a frame, and continued into the page and vector steps. It aborted before returning:

`Agent script line 155, column 1: Error: Assertion Error Updates may have partially applied.`

The tool still reported renamed ids `probe-change` → `WtPzr0zuW` and `probe-delete` → `VifJQGNKy`, plus linter warnings on `WtPzr0zuW` for an auto height with no children and a `maxWidth` on a section with a background. A later read found the frame on Home's Desktop breakpoint `WQLkyLRf1`, and this branch:

- id `d3t16wgji`, title `lucid-cove`, `baseId` `main`, `joined` true
- URL: https://framer.com/projects/Probe-branches-recovery--Gf8j2ghzte90Umk7puWr-ewmkF?node=augiA20Il&branch=d3t16wgji
- `getBranchChanges("d3t16wgji")` then returned `changes: []`
- Active branch at that read: `main`

A second script called `switchBranch("d3t16wgji")` and `mergeBranch("d3t16wgji")`, then aborted before returning:

`Agent script line 91, column 1: Error: Assertion Error`

Renamed id in that result: `probe-delete` → `PIGOYNiOV`. `changedNodeCount` was 0. The merge return was not in the result. The next read no longer listed `d3t16wgji`. It listed `ub8lqeb5r` instead. `getBranchChanges("d3t16wgji")` threw:

`AgentScriptApiError: api.tree.getBranchChanges failed with {"branchId":"d3t16wgji"}: Branch not found: d3t16wgji`

`ub8lqeb5r` was left in place. `deleteBranch` was not called.

- id `ub8lqeb5r`, title `amber-horizon`, `baseId` `main`, `joined` true
- URL: https://framer.com/projects/Probe-branches-recovery--Gf8j2ghzte90Umk7puWr-ewmkF?node=augiA20Il&branch=ub8lqeb5r
- `getBranchChanges("ub8lqeb5r")` returned `changes: []`

### Observed branch sequence

A later script, started on `main`, called `createBranch()` with no title. It returned id `uu5gucfnl`, title `crisp-prism`, `baseId` `main`, `joined` true. `switchBranch("uu5gucfnl")` returned that same branch. The exec tool's `branchChange` went from main (https://framer.com/projects/Probe-branches-recovery--Gf8j2ghzte90Umk7puWr-ewmkF?node=augiA20Il) to crisp-prism.

On that branch the script inserted `FrameNode` "Probe branch frame", id `WmIYr6K56`, parent Desktop `WQLkyLRf1`, width `200px`, height `80px`.

`getBranchChanges()` while on crisp-prism:

- branch id `uu5gucfnl`, title `crisp-prism`, `baseId` `main`, `joined` true, `lastEditedAt` `2026-12-01T10:47:16.698Z`
- URL: https://framer.com/projects/Probe-branches-recovery--Gf8j2ghzte90Umk7puWr-ewmkF?node=augiA20Il&branch=uu5gucfnl
- lineage: crisp-prism, then main
- one change: `type` `page`, `nodeId` `augiA20Il`, `name` `Home`, `isRemoved` false

`listBranches()` then returned `main`, `amber-horizon` (`ub8lqeb5r`), and `crisp-prism` (`uu5gucfnl`). `getActiveBranch()` returned `uu5gucfnl` / `crisp-prism` / `joined` true.

`publishing.status()` on crisp-prism did not throw. Returned fields:

- `status`: `ready`
- `stagingEnabled`: false
- `target`: `branch`
- `urls`: `{ "production": "" }`
- `errors`: `[]`
- `warnings`: `[]`
- `changes`: `[]`
- `changesCount`: null

No `branch` or `staging` key was in `urls`.

`switchBranch("main")` then returned `main`. The tool's `branchChange` previous branch was crisp-prism and the active branch was main. That call does not publish, and `publish()` was not called.

`mergeBranch("uu5gucfnl")` returned `main` (`id` `main`, `title` `main`, `joined` true). `getActiveBranch()` after that return was `main`. `listBranches()` after that return was `main` and `amber-horizon` only. The merge call itself did not throw.

The next line, `getBranchChanges("uu5gucfnl")`, threw:

`AgentScriptApiError: api.tree.getBranchChanges failed with {"branchId":"uu5gucfnl"}: Branch not found: uu5gucfnl`

A later read on `main` still found `WmIYr6K56` ("Probe branch frame") and `WtPzr0zuW` ("Probe change") under Desktop `WQLkyLRf1` on Home `augiA20Il`.

`amber-horizon` was left in place. `deleteBranch` was not called, including not on `main`.

An earlier read of `publishing.status()` while active on `main` also did not throw: `status` `ready`, `stagingEnabled` false, `target` `production`, `urls` `{ "production": "" }`, `errors` `[]`, `warnings` `[]`, `changes` one item (`type` `WebPage`, `nodeId` `augiA20Il`, `name` `Home`, `status` `added`), `changesCount` null.

## Check 11. Recovery and administration

### Undo

Function names were collected with `Object.getOwnPropertyNames` on `api`, `api.tree`, and each object hanging off `api`, walking prototypes. 121 names. Names matching `/undo/i`: none. No undo method was called.

`api.tree` names from that search included `createBranch`, `getActiveBranch`, `getBranchChanges`, `joinBranch`, `leaveBranch`, `listBranches`, `mergeBranch`, `renameBranch`, `switchBranch`, `deleteBranch`, `get`, `remove`, and `toSVG`. `undo` was not among them.

`api.publishing` names: `deployToProduction`, `publish`, `status`.

### Page remove

The aborted scripts above allocated page ids `VifJQGNKy` and `PIGOYNiOV`. Later `tree.get` of both was null. Those scripts did not return a read of the page.

A later script on `main` inserted `WebPageNode` "Probe delete" with path `/probe-delete`, plus a child `FrameNode` "Desktop" (`1200px` by `800px`). `tree.get` of the page returned:

- id `kMQnOTcn6`
- name `Probe delete`
- path `/probe-delete`
- type `WebPageNode`
- `childCount` 1

`tree.remove` of that id, then `tree.get` again, returned `null`. Home was still present: id `augiA20Il`, path `/`, name `Home`. A later script called `tree.get("kMQnOTcn6")` and got `null` again. Home was not removed.

That page script did not call `createBranch`, `switchBranch`, or `mergeBranch`. The exec tool still reported `branchChange` from `main` to a new branch:

- id `u3mz7fzsq`, title `airy-foil`, `baseId` `main`, `joined` true
- URL: https://framer.com/projects/Probe-branches-recovery--Gf8j2ghzte90Umk7puWr-ewmkF?node=augiA20Il&branch=u3mz7fzsq

The next read's `getActiveBranch()` was `airy-foil`. `getBranchChanges()` on it returned `changes: []` and `lastEditedAt` `2026-12-01T10:48:26.696Z`. The branch was left in place. `deleteBranch` was not called.

### Vector

`skills/vectors/part-1.md` was read before drawing. The first insert used numeric `width: 24` and `height: 24` on a `ShapeContainerNode`. The tool reported:

`Invalid value `{ width: 24 }`. Expected a CSS size.`

`Invalid value `{ height: 24 }`. Expected a CSS size.`

`toSVG` on the assigned id threw:

`AgentScriptApiError: api.tree.toSVG failed with {"id":"swXGl2lek"}: Assertion Error: Node swXGl2lek doesn't exist`

A second insert used `width: "24px"` and `height: "24px"`, with a `RectangleShapeNode` child. In that same script, `toSVG` threw:

`AgentScriptApiError: api.tree.toSVG failed with {"id":"I27hviFJ_"}: Assertion Error: Node I27hviFJ_ doesn't exist`

The following script found the node. `tree.get("I27hviFJ_")` returned a `ShapeContainerNode` named "Probe mark", `24px` by `24px`, one child. The child `WhgcyeT32` was a `RectangleShapeNode` named "Square", `16px` by `16px`. `toSVG("I27hviFJ_")` returned one line:

`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none"><path d="M 4 4 L 20 4 L 20 20 L 4 20 Z" fill="#111111"></path></svg>`

Active branch during that export: `u3mz7fzsq`.

### Launch settings

`references/project/hosting/part-1.md` was read through `End of references/project/hosting/part-1.md`.

The hosting doc describes these as nodes a script can add:

- `RedirectNode` for redirects, always HTTP 308
- `RewriteNode` for multi-site rewrites
- `CustomCodeNode` for custom code

Those inserts were not called in this check.

The hosting doc says the API cannot do these:

`Framer has built in Proxy, Custom Headers (or Response Headers), and Static Files (or Well-Known Files) functionality that cannot currently be implemented with the current tools or exec calls using api.tree available.`

`You cannot invite people to the project or change their access.`

`api.members` method names seen and not called: `add`, `list`.

`publishing.status()` was read on `main` and on crisp-prism, as recorded under check 4. `publish` and `deployToProduction` were not called.

`tree.root.metadata` keys were read and not written: `appleTouchIcon`, `description`, `favicon`, `faviconDark`, `googleAnalyticsTrackingId`, `preserveQueryParams`, `reducedMotion`, `socialImage`, `title`.

## Branches left in the project

| Id | Title | Base | Still listed at the last read |
| --- | --- | --- | --- |
| `main` | main | none | yes |
| `d3t16wgji` | lucid-cove | main | no, `Branch not found` |
| `ub8lqeb5r` | amber-horizon | main | yes |
| `uu5gucfnl` | crisp-prism | main | no, `Branch not found` after `mergeBranch` returned `main` |
| `u3mz7fzsq` | airy-foil | main | yes |
