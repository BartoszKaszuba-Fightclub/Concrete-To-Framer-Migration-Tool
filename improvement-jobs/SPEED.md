# Speed review memory

Updated 27 Dec 2026. Read this before a speed bet. The loop is `.cursor/SKILLS/REVIEW-CHANGE.md` with its part `.cursor/SKILLS/SPEED-REVIEW.md`. Score with `node scripts/speed/score.mjs`.

## Job

A builder that finishes a page in about ten minutes, with components, tokens, and breakpoints, and with no loss of quality versus the frozen baseline. The whole pipeline finishes, on `towmotive` and `zeppelin-cat`, at build width 1440.

## Sites

- `towmotive` is the Towmotive home page. Capture width 1440 is on disk in this checkout. Digests for 1440 are on disk and are not all in git.
- `zeppelin-cat` is the second site. Git holds a 1440 capture with `structure.json` and assets. Digests for 1440 are not in that capture. Write tokens and digests from the frozen structure before the first probe.
- Older clocks below used slug `home` at 1200. `home` is the same Towmotive page at the old build width. Do not mix a 1200 clock with a 1440 run.

## Clock

Historical, not a 1440 baseline:

- Layout plan about 1 second on the old captures. Closed for speed.
- `breakpoints.mjs` on `home`: 7.55 seconds.
- Full builds: home 1200 about 41 minutes, zeppelin-cat 1200 about 78 minutes, home breakpoints 57 minutes, zeppelin-cat breakpoints 35 minutes. Sources: the saved logs, counted on 17 Dec 2026 (git history of `improvement-jobs/MEMORY.md`, commit `1b0edc2`), and `docs/speed-10x-MEMORY.md`.
- Record of 27 Dec 2026, four sections of Towmotive at 1440, no page and no breakpoints, Haiku agents on high effort: 14 and 15 minutes from the prompt to the last preview. The setup took 5 and 6 of them.
- Saved logs do not store `framerExecs` or `publishes`. A new probe writes those counts in `clock.json`.

Speed probes now build one representative organism at 1440. Building workers run as Haiku agents on high effort. Breakpoints stay parked until that 1440 organism holds the floor. The 22 Dec full-page clocks below are history. The next bet waits for a new 1440 baseline under that probe.

1440 full-page baseline buckets, from the 22 Dec run files. Collect and sections were skipped; the frozen captures were already on disk.

| Bucket | towmotive | zeppelin-cat |
| --- | ---: | ---: |
| setup | 60 s (`run.md` Started 13:49 to Setup done 13:50) | 60 s (`run.md` Started 14:19 to Setup done 14:20) |
| organisms | 495000 ms | 347000 ms |
| assemble | 27 s (`assemble-run.js` 14:00:27 to `run.md` Finished 14:00:54) | 38 s (`assemble-run.js` 14:27:08 to `run.md` Finished 14:27:46) |
| breakpoints | 1030489 ms | 1069410 ms |
| desktop wall (setup through assemble) | 714000 ms | 526000 ms |

A bucket under 30 seconds is closed. Towmotive assemble is closed. Setup, organisms, and zeppelin assemble stay open. Breakpoints stay parked.

## Baseline runs

One-organism 1440 probe, Haiku agents on high effort:

- towmotive organisms: missing
- zeppelin-cat organisms: missing
- towmotive desktop: missing
- zeppelin-cat desktop: missing
- towmotive full: missing
- zeppelin-cat full: missing

Full-page history, 22 Dec 2026:

- towmotive organisms: `improvement-jobs/runs/2026-12-22-baseline-organisms-towmotive-1/`
- zeppelin-cat organisms: `improvement-jobs/runs/2026-12-22-baseline-organisms-zeppelin-cat-1/`
- towmotive desktop: `improvement-jobs/runs/2026-12-22-baseline-desktop-towmotive-1/`
- zeppelin-cat desktop: `improvement-jobs/runs/2026-12-22-baseline-desktop-zeppelin-cat-1/`
- towmotive breakpoints: `improvement-jobs/runs/2026-12-22-baseline-breakpoints-towmotive-1/`
- zeppelin-cat breakpoints: `improvement-jobs/runs/2026-12-22-baseline-breakpoints-zeppelin-cat-1/`

Baseline quality misses stay recorded. They are not this session's work. Towmotive organisms: 02 11.94 px, 03 27.02 px. Zeppelin organisms: 03, 05, 06, 07, 08, 10 height misses; missing fonts stored Inter. Towmotive breakpoints: built 11, needs-worker 22, page check FAIL. Zeppelin breakpoints: built 20, needs-worker 10, page check FAIL.

## Closed

- layout-plan speed
- `btn` and `card` class stop (`classes` field missing on digest nodes)
- three-field text-style join (font, size and weight fit exactly one style for only 48 of 611 texts on home and 26 of 450 on zeppelin-cat)
- counting turns from logs that do not store turns
- in-process calls for `layout-plan` and `responsive-patch` (plans matched; the 78 minute line did not move)
- `build-packet.mjs` as a speed claim without a Framer run
- towmotive assemble (27 s)
- page-verify (close measures built rows on the assembled page and skips the verify re-run of `NN-W-run.js`)

## Open bucket

**organisms** is the largest open 1440 bucket from the full-page history: 495000 ms on towmotive and 347000 ms on zeppelin-cat. Those clocks do not score the one-organism probe. Measure a new organisms baseline on both sites before the next bet. Breakpoints stay parked.

## Parked

One Framer program that builds the whole page and publishes once, with no workers. Tried on 16 Dec 2026 on Towmotive (`docs/speed-10x-MEMORY.md`): at 1200 all 11 sections were within 4 px of the real height, at 810 7 of 11, at 390 5 of 11. It made plain layers, no components. The time of a whole page was not measured, and Zeppelin Cat was not tried. Its script `compile-organism.mjs` was never committed and is gone.

## Results

Close-phase page verify measured each built breakpoint row on the assembled preview after one `page-run.js` publish and did not re-run that row's program; KEEP needed both sites at least 60 s faster than the baseline with the clock floor held. The change did not stay: towmotive saved -294510 ms and zeppelin-cat saved -160504 ms, zeppelin-cat section 09 left the 4 px band the baseline held, and page-verify is closed.
