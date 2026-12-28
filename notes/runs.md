# Runs

Sources are on `any-site` at `f6f5218` unless a commit is named. Times are +0100. "Score" is the fraction the pass note states. Where the note states none, the cell says so.

The kit is collector, section step, builder, then a review. Framer project for every public-page pass below is Enchanting Whoever (`B64kxxljgwceYGrBUPBt`), except the fixture, which used Requirement fixture POC. Width is 1200. Git branch for UI1–UI5 is `pipeline-improvement` (named in the notes; the commits are reachable from `any-site`). Git branch for IP1–IP3 is `any-site`.

## Precursors

### Fixture pass 1, 9 November 2026

- Config: `tests/extractor/fixtures/requirements.html`. Files only. Framer not opened.
- Outcome: 0 of 13. Capture had 30 nodes, 3 sections, 0 component records. No href, title, language, alt, or repeat mark.
- Problems: the builder was not allowed to read the HTML snapshot, and those facts were not in the files it could read.
- Source: `docs/pipeline-runs/pass-1-summary.md`, via `docs/test-report-improvement pipeline.md` section 4 and `docs/met-by-run.md`.

### Fixture pass 2, 10 November 2026

- Config: same fixture, rebuilt on Home at desktop 1200.
- Outcome: 11 of 13. Title, language, seven hrefs, one `alt-missing`, molecule `sig-001`.
- Problems: letter-spacing stayed `-0.02em`. Card border stayed raw `rgb(200, 200, 200)`. Both card images said `Card one image`.
- Source: `docs/pipeline-runs/pass-2-summary.md`. The later senior reviews cite `docs/pipeline-runs/pass-2/gaps/04-styles.md` as the rejection of sending `0`, `0px`, or `0em`.

### Fixture pass 3, 10 November 2026

- Outcome: 12 of 13. Border uses colour token `var(--token-xhJ1K1cgR)`. Letter-spacing rejection written in the build report. `altText: null` rejected. Shared frame `slVaJcJoN` still says `Card one image`.
- Source: `docs/pipeline-runs/pass-3-summary.md`.

### Fixture pass 4, 10 November 2026

- Outcome: still 12 of 13. No capture code change and no Framer node change. One build-report sentence.
- Problems: the test report says the pass 3 and pass 4 capture folders are not on disk, so the warning-count difference was not rechecked.
- Source: test report section 4.

### Test pass, 5 November 2026

- Config: `https://yellowhive.com/nl`, 1200×900, Framer branch `test 3` (`csad5nwqj`). Not published.
- Outcome: no retrievable score. Eight organism components and one template. Template not placed on a page. Capture: 376 elements, 4 sections, 16 buttons, 11 colours, 25 text styles. About 32 minutes including 6 minutes with Framer disconnected.
- Problems: remote image URLs, empty `usablePath`, bands placed from page coordinates, `-0.02em` on every text style.
- What changed after, not rebuilt: collector downloads media and records `usablePath`. Builder rules: place sections, local images, auto layout except overlays.
- Source: test report section 5.

### Metrics pass 3, 10 November 2026

- Config: same Framer branch `test 3`, new page `/metrics-pass-3`. Git branch `metrics-pass-3`.
- Outcome: 10 met, 8 not met. Four components saved before 09:53 (prompt 09:46): Header, Onze merken, Over Yellow Hive, Footer. Main not edited.
- Problems: M7 letter-spacing. M9 margin. M10 gap. M12 images. M14 and M15 not checked against the screenshot. M16 and M18: header box at y 1733, hero at y 0.
- Source: `docs/pipeline-runs/metrics-pass-3-summary.md`. The 15-minute reading is in that file ("Under 15 minutes") and in the test report.

### Test 4, 10 November 2026

- Config: Framer branch `test 4` (`cbe7itpwl`), created from main.
- Outcome: page built. Rating 10 correct and 21 room for improvement. Eight native components on Home. Run 2 from 10:39:36 to 11:28:06. From the first prompt, 59m 12s. M1 target under 15 minutes, not met (`docs/pipeline-runs/test-4-rating.md`).
- Problems: run 1 stopped because no branch titled `test 4` existed and the section step wrote no `sections-prompt.md`. Header under the hero. Over photos are rectangles with the hex mask beside them. Previous and Next break apart.
- What changed: the test report says no change note belongs to this run.
- Source: test report section 5, `test-4-agent-log.md`, `test-4-rating.md`.

## Unattended improvement 1, 10 November 2026

