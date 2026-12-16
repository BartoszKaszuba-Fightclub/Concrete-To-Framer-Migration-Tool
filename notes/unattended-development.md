# Unattended development of the Concrete to Framer tool

Audience: a technical lead deciding how to build an AI pipeline that improves itself, and where to keep the model out of the loop.

The evidence is the November 2026 run notes on git branch `any-site` at commit `f6f5218`, the commits those notes name, and the skills added in `658be3f`. The 18 November test report (`docs/test-report-improvement pipeline.md`) summarises the same passes and says it does not re-run them. A later attempt to open the Framer branches stopped on the login page, so the pages were not rechecked for this document either.

Observed facts are tied to a file or a commit. A sentence marked as inference is a reading of those facts. Gaps are in Open questions, not filled in here.

## Summary

From 10 to 11 November 2026 an agent loop built Yellow Hive in Framer, scored the page, and committed changes to the migration kit. Five passes on that one site ended when the fifth scored 26 of 31 (83.9%) and the stop rule fired. The same evening the loop was rewritten to alternate Yellow Hive and Towmotive, and to stop only when both sites were at or above 80%. Towmotive then scored 15 of 32. Yellow Hive, rebuilt after the Yellow Hive node recipes had been removed from the builder skill, scored 25 of 32. The prepared next Towmotive pass has a context file and no result.

Two things in that record are worth copying. Failed rows were turned into separate commits, and a second reviewer could revert a commit without deleting the history. On the first pass that reverted a stop-after-the-first-section rule, a double-drawn button, and a filled-in empty link (`docs/pipeline-runs/unattended-improvement-1.md`).

The rest of the record is why a percentage stop is a weak control. The denominator moved from 32 to 34 to 31 as Other rows were written and then not written. Counting the three dropped rows as met still leaves the fifth pass above 80% (finding 2), so the stop is not only a change of denominator. The fifth pass added no kit commit; it measured the fourth pass's commits, and it stopped while letter-spacing was still `-0.02em` and the header sat over the hero. The builder skill that produced 26 of 31 was a script of Yellow Hive node ids. Removing those ids dropped the next Yellow Hive score back under 80%, and the second site never got close. `npm test` stayed at 29 passed on every pass that records it. That command runs extractor, digest, and token unit tests (`package.json` at `f6f5218`). It does not open Framer.

The author's reflection, written on 18 November, is that the tests were too large, the overview of the changes was lost, and each change was not really checked (`docs/test-report-improvement pipeline.md`, section 11).

## What was run

### The machine

The kit has four stages. The collector writes the capture, the tokens, and the digests. The section step names the bands. The builder places those bands in Framer. A review scores the page (test report, section 2).

During the five Yellow Hive passes the review and the improver are described inside the run notes, not yet as the skill files. Each failed row got its own proposal, with evidence and a risk. A senior grouped proposals into themes and dropped some. Each kept theme became a commit. A fresh review returned keep or revert. `npm test` was run. The last line is `Next: rerun once` until pass 5, which says `Next: stop`.

On 11 November at 19:08, commit `658be3f` writes that procedure down and changes it:

- `.cursor/SKILLS/unattended-pipeline-improvement/SKILL.md` runs the pipeline, reviews, and calls ultra improvement when the score is under 80%. It alternates `https://yellowhive.com/nl` and `https://towmotive.com/`. It stops when each site has a pass at or above 80% in `docs/pipeline-runs/improvement.md`. It tells the agent not to ask anyone, and not to write another `unattended-improvement-<n>.md`.
- `.cursor/SKILLS/ultra-improvement/SKILL.md` dispatches one read-only subagent per unmet row, then a senior, then a reviewer of the senior, then one implementer per file in a detached worktree, then `npm test`, then a fresh reviewer per commit who may `git revert`. A proposal that names a node id, a label, a colour, or a pixel from the current page is dropped.
- `.cursor/SKILLS/unattended/SKILL.md` is the general rule for a run where nobody can answer: decide, do not ask, do not merge to the base branch.

