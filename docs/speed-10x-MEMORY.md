# Concrete to Framer, speed work

Updated 16 Dec 2026, evening. Facts checked in that session. Guesses stay out of this file.

This copy was committed to `clean-layers` on 16 Dec 2026. The other copy is the agent memory at `memory/concrete-framer-speed/MEMORY.md`. Update both when a fact changes.

## What he asked

Make the migration tool about 10× faster, breakpoints included, and keep the built site virtually 1:1 with the original. Work on one new git branch from `main`, and only in the Framer project Enchanting Whoever. Follow `/Users/bartosz/Documents/Fightclub-Agents/CLAUDE.md` (that repo has no `AGENTS.md`). Ask when a fact is missing. Small tests, then improve. Keep this memory current.

## Every website

He said this on 16 Dec 2026. No site-specific rules. The compiler, the layout plan, and the component kit are for every website, and they have to work great on each one. Towmotive home is only the proof page. A measurement from one page can show a bug. The fix is a general rule about layout, type, or components. A branch, a hardcoded id, a font size, or a padding value that exists only because this site looks that way is not allowed.

## Git

- Local branch `speed-10x` was commit `385ebd3` (`Update report.md`), the same commit as `origin/main`. It was not on the remote. Removed on 16 Dec 2026, together with worktree `/Users/bartosz/Documents/Concrete-To-Framer-Migration-Tool-speed`.
- Nothing from that work was committed. The worktree still had uncommitted edits in `scripts/digest/breakpoints.mjs` and `scripts/digest/responsive-patch.mjs`, plus a new `scripts/digest/compile-organism.mjs`. Those files went away with the worktree.
- This record lives on `clean-layers` as `docs/speed-10x-MEMORY.md`.
- The checkout `/Users/bartosz/Documents/Concrete-To-Framer-Migration-Tool` stays on `clean-layers`. Other local edits there (assessment doc, skills, `layout-plan.mjs`) were not part of this commit.
- No `CLAUDE.local.md` in the repo or above it. Autonomy is L2: commit and push a feature branch, open a PR. No merge to `main` unless he says so. No force-push, no `--no-verify`.
- Remote: `https://github.com/BartoszKaszuba-Fightclub/Playwrght-demo`.
- The Framer branch `speed-10x` (`n7c2qgyek`) in Enchanting Whoever was left in place.

## Framer

- Project title: Enchanting Whoever. Id: `B64kxxljgwceYGrBUPBt`. URL: `https://framer.com/projects/B64kxxljgwceYGrBUPBt`. Workspace: Fightclub.
- Opened 16 Dec 2026 on branch `main`, page id `augiA20Il`. Later opened on branch `speed-10x` (`n7c2qgyek`). Session handles expire (`rP0LEP`, then `22muxL`). Open again when a call says the session is unknown.
- Writes stay on branch `speed-10x`. Do not edit Framer `main`.
- Repo rule: no `tree.screenshot` and no `api.screenshot`. Pictures come from `scripts/framer/publish-preview.js` and `node scripts/framer/preview.mjs`. Open compare images at most 1600 px tall.
- Framer's own workflow doc asks for screenshots. The repo rule wins.

## Speed, measured here

- `layout-plan.mjs` from `speed-10x` on `Database/digest/nesting/home/1200/default/digests/clip-03.json` (3.1 MB): 0.06 s. Output `/tmp/clip-03-plan.json` (121 KB).
- `node scripts/digest/breakpoints.mjs --slug home --widths 810,390 --out /tmp/bp-probe-home`: 7.55 s, exit 0, 95 files, 9.5 MB. 22 section×width rows. Several rows are `partial` (blocked layers), including section 02 with 12 blocked layers at both 810 and 390, and section 04 at 390 is `patchable` with live height 1929.73.
- The node scripts are already seconds. A 10× cut has to come from the agent and Framer round trips, or from skipping work.
- Written clocks, not re-run this session: zeppelin-cat 1200 build 78 minutes (`docs/component-tests/2026-11-25-three-breakpoints/test-log.md`). Towmotive breakpoint wall clock about 98 minutes on 9 Dec (`docs/component-tests/2026-12-09-towmotive-sprint-4/`). Those files are on `clean-layers` / notes, not all on `main`.

