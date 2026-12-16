# Impact

Every number is copied from the cited file. Where a file does not measure something, the cell says not measured. A link from a change to a result is marked proven only when the timeline has the change before the run and the run used that kit. Otherwise the link is unproven.

## Completion

| Run | Sections placed | Source | Tied to which change |
| --- | --- | --- | --- |
| Test 4, 10 Nov, Yellow Hive | Eight native components on Home. Run 1 stopped because no branch titled `test 4` existed and the section step wrote no `sections-prompt.md`. | test report lines 140–142 | Before the split. |
| UI1, 10 Nov | First placement aborted with no page. Resume placed eight organisms. A change that stopped after the first organism was reverted. | test report lines 150–156 | Before the split. The "stop after first" behaviour was a kit change inside this loop, then reverted. |
| UI2–UI4 | Nine organisms each, scores under 80%. | test report lines 158–180 | Before the split. |
| UI5, 11 Nov | Nine organisms. 26 of 31. No new kit commit. | test report lines 182–188 | Before the split. |
| Round 1, 20 Nov, Towmotive | 10 built, section 04 failed, then 11 of 11 after a hand repair and a human merge. | case study section 3. Session log not exported. | After the split. Hand repair means this run does not show the kit finishing section 04 alone. |
| Round 3, 23 Nov, Towmotive | 11 of 11. `run.md` Status: assembled. | `legacy/.../build/run.md` | After the split and after `layout-plan.mjs`. Who started it is unknown. Link to the kit is the dates and the branch `plush-ridge`, not a controlled holdout. |
| Zeppelin, 27 Nov | 1200 build completed in 78 minutes. Breakpoint step then built rows; section 10 was a known gap in later tests. | test log line 488 | Grok 4.7 on the post-20-Nov kit. Completing the 1200 build is consistent with the split still working under another model. Not a proof that the model was irrelevant. |
| Towmotive sprint 4, 8 Dec | 11 of 11. Custom code: none. | `build-report.md` lines 5–7 | Same kit. Orchestrator transcript does not name the worker model. |

## Time

| Run | Figure as written | Source |
| --- | --- | --- |
| UI1 | 2h 18m 42s runner wall | test report line 156 |
| UI2 | 1h 8m 12s | test report line 162 |
| UI3 | about 45 minutes | test report line 170 |
| UI4 | about 48 minutes (00:27 to 01:15) | test report line 178 |
| Test 4 | 59m 12s from the first prompt | test report line 142 |
| Round 1 | 103 minutes, including about 75 minutes of waiting | case study section 4, R1 |
| Round 3 | 80 min 46 s, Prompt 15:05:00 to Finished 16:25:46 | legacy `build-report.md` line 23; `run.md` lines 3–6 |
| Zeppelin 1200 | 78 minutes | test log line 488 |
| Zeppelin breakpoints, one later run | 35 minutes for 20 rows (10:19 to 10:54 UTC); closed at 11:22 UTC, 63 minutes after the start | test log line 622 |
| Sprint 4 desktop | 41 min, Prompt 16:24 to Finished 17:05 CET | `build-report.md` line 21; `run.md` lines 3–6 |
| Sprint 4 breakpoints | wall 07:43 to 08:40 UTC on 9 Dec; summed agent time 129.7 min (810) and 26.5 min (390); report says total wall clock about 98 min | sprint report line 75 |

The 15-minute M1 target is in the test report (line 140) and was not met on any timed full page above.

Token counts and cost: not measured for the Opus rounds or the Grok page builds. The breakpoint report states about 203,000 tokens for Haiku test 13. Line 688 says that number cannot be checked against a file. The assessment comment at line 549 says the files are gone.

Retries: round 1 records a failed section 04 and up to 3 session retries in the skill text. A counted retry rate across runs is not measured.

## Quality

Two different scoreboards. They must not be subtracted from each other.

### Reviewer rows, Yellow Hive, before the rewrite

