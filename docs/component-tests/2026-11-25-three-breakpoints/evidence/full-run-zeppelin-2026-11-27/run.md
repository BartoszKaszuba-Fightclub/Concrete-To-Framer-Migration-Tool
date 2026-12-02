# Full run, zeppelin-cat

Times are UTC. A fact is here only when a file or the transcript shows it. Otherwise the word is unknown.

## 1. Run set-up

Date of the start prompt: 2026-11-27. Site: https://www.zeppelin-cat.nl/nl. Slug used: zeppelin-cat. The URL path would have been the slug `nl`. That slug already held another capture, so the run passed `--slug zeppelin-cat`.

Framer project: Enchanting Whoever, id `B64kxxljgwceYGrBUPBt`. Branch used: `zeppelin-cat-nl` (`f6noi5hv9`), made from main. `build/run.md` records `baseId` main. One full run. The 1200 build was new on that branch. No second full run.

Git branch: `component-test/three-breakpoints-spike`. HEAD now: `a5c336e`. The transcript shows no commit during the run. The tree already had uncommitted changes when the run started: the first `git status` listed modified skill files and deleted files under `Database/`.

## 2. Agents

The session that started the run recorded its model as grok-4.7 and told every breakpoint worker to store `grok-4.7`. Subagents were started without a different model argument. `state.json` stores `grok-4.7` on every row that has a model. Rows 07-390, 08-390, 09-390 and 10-390 have no model.

Workers at once: 6, then the remainder. The 1200 organisms ran as 6 and then 4. The breakpoint sections ran as 6 (01–06) and then 4 (07–10). The breakpoint coordinator was one agent. The close phase was one agent at a time.

## 3. Time

The wall clock is 2026-11-27 14:29 to 2026-11-30 07:44:27. That is 65 h 15 min. The gaps below are in that total. The transcript shows no access prompt and no wait for a reply.

| Phase | Start | End |
| --- | --- | --- |
| 1200 capture image | 14:29 (prompt) | 14:32:25 (screenshot file time, 15:32:25 CET) |
| Section prompt | unknown | 14:46:48 (file time, 15:46:48 CET) |
| 1200 setup | 14:47 | 14:56 |
| Organisms, wave 1 (01–06) | 14:59 | 15:18 (02 is the last) |
| Organisms, wave 2 (07–10) | 15:19 | 15:37 (10 is the last) |
| Assembly | after 15:37 | 15:47 (`build/run.md` Finished 16:47 CET). `build-report.md` file time 15:49:39 |
| Breakpoint setup | 15:50:53 | about 15:51:18 (script 25.2 s; `summary.md` file time 16:51:18 CET) |
| Breakpoint workers 01–06 | 15:52:43 (02) | 16:16:03 (06-390) |
| Breakpoint workers 07–10 | 16:16:54 (07-810 started) | 2026-11-28 16:24:25 (rows closed as needs-worker) |
| Close, verify and findings | 2026-11-28 16:24 (first close agent) | 2026-11-30 07:44:27 (`state.json` `closedAt`) |

Per breakpoint worker, from `state.json` `startedAt` and `endedAt`:

| Row | Start | End |
| --- | --- | --- |
| 01-810 | 2026-11-27 15:56:07 | 2026-11-27 15:56:07 |
| 01-390 | 2026-11-27 15:56:07 | 2026-11-27 15:56:07 |
| 02-810 | 2026-11-27 15:52:43 | 2026-11-27 15:59:45 |
| 02-390 | 2026-11-27 15:59:45 | 2026-11-27 16:01:04 |
| 03-810 | 2026-11-27 15:52:51 | 2026-11-27 16:03:14 |
| 03-390 | 2026-11-27 16:03:14 | 2026-11-27 16:05:09 |
| 04-810 | 2026-11-27 15:52:59 | 2026-11-27 16:05:49 |
| 04-390 | 2026-11-27 16:05:49 | 2026-11-27 16:12:18 |
| 05-810 | 2026-11-27 15:53:04 | 2026-11-27 16:00:14 |
| 05-390 | 2026-11-27 16:00:14 | 2026-11-27 16:01:44 |
| 06-810 | 2026-11-27 15:53:24 | 2026-11-27 16:09:55 |
| 06-390 | 2026-11-27 16:10:11 | 2026-11-27 16:16:03 |
| 07-810 | 2026-11-27 16:16:54 | 2026-11-28 16:24:25 |
| 07-390 | unknown | 2026-11-28 16:24:25 |
| 08-810 | 2026-11-27 16:17:16 | 2026-11-28 16:24:25 |
| 08-390 | unknown | 2026-11-28 16:24:25 |
| 09-810 | 2026-11-27 16:17:05 | 2026-11-28 16:24:25 |
| 09-390 | unknown | 2026-11-28 16:24:25 |
| 10-810 | 2026-11-27 16:17:11 | 2026-11-28 16:24:25 |
| 10-390 | unknown | 2026-11-28 16:24:25 |