## Captures on disk (untracked, original checkout)

Symlinked into the worktree, not committed:

- `Database/digest/nesting` → original checkout
- `Database/Screenshots` → original checkout
- `node_modules` → original checkout

Slug `home` is the Towmotive home page: briefs `01`–`11` at 1200, plus 810 and 390. Slug `zeppelin-cat` has 10 sections at 1200 and captures at 810, 390, 1440, 1920. Slug `towmotive` has 1440, 1920, 810, 390 and no 1200 folder.

## Decisions, 16 Dec 2026

- Proof page: Towmotive home, slug `home`.
- Clock: wall time from the saved captures to a checked Framer page at 1200, 810 and 390.
- The check answer came back as Other with no text. Until he names it, pass means: section height within 4px of the live height, same text, and the compare picture from `preview.mjs`. A different line break is recorded even when the height matches.

## Section 10 test, same evening

Framer branch `speed-10x`, id `n7c2qgyek`, base main. Do not edit Framer main.
Preview: `https://enchanting-whoever-200188--speed-10x-n7c2qgyek.framer.app/speed-10`
Canvas: `https://framer.com/projects/Enchanting-Whoever--B64kxxljgwceYGrBUPBt-g99uS?branch=n7c2qgyek`

Component `yAljLXMwa`, primary `vzKDaDPID`, page `YqyUxaFF5`. Page breakpoints: Desktop `dUl14qbxB` 1200, Tablet `bAfFyv637` 810, Phone `nc_KcuvDi` 390. Component replicas: 810 `bnQYQ7n6Q`, 390 `a9rv3Z12I`.

Measured on the published preview:

- 1200: 1200 × 316. Live bounds height 316. Button boxes 209.8 and 234 match the December result file.
- 810: 810 × 294.97. Live height in the breakpoint summary is 294.97. The heading is 2 lines on both sides and breaks one word earlier in Framer.
- 390: 390 × 401.13. Live height 401.14. The heading is 3 lines on both sides and breaks in a different place.

The instance must be `width: 100%` on each page breakpoint. A fixed 1200px instance stretched the 810 variant and the heading stayed on one line (258px tall). `breakpoints.mjs` now sets that width when it points the instance at the replica.

The old section 10 result file says the agent spent 16:38–16:48 on 1200 only. This test built 1200 from `compile-organism.mjs` in one exec, then applied the existing 810 and 390 programs.

## Compiler, same evening

`compile-organism.mjs --home --check` passes all 11 Towmotive home sections (01–11). One program, `.scratch/speed/home.js`, 184 KB, 11 sections. The first exec created components 01–09 (543 nodes) and then stopped: it tried to remove the old section 10 component `yAljLXMwa` while instance `aV8pirSzA` still used it. Sections 10 and 11 were not rebuilt. The page was not reassembled.

Image fills were rejected. `tree.assetReference` returns a string `data:framer/asset-reference,…`. That string is the fill. Wrapping it as `{ type: "image", image, fit }` is rejected. `gridColumnWidthType` is not a property. Padding on a frame without stack or grid layout is rejected. A parent frame must not take a link when a child already has one.

All 10 unique home assets are `https` or `data:` URLs. No upload step.

## Components before organisms

He said this on 16 Dec 2026. Implement it after the current speed task: the compiled home page on `speed-10x`, measured at 1200, 810 and 390.

On `clean-layers`, an organism is assembled from components that already exist. Setup (`TOKENGEN.md` part A) creates the folders Buttons, Navigation, Cards, Templates, Forms, Specials, and Colors. Each brief has `Create` (components this organism builds first, one component per look, changing text is a property) and `Wait` (a component another brief owns). `ORGANISM.md` step 2 builds those, then the section in Templates from instances of them. The line in the brief template: "assembled from the components built first into the folders in TOKENGEN part A".

The atomic skills on that branch go one step earlier. The mapper writes `Database/atomic/<site>/components.json` from repeated blocks, each starting from a Basis component. Component workers copy that Basis component and adjust it. A block that only places other pieces, with no fill, border, radius, or link, stays a frame inside the section.