- Config: Yellow Hive, width 1200, git `pipeline-improvement`, Framer branch `airy-halo` (`hopal35hm`) from main. `cbe7itpwl` left untouched. Capture `Database/digest/nesting/nl/1200/default/`.
- Outcome: no fraction in the file. The test report says the score could not be retrieved. Runner wall 16:41:29 to 19:00:11, 2h 18m 42s. Collect 1m 35s, 70 digests, 11 colours, 25 text styles. First placement aborted with no page. Resume placed eight organisms. Custom code: none. `npm test` 29 passed before and after the reverts.
- Problems named: h2 stored as h1, all 25 text styles `-0.02em`, lazy hero photos sharing one file, buttons left inside sections, missing links, M1 late, Over inset, scroll-to-top inside the footer, no cookie layer.
- Met rows the file says it left in place: capture, native components, exposed properties, custom code none, nested layers, editable result, M2–M6, M9–M15, M17, M18.
- Process recorded in the file: one criterion agent per failed row (Why / Evidence / Proposal), themes with a tradeoff, a senior reviewer, one commit per theme, a fresh review that keeps or reverts, then "Next: rerun once".
- Senior dropped the letter-spacing theme because fixture pass 2 had already rejected `0`, `0px`, and `0em`.
- Reverted: native button atoms (`10f4096` by `b25913c`), empty href filled in (`e1a8a63` by `144702a`), return after the first organism (`b51f521` by `068cdbc` and `647fce3` by `76da15e`). The first-organism stop left the rest of the page empty.
- Kept includes: rich-text tag from the digest (`6a829e7`), per-slide hero image (`e2ba764`), classification copied into the build report (`dd4d8aa`), cookie frames from `consent.json` (`6170421`), fixed descendant as its own overlay (`7149e72`).
- Source: `docs/pipeline-runs/unattended-improvement-1.md`.

## Unattended improvement 2, 10 November 2026

- Config: same site and git branch. New Framer branch `silken-ember` (`k5bhnj4io`). `airy-halo` untouched. Criteria path cited: `.cursor/SKILLS/pipeline-review/criteria.md` (not in git at this commit; see UI5).
- Outcome: 23 of 32 (71.9%). Scored set stated in the file: 7 Must, 6 Should, M1–M18, one Other. 80% of 32 is 26. Goal not met. Wall 20:23:38 to 21:31:50, 1h 8m 12s. Collect 1m 26s. First placement aborted. Resume: nine organisms and the cookie dialog, dialog left off the page. `npm test` 29 passed.
- Problems: letter-spacing `-0.02em`, news-body gap `0px` against child margins, LinkedIn and language links missing, Alle merken empty, M1 1h 6m 38s after the runner started, Werken height 510px against a pre-load 465px, empty dialog over the hero, four hero slides all opacity 1, third news title four lines against five, yellow hero curve not placed, no 48×48 cookie control.
- Stale files: the collector did not delete files it did not rewrite. Pass 1's `build-report.md` stayed until step 5. `reconstruction.json` and `signatures.json` still dated 5 November.
- Senior dropped letter-spacing again, dropped the first-organism stop, and dropped a 305px Werken row because the digest and the screenshot are the loaded 510px block.
- Kept: news-card margins as spacers (`6a70e15`), icon link on the svg (`37213f5`), inactive slides hidden on the variant (`edfaeba`), cookie widget only (`bdca144`), hero watermark from stored SVG (`8bde0b2`), plus the capture-side commits named in the file.
- Source: `docs/pipeline-runs/unattended-improvement-2.md`.

## Unattended improvement 3, 10 November 2026

- Config: same site. Framer branch `linen-beacon` (`prsdixb2f`). Collector deleted the previous `nl` / 1200 capture first.
- Outcome: 21 of 34 (61.8%). Three Other rows, so the denominator is not 32. Pass 2 was 23 of 32. 80% of 34 is 28. Wall about 45 minutes (22:42:42 to 23:27:19). 71 digests. Header at y 0. Page height 5255. Nine organisms. `npm test` 29 passed.
- Problems: reviewer looked for the screenshot inside the nesting folder; the note says the PNG is at `Database/Screenshots/nl/1200/default/screenshot.png` and every digest records that path. Headings still h1 on the shared preset. Letter-spacing. Nav padding. Hero 181 layers because every variant holds all four slides. Gold-band brand names have no link. Language URLs are variables, not frames. M1 about 44 minutes. No 48×48 cookie control (`consent.json` stored a 300×55 tab). Previous still advances on the first slide.
- Met, as the file states them: native components, properties, custom code, alt text, image fields, atomic design, documentation, M2–M6, M10–M18.
- Senior dropped another heading-tag sentence because `BUILDER.md` already said to set the layer tag after the preset, and this build still left the h2s as h1.
- Kept: delete stale capture (`83ec009`), paragraph text in source order (`676bd8a`), wait for the cookie logo (`1cef39e`), header and Werken padding, one hero slide in the primary, gold-band range hrefs, hidden language frames, per-variant Previous (`31a7c6f`).
- The note says a review-skill sentence naming the screenshot path was in the working tree and not on the commit.
- Source: `docs/pipeline-runs/unattended-improvement-3.md`.

