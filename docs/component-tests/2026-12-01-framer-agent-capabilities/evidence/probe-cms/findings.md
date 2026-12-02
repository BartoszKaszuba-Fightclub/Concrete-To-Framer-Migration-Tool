# Probe: CMS readback

Date: 2026-12-01. Agent: Cursor Grok 4.7, via the Framer MCP `exec` tool.

Project: "Agent capability probe 2026-12-01" in the Fightclub workspace (agency plan), id `578uRJOQiTuLpyont6In`.

https://framer.com/projects/Agent-capability-probe-2026-12-01--578uRJOQiTuLpyont6In-9XlAS?branch=a1intg3xi

## Branch

`createBranch({ title: "probe-cms" })` then `switchBranch` succeeded. Active branch id `a1intg3xi`, title `probe-cms`, baseId `main`, joined true. `publishing.status()` then reported target `branch`, status `ready`. `publish()` was not called.

## Collection and item

Created collection `R9vhEkKIX` "Probe notes" with variables:

- Title `ETrw9U4Wr`, type string
- Slug `SgXxH3zNu`, type slug, associatedStringVariable `ETrw9U4Wr`
- Body `L_Cr9jCjF`, type string

Inserted item `j6r8RDquX` with Title "Readback note" and Body "Field check". The temporary ids `probe-notes` and `first-note` were renamed to those system ids.

## Readback

`tree.get("j6r8RDquX")` returned id `j6r8RDquX`, Title "Readback note", Body "Field check". The slug control was absent. Every own key was id, class, type, ground, parent, scope `contentManagement`, name null, visible false, and the two string controls.

A follow-up `tree.patch` set `$control__SgXxH3zNu` to `readback-note`. The same get then returned that slug, and the title and body were unchanged.

`getManagedCollections` and `addItems` were still undefined on `api`.

## Other api groups

Enumerable keys: `ui` show and state; `members` add and list; `apps` slack and web; `connectors` get and list; `comments` list and resolve. `updateProject` had no enumerable keys.
