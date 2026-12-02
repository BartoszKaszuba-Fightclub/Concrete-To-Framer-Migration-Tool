# Probe: pages, code, selection

Date: 2026-12-01. Agent: Cursor Grok 4.7, via the Framer MCP. No `npx @framer/agent`. `publishing.publish`, `deployToProduction`, and `members.add` were not called.

## Verdicts

- Check 3, pages and components: pass
- Check 5, selection and canvas: pass
- Check 6, code: pass

## Project

- Title: Probe pages code selection
- Project id: `aCIXmh8e3WyRABScUjpJ`
- Create URL: https://framer.com/projects/aCIXmh8e3WyRABScUjpJ
- Workspace id: `4bc88d5f-2d97-4904-88ed-d58d571007a3`
- Branch id: `z32lir2j4`
- Branch title: `smooth-grain` (returned by `createBranch` with no title argument)
- Branch URL from the create/switch tool result: https://framer.com/projects/Probe-pages-code-selection--aCIXmh8e3WyRABScUjpJ-asIaS?branch=z32lir2j4&node=augiA20Il
- `createBranch` then `switchBranch` ran before the first node write. Active branch after the switch: `z32lir2j4`, base `main`, joined true.

## Check 3

Web page `UCR7eyX_O`, name `Probe start`.

- Path immediately after insert: `/probe-start`
- Path after `tree.patch` of `path`: `/probe-renamed`
- A later read of the same page still returned `/probe-renamed`

Desktop breakpoint `dCDtQ_1Md`, width copied from the Home desktop frame (`1200px`).

Frame turned into a component:

- `tree.createComponentFromFrame` returned `rp4plCR5v`
- `tree.get` of that id: type `ComponentNode`, name `Probe from frame`, still present after flatten
- Before flatten, the page serialize contained one `ComponentInstanceNode`: id `Bc1bZCLlS`, `component` `rp4plCR5v`
- `tree.flattenComponentInstance("Bc1bZCLlS")` returned `CIboYYkx7`
- After flatten, the page serialize contained no `ComponentInstanceNode` for that component. `CIboYYkx7` is a `FrameNode` named `Probe from frame`, fill `#c4b8a8`
- The temporary insert id `probe-source` was renamed to `LL8_kgSrZ` before the component replace

`api.workspace.components.list()` returned 4 entries, so a library component was installed. It was not invented.

1. id `module:FHyZPLsu2ceNbzqjaR9G/yH4dEvzMfllz4YtlCPgu/mw48SJdMg.js:default`, displayName `Accordion - Framer`, path `""`
2. id `module:uD41Mr21UKfG6kCQ5XJx/Vk59BV7FtRQa51EU8s1K/twxOXQC3a.js:default`, displayName `ButtonThemeSelector`, path `""`
3. id `module:QTI6sY33LhZz4MHI0MkL/PvBGW23fs7YnU15is8g7/WxhuokcFW.js:default`, displayName `Hero`, path `""`
4. id `module:nsdUdEXWwE07BcDoFUs3/GMR0nQ9LTZGsWohO9079/a50EZUWdB.js:default`, displayName `TwM - Blank`, path `""`

The first entry was passed to `tree.installComponent`. The returned installed id was the same module id. Instance `abBFBHRWZ` (name `Probe library instance`) was inserted with that component id. `tree.makeExternalComponentLocal(instance, { replaceAll: false })` returned `H4GmKCLVK`. `tree.get` of that id: type `ComponentNode`, name `Accordion - Framer`. A later read of instance `abBFBHRWZ` still found that node id, now with `component` `H4GmKCLVK`.

Screenshot of page `UCR7eyX_O`, taken in the same program, before the later fill change:

https://framerusercontent.com/screenshots/on-demand/5849b41e-0bc3-4efa-bb01-1e88ceaf4602.jpg

Downloaded to `probe-page.jpg` in this folder. `file` reported JPEG, 1200x850, 30715 bytes. The image shows a beige rectangle, a black rectangle, and an accordion (High-impact landing pages, Corporate/SME websites, B2B lead generation platforms, E-commerce).

## Check 5

First `open_project` of `aCIXmh8e3WyRABScUjpJ` (session `0MSTFw`, branch context `main`), raw user-selection:

```
<user-selection> {"codeFile":null,"canvas":[],"cms":{"collection":null,"table":null,"arrayTable":null,"overlay":null},"analytics":null} </user-selection>
```

Frame `eTo_AP8sP`, name `Probe target`, created with fill `#111111`. The code-file program, which ran before the fill program, read that fill back as `#111111`.