The end times for 07–10 are the moment those rows were closed, not the moment a worker last edited Framer. The first 07–10 attempt died on the evening of 2026-11-27. A retry started 2026-11-28 08:06 (chat time 09:06 CET) and died the same day. Those gaps are connection failures, and they are inside the 65 h 15 min.

## 4. Tokens

unknown. No file and no transcript line gives a token count.

## 5. Result per row

`summary.md` marks every row `needs-worker`. None were `patchable`. Fix keys are the number of entries in the `FIX` object in `state.json`.

| Row | Script | Final | Model | Cycles | Fix keys | Check | Verify | Note |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| 01-810 | needs-worker | needs-worker | grok-4.7 | 0 | 0 | none | none | Phone link, logo and hamburger are not layers in the 1200 primary |
| 01-390 | needs-worker | needs-worker | grok-4.7 | 0 | 0 | none | none | Same as 01-810 |
| 02-810 | needs-worker | needs-worker | grok-4.7 | 1 | 0 | FAIL, live null, Framer 1020, dh 1020 | none | Progress bar is not a layer. Run matched 0/50 |
| 02-390 | needs-worker | needs-worker | grok-4.7 | 1 | 0 | FAIL, live null, Framer 1020, dh 1020 | none | Same as 02-810 |
| 03-810 | needs-worker | built | grok-4.7 | 3 | 19 | PASS, 768 / 768, dh 0 | pass | |
| 03-390 | needs-worker | built | grok-4.7 | 1 | 19 | PASS, 768 / 768, dh 0 | pass | |
| 04-810 | needs-worker | built | grok-4.7 | 4 | 6 | PASS, 1947.52 / 1948, dh 0.48 | pass | |
| 04-390 | needs-worker | built | grok-4.7 | 3 | 7 | PASS, 2441.38 / 2442, dh 0.62 | pass | |
| 05-810 | needs-worker | built | grok-4.7 | 2 | 4 | PASS, 888.47 / 889, dh 0.53 | pass | |
| 05-390 | needs-worker | built | grok-4.7 | 1 | 4 | PASS, 847.44 / 848, dh 0.56 | pass | |
| 06-810 | needs-worker | built | grok-4.7 | 6 | 10 | PASS, 616.23 / 617, dh 0.77 | pass | |
| 06-390 | needs-worker | built | grok-4.7 | 3 | 13 | PASS, 776.67 / 777, dh 0.33 | pass | |
| 07-810 | needs-worker | needs-worker | grok-4.7 | 0 | 0 | FAIL, 830.83 / 944, dh 113.17 | none | Worker did not finish |
| 07-390 | needs-worker | needs-worker | none | 0 | 0 | none | none | Worker did not finish |
| 08-810 | needs-worker | needs-worker | grok-4.7 | 0 | 0 | FAIL, 406.14 / 643, dh 236.86 | none | Worker did not finish |
| 08-390 | needs-worker | needs-worker | none | 0 | 0 | none | none | Worker did not finish |
| 09-810 | needs-worker | needs-worker | grok-4.7 | 0 | 0 | PASS, 475.81 / 476, dh 0.19 | none | Height passed. Visual check never finished |
| 09-390 | needs-worker | needs-worker | none | 0 | 0 | none | none | Worker did not finish |
| 10-810 | needs-worker | needs-worker | grok-4.7 | 0 | 0 | FAIL, 1018.69 / 2115, dh 1096.31 | none | Worker did not finish |
| 10-390 | needs-worker | needs-worker | none | 0 | 0 | none | none | Worker did not finish |

Counts, out of 10 sections at each width:

- Built: 4/10 at 810, 4/10 at 390.
- Patchable with no hand fix: 0.
- Built with hand fixes: 8 rows (03–06 at both widths). Built with no hand fix: 0.
- needs-worker: 12.

## 6. Page step

Not run. These files do not exist: `page-result.json`, `page-check.json`, `page-810-compare.png`, `page-390-compare.png`. How many sections were shown on a replica, and how many stayed on the 1200 primary: unknown.

`bp-state.mjs --close` did print `state.json marked complete`. `state.json` has `status` `complete` and `closedAt` 2026-11-30T07:44:27.363Z.

## 7. Naming rule

The 1200 build was made under the rule that names each layer with its plan id. The result files give counts, not names: 472 native layers and 0 code. They cite individual layers by plan id, for example `n-000052` and `n-000025-text`. No `layers.json` exists. How many of the 472 names contain a capture id: unknown. How many layers needed the position walk: unknown. No file uses that phrase.

## 8. Quality checks

