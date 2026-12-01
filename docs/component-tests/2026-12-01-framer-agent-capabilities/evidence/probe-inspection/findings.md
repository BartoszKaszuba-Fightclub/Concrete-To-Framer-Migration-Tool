# Probe: project inspection

Date: 2026-12-01. Agent: Cursor Grok 4.7, via the Framer MCP `exec` tool.

Project: "Agent capability probe 2026-12-01" in Bartosz's Workspace (free plan), id `7TiNSt60v6HwDoPHRgx9`. Session started on main. This project was only read.

## What the script saw

- Project title: Agent capability probe 2026-12-01. Active branch: main, joined.
- One page: Home `augiA20Il`, path `/`, one child frame Desktop `WQLkyLRf1`.
- `getRect` on Home returned `{ x: 0, y: 0, width: 0, height: 0 }`.
- Collections: 0. Components: 0.
- `api.getCapabilities()`: canPublish, canEdit, canUseConnectors, canManageCodeFiles, canSearch, canEnrich, all true.
- `api.publishing.status()`: status `ready`, target `production`, stagingEnabled false, 0 errors, 0 warnings.
- `typeof api.getManagedCollections`, `api.addItems`, and `api.setLocalizationData` were all `"undefined"`.
- Top-level `api` keys included the documented groups plus `analyze`, `apps`, `comments`, `connectors`, `extractDesignPatterns`, `getFontDefinition`, `members`, `replaceText`, `search`, `serialize`, `serializeNodes`, `ui`, and `updateProject`.

## Branching on the free plan

A later script called `api.tree.createBranch({ title: "probe-cms" })` on this same project. It threw `BranchingError: Branching is not included in this project’s plan` at line 1. No nodes changed.
