# Research: zero-height header

Date: 2026-12-23
Captures: `Database/digest/nesting/zeppelin-cat/1440/default`, `Database/digest/nesting/towmotive/1440/default`
Scope: read-only. No kit, skill, or Database edits. No recapture. No Framer.

## Recommended fix

Promote the painted fixed child. In `scripts/generic-extractor/sections.ts`, when a landmark such as `header` is skipped because its box height or width is 0, still collect fixed or sticky descendants that have a real box, and emit those descendants as overlay candidates.

Do not keep `n-000004` as the overlay root. The header box is 1440 × 0 and paints nothing. The visible bar is its child `n-000005`, 1440 × 108, `position: fixed`.

A later recapture is required before `structure.json` `sectionCandidates` will list that bar. This research did not recapture.

## Why the header hides the overlay

The zero-height header does not cover page content. `isHidden` is an extractor skip. `collectLandmarks` returns before it walks children, so the painted bar never becomes a candidate.

The user question: if the header has zero height, why does it hide anything? It hides the subtree from section collection. It does contain a layer that does something: `n-000005` and its descendants. That layer is the overlay. The empty header can be left out of `sectionCandidates`.

## Node facts: Zeppelin 1440

Source: `Database/digest/nesting/zeppelin-cat/1440/default/structure.json`.

| id | tag | box | position | display | children | notes |
|---|---|---|---|---|---|---|
| n-000003 | div | 1440 × 8599.92 at 0,0 | relative | block | n-000004, n-000031, n-000346 | page wrapper, lines 2410–2443 |
| **n-000004** | **header** | **1440 × 0 at 0,0** | **static** | **block** | **n-000005** | class `header`, traits `[]`, lines 2445–2470 |
| **n-000005** | **div** | **1440 × 108 at 0,0** | **fixed** | **block** | **n-000006, n-000018** | classes `ccm-block-top-navigation-bar navbar-sticky`, traits position + z-index, lines 2472–2502 |
| n-000006 | div | 1440 × 48 at 0,0 | static | flex | n-000007 | `navbar-top`, background, lines 2504–2532 |
| n-000007 | div | 1140 × 48 at 150,0 | static | flex | n-000008, n-000011 | container |
| n-000008 | div | 121.59 × 24.8 at 166,11.59 | static | block | n-000009 | phone |
| n-000011 | ul | 246.97 × 24 at 1027.03,12 | static | flex | n-000012, n-000014, n-000016 | top links; digest roots of cmp-021–023 |
| n-000018 | nav | 1440 × 60 at 0,48 | relative | flex | n-000019 | `navbar navbar-bg`, background, lines 2863–2894 |
| n-000019 | div | 1140 × 60 at 150,48 | static | flex | n-000020, n-000022 | container |
| n-000020 | a | 135.95 × 36 at 166,60 | static | block | n-000021 | brand |
| n-000021 | img | 135.95 × 36 at 166,60 | static | inline | none | logo |
| n-000022 | div | 99.02 × 44 at 1174.98,56 | static | flex | n-000023, n-000026 | |
| n-000023 | a | 83.02 × 44 at 1174.98,56 | static | flex | n-000024 | Contact button, role button, digest root of cmp-001, lines 3025–3060 |
| n-000026 | button | 0 × 0 | static | **none** | n-000027, n-000029 | mobile toggler, hidden at 1440, lines 3122–3154 |
| n-000031 | main | 1440 × 7613.92 at 0,0 | static | block | six sections | clip-01 root, lines 3269–3297 |

`n-000004` render: display block, visibility visible, opacity 1, position static. Height 0 is the only hide trigger.

The painted header is a child of the zero-height node: `n-000004.children` is `["n-000005"]` (line 2456). `n-000005.parentId` is `n-000004` (line 2481).

Header digests on disk: `cmp-001` root `n-000023`, `cmp-021` root `n-000012`, `cmp-022` root `n-000014`, `cmp-023` root `n-000016`. All four roots sit inside `n-000005`. There is no digest whose root is `n-000004` or `n-000005`.

## isHidden rule

`scripts/generic-extractor/sections.ts` lines 47–48:

```
function isHidden(node: DomNode): boolean {
  return node.render.display === "none" || node.render.visibility === "hidden" || node.render.visibility === "collapse" || node.box.width <= 0 || node.box.height <= 0
}
```

`collectLandmarks` lines 67–70:

```
    const node = nodes[id]
    if (!node || isHidden(node)) return
    const kind = landmarkKind(node)
```

Because `n-000004` has `box.height <= 0`, visit returns at line 69. It never calls `landmarkKind`, never pushes the header, and never walks `n-000005`.

`pinnedDescendants` lines 51–62 would have found the bar if it had been asked:

