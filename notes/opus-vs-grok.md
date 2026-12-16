# Why the migration pipeline finished pages after 20 November 2026

Audience: Fightclub. Question: what Claude Opus 5.5 changed, what that did to speed and quality, how the script and the skills did it, and what the files show about Opus versus Grok 4.7.

Labels: **OBSERVED** means the cited file says it. **INFERRED** means it follows from those files. **UNKNOWN** means the files do not say.

Working notes: `notes/timeline.md`, `notes/changes.md`, `notes/impact.md`, `notes/assumptions.md`. The November pass log is `notes/runs.md`.

## Summary

1. **What changed.** On 20 November, commits with a Claude Opus 5.5 trailer split the builder into setup, one worker per section, and assembly (`3309abf`), then added `scripts/digest/layout-plan.mjs`, which writes a Framer stack from measured boxes (`67435d0`). Breakpoint scripts followed on 26–30 November. The first of those commits is Sonnet 5.5 (`11a3921`), and the next three carry an Opus trailer. **OBSERVED.**

2. **Impact.** The builder started placing every section of the Towmotive home page: 11 of 11 on 23 November and again on 8 December. Wall time for a full Towmotive desktop build is 80 min 46 s (23 November) and 41 min (8 December). The earlier Yellow Hive runs were 2h 18m 42s, 1h 8m 12s, about 45 minutes, and about 48 minutes, on another site and another scoreboard. An independent check of the 8–9 December page shows typography at 115/115 on desktop and gap at 18/28. The 15-minute target was not met. **OBSERVED** as separate figures. A single "faster and better" delta is **unproven**.

3. **Mechanism.** The script replaces each worker's own translation of CSS margins into Framer gap and padding. The skill then tells the worker to build the plan. That removes a place where workers diverged, and it also copies a script bug into every section that hits it. **OBSERVED** in the script header and the case study. The double-gap bug was found and the script was changed; the two sections were not rebuilt, so the fix is **unproven** in Framer.

4. **Opus versus Grok 4.7.** Opus wrote the kit. Grok 4.7, named in the breakpoint test log, then ran that kit and finished a 1200 build in 78 minutes (zeppelin-cat, 27 November) and the breakpoint rows on Towmotive (9 December). There is no run of Grok on the pre-20-November builder, and no scored Opus run that left the old single-builder skill unchanged. The comparison is confounded. The files do not show that Opus is inherently better at this task. **OBSERVED** that the roles differed. **UNKNOWN** how the two models would score on the same skill, the same site, and the same check.

## Timeline

| Period | Dates | Who the files name | What happened |
| --- | --- | --- | --- |
| Collector and one-width pipeline | 28 Oct–9 Nov | Cursor trailer, no model name | Digest and collector. Not the builder rewrite. |
| Unattended kit loop | 10–11 Nov | No model trailer | Yellow Hive scores 23/32, 21/34, 19/34, 26/31. One change that stopped after the first organism was reverted. |
| Builder rewrite | 20–23 Nov | Opus 5.5 on the commits. Round 3 starter not in `run.md`. | Split, layout plan, two full Towmotive placements. |
| Breakpoint kit | 26–30 Nov | Sonnet 5.5, then Opus 5.5 | Driver, measured check, page step. |
| Grok runs on that kit | 27 Nov–9 Dec | grok-4.7 in the test log and in `findings.md` | Zeppelin full pipeline. Towmotive 810 and 390. |
| Independent score | 9 Dec | Report does not name a model | Playwright pairs on the sprint 4 page. |

Detail and paths: `notes/timeline.md`.

## What Opus changed

### Work split

`3309abf` (20 November, Opus trailer). Setup writes `run.md` and one brief per section. A worker builds one component and writes a result file. Assembly places the components and writes the scorecard. The commit message lists the old failures: the builder was told to spawn subagents it could not spawn, variables were bound before any layer existed, nested digests were built twice, and the first band was not placed below a fixed header.

