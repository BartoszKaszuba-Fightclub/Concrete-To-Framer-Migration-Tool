# Breakpoint run, zeppelin-cat, 2026-12-01

Times are UTC. A fact is here only when a file or the transcript shows it. Otherwise the word is unknown.

This file is the breakpoint run started on 2026-12-01. The 1200 build it used is the one from 2026-11-27. That build was not repeated.

## 1. Run set-up

Date of the breakpoint prompt: 2026-12-01, 10:18 UTC (11:18 CET in the chat). Site: https://www.zeppelin-cat.nl/nl. Slug: zeppelin-cat. `summary.md` and `state.json` use that slug.

Framer project: Enchanting Whoever, id `B64kxxljgwceYGrBUPBt`. The breakpoint run used branch `zeppelin-cat-nl-no-bp` (`za3pvxqso`). `open_project` on 2026-12-01 read that branch back with `baseId` `f6noi5hv9` (`zeppelin-cat-nl`). The 1200 `build/run.md` records the earlier branch `zeppelin-cat-nl` (`f6noi5hv9`) made from main.

One breakpoint run on 2026-12-01. The 1200 build was not made again. `build/run.md` dates that build to 2026-11-27. The 2026-12-01 branch inherited those 1200 components. It was not a fresh 1200 build. Before the breakpoint script ran, the 810 and 390 replicas that had come along from `f6noi5hv9` were removed on `za3pvxqso`, so the run started with the 1200 variants only.

Git branch: `component-test/three-breakpoints-spike`. HEAD when this file was written: `a5c336e`. The transcript shows no commit during the 2026-12-01 run. The tree is dirty at the time of this file. A `git status` from the start of the 2026-12-01 run was not saved, so the dirty state at 10:18 is unknown.

## 2. Agents

The session that started the run is grok-4.7. It ran setup and the close checks itself. There was no separate breakpoint-coordinator agent. Every worker prompt said to record `grok-4.7`. `state.json` stores `grok-4.7` on every row that has a model. Row 10-390 has no model.

Workers at once: 6. Sections 01–06 started together. 07, 08, 09 and 10 started as a slot freed. Section 10 was started again after each of two image failures, then once more in the close phase. Those retries were one at a time.

## 3. Time

The 1200 build, from `build/run.md`, converted from CET (UTC+1): prompt 2026-11-27 14:29, started 14:47, setup done 14:56, finished 15:47. `build-report.md` calls that 78 minutes.

The 2026-12-01 breakpoint work recorded in files runs from `state.json` `createdAt` 2026-12-01T10:19:13.805Z to the last `verifiedAt`, 2026-12-01T10:56:46.172Z. The chat prompt is one minute earlier, 10:18. The run is still `open`. It has no end time. No access prompt and no wait for a reply appear in the transcript. The gaps below are inside that span.

| Phase | Start | End |
| --- | --- | --- |
| 1200 build | 2026-11-27 14:29 | 2026-11-27 15:47 |
| Breakpoint setup | 2026-12-01 10:18 (prompt). `createdAt` 10:19:13.805 | The setup shell took 38.5 s and then printed the summary |
| Workers 01–06 | 10:19:55 (01-810 `startedAt`) | 10:41:01 (02-390 `endedAt`, the last of this wave) |
| Workers 07–09 | 10:25:10 (07-810) | 10:36:21 (09-390) |
| Section 10 attempts | 10:33:13 (10-810 `startedAt`) | 10:54:07 (both rows closed `needs-worker`) |
| Close, verify | 10:54:54 (01-810 `verifiedAt`) | 10:56:46 (09-390 `verifiedAt`). Page step not started |

Per row, from `state.json` `startedAt` and `endedAt`:

| Row | Start | End |
| --- | --- | --- |
| 01-810 | 10:19:55 | 10:23:18 |
| 01-390 | 10:23:24 | 10:24:08 |
| 02-810 | 10:20:12 | 10:34:51 |
| 02-390 | 10:34:51 | 10:41:01 |
| 03-810 | 10:20:01 | 10:23:55 |
| 03-390 | 10:23:55 | 10:27:33 |
| 04-810 | 10:20:10 | 10:27:11 |
| 04-390 | 10:27:20 | 10:31:50 |
| 05-810 | 10:20:42 | 10:25:58 |
| 05-390 | 10:25:58 | 10:27:32 |
| 06-810 | 10:20:29 | 10:33:46 |
| 06-390 | 10:26:48 | 10:33:46 |
| 07-810 | 10:25:10 | 10:30:04 |
| 07-390 | 10:31:08 | 10:33:35 |
| 08-810 | 10:28:25 | 10:31:09 |
| 08-390 | 10:31:13 | 10:35:35 |
| 09-810 | 10:28:53 | 10:32:50 |
| 09-390 | 10:32:50 | 10:36:21 |
| 10-810 | 10:33:13 | 10:54:07 |
| 10-390 | unknown | 10:54:07 |

All of those times are 2026-12-01. The 10-390 end is the close command, not a worker finish. Section 07 waited from the 10:19 wave until 10:25:10 because six sessions were already in use. That wait is inside the span above.

## 4. Tokens

unknown. No file and no transcript line gives a token count.

## 5. Result per row

Script status is from `summary.md`. Final status, model, cycles, fix keys and the check line are from `state.json`. Fix keys are the number of entries in the row's `fix` object. Verify is the `verified` field, set by `bp-check.mjs --verify`.

| Row | Script | Final | Model | Cycles | Fix keys | Check | Verify | Note |
| --- | --- | --- | ---: | ---: | ---: | --- | --- | --- |
| 01-810 | patchable | built | grok-4.7 | 1 | 1 | PASS 100/100 dh 0 | pass | |
| 02-810 | patchable | built | grok-4.7 | 5 | 12 | PASS 981.92/982 dh 0.08 | none | |
| 03-810 | patchable | built | grok-4.7 | 2 | 15 | PASS 768/768 dh 0 | pass | |
| 04-810 | patchable | built | grok-4.7 | 2 | 4 | PASS 1947.52/1948 dh 0.48 | none | |
| 05-810 | patchable | built | grok-4.7 | 2 | 1 | PASS 888.47/889 dh 0.53 | pass | |
| 06-810 | patchable | built | grok-4.7 | 3 | 3 | PASS 616.23/617 dh 0.77 | pass | |
| 07-810 | patchable | built | grok-4.7 | 3 | 1 | PASS 830.83/831 dh 0.17 | none | |
| 08-810 | patchable | built | grok-4.7 | 1 | 0 | PASS 406.14/407 dh 0.86 | pass | |
| 09-810 | patchable | built | grok-4.7 | 2 | 3 | PASS 475.81/476 dh 0.19 | pass | |
| 10-810 | partial | needs-worker | grok-4.7 | 0 | 0 | FAIL 1018.69/1139 dh 120.31 | none | worker did not finish |
| 01-390 | patchable | built | grok-4.7 | 0 | 1 | PASS 100/100 dh 0 | pass | |
| 02-390 | patchable | built | grok-4.7 | 3 | 17 | PASS 1009.98/1010 dh 0.02 | none | |
| 03-390 | patchable | built | grok-4.7 | 2 | 15 | PASS 768/768 dh 0 | none | |
| 04-390 | patchable | built | grok-4.7 | 2 | 6 | PASS 2441.38/2442 dh 0.62 | none | |
| 05-390 | patchable | built | grok-4.7 | 1 | 1 | PASS 847.44/848 dh 0.56 | none | |
| 06-390 | patchable | built | grok-4.7 | 2 | 4 | PASS 776.67/777 dh 0.33 | none | |
| 07-390 | patchable | built | grok-4.7 | 2 | 1 | PASS 804.7/805 dh 0.3 | none | |
| 08-390 | patchable | built | grok-4.7 | 3 | 1 | PASS 652.67/654 dh 1.33 | pass | |
| 09-390 | patchable | built | grok-4.7 | 2 | 4 | PASS 531.77/532 dh 0.23 | pass | |
| 10-390 | partial | needs-worker | none | 0 | 0 | none | none | worker did not finish |