`docs/agent-rules.md` has been in the tree since `8382ef1` on 10 November. Through UI5 it asks for one subagent per unmet requirement, a new reviewer, and the smallest change that would meet the row. The ban on naming one site's nodes is added later, in `658be3f`. Finding 3 quotes both versions.

Framer project for the public pages: Enchanting Whoever (`B64kxxljgwceYGrBUPBt`). Width 1200. UI1, UI2, and UI3 say the Framer branch was created from that project's main. UI4 and UI5 name a new branch and do not repeat that sentence. The test report says each of the five runs builds a new Framer branch. UI4 and UI5 say the page was not published. The earlier pass notes do not use that word.

### Passes

| Pass | When (+0100) | Site | Framer branch | Score | Kit change in that pass |
| --- | --- | --- | --- | --- | --- |
| UI1 | 10 Nov, 16:41–19:00 | Yellow Hive | `airy-halo` | No fraction recorded | Several commits kept, four reverted |
| UI2 | 10 Nov, 20:23–21:31 | Yellow Hive | `silken-ember` | 23 of 32 (71.9%) | Letter-spacing, first-organism stop, and a 305px row dropped before commit |
| UI3 | 10 Nov, 22:42–23:27 | Yellow Hive | `linen-beacon` | 21 of 34 (61.8%) | Stale-capture delete, source order, cookie logo, one hero slide |
| UI4 | 11 Nov, 00:27–01:15 | Yellow Hive | `sunlit-prism` | 19 of 34 (55.9%) | Twelve commits, including the M1 clock and Yellow Hive node recipes |
| UI5 | 11 Nov, file stamps 02:43–03:39 | Yellow Hive | `golden-crest` | 26 of 31 (83.9%) | None. Stop. |
| IP1 | 11 Nov, 19:08, commit `658be3f` | No page | — | No score | Yellow Hive node ids removed from `BUILDER.md`. Loop skills added. |
| IP2 | 11 Nov, 19:09–19:45 | Towmotive | `silken-delta` | 15 of 32 | `72ca441` (20:49) stores `normal` as `0em` and tells the builder to send `0em` |
| IP3 | After IP2, no step clock | Yellow Hive | `mellow-harbor` | 25 of 32 | SVG paint, pseudo offsets, consent text, placement clock. All slices kept. |
| Next | Context only, `f6f5218` | Towmotive | `sunlit-glow` | No record | — |

Detail, including the precursor fixture and Yellow Hive runs from 5–10 November, is in `notes/runs.md`. Those precursors matter because the loop keeps citing them: the letter-spacing rejection comes from fixture pass 2, and the 15-minute generation target comes from the implementation spec and from test 4, not from the criteria file that was committed later.

Wall times the notes state: UI1 2h 18m 42s, UI2 1h 8m 12s, UI3 about 45 minutes, UI4 about 48 minutes. UI1 and UI2 each aborted the first placement and resumed. UI5 does not state a runner wall time. The stamps in that file run from the capture at 02:43:43 to `build-report.md` at 03:39:24.

### What was not this loop

The 20–23 November builder rewrite (`docs/skill-improvement-write-up.md`) is the next experiment, with a person in the loop. It split the builder into setup, one worker per section, and assembly, and it added a layout-plan script. Round 1 and round 3 each placed 11 of 11 Towmotive sections. Round 3 reported 17 of 18 checks. The case study says a build with nobody watching was not tested, the same agent built and scored the sections, and the early scoring files were deleted.

A Xelion build on Framer branch `hazy-halo` is in the Database snapshot at `b2f2619` (18 November). It has no score and no pass note. Breakpoint tests from 25 November and the December atomic-reuse work are different methods. They are in `notes/inventory.md` and not in the table above.

## Findings

### 1. Separate commits and a revert path are the part that worked

UI1 records three reverts that match failures the themes themselves predicted:

- `b51f521` returned after the first organism. Reverted by `068cdbc`. The note says the stop left the rest of the page unplaced. A second attempt, `647fce3`, was reverted by `76da15e` for the same reason.
- `10f4096` drew button atoms again beside the layers already drawn. Reverted by `b25913c`.
- `e1a8a63` filled an empty href. Reverted by `144702a`, because Alle merken had been left for the designer.