The same day, still with the Opus trailer: stop when the Framer project cannot be opened (`1931967`), a run status that separates Prompt from Started (`a1e067d`), and fixes after the first Towmotive test (`7e52f75`).

### Layout plan

`67435d0` (20 November, Opus trailer). New file `scripts/digest/layout-plan.mjs`. The header says CSS spacing does not map one to one onto Framer stacks, and measured border boxes do. For each container the script writes direction, padding, gap, spacers, alignment, and size mode. `GEOMETRY.md` tells the worker to use those values. A screenshot may override a value once, and the override is stored.

The same commit tells workers to read `styles.shadow` and `layout.opacity`, which the case study says they had skipped when the skill did not name the field. It also switches links to the literal href. The case study lists the Framer-variable claim as not yet tested in Framer.

### Breakpoints

`11a3921` is Sonnet 5.5. It adds the driver and the patch script. Opus commits `01c91fd`, `7fdb5be`, and `a5c336e` add the measured check, the worker state file, and the page step. The breakpoint report, line 392, says the models changed between tests on purpose, and the results are not runs of one tool.

### Not Opus

The 10–11 November kit commits have no model trailer. The uncommitted edits on `clean-layers` (component instances for `btn` and `card`, spacers deleted in favour of parent gap, six Assets folders) were written on 10 December in Cursor transcript `c17d41ee`. They are not committed and no run uses them.

## Impact on speed and quality

### Before and after, only figures that exist

| | Before the 20 Nov rewrite | After, Towmotive |
| --- | --- | --- |
| Site | Yellow Hive for the scored loop | towmotive.com |
| Sections placed | UI1: aborted, then eight. UI2–UI5: nine. Test 4: eight. | Round 3: 11 of 11. Sprint 4: 11 of 11. |
| Wall time | 2h 18m 42s, 1h 8m 12s, about 45 min, about 48 min, and Test 4 at 59m 12s | Round 3: 80 min 46 s. Sprint 4 desktop: 41 min. |
| Score | 23/32, 21/34, 19/34, 26/31 on a reviewer checklist | Round 3 self-score: M12 the only `not met` row. Sprint 4 Playwright: see below. |
| Code components | UI1 records custom code none | Round 3: 631 of 631 native. Sprint 4: 0 code components. |
| Tokens, cost, retry rate | not measured | not measured |

Sources: `docs/test-report-improvement pipeline.md` lines 140–188; legacy `build-report.md` lines 20–40; sprint 4 `build-report.md` lines 5–21; sprint report lines 51–71.

### Independent quality, sprint 4 page, 9 December

| Check | 1200 | 810 | 390 |
| --- | --- | --- | --- |
| Font, size, weight, line height, letter spacing | 100% of pairs, except size and line height 108/110 at 390 | 100% | size and line height 98.2% |
| Gap (M10) | 18/28 (64.3%) | 12/21 (57.1%) | 14/21 (66.7%) |
| Padding (M8) | 124/138 (89.9%) | 114/131 (87.0%) | 91/122 (74.6%) |
| Page width (M14) | Pass, 1200 px | Fail, 855 px | Fail, 1170 px |
| Text colour (M11) | 115/115 | 100/108 (92.6%) | 102/110 (92.7%) |

The desktop self-score marked M10 met. Playwright measured 18/28. **OBSERVED** disagreement. The self-score is each worker's list of differences. Playwright pairs layers by capture id. **INFERRED:** a self-score of "Spacing: none" is not a measurement of gap.

At 810 and 390 the desktop menu stays on screen, and section 04 at 390 keeps the desktop grid. The breakpoint findings row for section 04 at 390 is a height fail: live 1929.73, Framer 1839.69, difference −90.04.

Hover states: not migrated (91 live `:hover` rules, 0 Framer hover variants). Repeated cards are copied frames. Both are in the sprint report. Manual-fix count: not measured. The report lists six fixes.

