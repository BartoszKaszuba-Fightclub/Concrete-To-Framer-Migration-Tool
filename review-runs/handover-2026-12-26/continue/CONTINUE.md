# Review framework: finished on 27 December 2026

The review step is done. Nothing is committed: all work is in the working folder, on branch `review-framework`.

## Final state

- Code: `scripts/review/`, ruler `922d43b5`. Frozen copies: towmotive `2ca79825`, towmotive-2026-12-10 `2b58d373`, zeppelin-cat `6646aa7f`.
- All final checks passed on one version of the code (`tools/final.sh <new folder> with-selftest`, 127 seconds): six valid reviews, nothing moved without a message, no word lost, one card alone gives the same result, the same checks in every build of a site, the self-test OK in 85 seconds.
- Every planted mistake in every place: 13,526 places, all noticed (`npm run review:test -- --all`).
- The six reports: 124 problems, of which 116 are right, 8 are doubles of another problem, and 0 are wrong.

| Build | Complete | Looks the same | Easy to edit | Problems |
| --- | --- | --- | --- | --- |
| A | 100 % | 95.75 % | 84.01 % | 9 |
| B | 100 % | 83.13 % | 74.19 % | 7 |
| tow-1 | 88.04 % | 85.92 % | 66.52 % | 31 |
| tow-2 | 95.41 % | 96.66 % | 67.39 % | 29 |
| zep-1 | 80.18 % | 68.13 % | 50.08 % | 24 |
| zep-2 | 80.86 % | 72.31 % | 52 % | 24 |

## What is open

Only decisions of Bartosz, see "Decisions that only the user can take" in `HANDOVER.md`. When they are taken, this folder can go: the commands and the test builds are also in `scripts/review/CONTRACT.md`.

The scripts in `tools/` use a scratch folder that is gone after a restart. Change the path `S=` in them before use.
