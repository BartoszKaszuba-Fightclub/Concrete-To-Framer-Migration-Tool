# Timeline

Times are the ones written in the cited file. Model is stated only where a source names it.

## Before the Opus builder rewrite. Model unknown.

| When | What | Model | Source |
| --- | --- | --- | --- |
| 28 Oct–9 Nov 2026 | Collector, digest, one-width pipeline land. Many commits carry `Co-authored-by: Cursor <cursoragent@cursor.com>`. No model name. | Unknown (Cursor trailer only) | `git log`; example `9a02629`, `b2f2619` |
| 5 Nov | Yellow Hive test pass. About 32 minutes including 6 minutes with Framer disconnected. No retrievable score. | Unknown | `docs/test-report-improvement pipeline.md` section 5, as summarised in `notes/runs.md` |
| 9–10 Nov | Fixture passes 1–4 on a local HTML file. Scores 0/13, then 11/13, then 12/13. | Unknown | same test report, section 4 |
| 10 Nov | Test 4, Yellow Hive, Framer `test 4`. Page built. 59m 12s from the first prompt. Rating 10 correct and 21 room for improvement. | Unknown | test report section 5, lines 140–142 |
| 10–11 Nov | Unattended improvements 1–5, Yellow Hive. Wall times 2h 18m 42s, 1h 8m 12s, about 45 min, about 48 min. Scores: not retrieved, 23/32, 21/34, 19/34, 26/31. One reverted change stopped after the first organism. | Unknown. `ede2690` has no co-author trailer. | test report section 6, lines 150–188 |
| 11 Nov, from 19:08 | Improvement passes 1–3. Pass 2 is Towmotive, 15/32. Pass 3 is Yellow Hive, 25/32. `72ca441` stores `letterSpacing: normal` as `0em`. | Unknown | `docs/pipeline-runs/improvement.md` at `f6f5218`, summarised in `notes/runs.md` |
| 19 Nov | `6b98776` "merge after the unattended pipeline development". Tag `baseline-builder` points at this line. | No model trailer | `git log`, case study appendix A |

## Opus rewrite, 20–24 November 2026

| When | What | Model | Source |
| --- | --- | --- | --- |
| 20 Nov, 11:44–14:08 | Builder split into setup, workers, assembly. Then `layout-plan.mjs`. Commits `0e1a575`, `3309abf`, `1931967`, `a1e067d`, `7e52f75`, `67435d0`. | Claude Opus 5.5 trailer on each | `git log`; case study sections 2–3 |
| 20 Nov | Round 1. 10 of 11 sections built; section 04 failed and was repaired in Framer outside the instructions. 11 of 11 placed after a human merge decision. About 103 minutes, including about 75 minutes of waiting. Session `2f6186a2` is not exported. | Opus 5.5, as the case study states | case study sections 3–4. Session log itself is absent. |
| 20 Nov | Round 2 rebuilt five sections. Section 04 height 35px too high (pixel score 14.0). Section 06 17px too high (pixel score 15.0). Pixel files were deleted. | Same session, per the case study | case study section 4. Numbers cannot be recomputed. |
| 23 Nov, 15:05–16:25:46 | Round 3, Framer `plush-ridge`. 11 of 11. Scorecard: M12 not met, every other M-row not marked failed. M1 recorded as 80 min 46 s. 631 layers, all native. Who started the run is not in the run file. | Not written in `run.md`. Case study attributes the rewrite to Opus and says the run files do not say who started round 3. | `legacy/Database/digest/nesting/home/1200/default/build/run.md` lines 1–6; `build-report.md` lines 20–40; case study section 3 step 11 |
| 24 Nov | Case study committed (`20d8159`, `0d627e5`). | Opus 5.5 trailer | `git log` |

## Breakpoints. Scripts by Sonnet, then Opus. Later runs by Grok 4.7.

| When | What | Model | Source |
| --- | --- | --- | --- |
| 26 Nov | `11a3921` adds `breakpoints.mjs`, `responsive-patch.mjs`, `BREAKPOINTS.md`. | Claude Sonnet 5.5 trailer | `git show -s 11a3921` |
| 27–30 Nov | `01c91fd`, `7fdb5be`, `a5c336e`. Measured check, workers, page step. | Opus 5.5 trailer | `git log` |
| 27 Nov | Full pipeline on zeppelin-cat.nl. 1200 build 78 minutes. Breakpoint workers 6 at a time. Afterwards Claude's read-only check found M3, M12 and M17 not met on the 8 built rows. Height checks had passed those rows. | grok-4.7 for the orchestrator and every worker | `docs/component-tests/2026-11-25-three-breakpoints/test-log.md` lines 488, 510, 513 |
| 1–4 Dec | Further breakpoint runs. Test log names grok-4.7 as the Cursor agent. `bp3` and `bp4` findings tables name grok-4.7 per row. Claude changed scripts between some of these runs (section 10). | grok-4.7 named in the test log and in `evidence/bp4-run/findings.md` | test log lines 600, 684, 751, 791, 852, 891 |
| 26–27 Nov | Haiku tests. Report says 0 passing rows, then 4 of 4, about 203,000 tokens, 8 minutes. The assessment comment says those files are gone. | Haiku | report lines 156, 240, 271, 549; source note 21 at line 688 |

## Measured Towmotive page, 8–9 December 2026

| When | What | Model | Source |
| --- | --- | --- | --- |
| 8 Dec, 16:24–17:05 CET | Desktop rebuild, Framer branch `Towmotive-sprint 4` (`fd50g3anl`). 11 of 11. Self-score: M12 and M17 not met. M1 41 min. | Orchestrator is Cursor transcript `4ada031f` in the Grok agent-host store. `run.md` and `build-report.md` do not name a model. The organism task calls in that transcript do not set a `model` field (only two earlier zeppelin calls do, both `grok-4.7-high`). | `Database/digest/nesting/home/1200/default/build/run.md` lines 1–6; `build-report.md` lines 18–37; transcript `4ada031f` user message at 16:23 |
| 9 Dec, 07:43–08:40 UTC | 810 and 390 breakpoint rows. Findings table labels every row `Grok 4.7`. One 390 row failed height (section 04, difference −90.04). | The string "Grok 4.7" was written by the orchestrator into `state.json`. | `Database/breakpoints/home/findings.md`; sprint report line 75 |
| 9 Dec | Independent Playwright comparison. Not a self-score. | The report does not name its author as a model. | `docs/component-tests/2026-12-09-towmotive-sprint-4/report.md` |

## Not a measured pipeline run

| When | What | Model | Source |
| --- | --- | --- | --- |
| 10 Dec | Uncommitted edits to `BUILDER.md`, `GEOMETRY.md`, `ORGANISM.md`, `TOKENGEN.md`, `layout-plan.mjs` (component instances, spacers become parent gap). No run recorded. | Cursor transcript `c17d41ee`. No Opus trailer, because it is not committed. | `git diff`; transcript `c17d41ee` |