### What can be tied to a change

| Change | Result that follows it in time | Link |
| --- | --- | --- |
| Split into workers with result files | Round 3 and sprint 4 both place 11 of 11, after a period in which a placement aborted and a "stop after the first organism" rule was reverted | Consistent with the case study's claim. Not isolated: the site and the checklist also changed. |
| `layout-plan.mjs` | Round 2 heights got worse (section 04, 35 px too high; section 06, 17 px too high) and the script was then edited. Those two sections were not rebuilt. | The case study says the script caused those two misses. The repair is unproven in Framer. |
| Measured breakpoint check | Later Grok rows in `findings.md` carry a live-versus-Framer height. Many pass. Section 04 at 390 fails. | The check made the miss visible. It did not by itself produce a correct phone layout. |

UI5 scored 26 of 31 with no new kit commit (test report lines 182–188). Scores in the old loop were not a straight climb, and one pass met the 80% line without a code change. **OBSERVED.**

## Why the script and the skills changed the build

`layout-plan.mjs` reads each element's border box. Padding is the distance from the container's border box to the children. Gap is the smallest positive space between siblings along the stack axis. When the spaces differ, the script sets gap to `0px` and emits one spacer per space. The comment in the file says a spacer inside a gapped stack would add a second gap. That is the section 06 failure mode the case study describes, written into the script as a rule.

Workers used to invent that translation. The case study, section 6, says they did it differently from each other, and that they read only fields the skill names. Naming `styles.shadow` and `layout.opacity` is the skill-side half of the same idea: if the instruction does not mention a field, the field is not applied. Round 2 lost a card shadow that was in the measurement file. Round 3 kept it. The case study says why round 3 did better is unknown.

The split does a different job. A worker that dies leaves a result file, and another worker can take that brief. The old instruction told one agent to spawn children it could not spawn (`3309abf` message), which matches the aborted placements in the 10 November notes. **INFERRED** from that message plus UI1's aborted placement. The inference is not a trace of one agent deciding to stop.

The plan can also spread one mistake. The case study says a too-small box on a link was repeated down a button column. Workers were told to follow the plan. **OBSERVED** as the case study's account. The pixel files are deleted, so the 17 px figure cannot be recomputed.

## Opus versus Grok 4.7

Three explanations, weighed only against files.

### (a) The kit got better, so another model could finish too

Evidence for this:

- After the split and the layout plan, a run the case study attributes to the Opus work placed 11 of 11 (round 3).
- On 27 November a Cursor agent the test log names as grok-4.7, orchestrator and every worker, ran the full pipeline on zeppelin-cat.nl. The 1200 build took 78 minutes (test log line 488).
- On 9 December the Towmotive breakpoint rows are labelled Grok 4.7 and most height checks pass (`Database/breakpoints/home/findings.md`).
- The breakpoint report says Haiku passed 0 rows when it judged screenshots, and 4 of 4 when a measured check and a stop rule were added. Line 688 says the 4-of-4 count, the 8 minutes, and the 203,000 tokens cannot be checked against a file. Line 549 says to stop using that story because the files are gone. That evidence is **downgraded**: the report states it, and the report also says it cannot be rechecked.

Evidence against treating (a) as the whole story:

- The same Grok-labelled Towmotive breakpoints leave the desktop menu visible at 810 and 390, and leave section 04 at desktop layout on the phone (sprint report lines 11–16). Finishing a run is not the same as a correct responsive page.
- Zeppelin's height check passed rows that still had the wrong font, missing icons, and a bad line break (test log line 510). The font miss is traced to the 1200 build using Inter because ZType was not in the project (line 513).

### (b) The model was more capable

What was actually different in behaviour:

- Opus's session rewrote the skills and the script in the same day it tested them. The case study says it also repaired section 04 in Framer outside the instructions (section 3, step 6). That repair flatters the round 1 score (section 4, limitations).
- Grok workers in the 8–9 December transcript were told not to edit `scripts/` or `.cursor/SKILLS/`. They ran the skill they were given.
- Grok's zeppelin run completed. It did not fail to finish. The misses Claude found afterwards were font, fill, and wrapping on rows the height check had passed.

Nothing in the files holds the kit constant and swaps only the model. **(b) is not isolated. Do not state that Opus is inherently better.**

### (c) Prompt, harness, site, and task

All of these differ, and all are **OBSERVED**:

- Harness: the case study says Claude Code with the Framer connector. The Grok runs are Cursor transcripts.
- Site: Yellow Hive for the scored "before", Towmotive for the Opus rounds and sprint 4, zeppelin-cat for the named full Grok pipeline.
- Checklist: a 31-to-34-row reviewer score, then an 18-row self-score, then Playwright pairs.
- Human steps on 20 November: about 45 minutes to sign the connector in, and a merge decision the case study says added 31 minutes (section 3).
- Round 3's starter is not in `run.md` (case study section 3, step 11).
- The 20 November session log `2f6186a2` is not exported (case study reference 2).

### The confounding test

Is there a Grok run on the old kit, or an Opus run on the old kit that was scored and left unchanged?

- Grok on the old kit: **no file names Grok before 27 November.** The 10–11 November commits have no model trailer. Calling that loop a Grok failure would be a guess.
- Opus on the old kit: Opus started from tag `baseline-builder` on 20 November and changed the kit before the scored rounds. The first setup stop that day was Framer access, which a person then fixed. There is no scored page that Opus built with the old skill left as it was.
- Grok on the new kit: **yes.** Zeppelin, 27 November, and the Towmotive breakpoint rows, 9 December.

The model effect and the kit effect are not separable. That limits the conclusion to this: the kit change is the change that sits between "placements abort" and "11 of 11 get placed", and a second model then placed pages with that kit. It does not decide which model to assign the next migration to.

## Confidence and limits

| Conclusion | Label | Confidence | What would weaken it |
| --- | --- | --- | --- |
| Opus-trailer commits on 20 Nov added the split and `layout-plan.mjs` | OBSERVED | High | A trailer that does not match the session. The session log is not exported, so the trailer is the attribution we have. |
| Full Towmotive pages started getting placed, 11 of 11 | OBSERVED | High for those two runs | They are two runs, one site. |
| Generation became reliably faster | Unproven | Low | 80 min 46 s and 41 min are both after the rewrite, on the same site. The clocks match Prompt to Finished. The earlier clocks are other sites. |
| Desktop typography on sprint 4 matches the source | OBSERVED | High for that page and that script | One page, one day. Dynamic blocks were excluded (129 ids). |
| Gap and the phone layout are solved | Contradicted | — | M10 is 18/28. Phone section 04 fails. |
| Opus is the better model for this task | Not supported | — | No swap of model with the kit held fixed. Grok finished runs on the new kit. |
| Self-score equals visual match | Contradicted on this page | — | M10 met in the self-score, 18/28 in Playwright. |

Verification done while writing this:

- Legacy scorecard re-read: M12 is the only `not met`; M1 is `80 min 46 s` (`legacy/.../build-report.md` lines 23 and 34).
- Sprint 4 M10 re-read: 18/28 at 1200 (report line 60). Self-score line re-read: M10 `met` (`build-report.md` line 30).
- `67435d0` re-read: Opus trailer, `layout-plan.mjs` added, 361 lines in that commit.
- `11a3921` re-read: Sonnet trailer, not Opus.
- Test report line 156 re-read: the "stop after the first organism" sentence is one reverted change, not a counted frequency. The case study's "often" is broader than that line. The frequency is **UNKNOWN**. The existence of that failure mode is **OBSERVED**.
- `ede2690` re-read: author Bartosz Kaszuba, no co-author trailer.
- Grok name on the 27 November pipeline re-read: test log line 488.
- Section 04 at 390 height re-read: findings table, difference −90.04.
- Uncommitted `componentKind` re-read in the working tree and in transcript `c17d41ee`. Not an Opus commit.

