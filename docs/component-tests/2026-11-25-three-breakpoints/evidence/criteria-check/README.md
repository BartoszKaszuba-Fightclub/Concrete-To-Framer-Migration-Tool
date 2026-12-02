# Criteria check of test 26 (test 27, 2026-12-02)

This check scores the finished result of test 26 against the success criteria of the three-breakpoints test (report, section 1) and against M1 to M18 in `docs/requirements.md`. Nothing was built or fixed.

## What was opened

- Framer project "Enchanting Whoever" (`B64kxxljgwceYGrBUPBt`), branch `zeppelin-cat-nl-bp2` (`su3mhk96y`), on 2026-12-02 at about 13:50 UTC. The main branch `zeppelin-cat-nl` and the published site were not opened.
- Before opening, `Database/breakpoints/zeppelin-cat/state.json` said `status: complete`, closed at 09:38 UTC. No file under `Database/breakpoints/` had changed in the last hour. So no other test was running.
- Four read-only Framer programs were run. Each one reported `changedNodeCount: 0` (the number of layers a program changed). No screenshots were taken in Framer.
- Local sources: `evidence/bp2-run/` (`findings.md`, `summary.md`, `run.md`, `state.json`, `page-check.json`, `page-result.json`, `fix-patterns.md`) and the 1200 build report `Database/digest/nesting/zeppelin-cat/1200/default/build-report.md`.

A row is one section at one width. The home page has 10 sections and two new widths, so there are 20 rows. Test 26 built 16 of them: sections 02 and 04 to 10, at 810 and at 390. Sections 01 and 03 were closed as needs-worker (a row the program and the worker could not finish) at both widths.

## Page breakpoints

The home page (`augiA20Il`) has three breakpoints (the screen widths at which the layout changes): Desktop `WQLkyLRf1` (1200), Tablet `zbzPpblVu` (810) and Phone `rO61bi6bq` (390).

Each section on the page is an instance (a copy placed on the page) of a section component. At each breakpoint the instance points to one replica (a width version of the component). The Framer read gives:

| Section | 1200 | 810 | 390 |
| --- | --- | --- | --- |
| 01 Contact | primary | primary `nWSmkhlHx` (kept on 1200) | primary `nWSmkhlHx` (kept on 1200) |
| 02 Gouden Lease Deals | primary | `e86ooB3sd` | `hKZqGjhUK` |
| 03 Graafmachines | primary | primary `fG8F4CWlg` (kept on 1200) | primary `fG8F4CWlg` (kept on 1200) |
| 04 Duurzame oplossingen | primary | `gFS18Qt5b` | `sk3P2oP8e` |
| 05 Meer inzicht | primary | `PKrMrhjkd` | `agA3dR4wD` |
| 06 Wat vraagt | primary | `qKRapUHMr` | `wNof4HnwX` |
| 07 Samen vooruit | primary | `zWgBvSVeh` | `Xfrx7gyFC` |
| 08 Meer dan machines | primary | `OjEHBVNQH` | `e_xnHP2zn` |
| 09 Uw Bouwplaats | primary | `Vq5pEXhhO` | `jf6Ntyqkr` |
| 10 Zeppelin Equipment | primary | `P6Y5rLtUI` | `Fr1nJ3Fp6` |

This matches `findings.md` and `page-result.json` exactly. The 16 built replicas are now named after their width ("810" and "390"). In the run of 27 November they were named "Variant 2" and "Variant 3".

## Criteria

"Not measured" means no Framer read or local file shows it. The 1200 column in the evidence refers to the scorecard of the 1200 build of 27 November.

