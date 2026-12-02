# Layer fixes test (1 December): evidence

Test branch in Framer: `bp-layer-fixes-test` (id `b5c65ol4d`), made from `zeppelin-cat-nl`. Every row ran its generated program unchanged, with an empty FIX: no hand fixes. The agent instruction is in [`../prompts/layer-fixes.md`](../prompts/layer-fixes.md).

- `before/`: driver summary from the scripts before this test (all 20 rows needs-worker). Offline only.
- `round-1/`: all 20 rows, first version of the scripts. Per row: `NN.json` (edit list, extra layers, blocked layers), `NN-W-result.json` (Framer run), `NN-W-check.json` and `NN-W-compare.png` (live left, Framer right).
- `round-2/`: rows 03, 06, 07, 08, 09-390 and 10, second version (spacer names, extra-layer anchors, opacity, hugging primary for several build roots).
- `round-3/`: rows 03 to 10, third version (duplicate capture ids, no gap on space-between extra frames, hugging primary for one build root).

Root heights (live / Framer, limit 4 px). The last round that ran a row counts.

| Row | Round | 810 | 390 |
| --- | --- | --- | --- |
| 01 | 1 | 100 / 100 pass | 100 / 100 pass |
| 02 | 1 | 981.92 / 982, blocks fail | 1009.98 / 1010, blocks fail |
| 03 | 3 | 768 / 854 | 768 / 843 |
| 04 | 3 | 1947.52 / 2007 | 2441.38 / 2488 |
| 05 | 3 | 888.47 / 940 | 847.44 / 848 pass |
| 06 | 3 | 616.23 / 675 | 776.67 / 829 |
| 07 | 3 | 830.83 / 882 | 804.7 / 843 |
| 08 | 3 | 406.14 / 407 pass | 652.67 / 616 |
| 09 | 3 | 475.81 / 476 pass | 531.77 / 570 |
| 10 | 3 | 1018.69 / 1139 | 1284.38 / 1405 |

The visual answers per row are in the session log (Claude Code, 1 December). Their main points are in the report.