The 1200 scorecard is in `build-report.md`.

| Check | Status |
| --- | --- |
| M1 Total generation time | met. 78 minutes, 15:29–16:47 CET |
| M2 Native component percentage | met. 100% |
| M3 Font family | not met. Inter stored. ZType-Cn, ZTypeVar and Font Awesome were rejected |
| M4 Font size | met |
| M5 Font weight | not met |
| M6 Line-height | met |
| M7 Letter-spacing | met |
| M8 Padding | not met |
| M9 Margin | not checked |
| M10 Gap | met |
| M11 Text colour | met |
| M12 Fill colour | not met |
| M13 Border colour | not met |
| M14 Unintended overflow | not met |
| M15 Unintended clipping | met |
| M16 Unintended overlap | not met |
| M17 Text wrapping | not met |
| M18 Stacking | met |

On 810 and 390 the recorded checks are the height check and, for the eight built rows, the seven visual questions. Those eight are PASS on both the worker check and the verify check. `findings.md` records the seven visual answers as yes for each built row. M1–M18 were not run on 810 or 390.

## 9. Known problems from earlier tests

- Headings centred where the live page aligns them left. Not recorded on this run. The built rows answer visual question 7 as yes. M17 records extra line wraps, not a centred heading against a left-aligned live heading.
- A section too tall because of negative spacing in the 1200 build. The earlier −200 px case is not named in this run. The section 05 worker wrote that a negative-spacing warning did not match its screenshot. `Database/digest/nesting/zeppelin-cat/1200/default/build/01-contact.result.md` says a vertical gap from the measured y values is negative, and the links were placed absolute. That result file was not part of the copy list. `390/03-390-verify.json` records a Framer warning that siblings are too close, with spacing −648. Sections 04, 05, 06 and 09 of the 1200 build are taller than their bounds because headings wrap onto more lines after Inter replaced ZType. That is M17, not the −200 px overlap.
- Layers that only 810 or 390 needs, so the row had to be needs-worker. Yes. Section 01, both widths: the phone link, the logo and the hamburger are not in the 1200 component (`findings.md`). Section 02, both widths: the progress bar is not a layer (`findings.md`).
- More than one replica of the same width on a section. Not recorded. Each built row in `state.json` has one replica id.
- A worker ending on a child branch. Not recorded. `findings.md` says no child branch, and every write stayed on `f6noi5hv9`. `build/run.md` says the same for the 1200 setup.

## 10. Incidents

- `npm test` failed during the capture. The collector's return says `Error: No tests found`. The capture files were still written.
- ZType-Cn, ZTypeVar, Font Awesome 6 Pro, Font Awesome 6 Sharp and Font Awesome 6 Brands are not in the project. `build/run.md` says Framer rejected those names and stored Inter. Weights 668 and 758 were stored as 700 and 800.
- Creating the branch reported `branchChange` from main to `f6noi5hv9`. `build/run.md` says that was the switch onto the run branch, not a later fork.
- Sections 07–10 died on the first attempt. The transcript lines are `Connection failed repeatedly` and `Agent turn stopped after repeated resume attempts made no progress`. Section 10 also hit `Invalid Image` with `extreme dimensions` before that.
- The retry of 07–10 died the same way. `state.json` notes: `worker did not finish: connection failed repeatedly after one retry`.
- The first close agent died with `Connection failed repeatedly` after the 810 verify checks. The second died with the same line after it had set `verified` pass on 03-810, 04-810, 05-810 and 06-810. The parent then ran the four 390 verify programs and `--close`.
- Section 02 run programs returned `matched: "0/50"`. `findings.md` records that as a script bug: layer names start with `cmp-`, and the program only maps names that start with `n-`.

## 11. Deviations

- Slug. `ORCHESTRATION.md` says the slug is the one the capture command writes from the URL path. The path is `/nl`. The run passed `--slug zeppelin-cat` so it would not delete the existing `nl` capture. The collector was told not to touch `nl/` or `home/`.
- Who ran close. `ORCHESTRATION.md` says the parent does not build, place or fix, and the coordinator runs close. After two close agents died with `Connection failed repeatedly`, the parent ran the 390 verify programs, wrote `findings.md`, and ran `--close`. No row was given a new hand fix in that step.
- The page step is not a deviation from those three skills. The steps in `ORCHESTRATION.md`, `BREAKPOINTS.md` and `BREAKPOINT-WORKER.md` that this run followed do not include a page check. No page file was written.

## 12. Screenshots

- Went well: `390/03-390-verify-compare.png`. Live and Framer are both 768 px. Three stacked cards, same order, labels on one line. The verify check is PASS, difference 0.
- Went wrong: `810/10-810-compare.png`. The check file says live 1018.69 px and Framer 2115 px, difference 1096.31. The row stayed needs-worker.
