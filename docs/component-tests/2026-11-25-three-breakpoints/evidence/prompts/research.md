# Prompt

Research on replica layers. Brief given to the Sonnet agent on 2026-11-27 at 09:32.

```text
Research task. Answer two questions about Framer, with sources.

Context: our tool builds a page at 1200px as a Framer component (the "primary"). For 810 and 390 it creates a "replica" (a variant created with the Framer MCP/API `createVariant` with a CSS width like "810px") and patches its layers with `tree.patch` using compound ids (replica id + primary layer id). We observed in earlier runs that a replica cannot insert, remove or reparent layers, so a layer that exists only at a narrow width (for example a mobile menu icon) or a layer that must move (a hero photo that is outside the visible frame) cannot be done in a replica. We only inferred the reason: the replica seems to store overrides keyed by primary layer ids, so a layer with no primary id has nothing to attach to. That is NOT confirmed.

Questions:
1. Why can a Framer variant/replica not have extra, missing or moved layers compared to its primary? Is this a documented Framer rule, an API limit only, or a limit of the UI as well? Confirm or correct our inference.
2. What is the best way to get layers that differ per breakpoint? Evaluate: (a) a layer in the primary that is hidden at one width and visible at another (visibility / `visible: false` / opacity or display per replica), (b) separate components per breakpoint swapped by variant, (c) Framer "breakpoint" variants on a page or on a frame (as opposed to component variants), (d) component variants with different layer trees (does Framer allow that in the UI variants of a component, and does the API?), (e) anything else you find. For each: does it work through the Framer MCP/API, what are the limits, and what would our tool have to do.

How to research:
- Use the Framer MCP tools: first call `mcp__83318351-0acb-40f5-a9a9-0dc75cf28fe9__read_docs` (read its schema first; it lists docs). Read the docs on components, variants, replicas, breakpoints, the tree/patch API, node visibility. Also use WebSearch and WebFetch for Framer docs and Framer University / community posts.
- You may do READ-ONLY checks in Framer: project id B64kxxljgwceYGrBUPBt, branch id `zy4twb3k1` (name fix-test-10-04). Use `open_project` with `projectId` and `branch`. Read back the branch name. Replica `uB1epytvT` of component C7G_C0V2R (primary layer A_afHX7yv) exists there. You may test small things ONLY on that branch, ONLY on that replica or on a scratch component you create on that branch. Never touch main, plush-ridge, pastel-vista, solid-fjord, any other project, or the 1200 primary. Do not open any Trekhaakcentrum project.
- `exec` takes `session` and `program`. `createVariant` needs a CSS string width.
- If you test, test one thing: can a replica set a primary layer hidden at one width and visible at another, and does `tree.patch` on the replica accept a `visible` (or equivalent) attribute? Report exactly what the API returned.

Final answer, short: for each question, the answer, confidence (documented / observed / guess), and a source URL or doc name for each claim. Then a recommended solution for our tool in 5 lines or fewer. Do not edit any files in the repo.
```