Counts: built 9/10 at 810 and 9/10 at 390. Patchable with no hand fix: 1 (08-810). Built with at least one fix key: 17. Needs-worker: 2. `summary.md` has no row whose script status is `needs-worker`. Two rows are `partial` (section 10 at both widths).

The nine verify passes are height checks. The same nine compare images were opened in this chat, scaled first, and the seven visual answers were yes. Rows without a verify file were not opened for that check.

## 6. Page step

No page file exists: `page-run.js`, `page-result.json`, `page-check.json`, `page-810-compare.png` and `page-390-compare.png` are absent. `state.json` has `"status": "open"` and no page block. `bp-state.mjs --close` was not run. It did not print `state.json marked complete`.

Sections on their replica, sections kept on 1200, and the page check result: unknown.

## 7. Naming rule

`BUILDER.md` says each 1200 layer is named with its plan id. No `layers.json` exists. The ten 1200 result files give a native-layer count. `build-report.md` sums those to 472 native layers and 0 code. They do not list every layer name, so the count of names that contain a capture id is unknown, and the number that needed the position walk is unknown.

The breakpoint result files do record how many layers the run program matched. `byName` is the count it reports finding by name.

| Result file | matched | byName |
| --- | --- | ---: |
| 01-810 and 01-390 | 16/9 | 16 |
| 02-810 and 02-390 | 53/56 | 53 |
| 03-810 and 03-390 | 30/30 | 27 |
| 04-810 and 04-390 | 43/43 | 40 |
| 05-810 and 05-390 | 17/18 | 17 |
| 06-810 and 06-390 | 51/51 | 51 |
| 07-810 and 07-390 | 10/11 | 10 |
| 08-810 and 08-390 | 10/10 | 10 |
| 09-810 and 09-390 | 15/16 | 15 |
| 10-810 | 176/158 | 176 |
| 10-390 | no result file | unknown |

On 03, `byName` is 27 and `matched` is 30/30. On 04, `byName` is 40 and `matched` is 43/43. The files do not say how the other layers were found.

## 8. Quality checks

M1–M18 are the 1200 scorecard in `build-report.md`. They were not run again on 2026-12-01. No file shows M1–M18 run on an 810 or 390 row. The 810 and 390 checks that do exist are the `bp-check` lines in section 5.

| Check | Result | What the file says |
| --- | --- | --- |
| M1 Total generation time | met | 78 minutes, prompt 2026-11-27 15:29 CET to finished 16:47 CET |
| M2 Native component percentage | met | 100%. 472 native, 0 code |
| M3 Font family | not met | Built font is Inter. ZType-Cn, ZTypeVar and Font Awesome were rejected |
| M4 Font size | met | Size matches in all 10 result files |
| M5 Font weight | not met | 668 stored as 700, 758 stored as 800, on the layers named in the scorecard |
| M6 Line-height | met | Matches in all 10 result files |
| M7 Letter-spacing | met | Matches in all 10 result files |
| M8 Padding | not met | 06, 09 and 10 differ from the plan, as the scorecard lists |
| M9 Margin | not checked | No result file records a margin |
| M10 Gap | met | 01, 02 and 03 match. 04, 05, 07 and 08 record no spacing check |
| M11 Text colour | met | Matches in all 10 result files |
| M12 Fill colour | not met | 10, two layers filled where the source is transparent |
| M13 Border colour | not met | Those same two layers painted the border as a fill |
| M14 Unintended overflow | not met | 08, text runs past the column |
| M15 Unintended clipping | met | None in all 10 result files |
| M16 Unintended overlap | not met | Contact sits on the hero. 08 crosses into the next column |
| M17 Text wrapping | not met | The line counts in the scorecard |
| M18 Stacking | met | Every band y and height within 0 px. Page 1200 x 8600 |

## 9. Known problems from earlier tests