The speed compiler does not do this yet. It emits every layer as a frame, text, image, or svg inside the organism.

## 1200 page, measured 16 Dec 2026

Published preview `https://enchanting-whoever-200188--speed-10x-n7c2qgyek.framer.app/speed-10`, version `34a9b027b`. Page 1200 × 8115. Live page height 8116.

All 11 sections are within 4px of the live height: 01 93.97, 02 911.06, 03 790.02, 04 1172, 05 899.98, 06 923, 07 1000.22, 08 790.02, 09 616.81, 10 316, 11 601.94. The heading in section 02 is 3 lines, same as the live box.

General rules in `compile-organism.mjs` that got there, for every site:

- Do not set `gridColumnWidth`. A fixed track wider than the parent makes Framer wrap the grid.
- Set `gridRowHeightType` to `fit`. `auto` makes every row as tall as the tallest row.
- A child whose box sticks out of its parent is `position: absolute` and the parent keeps its measured height.
- A text layer that fills its parent and wraps to more than one line keeps width `1fr`. Only a single line hugs.
- A margin is padding on that text layer only when the measured box is already taller than the line box by that margin.
- A frame with its own text uses the node's CSS padding, gap, and row direction. The text sits on the side the icon is not on.

## 810 and 390, measured the same evening

One program, `.scratch/speed/bp-all.js`, created the 810 and 390 replicas for all 11 sections and patched them. It finds each component from the page instance `preview NN`. It does not use the old primary id in the result files. Published version `335cfeffa`.

Within 4px at both widths: 03, 06, 07, 08, 10. Also 05 at 810. 10 at 810 is 294.97 and at 390 is 401.13.

That pass is superseded by the retry below. Published version of that pass was `335cfeffa`.

## Breakpoint retries, 16 Dec 2026

### Retry A (published `fc34c4ddc`)

`responsive-patch.mjs`: do not hide a wrapper when a descendant still shows. `breakpoints.mjs`: split absolute sizing (px width/height before place). Nav drawer `n-000012` still inflated section 01 when patched off-screen.

### Retry B (published `07ebc4ae7`)

General script changes:

- `responsive-patch.mjs`: hide an absolute child only when its planned `top` is above 40px and the live box sits below the parent (drawer), not card images at `top: 0`.
- `breakpoints.mjs`: apply `primaryStack` and `height: auto` on the replica without requiring the 1200 primary to already be stack; layout switches run before other patches.
- `breakpoints.mjs`: each run sets the replica variant `width` and `left` from `DATA` (was only set at create time).
- `breakpoints.mjs`: replica lookup is by variant name only (`810` / `390`), not by matching `width` (390px job was stealing the `810` variant when widths collided).
- Combined `.scratch/speed/bp-all.js` uses `String(width)` for variant name; 390 jobs must not reuse the 810 run template literally.

Measured with `node scripts/framer/preview.mjs` on `/speed-10`, boxes in `.scratch/speed/home-810-boxes.json` and `home-390-boxes.json`. Page 810×8692, 390×10933.

Within 4px (section height): **810 — 7/11** (03, 05, 06, 07, 08, 10, 11). **390 — 5/11** (03, 06, 07, 08, 10).

Still miss (compile-time or reparent, not more replica patch alone):

| Section | 810 Δ | 390 Δ | Notes |
| --- | --- | --- | --- |
| 01 | +52 | +52 | Extra stack height; `n-000012` hidden; blocker `n-000020` partial |
| 02 | −476 | −98 | partial, 12 blocked layers |
| 04 | −1319 | −792 | `primaryStack` applied; missing layers `n-000138`, `n-000190`; absolute card images |
| 09 | −108 | −299 | partial at 390 |
| 05 | pass | −310 | partial at 390 |
| 11 | pass | +26 | partial at 390 (grid rows) |

1200 unchanged at `34a9b027b` (all 11 within 4px). Component-first organisms not started. Do not commit `.scratch`, Database symlink, or `node_modules`.