A later exec called only `tree.patch("eTo_AP8sP", { fill: "#E10600" })`. The tool result included `changedNodeCount: 2`. In that same exec, `fillBefore` and `fillAfter` were both `#E10600`, because `tree.get` returned a live node that the patch then updated. A following read-only exec returned:

- id `eTo_AP8sP`, name `Probe target`, type `FrameNode`
- fill `#E10600`
- width `240px`, height `120px`
- `codeOverride` `codeFile/Ai2ytYq:withProbeBehavior` (set by the earlier code program, unchanged by the fill patch)

Page nodes on that read: Home was not the probe page. Probe page children were Desktop `#ffffff`, flattened frame `CIboYYkx7` `#c4b8a8`, Probe target `#E10600`, library instance `abBFBHRWZ` with component `H4GmKCLVK`.

`open_project` again after that read, project `aCIXmh8e3WyRABScUjpJ`, branch `z32lir2j4` (session `EYAid0`). Raw user-selection:

```
<user-selection> {"codeFile":null,"canvas":[],"cms":{"collection":null,"table":null,"arrayTable":null,"overlay":null},"analytics":null} </user-selection>
```

The same empty selection was also returned by the session reopen (`oLuAQ0`) that happened before the page write. On every open in this run, the scope block was:

```
{"scope":{"id":"augiA20Il","type":"WebPageNode","context":"This is the page or component the user is currently viewing. Treat references like \"here\", \"this page\", and \"current page\" as this scope unless the user clearly points elsewhere."}}
```

`augiA20Il` is the original Home page, path `/`. The probe page was not the scope.

Methods whose names contain `select`, collected with `Object.getOwnPropertyNames` up the prototype chain:

- `api`: none
- `api.tree`: none
- each direct property of `api` (including `tree`, `files`, `ui`, `components`, `workspace`): none

This was collected twice, once on the branch-creation exec and once on the code-file exec. Both returned empty lists.

What the script receives: the exec program runs with `api` in scope. `typeof selection` in that program was `"undefined"`. The program result did not include a canvas selection, a selected node id, or the `<user-selection>` block. Those fields appeared only in the `open_project` tool result, and the canvas array there stayed `[]` after the frame was created and its fill was patched.

## Check 6

`skills/code-components/part-1.md` is the whole skill (one part). It says to create the file with `api.files.create` and to apply the returned override id:

> Create the file with `const { components } = await api.files.create(path, content)`. Use the returned `components` entry directly to apply its override ID; do not poll `api.components.list()` or rewrite a clean export merely to make it appear in the catalog.

> Author and consume code alongside its corresponding tree phase. In one script call: create or locate the target canvas structure, call `api.files.create`, `api.files.write`, or `api.files.applyPatch`, inspect its diagnostics and returned exports, and immediately attach the returned override ID or insert the returned component ID.

`references/project/components/part-1.md` says:

> Apply code overrides with `codeOverride`.

```js
tree.patch("<node-id>", { codeOverride: "<override-id>" });
```

Neither of those docs, as read in this run, says that override assignment is unsupported for external agents. The one patch below did not throw, so no second assignment attempt was made.

`api.files.create("ProbeLabel.tsx", ...)` returned diagnostics `[]` and:

- id `codeFile/PYcXTF3:default`
- displayName `ProbeLabel`
- type `component`

`api.files.create("withProbeBehavior.tsx", ...)` returned diagnostics `[]` and:

- id `codeFile/Ai2ytYq:withProbeBehavior`
- displayName `withProbeBehavior`
- type `override`

`api.files.read` of both paths returned the source that had just been written, including the default export `ProbeLabel` and the named export `withProbeBehavior`.

`tree.patch("eTo_AP8sP", { codeOverride: "codeFile/Ai2ytYq:withProbeBehavior" })` returned the frame with `codeOverride` set to that id and fill still `#111111`. The later fill read still showed that same `codeOverride`.

## Errors

Session `0MSTFw` accepted the branch exec. The next exec, which passed that same session, returned this and did not run the page program:

```
exec needs the session handle open_project returned. Call open_project first, then call exec again with it.
```

`open_project` with branch `z32lir2j4` then returned session `oLuAQ0`. The page program ran on that session. Two later exec calls failed with the same sentence because the session was not placed in the exec arguments. Those calls did not change the project. The code program and the fill program then ran on `oLuAQ0`.

`read_docs` of `skills/code-components/part-2.md` returned:

```
Skill: code-components has 1 part, so skills/code-components/part-2.md does not exist. Read skills/code-components/part-1.md with read_docs again.
```

`part-1.md` had already been read through its end marker.

No other thrown errors. Library list, install, `makeExternalComponentLocal`, `createComponentFromFrame`, `flattenComponentInstance`, `files.create`, `files.read`, and the `codeOverride` patch all returned values.