## Unattended improvement 4, 11 November 2026

- Config: same site. Framer branch `sunlit-prism` (`hqphn3tsl`).
- Outcome: 19 of 34 (55.9%). Wall 00:27:34 to 01:15:32. Home 1200×5255, nine organisms. Consent widget 48×48 at x 10, y 842. No dialog frame. Not published. `npm test` 29 passed after the capture, and again after `e309d61`.
- Not met, as the file lists them: style mapping, alt text, links, M1, M4, M7, M8, M9, M11, M12, M17, M18, and three Other rows (phone and email icons, the LinkedIn mark, corner radius).
- Newly met versus pass 3, as the file says: capture, headings, nested layers, editable. M10, M13, M14, M15, M16 stayed met.
- Themes name Yellow Hive nodes and labels (`n-000066`, Buy & Build, Shared Service Center, ESG, Persberichten, In het nieuws). Those sentences landed in `BUILDER.md`. At `348ea5c`, `n-000066` still occurs three times in that file.
- Fresh review of `b25c383` said revert for M14. The pass kept it. The file's reason: the measured container is x 30, width 1140, so it ends at 1170, and the sentence forbids an extra 45px. The 18 November test report says the note that explains why the commit stayed was not found. The run file contains that note. See the document, contradictions.
- Letter-spacing left unset was dropped, because all 25 styles are `normal` and dropping the presets would drop M3, M5, and M6.
- Twelve slice commits kept, listed in the file from `42f2a7f` through `2bb2139`. `2bb2139` scores M1 from `first-component.md`. `cfd94ca` writes that file and keeps building.
- Committer recorded as Bartosz Kaszuba because the global email was unset. The file says git config was not changed.
- Source: `docs/pipeline-runs/unattended-improvement-4.md`.

## Unattended improvement 5, 11 November 2026

- Config: same site. Framer branch `golden-crest` (`kiqtpgwhp`). Kit is the pass 4 set, including `b25c383`. No new kit commit.
- Outcome: 26 of 31 (83.9%). The file says that is at least 80% and the run stops. No Other row was written. `npm test` 29 passed after the capture.
- File stamps, not a stated runner wall time: screenshot and `structure.json` at 02:43:43, digest index 02:43:57, sections and styles returned by 03:00:07, `first-component.md` (`Onze merken TTebqO_p7`) at 03:13:42, `build-report.md` at 03:39:24. Home 1200×5255, nine organisms. Header over the hero. h1 style `k04zwLMx3` still `-0.02em`. Contact frame matches the 10px 25px padding, radius 6px, and gold fill from the pass 4 commits.
- Not met: style mapping and M7 (the same letter-spacing fact), links on the gold-band words, M9 news-heading side margin, M17 third title wraps one line early.
- Newly met versus pass 4, as the file says: alt text, M1, M4, M8, M11, M12, M18. Phone icon, email icon, LinkedIn mark, and corner radius did not come back as Other rows.
- The file says no new criterion round ran, because the percentage was already at least 80%.
- Criteria path cited in the file is absent from this commit. `git cat-file -e 348ea5c:.cursor/SKILLS/pipeline-review/criteria.md` fails. The file is added in `658be3f`.
- Source: `docs/pipeline-runs/unattended-improvement-5.md`.

## Improvement pass 1, 11 November 2026

- Config: no page. Commit `658be3f` at 19:08. Adds the unattended-pipeline, ultra-improvement, pipeline-test-run, and unattended skills, and `criteria.md`.
- Outcome: no score. The test report says the goal was to make the tool follow the capture it was given. The skill text does that. No page shows it.
- What changed: `BUILDER.md` loses the Yellow Hive node recipes (85 lines at `348ea5c`, still 87 lines at `658be3f`, because each step is one long line). New rule in that diff: read lengths, colours, labels, and hrefs from the digest and the token file, and do not carry a node id, a label, or a pixel from a previous site. Section skill marks a fixed or sticky candidate as an overlay. Ultra improvement is told to drop a proposal that only draws the current page.
- Stop rule written here: alternate `https://yellowhive.com/nl` and `https://towmotive.com/`. Stop when each site has a pass at or above 80% in `improvement.md`. Scored rows are the 7 Must, 6 Should, and M1–M18, plus an Other row when the review writes one. 24 of 31 is under 80. 25 of 31 is at least 80. (`unattended-pipeline-improvement/SKILL.md`.)
- The same skill forbids writing another `unattended-improvement-<n>.md`. UI1–UI5 had already been written that way.
- Source: `docs/pipeline-runs/improvement.md` pass 1, commit `658be3f`.

## Improvement pass 2, 11 November 2026