```
    if (pinned(child) && hasBox(child) && child.render.display !== "none") return void found.push(childId)
    if (isHidden(child)) return
    child.children.forEach(walk)
```

`n-000005` is fixed, has a 1440 × 108 box, and display is not none. The helper is only called after a landmark is accepted (lines 71–73):

```
    if (kind) {
      found.push(id)
      if (kind !== "overlay") found.push(...pinnedDescendants(nodes, id))
```

`n-000005` is a sibling of `main` only through the skipped header. `main` `n-000031` does not contain the bar, so `pinnedDescendants` on main cannot find it.

## sectionCandidates

Zeppelin `sectionCandidates` starts at `structure.json` line 19265. Two candidates:

- clip-01, kind `main`, root `n-000031`, box 1440 × 7613.92, position static
- clip-02, kind `footer`, root `n-000346`

`n-000004` is not in any `memberIds`. `n-000005` is not in any `memberIds`. The painted bar is not a section candidate.

Warning `section-unassigned` lists `n-000002` and `n-000004` (lines 19862–19868). `n-000002` is the skip link, 1 × 1. Coverage walk stops at unassigned `n-000004` (`sections.ts` lines 156–161), so `n-000005` is omitted from that warning list as well.

23 Dec Zeppelin baseline: overlay lost. `improvement-jobs/runs/2026-12-23-baseline-sections-zeppelin-cat-1/sections-prompt.md` has no Contact overlay. Header digests sit under Unlisted (line 80). Trace line 58: header visible on the screenshot, not a section candidate.

Current `.cursor/SKILLS/SECTIONS.md` line 18 now allows opening `nodes` for a fixed or sticky overlay check. Line 32 still assigns a digest only when its root id is inside that template’s `memberIds`. Header digest roots are in no candidate `memberIds`, so a skill-only read still cannot place those digests without a second assignment rule. The capture still does not emit the overlay candidate.

Frozen golden prompt `Database/digest/nesting/zeppelin-cat/1440/default/sections-prompt.md` lines 12–16 still has the Contact overlay at y 0 to 108. That file is the older Organisms prompt, not the 23 Dec baseline.

## Towmotive 1440: same pattern?

No. Towmotive has no `header` tag. The overlay is `nav` `n-000003`, 1440 × 94, `position: fixed`, traits include background (`structure.json` lines 1379–1410). clip-01 is kind overlay, root `n-000003` (`sectionCandidates` lines 21790–21859).

Towmotive does have zero-height nodes with visible children: eight `picture` wrappers whose absolute `img` is 320–326 px tall, and `div` `n-000058` 1132 × 0 with a 364 × 326 child. Those are not landmarks. `nav` `n-000052` is 0 × 0 with a 0 × 0 breadcrumb child, so it has no visible child.

Zeppelin also has eight zero-height `picture` nodes with a visible absolute image. A global change to `isHidden` would start walking those picture trees during landmark collection. Pictures are not landmarks, but the walk is wider than the header bug.

## Can the useless header be dropped?

Yes. `n-000004` has height 0, empty traits, static position, and one child. It paints no bar. Dropping it from overlay candidates is correct. The overlay root should be `n-000005`, whose box is the visible 1440 × 108 bar, including the 48 px top row and the 60 px nav.

Keeping `n-000004` as a candidate would give overlay bounds y 0 to 0. Promoting only inner `nav` `n-000018` would drop the 48 px top row. The painted fixed child is the right root.

Digest assignment after promotion: memberIds of a candidate rooted at `n-000005` would include `n-000012`, `n-000014`, `n-000016`, and `n-000023`, so `cmp-021`, `cmp-022`, `cmp-023`, and `cmp-001` land on the overlay. `clip-01` `main` starts at y 0 and already sits under the bar; the overlay stays out of flow (`SECTIONS.md` lines 32 and 74).

## Other fixes considered

Stop treating height 0 as hidden when a child is visible. Files: `isHidden` in `sections.ts` lines 47–48, and every caller. Too wide: picture wrappers and other overflow parents would stop counting as hidden. If `collectLandmarks` then accepted the header as a zero-height landmark, the overlay bounds would still be wrong unless the fixed child is also promoted.

Let the section agent read fixed descendants. Files: `.cursor/SKILLS/SECTIONS.md` Input files and digest assignment. Current line 18 already allows an overlay node check. Assignment still keys off `memberIds` (line 32). Header digests are outside every candidate. Skill-only repair needs both a node walk and a memberIds exception, and it leaves the capture warning in place.

Promote the painted fixed child. Files: `scripts/generic-extractor/sections.ts` (`collectLandmarks` / `pinnedDescendants`). After a recapture, `structure.json` `sectionCandidates` would list `n-000005` as overlay. SECTIONS overlay rules already handle a candidate whose evidence position is fixed. This matches “take that layer and leave the useless header away.”