`npm test` was 29 passed after those reverts. The fresh-review step in `ultra-improvement` is the same idea written as a skill: the reviewer did not build the change, and a revert stays in the history.

Inference: the useful unit of an auto-improve loop is a reversible commit tied to one theme, not a higher score. The score on the next full build is what tells you the commit was worth keeping. UI1 does not have that next-build score as a fraction.

### 2. The percentages are not one series

The pass notes state the scored sets:

- UI2: 7 Must, 6 Should, M1–M18, and one Other row. 23 of 32.
- UI3: the same 31, plus three Other rows. 21 of 34. The file says the two percentages do not share a denominator, and that pass 2 was 23 of 32.
- UI4: 19 of 34, with three Other rows named (phone and email icons, the LinkedIn mark, corner radius).
- UI5: 26 of 31. "No Other row was written."

7 + 6 + 18 = 31. Adding the Other rows the review happened to write is what makes 32 and 34. The skill that defines this rule is committed later the same day (`658be3f`). The arithmetic matches the counts the earlier notes already print, and `docs/agent-rules.md` already lists those 13 requirements.

UI4 lists the rows it missed. UI5 says it newly met alt text, M1, M4, M8, M11, M12, and M18, and that the three Other issues did not come back as rows. 19 + 7 = 26, and dropping three Other rows from the denominator leaves 31. That arithmetic is consistent with the two files. It is not an independent re-score. `docs/met-by-run.md` reconstructs the met rows by leaving out the named failures, and it says so.

UI5 also says the pass added no kit commit. The kit it built with is the UI4 set. So the jump from 19 of 34 to 26 of 31 is the UI4 commits landing on the next build, together with a smaller denominator. Reading the test report's sentence "26 of 31, with no new commit" as "the score rose with no code change" drops the UI4 commits. The test report, section 9, does say the score went 23 of 32, then 21 of 34, then 19 of 34, then 26 of 31 with no new commit. Both the sequence and the missing distinction are in that paragraph.

Rows also moved backwards between passes, on the lists the files do give. UI2 had met headings, capture, nested layers, and editable result (`docs/met-by-run.md`, taken from the UI2 failure list). UI3's own met list omits those four and says headings were still h1. UI4 says it newly met them again. The percentage was falling while previously met rows were being lost and regained.

One of UI3's new failures is a review mistake the same note describes: the reviewer looked for the screenshot in the nesting folder, and the file says the PNG was at `Database/Screenshots/nl/1200/default/screenshot.png` with that path stored on every digest. That row counted in the 21 of 34.

The smaller denominator on UI5 is real, and it is not sufficient to explain the stop. UI4 missed 15 rows (12 named, plus 3 Other). UI5 still misses 5 of the named ones and does not write the 3 Other. Counting those 3 as met, on the old 34, is 29 of 34. UI3 says 80% of 34 is 28. 29 still clears that. This 29 is arithmetic from the two lists. Neither pass prints 29 of 34.

### 3. The kit that "passed" was a script for one page

UI4's themes name `n-000066`, and the menu labels Buy & Build, Shared Service Center, Onze vestigingen, Vakgebieden, ESG, Persberichten, and In het nieuws. Those sentences were committed into `.cursor/SKILLS/BUILDER.md`. At `348ea5c`, the commit that records UI5, that file is 85 lines and `n-000066` still occurs three times. Each numbered step is one very long line, so the line count hides the size.

`658be3f`, improvement pass 1, replaces those steps with rules that read the digest. The diff adds: "The same steps apply to every capture. Read lengths, colours, labels, and hrefs from the digest and the token file. Do not carry a node id, a label, or a pixel from a previous site into this build." `git grep n-000066 658be3f -- .cursor/SKILLS/BUILDER.md` finds nothing. No page was built on that commit.

The next built page is Towmotive, 15 of 32 (`improvement.md`, pass 2). Yellow Hive after that, on `mellow-harbor`, is 25 of 32 (pass 3). The stop rule now requires both. Neither qualifies. Pass 3 does not name which rows were met, so the 25 cannot be lined up against the 26 of 31.

