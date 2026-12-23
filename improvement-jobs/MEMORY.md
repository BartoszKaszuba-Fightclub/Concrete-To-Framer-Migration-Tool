# Improvement jobs memory

Updated 17 Dec 2026, 12:40. Rules, clock, one open bet, and closed tests.

## Rules

- The job is a builder that finishes a page in about ten minutes, with components built, tokens migrated, and breakpoints built, and with no loss of quality. The whole pipeline finishes, on many sites.
- Read `.cursor/SKILLS/BUILDER/BUILDER.md` before any other work. That file is the rules of the program.
- After a change, check the picture with the repo scripts before the change stays. Publish the branch preview with `scripts/framer/publish-preview.js`, then run `node scripts/framer/preview.mjs`. That script runs Playwright, measures the published page, and saves the compare images. A section height more than 4px off the live height, lost text, or a new line break means quality went backwards, and the change does not stay.
- No picture from a Playwright or browser tool, and no `tree.screenshot` or `api.screenshot`. The picture comes only from `preview.mjs`. The steps are in `.cursor/SKILLS/SCREENSHOTS.md`.
- The parent reads this file and writes one open bet. The bet is one Framer program, one exec, and one publish. The parent does not start organism workers or breakpoint workers. The builder gets one packet and builds that bet.
- A session is done when this file has the two-sentence result and one open bet. An empty open bet means the session is not done.
- The builder packet holds the mechanism and the closed mechanism it must not repeat, the files it may change, the commands, the success numbers, and the quality check. Then it stops.
- The builder does not pick the next bet and does not edit these rules.
- Test on `home` and `zeppelin-cat`, each hypothesis twice. Write two sentences: what was tested and the success measure, then whether it was achieved, why, and which mechanism is closed.
- Close the mechanism. The next bet uses the reason and names the closed mechanism it is not.
- One mechanism gets two runs. A run is one generated Framer program, one exec, and one publish, then `preview.mjs`. Organism workers and breakpoint workers are the minutes. If the first run is not faster, or quality fails, that mechanism is closed. If the first run is faster and quality holds, the second run confirms it and the third run is a different mechanism on the same part. Tokens, components, breakpoints, and Framer turns stay open.
- No third run on the same mechanism. Close it and write the next mechanism.
- A step already under 30 seconds is closed for speed work. The next bet measures the largest bucket that has no number, or it can remove at least one minute from a full page.
- Each open bet names which of components, tokens, and breakpoints it moves.
- Quality check, from `preview.mjs`: section height within 4px of the live height, the same text, and a different line break written down.
- The agent makes choices that change with the site's layout, content, or type. A script may run a step that is the same on every site.
- No script that copies one site's classes, sizes, or structure.
- A patch stays after the same command passes on both sites, twice.
- The second time the same blocker appears, write one positive rule here.
- When a fifth test directory exists, delete all five test directories. Keep the two-sentence results in this file.
- A speed or quality claim is untested until Framer runs and preview.mjs checks home and zeppelin-cat. Script checks are a prefilter.
- A missing number is a gap. Record it on the next real run. Do not close the question, and do not write a rule that forbids measuring it.
- The agent may add facts to memory. It may not add standing rules unless you ask.
- A script may prepare packets, plans, and patches. Bands, components, content, and repair stay with the agent. A script that decides those must be checked on the published page.

## Clock

- Layout plan is about 1 second on `home` and `zeppelin-cat` (test 01). Closed for speed.
- `breakpoints.mjs` on `home`: 7.55 seconds (`docs/speed-10x-MEMORY.md`).
- Full builds on record: zeppelin-cat 1200 about 78 minutes, Towmotive breakpoints about 98 minutes. Sources in `docs/speed-10x-MEMORY.md`.
- Saved logs, counted twice on 17 Dec (test 04): home 1200 is 41 minutes, home breakpoints 57 minutes (22 rows, 46 cycles), zeppelin-cat 1200 is 78 minutes, zeppelin-cat breakpoints 35 minutes (20 rows, 38 cycles). The largest line is zeppelin-cat 1200, 78 minutes. The files have no agent-turn count and no exec count.
- `compile-organism.mjs --check` on 17 Dec: home 71 ms, 11 sections ok; zeppelin-cat 52 ms, 10 sections ok. Re-run after the section-facts change: home 57 ms, zeppelin-cat 54 ms, same sections ok.
- Section facts, test 05: home 60,317 bytes from 12,110,179 of digest JSON. Zeppelin-cat 63,321 bytes from 9,993,058. The script finishes in under a second. The section step reads that file and the screenshot.
- Each breakpoint row program publishes the branch preview before it returns. The worker runs that program on every cycle.
- The in-process plan and patch match the committed CLIs. They stay. A step of 7.55 seconds is not the 78 minute line.