Counter-evidence that was kept in the text: UI5 hit 26 of 31 with no new commit. Grok finished the zeppelin 1200 build. Sprint 4 self-score and Playwright disagree. Haiku's 0-to-4 story cannot be rechecked. Round 1 includes a hand repair.

## Open questions

1. Which model ran the 10–11 November loop? The commits do not say.
2. Which model were the 8 December organism workers? The transcript starts the rebuild and does not set `model` on those task calls. `run.md` does not say. The 9 December rows are labelled Grok 4.7 by the orchestrator that wrote `state.json`.
3. Who started round 3 on 23 November?
4. Would the layout-plan fixes hold on sections 04 and 06 if those sections were rebuilt? The case study left that undone.
5. Would Grok and Opus score the same on one site, one skill, one Playwright check, with neither allowed to edit the skill during the run? No such run exists.

## Recommendations

1. Keep the split and the layout plan. They are the changes that sit between aborted placements and 11 of 11 placed sections. Do not add another layer of site-specific rules on top. The old loop's scores fell across UI2–UI4 while rules were added, and UI5 recovered with no new commit (test report lines 158–188).

2. Score the next page the way sprint 4 was scored: Playwright pairs, capture ids, three widths. Do not take "Spacing: none" in a result file as the result. Publish that table. The self-score and the pair count already disagree on this page.

3. Do not choose the next model from this history. A useful comparison is one Towmotive rebuild per model, same git revision, same prompt, neither model editing `scripts/` or `.cursor/SKILLS/` during the run, then the sprint 4 script. Until that exists, the honest statement is that the kit change is what the timeline supports, and the model effect is not separable.

4. Leave the 10 December uncommitted skill edits out of the sprint claim. They have no run.

## Evidence index

| Id | Path | What it supports |
| --- | --- | --- |
| Test report | `docs/test-report-improvement pipeline.md` | Before scores and times, lines 140–188 |
| Case study | `docs/skill-improvement-write-up.md` | Opus attribution, the four change types, round 1–3 narrative, deleted pixel files |
| Round 3 run | `legacy/Database/digest/nesting/home/1200/default/build/run.md` | 15:05 to 16:25:46, branch `plush-ridge` |
| Round 3 score | `legacy/Database/digest/nesting/home/1200/default/build-report.md` | M12 only `not met`, 631 native layers |
| Layout plan | `scripts/digest/layout-plan.mjs` header and the uneven-gap branch | Mechanism |
| Commits | `3309abf`, `67435d0`, `11a3921`, `01c91fd`, `7fdb5be`, `a5c336e` | Who the trailer names |
| Zeppelin run | `docs/component-tests/2026-11-25-three-breakpoints/test-log.md` lines 488, 510, 513, 622 | Grok 4.7 full pipeline, 78 minutes, checks that passed too much |
| Breakpoint report | `docs/component-tests/2026-11-25-three-breakpoints/Breakpoint implementation report.md` lines 392, 549, 688 | Models mixed; Haiku numbers not recheckable |
| Sprint 4 report | `docs/component-tests/2026-12-09-towmotive-sprint-4/report.md` | Independent pairs |
| Sprint 4 self-score | `Database/digest/nesting/home/1200/default/build-report.md` | 41 min, M10 marked met |
| Breakpoint rows | `Database/breakpoints/home/findings.md` | Grok 4.7 label, section 04 at 390 fail |
| Dec 8 chat | agent transcript `4ada031f` | Rebuild started 8 Dec 16:23. Worker model not set in the organism calls. |
| Dec 10 edits | agent transcript `c17d41ee`, plus `git diff` | Uncommitted, not Opus, not measured |
| Pass notes | `notes/runs.md`, `notes/inventory.md` | November loop detail. Model still unknown. |