| Pass | Score as written | Source |
| --- | --- | --- |
| UI2 | 23 of 32 (71.9%) | test report line 160 |
| UI3 | 21 of 34 (61.8%) | test report line 168 |
| UI4 | 19 of 34 (55.9%) | test report line 176 |
| UI5 | 26 of 31 (83.9%) | test report line 184 |
| Pass 2 Towmotive | 15 of 32 | `notes/runs.md` citing `improvement.md` |
| Pass 3 Yellow Hive | 25 of 32 | same |

Denominators change. The test report says so for UI3. UI5 met 80% with no new kit commit.

### Builder self-score, Towmotive, after the rewrite

Round 3 scorecard (`legacy/.../build-report.md` lines 20–40): M12 is the only row marked `not met` (hero ground is a flat colour; the digest has no gradient). M1 is a duration, not the word `met`. The case study calls this 17 of 18. The workers stored differences, not the measured values (case study section 4). Pixel scores for rounds 1 and 2 were deleted (case study limitations).

Sprint 4 self-score (`Database/.../build-report.md` lines 18–37): M12 not met (same gradient gap), M17 not met (one line starts beside an icon). M8, M9 and M10 marked met because the result files listed no spacing mismatch.

### Independent Playwright pairs, same sprint 4 page, 9 Dec

`docs/component-tests/2026-12-09-towmotive-sprint-4/report.md` lines 51–71. Passing pairs out of checked pairs.

| Metric | 1200 | 810 | 390 |
| --- | --- | --- | --- |
| M3 Font family | 115/115 (100%) | 108/108 (100%) | 110/110 (100%) |
| M4 Font size | 115/115 (100%) | 108/108 (100%) | 108/110 (98.2%) |
| M7 Letter spacing | 115/115 (100%) | 108/108 (100%) | 110/110 (100%) |
| M8 Padding | 124/138 (89.9%) | 114/131 (87.0%) | 91/122 (74.6%) |
| M9 Margin | 68/71 (95.8%) | 72/74 (97.3%) | 67/72 (93.1%) |
| M10 Gap | 18/28 (64.3%) | 12/21 (57.1%) | 14/21 (66.7%) |
| M11 Text colour | 115/115 (100%) | 100/108 (92.6%) | 102/110 (92.7%) |
| M14 Overflow | Pass (page 1200 px) | Fail (page 855 px) | Fail (page 1170 px) |
| M17 Wrapping | 103/103 (100%) | 98/98 (100%) | 94/98 (95.9%) |
| Box size and x within 2 px | 343/417 (82.3%) | 325/396 (82.1%) | 265/397 (66.8%) |

This check contradicts the sprint 4 self-score on M10 (self-score `met`, Playwright 18/28) and on M17 at 1200 (self-score `not met`, Playwright 103/103). The methods differ: the self-score trusts each worker's "none" line; Playwright pairs layers by capture id. 129 capture ids were left out because the live page rotates content (report lines 43–44).

Named faults at 810 and 390 (report lines 11–16): desktop nav stays visible and the 810 page is 855 px wide; section 04 at 390 keeps a 1140 px three-column grid and the page is 1170 px wide; car model names stay `rgb(33, 37, 41)` where the live site is white.

Section 04 at 390 in the Grok-labelled findings table: live 1929.73, Framer 1839.69, difference −90.04, FAIL (`Database/breakpoints/home/findings.md`).

Framer editability: round 3 and sprint 4 both record 0 code components. Sprint 4 says 1,178 of 1,521 frames use stack layout, 4 use grid, 229 are absolutely positioned (report line 152). Repeated cards and buttons are copied frames, not component instances (report line 141). Hover variants: 0, against 91 live `:hover` rules (report line 167). Manual fixes needed: not measured as a count. The report lists six fixes in order (lines 173–180).

## What is unproven

- That `layout-plan.mjs` caused the 17/18 self-score. Round 3 used it. There is no paired run of the same page with the split and without the script.
- That the split caused the time drop from 2h 18m 42s to 41 min. Sites, checklists, and what the clock includes all differ. Round 3 on the same site as the 41 min run took 80 min 46 s.
- Any effect of the 10 December uncommitted skill edits. No run.