## Open

- One Framer program builds the 1200 page and the 810 and 390 replicas for `home`, then the same for `zeppelin-cat`. It publishes once. No organism worker. No breakpoint worker. No publish inside a per-section row program.
- This bet moves components, tokens, and breakpoints by putting them in that program. A component master is created there. It is not a later worker phase.
- Success: wall clock from the start of the exec to the `preview.mjs` result under 8 minutes on each site. Section height within 4px of the live height where the compiler and the patch already agree. A miss that needs a compile-time fix stays a miss and does not go back through a fix cycle. Same text. A different line break is written down.
- Closed mechanisms this bet must not repeat: layout-plan speed, the `btn` and `card` class stop, the three-field text-style join, counting turns from logs that do not store turns, and in-process calls for `layout-plan` and `responsive-patch`.

## Parked



## Tests

- Tested `layout-plan.mjs` on every build root of the 1200 capture for home (13 roots, 745 ms then 1020 ms) and zeppelin-cat (20 roots, 1069 ms then 980 ms). The success measure was both sites under 30 seconds on both runs with no failed plan. It was achieved, so layout-plan speed is closed. The ten-minute budget is spent in agent and Framer turns.
- Tested the `btn` and `card` class stop in `layout-plan.mjs` on those build roots, twice per site. The success measure was at least one instance on both sites. It was not achieved (home 0 of 588 plan entries, zeppelin-cat 0 of 447, both runs), because the digest nodes store no `classes` field. That class stop is closed.
- Tested a join of each text node to one text style by font family, size, and weight on home (611 nodes, 48 unique, 537 ambiguous, 26 missed, 105 ms then 45 ms) and zeppelin-cat (450 nodes, 26 unique, 360 ambiguous, 64 missed, 69 ms then 36 ms). The success measure was a unique match for at least 80 percent of text nodes on both sites, with the same counts on the second run. The counts matched and the rate was not achieved, so this three-field join is closed.
- Tested the saved logs twice with `count-turns.mjs`. The outputs matched. The largest line is zeppelin-cat 1200 at 78 minutes. `agentTurns` and `framerExecs` are null, so counting them from these logs is closed.
- Tested `section-facts.mjs` through `check-facts.mjs` on home and zeppelin-cat, each twice. The success measure is identical facts on both runs, facts under half the digest bytes, and the assignment rule placing every digest on the same organism, or under `Unlisted`, as the current `sections-prompt.md`. Re-checked after the rule change: home 124 of 124 and zeppelin-cat 122 of 122, 0 mismatches (home 60,317 of 12,110,179 bytes, zeppelin-cat 63,321 of 9,993,058). The section step now reads that file. The open bet was left as it stood.
- Tested the uncommitted in-process `planDigest` and `buildPatch` against the committed CLIs. Plans matched on 13 home roots and 20 zeppelin-cat roots. Patches matched for `clip-01` at 810 and 390 on both sites, and for home `cmp-036` at 810, home `cmp-039` at 390, zeppelin-cat `cmp-030` at 810, and zeppelin-cat `cmp-037` at 390. Adhoc digests matched `cli.ts` for home 810 `n-000003` (39 nodes), home `n-000105` (131076 bytes), and zeppelin-cat `n-000041` (108006 bytes). The change stays. It does not move the 78 minute line.
- Tested `build-packet.mjs` on home and zeppelin-cat at 1200, each twice. The success measure was identical proofs, every plan id present, the same build roots as the briefs, packet bytes at or under a quarter of the build-root digest, and programs with no publish and no screenshot. It was achieved (home 48,348 of 4,184,901 bytes, 525 plan ids, 115 text styles, 207 of 207 colours; zeppelin-cat 49,261 of 3,142,065 bytes, 408 plan ids, 95 text styles, 148 of 148 colours). The organism worker now runs that one program and does not publish. Assemble publishes once. Framer was not run, so this does not move the minute line. The open bet was left as it stood.