Inference: 26 of 31 measured a builder that had been told the Yellow Hive node ids. Once those sentences were removed, the recorded Yellow Hive score went back under the stop line, and the second site showed the kit did not carry over. That inference depends on the scores as recorded. It does not depend on a visual recheck, which was not done.

During UI1–UI5 the written rule was the opposite emphasis. `docs/agent-rules.md` at `da49527` (the UI4 record) says to take the smaller option, and the gap agent "writes why it failed and the smallest change that would meet it." The same file at `658be3f` is edited to reject a change that names one site's nodes, labels, colours, or pixels, and to ask for a change that would still hold if the cited node were swapped. That edit is in the commit that deletes the node ids.

`ultra-improvement`, added in that same commit, says a change that names a capture node id, a Framer node, a page label, a site URL, or a pixel recipe is not a kit change. The five Yellow Hive passes had already committed those recipes under the earlier "smallest change" rule. The ban arrived after the stop.

### 4. The loop was allowed to edit the score

M1 is "time to first completed component". The criteria text added in `658be3f` says only that the first usable component takes too long. It does not give a number. The number 15 minutes is in `docs/poc-v2/implementation-spec.txt` (item A12) and in `docs/pipeline-runs/test-4-rating.md` ("Target is under 15 minutes"). Test 4 failed that target at 59m 12s. Metrics pass 3 met it for four bands saved in under 15 minutes, and left the rest of the page out (test report, section 5).

During the loop the clock's definition was committed by the improver:

- `2bb2139`, in the UI4 set: score M1 from `first-component.md`.
- `cfd94ca`, same set: write that file and keep building. The UI4 note says the page still failed M1 because the first component was named only at the end of the turn.
- UI5 is the first build that has the file. `first-component.md` is timestamped 03:13:42. Placement was asked after 03:00:07. The note marks M1 met. It does not say which threshold the reviewer used.
- On the two-site loop, `17458b4`, `d4ac8ec`, and `a44bd20` move the start again, to `placement-start.md`, because a timing table that ends earlier belongs to another run.