- Config: `https://towmotive.com/`, capture `Database/digest/nesting/home/1200/default/`, Framer branch `silken-delta`. 124 digests, 15 colours, 29 text styles.
- Outcome: 15 of 32. Under 80%. Steps 19:09:35 to 19:45:51. Collect 2m 1s. Place organisms 14m 15s. `npm test` 29 passed. Missing font `swiper-icons` during style export.
- What changed, committed in `72ca441` at 20:49, after the build window: token schema stores computed `normal` as `0em` (the previous description said "Keep the keyword normal. Do not replace it with 0."). `BUILDER.md` changes from "When `letterSpacing` is `normal`, keep that keyword. Do not send `0`, `0px`, or `0em`." to "When `letterSpacing` is `normal`, send `0em`." Digest keeps flex direction, flex wrap, and a block narrower than its parent. A text style is applied only when the token matches the run, including colour.
- The pass note does not say which of the 32 rows were met.
- Source: `docs/pipeline-runs/improvement.md` pass 2, commit `72ca441`.

## Improvement pass 3

- Config: Yellow Hive again, Framer branch `mellow-harbor`. The note gives no step clock.
- Outcome: 25 of 32. Towmotive's only score is still 15 of 32. Neither site is at or above 80%, so the stop line is not met. `npm test` 29 of 29. The note says every slice stayed: `5307f75`, `d4ac8ec`, `17458b4`, `a44bd20`, `7ad1aaa`, `01daace`, `d595d11`, `f0ab5e8`, `1968241`, `11d13b8`, `f37a9ee`.
- What changed: SVG solid fill written into markup, pseudo left/top/transform/position stored and painted, consent panel colour and visible text stored, null dialog stays off the page, `placement-start.md` written at the Place organisms clock, and M1 may start from that file when it is earlier than `first-component.md`.
- The note does not name which rows were met. It says the next pass reads a new capture of Towmotive.
- Source: `docs/pipeline-runs/improvement.md` pass 3, commit `40b8f78`.

## Prepared Towmotive pass, no record

- `docs/pipeline-runs/context.md` at `f6f5218` names website Towmotive, git `any-site`, Framer branch `sunlit-glow` (`wzbtrwl5n`), and says an earlier stop note does not apply. It lists the branches that must not be opened, including `mellow-harbor`, `silken-delta`, and `golden-crest`.
- `any-site` ends at `f6f5218`. No later commit appends a pass. `sunlit-glow` appears in that context file and nowhere else in `docs/` at that commit (`git grep sunlit-glow f6f5218 -- docs`).
- Source: `docs/pipeline-runs/context.md`.

## Adjacent: hazy-halo

- `Database/digest/nesting/nl/1200/default/build-report.md` at `b2f2619` (18 November 2026, 15:23). Branch `hazy-halo`. Page text is Xelion. Breakpoint 1200×7675. Custom code none. Missing fonts, 52 customer logos not placed, story photos not placed, KiKa quote not placed. No score fraction. Not mentioned in `docs/pipeline-runs` at `f6f5218`.
- Source: that build report, now `legacy/Database/digest/nesting/nl/1200/default/build-report.md`.

## Adjacent: builder-flow, 20 and 23 November 2026

Not an unattended kit loop. Included because the case study is the project's own next experiment after UI5, and because it says an unattended start was not tested.

- Start: tag `baseline-builder` (the case study: main on 19 November, "merge after the unattended pipeline development"). Agent: Claude Code, Opus 5.5, with the Framer connector. Code branch `builder-flow`.
- 20 November, session `2f6186a2`, not exported. Bartosz set the goal at 11:44. Setup stopped until he signed the connector in (about 45 minutes). Eleven workers: 10 sections built, section 04 failed. Framer moved writes to extra branches. Bartosz chose to merge. The agent repaired section 04 in Framer outside the instructions. Round 1 placed 11 of 11. About 103 minutes, including about 75 minutes of waiting.
- Round 2 rebuilt five sections. Links in section 10 went empty and were reversed. Section 04 height 35px too high (pixel score 14.0). Section 06 17px too high (pixel score 15.0). Script fixes were not rebuilt. A separate reviewer looked for site-specific rules.
- Round 3, 23 November, 15:05 to 16:25:46 (80 minutes 46 seconds in the run file). Framer branch `plush-ridge`. 11 of 11 placed. 17 of 18 checks passed. The failed check is background colour. The run files do not say who started it. All 631 layers reported as normal Framer layers.
- Scores are the builder's own read-back. For M3–M13 the workers stored differences, not the measured values. Pixel-score script and round 1 and 2 files were deleted.
- Source: `docs/skill-improvement-write-up.md`, especially sections 3, 4, 6, and 7, and `legacy/Database/digest/nesting/home/1200/default/build/run.md`.
