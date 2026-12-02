# Framer check of the zeppelin-cat full run (2026-12-01)

Claude opened Framer project "Enchanting Whoever", branch `zeppelin-cat-nl` (`f6noi5hv9`), read-only, after the run had finished. Nothing was changed: both programs reported `changedNodeCount: 0`. The branch was last edited on 2026-11-30 at 07:43 UTC.

Local sources: `Database/breakpoints/zeppelin-cat/` (`summary.md`, `state.json`, `findings.md`, check and compare files) and `Database/digest/nesting/zeppelin-cat/1200/default/build-report.md`.

A row is one section at one width. The page has 10 sections, so there are 20 rows.

## What is in Framer

- **Page breakpoints.** The home page (`augiA20Il`) has one breakpoint, Desktop (`WQLkyLRf1`, 1200 × 8600). It has no Tablet or Phone breakpoint, so no section shows its 810 or 390 replica on the page. The run was closed on 2026-11-30 at 07:44 UTC. The page step was committed later that day, at 08:33 UTC (`a5c336e`), so this run did not have it.
- **Replicas.** All 10 replicas listed in `findings.md` exist: 8 built rows plus the 2 rows of section 02. They are named "Variant 2" (810) and "Variant 3" (390), not after their width. The page step needs width names to pick the right replica (page breakpoints test, finding 4).
- **Built rows.** 4/10 sections were built at 810 and 4/10 at 390 (sections 03, 04, 05 and 06). Fresh screenshots have the same heights as the agent's checks, for example 768 px for 03 and 2442 px for 04 at 390.

## Rows not built (12 of 20)

| Section | Reason | Kind |
| --- | --- | --- |
| 01 Contact, both widths | The phone link, logo and menu button are not layers in the 1200 build. A replica cannot add them. | Known limit: layers must be in the 1200 build, hidden (research, recommendation 2) |
| 02 Gouden Lease Deals, both widths | The run program matched 0 of 50 layers. It only reads a capture id at the start of a layer name, and this build names layers `cmp-030 n-000041`. The progress bar is also not a layer in the 1200 build. | New script bug, plus the known limit |
| 07, 08, 09, 10, both widths | The workers stopped after repeated connection failures. One retry each. 390 was never started. Section 09 at 810 had passed the height check before it stopped. | Incident, not a method failure |

## Metrics for the 8 built rows

Checked against M1 to M18 in `docs/requirements.md`. "Not measured" means no file or screenshot shows it.

| Metric | Result | Evidence |
| --- | --- | --- |
| M1 Time | About 24 minutes for the 8 built rows, from the first worker start (15:52 UTC) to the last row end (16:16 UTC), with 5 workers at once. The 1200 build took 78 minutes. The close phase ran on 28 and 30 November, so the whole run has no single end time. | `findings.md`, `build-report.md` |
| M2 Native | Met. The replicas are native frames. A replica cannot add layers, so it holds no code. | Framer read |
| M3 Font family | Not met. The headings use Inter, where the live page uses a condensed font. The 1200 build had the same problem. One worker used Fira Sans Extra Condensed in section 05 as a closer match. | `06-810-verify-compare.png`, `05-810-framer.jpg`, `build-report.md` M3 |
| M4 to M7, M9 to M11, M13 | Not measured for 810 and 390. | none |
| M8 Padding | Not met in 04 at 390. The button labels are not centred and touch the right edge, because the wider font no longer fits the padding. | `04-390-compare-buttons.png` |
| M12 Fill | Not met in 06. The icons on the cards are missing at both widths. The live page draws them from a sprite. | `06-810-verify-compare.png`, `findings.md` |
| M14 Overflow | Met. In 06 the card row runs past the right edge, as it does on the live page. | `06-810-verify-compare.png` |
| M15 Clipping | Met. Nothing is cut off. | screenshots |
| M16 Overlap | Met in the 8 rows. | screenshots |
| M17 Text wrapping | Not met in 06. A card title breaks at another word ("dealer / van Nederland" live, "dealer van / Nederland" in Framer). | `06-810-verify-compare.png` |
| M18 Stacking | Met. The order of blocks matches the live page in all 8 rows. | screenshots |
| Height within 4 px | Met in all 8 rows, also on verify. | `state.json`, verify check files |

The worker answered "yes" to all seven visual questions for every built row. The compare images still show a wrong font, missing icons and an off-centre button label. So the visual check passed rows with visible differences.

## Requirements

| Requirement | Result |
| --- | --- |
| Three breakpoints, without a much longer recreation time (report requirement) | Not met for the page. 8 of 20 rows were built in about 24 minutes, but the page has no tablet or phone breakpoint. |
| Must 3: responsive layouts for desktop, tablet and mobile | Partly met. There are replicas for 4 of 10 sections. |
| Must 4 and Should 7: native, editable components | Met for the replicas. Width names are missing, which makes them harder to maintain. |
| Must 5: content and style mapping | Not met: font family, icons and one button padding (see the metrics). |
| Must 7: minimal code overrides | Met. No code. |
| Could 2: compare source and output across breakpoints | Met. Every built row has a live and Framer compare image, checked twice. |
| Could 6: repeatable workflow with checks | Met for the built rows. The verify step re-ran each program and got the same heights. |

## Screenshots

| Went well: section 05 at 810, the condensed heading font picked by the worker | |
| --- | --- |
| ![Section 05 at 810 in Framer](05-810-framer.jpg) | |

| Went wrong: section 04 at 390, button label off-centre (live left, Framer right) |
| --- |
| ![Section 04 at 390 buttons](04-390-compare-buttons.png) |

| Went wrong: section 06 at 810, wrong heading font and missing card icons (live left, Framer right) |
| --- |
| ![Section 06 at 810 compare](06-810-verify-compare.png) |