| Criterion | Result | Evidence |
| --- | --- | --- |
| Tablet and phone breakpoints on the page | Met. Both exist. 8 of 10 sections show their own replica at 810 and at 390. Sections 01 and 03 show their 1200 version. | Framer read; `page-result.json` |
| Height within 4 px (start criterion 1) | Met in 16 of 16 built rows. The largest difference is 0.56 px (04 at 390). All 16 passed the verify step (a second run of the same program) too. The page check passed at both widths. The page is 238 px shorter than live because section 03 keeps its 1200 version. | `findings.md`; `state.json`; `page-check.json` |
| Native, no custom code (start criterion 2, M2) | Met in 16 of 16. 0 code components and 0 code overrides (code attached to a layer to change its behaviour). The replicas hold only frames, text, SVG layers and one native form field (the newsletter field in section 10). The project has no code files at all. | Framer read of all 16 replicas |
| M3 to M18 fail no more often than on the 1200 build (start criterion 3) | Partly met. Where both were measured, the replicas fail no more often than the 1200 build. M4 fails on the replicas and passed on 1200. Seven metrics are not measured on the replicas, and M6 only in part. See the next table. | see below |
| Report how many rows the script handled alone (start criterion 4) | 3 of 20 rows needed no hand fix (08, 09 and 10 at 810). 13 built rows needed a hand fix (a change a worker added on top of the script's edit list). 4 rows stayed needs-worker. | `run.md` section 3; `findings.md` FIX column |
| M1 Time | About 35 minutes for the whole run: prompt at 09:03 UTC, close at 09:38 UTC. The workers took about 17 minutes (09:10 to 09:27), with 10 workers at once. Added up, the 16 built rows took 71 minutes of worker time. The 1200 build took 78 minutes. So the two extra widths took about 45% of the time of the 1200 build. | `run.md` section 2; `state.json`; `build-report.md` M1 |

## M3 to M18 on the 16 built rows

| Metric | Replicas (810 and 390) | 1200 build | Evidence |
| --- | --- | --- | --- |
| M3 Font family | Not met. Every text layer uses Inter. The live page uses the condensed ZType font. | Not met, same cause | Framer read of font names; `build-report.md` |
| M4 Font size | Not met. In 10 of 16 rows the hand fix changes a font size. In at least 7 (02 at both widths, 04-810, 05-810, 06-390, 07-810, 09-390) the size was set away from the live size, to make up for the wider Inter font. | Met | `findings.md` FIX column; `fix-patterns.md` |
| M5 Font weight | Not measured. No hand fix changes a weight, so the replicas likely keep the 1200 weights. | Not met | `findings.md` |
| M6 Line height | Not measured as a whole. Where a hand fix set it, it was set to the live line height. | Met | `fix-patterns.md` |
| M7 Letter-spacing | Not measured | Met | none |
| M8 Padding | Not measured | Not met | none |
| M9 Margin | Not measured | Not measured | none |
| M10 Gap | Not measured | Met | none |
| M11 Text colour | Not measured | Met | none |
| M12 Fill colour | Not met in 06 and 10. The card icons of 06 and the chevrons of 10 are missing. | Not met | report, recommendation 9; `findings.md` |
| M13 Border colour | Not measured | Not met | none |
| M14 Overflow | Met, by the worker's answer to visual question 2 (all text fully visible) in 16 of 16 | Not met | `findings.md` Visual column |
| M15 Clipping | Met, by the same answer, 16 of 16 | Met | `findings.md` |
| M16 Overlap | Met, by visual question 6 (nothing lies over something else), 16 of 16 | Not met | `findings.md` |
| M17 Text wrapping | Met, by visual question 1 (no broken words), 16 of 16. Line counts were not counted. | Not met | `findings.md` |
| M18 Stacking | Met, by visual question 3 (same block order), 16 of 16 | Met | `findings.md` |

M14 to M18 rest on the workers' own yes or no answers. In the run of 27 November those answers said yes to rows with visible faults. So they are weaker evidence than a measurement.

## Surprises

- The Framer canvas does not measure the replicas. Each replica reads as 200 px tall, and every instance on the Phone breakpoint reads as 200 px tall at y −100. Only the published preview gives real heights. The heights above come from the preview, through `page-check.json`.
- The replicas are named by width now, which fixes a problem from the run of 27 November.
- The section 05 instance on the Tablet breakpoint has an empty `triggerActions` field. It has no effect.