Headings centred where the live page is left-aligned. The verify images opened in this chat (01, 03, 05, 06, 08, 09 at 810, and 01, 08, 09 at 390) show the Framer headings on the same side as the live headings. No transcript line says a heading was centred. The other rows were not opened for this question, so they are unknown.

A section too tall because of negative spacing in the 1200 build. `01-contact.result.md` says a vertical gap from the measured y values is negative. No breakpoint check names that gap as the cause of a height miss. Section 10 at 810 is 120.31 px taller (`810/10-810-check.json`, fix first `n-000380`). The file does not say why.

Layers that only 810 or 390 needs, so the row had to go to needs-worker. `810/10.json` and `390/10.json` block `n-000553`: hidden at 1200, shown at the target width, and no extra layer could be built. Section 10 is the needs-worker row. The section 01 worker return says the phone icon `n-000010` is not in `extraLayers`. The 01-810 and 01-390 verify images show that icon on the live side and not on the Framer side. Those rows were still closed as built. `summary.md` lists 5 extra layers on section 01, 1 on section 02, and 6 on section 10. The parsed result files report `extra.built` length 0.

More than one replica of the same width. `state.json` stores one replica id on each built row. No file records a second replica of the same width. The page step, which is where that case is detected, did not run.

A worker ending on a child branch. The workers that returned (01 through 09) said there was no child branch. The three section 10 attempts died before a return, so a child branch for those attempts is unknown. The verify calls in this chat did not report a `branchChange`.

## 10. Incidents

Section 10 died three times on `Invalid Image`, extreme dimensions. The attempts are `df159469-5c48-42a6-8f44-9785a31c3c4b`, `6d492c6e-5eb1-4e69-b24e-b93d62af166b` and `f2438d29-6c23-4425-909f-53ac5e61d35a`. The second died on the exec that returns screenshots. The third copied that result to `810/10-810-result.json`, and `bp-check` then printed FAIL, live 1018.69, Framer 1139. It died on a later image. No `FIX` was written. 10-390 has no result and no check. Both rows were then set to `needs-worker` with the note `worker did not finish`.

The parsed result files show `refused` as an empty list. The section 06 return says Framer refused `fill` on an SVG node for the card icons (`n-000267`, `n-000275`, `n-000283`, `n-000291`) with `Cannot apply fill to SVGNode`. The section 02 return says a fill on the chevron SVG was refused, and that screenshots of cards outside the canvas came back white.

No worker return names a second replica or a child branch.

## 11. Deviations

`ORCHESTRATION.md` has the parent spawn one agent per skill and stay out of Framer. The user asked for the breakpoint skill directly. `BREAKPOINTS.md` says that agent runs setup, starts the workers, and runs close. That is what happened. The parent called Framer for the verify programs. That part matches the close phase.

Worker prompts included the branch id, a ban on deleting a replica, and a rule to scale or crop compare images before reading them. `BREAKPOINTS.md` says to give the slug, the section, the project, the branch and the output folder, and nothing else.

The third section 10 prompt told the worker to reuse a saved exec result and to send the program with screenshot URLs prefixed `URL:` instead of `https://`, then restore the prefix in the saved file. The reason was the raw footer screenshot ending the session. The copy of `810/10-810-run.js` on disk still has the original `return` line.

Close is unfinished. Verify has not been run for 02, 04 and 07 at either width, or for 03, 05 and 06 at 390. The page step has not been run. `findings.md` has not been written. `--close` has not been run. The evidence request said to stay read-only and not start a new run, so those steps were left.

Before this breakpoint run, on a separate request, the 810 and 390 replicas on `za3pvxqso` were deleted. `BREAKPOINTS.md` says never delete a replica. That deletion is what left the branch with only the 1200 variants.

## 12. Screenshots

`810/03-810-verify-compare.png`. Height check PASS, 768 against 768. The Framer side has the same three cards in the same order as the live side, with the labels whole.

`810/10-810-compare.png`. `810/10-810-check.json` records FAIL, live 1018.69, Framer 1139, difference 120.31, fix first `n-000380`. This chat did not finish a visual read of that image.