Inference: part of the M1 work is a real bugfix (do not time this page with the previous run's table). Part of it is the improver changing the quantity the stop rule reads. A loop that can commit the definition of a passing score can meet that score. UI5's M1 is the clearest case, because the previous pass failed M1 and the next pass met it with no further kit commit beyond the clock change that was already in the UI4 set.

### 5. A rejected Framer limit was opened again

Fixture pass 2 left letter-spacing at `-0.02em`. The gap note for that pass is what every Yellow Hive senior cites when it drops the proposal to send `0`, `0px`, or `0em`. UI1, UI2, UI3, and UI4 each drop that theme. UI4 adds the reason for not leaving letter-spacing unset: all 25 styles are `normal`, so dropping the presets would drop the font family, weight, and line-height rows that were met. UI5 still stores `-0.02em` on the h1 style and does not send `0`, `0px`, or `0em`.

`72ca441` (11 November, 20:49), the kit commit for improvement pass 2, replaces this in `BUILDER.md`:

> When `letterSpacing` is `normal`, keep that keyword. Do not send `0`, `0px`, or `0em`.

with:

> When `letterSpacing` is `normal`, send `0em`.

The token schema description changes from "Keep the keyword normal. Do not replace it with 0." to "The computed keyword normal is stored as 0em." The pass note says the digest still records the keyword as unsupported while treating it as the same tracking as `0em`.

The pass 2 and pass 3 notes do not say whether Framer stored `0em` or `-0.02em` on those branches. The earlier passes say Framer rejects the keyword `normal` and stores `-0.02em`, and that sending a zero length was already rejected on the fixture.

### 6. The automated check did not measure the page

Every pass that records `npm test` reports 29 passed and 0 failed, including UI1 after the reverts, UI4 after the slice commits, UI5, and both two-site builds. The script at `f6f5218` is unit tests under `tests/extractor`, `tests/digest`, and `tests/design-tokens`. The page score went from 23 of 32 down to 19 of 34 and the test count did not move.

`ultra-improvement` treats a failing `npm test` as a reason to revert the round. A passing `npm test` is not a reason to keep a theme. The keep/revert decision is a fresh agent's reading of the diff. On UI4 that agent said revert `b25c383` for M14, and the pass kept the commit anyway. The run note's reason is the measured footer box: x 30, width 1140, ending at 1170, so the row does not pass 1200. The 18 November test report says the note explaining why the commit stayed was not found. The note is in `docs/pipeline-runs/unattended-improvement-4.md`, under "What the reviewer changed". The summary and the source disagree, and the source has the explanation.

### 7. Another sentence did not fix a rule the builder was already ignoring

UI3 failed headings. The senior dropped a new heading-tag theme because `BUILDER.md` already told the builder to set the layer tag after the preset, and the build still left the h2s as h1 (`unattended-improvement-3.md`). UI1 had already kept `6a829e7` for that rule. UI4 then reports headings met, with no new heading commit in the UI4 list. The notes do not say what the builder did differently on UI4.

Inference, marked as such: repeating a skill sentence is a weak fix when the previous build already had the sentence and still missed the row. The record shows the miss and the dropped theme. It does not show why the following pass met the row.

### 8. The follow-on rewrite confirms the same limits, with a person present

The case study (`docs/skill-improvement-write-up.md`) takes the falling scores and the first-section stops as its reason to split the builder. What it measured:

- Sections placed: 11 of 11 on Towmotive in round 1 (20 November) and round 3 (23 November). That is the outcome the first-organism reverts in UI1 were aiming at, reached by splitting the work per section and saving state in files.
- Time: round 1 about 103 minutes including about 75 minutes waiting on access and a merge decision. Round 3, 15:05 to 16:25:46, 80 minutes 46 seconds. The 15-minute target was not met. The case study says the earlier 45 minutes to 2 hours 18 minutes were a different site and a different checklist, so only "sections placed" compares directly.
- Quality checks: round 3, 17 of 18, scored by the builder reading its own work back. For fonts, colours, and spacing, "passed" means the worker listed no difference. The values were not stored. The case study says they cannot be re-measured from the report.
- A hand repair of section 04 in round 1 is in the session log. The case study says that repair flatters the round 1 score.
- The agent changed a link rule from a Framer error message without a test, and round 2 shipped empty links. It reversed the rule in the last commit of 20 November.
- A reviewer agent found two rules that contradicted each other.
- Section 7 rejects "adding more rules after each failure" and cites the test report.

The case study also records three places a person was required: signing the Framer connector in (about 45 minutes), choosing to merge the extra Framer branches, and declining a rebuild of sections 04 and 06. The layout-plan script was written because Bartosz asked for it, after workers had each translated CSS differently.

Inference: the model was the wrong tool for the translation of measured boxes into stack direction and gaps, once that translation could be a script. The case study's own result files are the evidence that the script then had two height bugs, and that those sections were not rebuilt, so the script fix is unproven in Framer.

## Conclusions

1. An auto-improve loop can keep a change under control when each change is one commit, a reviewer who did not write it can revert it, and the revert stays. That happened on UI1, and it is what `ultra-improvement` specifies. Source: `unattended-improvement-1.md`, `ultra-improvement/SKILL.md` at `658be3f`.

2. A single percentage on one site is not evidence the kit improved. UI5 stopped at 26 of 31. The three Other rows from UI4 were not written. If those three are counted as met instead of dropped, the same row flips are 29 of 34, and 29 is still at least the 28 that UI3 calls 80% of 34. The shrinking denominator makes 19 of 34 and 26 of 31 hard to compare. It is not, on these lists, the only reason the stop fired. The page that stopped the loop still had letter-spacing at `-0.02em` and the header over the hero, the skill file still named that site's nodes, and Towmotive had not been built. Source: `unattended-improvement-4.md`, `unattended-improvement-5.md`, `BUILDER.md` at `348ea5c`, `improvement.md` passes 2 and 3. The 29 of 34 figure is arithmetic from those two failure lists, not a score the pass notes print.

3. The second site is the test that matters, and it has to use the same rows. Towmotive at 15 of 32 and Yellow Hive at 25 of 32 never met the two-site stop. The row lists for those two scores were not written down, so a later reader cannot see which rows moved. Source: `improvement.md`.

4. Page facts do not belong in a skill as node ids. `658be3f` deleted those ids and left generic rules in place (read the digest, do not return after the first organism, set the heading tag on the layer). The capture and digest changes that stayed useful across the two-site pass are the ones pass 3 lists: SVG paint, pseudo offsets, consent colour and text, and the placement clock. Source: the `658be3f` diff, and `improvement.md` pass 3 naming commits `5307f75` through `f37a9ee`.

5. The model should not own the score. The improver committed new definitions of M1. The builder in the November 20 rewrite scored itself and stored differences rather than values. `npm test` never saw the page. Source: `2bb2139`, `a44bd20`, the case study section 4, `package.json` at `f6f5218`.

6. A platform rejection has to be an input to the next loop, not a theme it is free to rediscover. The zero letter-spacing values were rejected on the fixture, dropped four times by the senior, and then sent as `0em` in `72ca441`. Source: UI1–UI5 notes and that commit.

7. Someone still has to be available for access, for Framer creating extra branches, and for accepting that a score is about the page. The unattended skill exists because a question stops the run until a person returns. The 20 November session spent about 45 minutes on login and 31 minutes on a merge decision. Source: `unattended/SKILL.md` at `658be3f`, case study section 3.

## Open questions

- Whether anyone was watching the five passes titled unattended. The notes and the later skill say not to ask. The commits are authored as Bartosz Kaszuba. UI4 and UI5 say the committer name was filled in because the global email was unset. That does not say who was present.
- Which rows made up Towmotive's 15 of 32 and Yellow Hive's 25 of 32. The pass sections have no row table (`improvement.md`, and `docs/met-by-run.md` says the same).
- UI1's score as a fraction. The file lists failures and a set of met rows, and states no total.
- Whether Framer accepted `0em` on `silken-delta` or `mellow-harbor`. The pass notes do not say.
- Which numeric rule marked M1 met on UI5. The stamps are compatible with "under 15 minutes" if the clock starts when placement was asked. The note does not say that was the rule. The criteria paragraph has no number.
- Why headings were met on UI4 after UI3 had the rule and still failed them.
- What happened on Framer branch `sunlit-glow`. The context file prepares that pass. `any-site` has no later commit.
- Who built `hazy-halo`, and whether it was part of this loop. The build report is a Xelion page with a long missing list and no score.
- Whether an independent read of the Framer pages would confirm 26 of 31 or 17 of 18. The test report says the branches were not reopened. The case study says the round 3 checks were not independently measured, and lists that as still unknown.
- Who started builder-flow round 3, and with which tool. The case study says the run files do not say.
- The 20 November session log (`2f6186a2`) was not exported. UI1–UI5 have no raw transcript in the repo. The run notes are the agent's own record of its review.

## Recommendations

These are for a later pipeline. They follow the findings above.

1. Freeze the rubric in git before the first pass, and forbid the improver from editing it. Same rows on every pass. Other rows either always count or never count. M1 gets one start event, one end event, and one number, written in the criteria file. This loop changed the M1 clock in the UI4 commits (`cfd94ca` writes `first-component.md`, `2bb2139` scores from it) and again on the two-site loop (`17458b4`, `d4ac8ec`, `a44bd20` start from `placement-start.md`). Other rows were optional, so the denominator moved.

2. Keep a change only when the next build on a second site does not lose a row that was met, on that frozen rubric. Write the row table into the pass note. Improvement passes 2 and 3 stored a fraction and not the rows, so the stop rule cannot be audited. The two-site rule itself was added in `658be3f`, after UI5 had already stopped.

3. Put a page fact in the capture or the digest, in a field the builder already reads. If the only way to express the fix is a node id in a skill, leave the row unmet and record the missing field. That is what `ultra-improvement` says, and what UI4 did not do. `658be3f` is the cleanup, and it cost the score that had triggered the stop.

4. One commit per theme. A reviewer who did not write the diff returns keep or revert. A revert stays. Do not override a revert inside the same pass. UI4 kept `b25c383` after the fresh review said revert. Whatever the box measurement shows, the loop's own second opinion was discarded in the pass that produced the "passing" kit.

5. Give the loop a check that fails when the page gets worse. `npm test` at 29 passed did not. The check has to be the frozen rows, computed from stored values, by something other than the agent that built the page. The case study's section 7 puts an independent score first for the same reason.

6. Feed known platform rejections in as closed input. Letter-spacing `normal` became `-0.02em`, and zero lengths had already been rejected. The next loop should not have been able to commit `72ca441`'s "send `0em`" without a new Framer result that shows the value sticking. Record the rejection in the build report and leave the row unmet. That is also the test report's recommendation in section 8.

7. Do not add a skill sentence when the current skill already contains it and the latest build still misses the row. UI3 is that case for heading tags. Find the stage that dropped the fact, or leave the row open.

8. Use a script for a translation that has a table: measured boxes to stack direction, gap, and spacers. Use the model to propose which stage dropped a fact, and to write the commit message. The 20 November workers improvised that translation differently until a script existed, and the script's two height bugs were found by measuring, not by another skill sentence (case study, sections 6 and 7).

9. Stop on all of: every site in the rotation, the frozen rows, no edit to the rubric in the round, and a written list of the misses you are willing to keep. UI5 stopped on the percentage alone. The header was still over the hero.

10. Keep a person on the path for Framer login, for extra branches Framer creates on its own, and for the decision that a score is real. The unattended skill is right that a question kills an unattended run. The 20 November session shows which questions actually came up. Put those answers in the run's input (project, account, what to do with a child branch) so the run does not have to ask.

## Evidence index

| Claim | Where |
| --- | --- |
| Pass narrative, scores, times, kept and reverted commits | `git show f6f5218:docs/pipeline-runs/unattended-improvement-1.md` through `unattended-improvement-5.md`, and `improvement.md` |
| Met rows where the source lists only failures | `docs/met-by-run.md` on this branch. It names the reconstruction rule. |
| Summary written 18 November, tests not re-run, reflection | `docs/test-report-improvement pipeline.md` |
| Loop skills and the 80% rule | `658be3f:.cursor/SKILLS/unattended-pipeline-improvement/SKILL.md`, `ultra-improvement/SKILL.md`, `unattended/SKILL.md` |
| Criteria text has no "15 minutes" | `658be3f:.cursor/SKILLS/pipeline-review/criteria.md`, heading M1. The number is in `f6f5218:docs/poc-v2/implementation-spec.txt` item A12 and in `test-4-rating.md`. |
| Criteria path missing at the UI5 commit | `git cat-file -e 348ea5c:.cursor/SKILLS/pipeline-review/criteria.md` fails. File added in `658be3f`. |
| `BUILDER.md` still had Yellow Hive ids when UI5 stopped | `348ea5c:.cursor/SKILLS/BUILDER.md`, `n-000066` three times. Removed in `658be3f`. |
| `0em` reversal | `git show 72ca441 -- .cursor/SKILLS/BUILDER.md` and `docs/poc-v2/design-tokens.schema.json` |
| `npm test` does not open Framer | `f6f5218:package.json` script `test` |
| `b25c383` kept against a revert | `unattended-improvement-4.md`. The test report, section 6, says the reason was not found. |
| "Smallest change" during UI1–UI5; one-site ban added with the strip | `da49527:docs/agent-rules.md` decision 4 and pass step 4. Diff `348ea5c` to `658be3f` on that file. |
| Next pass prepared and not recorded | `f6f5218:docs/pipeline-runs/context.md`. `git log f6f5218..any-site` is empty. |
| Builder rewrite, self-scoring, person in the loop | `docs/skill-improvement-write-up.md` |
| Xelion build with no score | `b2f2619:Database/digest/nesting/nl/1200/default/build-report.md` (now under `legacy/`) |
| No pull requests on the configured remote | `gh pr list --state all`, remote `Playwrght-demo` |

Per-pass config, outcome, and problems: `notes/runs.md`. File list: `notes/inventory.md`.
