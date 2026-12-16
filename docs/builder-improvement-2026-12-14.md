# Builder changes, checks, and the next run

| Document details | Value |
| --- | --- |
| Project | Recreating Concrete CMS websites in Framer |
| Author | Bartosz Kaszuba |
| Contributor(s) | Grok (editing support) |
| Date | 16/12/2026 |
| Version | 0.9 |
| Status | Draft. Expert feedback is empty. |
| Intended audience | Fontys assessors, Fightclub |
| Learning outcomes | Analysis-S2, Advise-S2 |

# Version control

| Version | Author | Contributor | Date | Change |
| --- | --- | --- | --- | --- |
| 0.1 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | First draft from the 20 November builder commits, the Towmotive and zeppelin-cat run files, and the Artificial Analysis pages. The two kits are compared by picture and by matched pairs. |
| 0.2 | Bartosz Kaszuba | Grok (editing support) | 15/12/2026 | Section 5 is the kit. Section 6 is the page comparison and what those runs teach. The commit failures and the same-day debugging sit in section 5.5. |
| 0.3 | Bartosz Kaszuba | Grok (editing support) | 15/12/2026 | Section 8 puts each finding beside the recommendation that follows from it, with the evidence on the right. The reflection is written. Sections 1 to 4 state the reason, four subquestions and the methods. |
| 0.4 | Bartosz Kaszuba | Grok (editing support) | 16/12/2026 | Sections 5 and 6 separate the kit change from the page results. Each section closes on its own lessons. The advice no longer treats the earlier falling scores as a result of this kit, and it no longer asks for a further split of the instruction files. |
| 0.5 | Bartosz Kaszuba | Grok (editing support) | 16/12/2026 | Section 5 stays on the instruction change. Clock times are out of the prose. Section 5.5 is removed. What was not rebuilt, and what the rewrite teaches, move to sections 6.4 and 6.5. |
| 0.6 | Bartosz Kaszuba | Grok (editing support) | 16/12/2026 | Sections 6.5 and 6.6 are one section. Each problem is followed by one action. The measuring script is to check that a shadow in the measurement is still on the built layer. |
| 0.7 | Bartosz Kaszuba | Grok (editing support) | 16/12/2026 | Each public test in section 7 now includes one example of the task given to the model. |
| 0.8 | Bartosz Kaszuba | Grok (editing support) | 16/12/2026 | Section 7 and SQ4 state which job fits which model: coding, a computer task, reasoning to a correct answer, a list of simple steps, and admitting that the answer is not known. |
| 0.9 | Bartosz Kaszuba | Grok (editing support) | 16/12/2026 | Section 8 recommends Opus 5.5 for coding, a computer task and reasoning, and Grok 4.7 for a long list of simple steps. On a legacy Cursor plan, Max Mode costs the API price plus 20%. |

# Table of contents

1. [Introduction](#1-introduction)
2. [Background](#2-background)
3. [Research question](#3-research-question)
4. [Methodology](#4-methodology)
5. [What the skill and the script changed](#5-what-the-skill-and-the-script-changed)
6. [What the runs produced](#6-what-the-runs-produced)
7. [Public tests compared with these runs](#7-public-tests-compared-with-these-runs)
8. [Recommendation](#8-recommendation)
9. [Conclusion](#9-conclusion)
10. [Expert feedback](#10-expert-feedback)
11. [Reflection](#11-reflection)
12. [Glossary](#12-glossary)
13. [Appendix A. Sources](#appendix-a-sources)

## 1. Introduction

**Why.** Fightclub recreates client websites from Concrete CMS in Framer. The builder is the step that places those sections. Before 20 November 2026 it often stopped before the page was complete, so the result could not be judged [1]. The decision this document supports is what the next run should change in the checks, and in who may edit the kit. It is evidence for Analysis-S2 and Advise-S2. It does not claim Realise-S2. The scripts and skills were already written in the cited commits.

**Objective.** This document records what the 20 November skill and script change did, which later checks passed while the page was still wrong, and what the next run should change.

**Document structure.** [Section 2](#2-background) gives the aim, the conditions and the scope. [Section 3](#3-research-question) states the question. [Section 4](#4-methodology) defines the cursor kit, the claude kit and a capture, then lists the methods and their limits. [Section 5](#5-what-the-skill-and-the-script-changed) records how the builder instructions changed. [Section 6](#6-what-the-runs-produced) is the page that kit produced, set against the old page, and it closes with the advice for the next build. [Section 7](#7-public-tests-compared-with-these-runs) lines each public test up with a job in this tool. [Section 8](#8-recommendation) lists the next-run changes. [Section 9](#9-conclusion) answers the question.

**Related documents.** The [case study](skill-improvement-write-up.md) records the 20 November rewrite and the three Towmotive rounds [1]. The [sprint 4 report](component-tests/2026-12-09-towmotive-sprint-4/report.md) holds the pair counts for the 8 December page [10]. The [breakpoint test log](component-tests/2026-11-25-three-breakpoints/test-log.md) holds the zeppelin-cat review [2].

## 2. Background

Concrete CMS is the system in which some Fightclub client sites are built. Framer is the design tool in which the copy must stay editable. The pipeline measures the live page, splits it into sections, and rebuilds each section. The builder is that last step.

The 20 November change aimed at a builder that finishes the page. The case study set three conditions: every section placed, normal Framer layers only, and the live project left untouched [1]. A rule that fits only one site was not allowed [1].

A skill is a markdown file the agent has to follow. A brief is the file for one section. A worker is one agent run on one brief. A digest is the JSON file of measured boxes, colours and text. The kit is the set of scripts plus these skill files. This document compares two kits. [Section 4](#41-the-two-kits-and-the-captures) names them.

This document covers the builder and the checks after a build. Collecting the page, search ranking, animation and production release are out of scope. The test page for the November runs is the Towmotive home page, 11 sections, captured on 20 November 2026 at 1200 pixels wide [1]. The same page was also checked at 810 and at 390 [4] [10]. A second site, zeppelin-cat.nl, was built on 27 November 2026 [2]. The question is in [section 3](#3-research-question).

## 3. Research question

How did the claude kit place a full Towmotive page, and how should the next run change the checks and the split between editing the kit and building the page?

A full page here means the 11 sections of the Towmotive home page. The checks are the height rule, the seven questions, and the pair check. The split is who may edit the kit and who only builds the page. The advice is for the next Fightclub build that uses this kit.

| # | Subquestion | Answered in |
| --- | --- | --- |
| SQ1 | What did the 20 November rebuild change in the builder, and did the later runs place every Towmotive section? | [Section 5](#5-what-the-skill-and-the-script-changed), [section 6.2](#62-where-the-claude-kit-page-follows-the-capture), [section 6.3.3](#633-claude-kit-run) |
| SQ2 | Which checks passed while the page was still wrong? | [Section 6.3](#63-what-the-counts-measured), [section 6.5](#65-what-these-runs-teach) |
| SQ3 | What was each run allowed to change, and what did the agent do? | [Section 6.1](#61-limits-on-the-models), [section 6.5](#65-what-these-runs-teach) |
| SQ4 | Which public tests match those jobs, and what should the next run change? | [Section 7](#7-public-tests-compared-with-these-runs), [section 8](#8-recommendation) |

## 4. Methodology

The methods follow the DOT framework at [ictresearchmethods.nl](https://ictresearchmethods.nl/). No new build was started for this document. The run counts in [section 6](#6-what-the-runs-produced) were already stored by the earlier runs.

### 4.1 The two kits and the captures

The cursor kit is the builder skill from before the rewrite. It told one agent to place the whole page. Branch `silken-delta` is the Towmotive home page built with that kit. The run file does not name a model [16].

The claude kit is the rewritten skill plus `layout-plan.mjs`. Claude Opus 5.5 is named on commits `3309abf` and `67435d0` [7] [8]. Setup writes one brief per section. A worker builds that section from the measured boxes. Branch `Towmotive-sprint 4` is the Towmotive home page built with that kit on 8 December 2026. The pictures and the 1200 counts in this document are that page. Branch `plush-ridge`, built on 23 November, is an earlier page and is not in the pictures [1]. Those workers were told not to edit the kit. Their task calls do not name a model [3] [11].

A capture is the saved live page: one screenshot and the digest of measured boxes. The builder copies the capture. It does not open the live site again. The capture exists so Framer can be checked against the page as it was for that build. The live site later swaps logos and cards, so a later visit is a different picture.

The strips in [section 6](#6-what-the-runs-produced) put the two Framer pages side by side. Left is the cursor-kit page. Right is the 8 December claude-kit page, branch `Towmotive-sprint 4`. The reference screenshot is the capture saved with the claude-kit build, `Database/Screenshots/home/1200/default/screenshot.png` [17]. No live capture is stored with the cursor-kit page. A different logo or a different car is not scored as the kit.

### 4.2 Research methods

| Strategy | Method | Subquestions | Application |
| --- | --- | --- | --- |
| Library | Document analysis of the case study, the test log, the sprint 4 report, and the Artificial Analysis comparison pages | SQ1, SQ2, SQ4 | Read on 14 December 2026. Scores are copied from those pages. |
| Field | Read of commits `3309abf` and `67435d0`, `findings.md`, and the claude-kit worker prompts in transcript `4ada031f` | SQ1, SQ2, SQ3 | The prompts are quoted only where this document uses them. |
| Lab | Existing height check, Playwright pair check, and the six picture strips | SQ1, SQ2 | The counts are taken from the stored reports. They were not rerun. The strips were saved on 14 December 2026 from the two published pages [16]. |
| Showroom | Not used | Not used | Not used |
| Workshop | Not used | Not used | Not used |

### 4.3 Limits of the method

Library, Field and Lab are the three strategies used. Showroom and Workshop were not used. No new build was started. The height check and the pair check were not rerun.

The cursor-kit layers have no capture id, so the pair check has no pairs on that page. That limit is stated with the counts in [section 6.3.2](#632-cursor-kit-run). No stored run gave both models the same instructions and the same right to edit the kit. That limit is stated in [section 6.1](#61-limits-on-the-models). The session log of the rewrite is not in this repository. That gap is in [section 6.5](#65-what-these-runs-teach).

## 5. What the skill and the script changed

This section records how the builder instructions changed on 20 November 2026. The cursor kit put one agent on the whole page. The claude kit splits that job into setup, one worker per section, and assembly. [Section 6](#6-what-the-runs-produced) is the Towmotive page built with the claude kit, set against the cursor-kit page.

### 5.1 The skill split

Commit `3309abf` replaced one builder with three stages [7].

Setup writes `run.md` and one brief per section, and it marks an inner measurement so that content is not built a second time. A worker builds one section from that brief and writes a result file, including when the section fails. Assembly places the sections, checks position and height against the brief, and writes the scorecard. The eighteen checks on that card are the ones in [section 6.3.1](#631-what-metrics-say) [7].

A brief and a result file are what let a later worker take one section without starting the page again [7]. That matches the failure the project already had. Before the split, the builder often stopped after the first section, or built sections and never placed them [1].

A helper cannot start another helper. On the cursor kit the run ended early [7] [26]. It was chosen, for the cursor kit, that the builder asks its parent to start the workers [26]. The claude kit runs at most six workers at once, because more than that hits the Framer account's session limit [28]. When there is no parent, and the builder cannot start helpers, it builds the briefs one at a time [7].

Workers were forbidden to add a rule that fits only one site [1]. On the pipeline before this rewrite, each new rule went with a lower score: 23 of 32, then 21 of 34, then 19 of 34. A later run, with no new rule, scored 26 of 31 [1].

### 5.2 What the claude kit added

Two files are new. The other builder files were rewritten so that each of the five failures named in `3309abf` had one owner [7].

`ORGANISM.md` is the worker. It builds one section, touches no styles and no other sections, and does not place itself on the page. It has to leave a result file [7]. The old kit had no file for that job.

`BUILDER.md` is setup and assembly only. Setup writes the run file and the briefs. Assembly places finished sections [7]. `ORCHESTRATION.md` runs those stages in order: setup, the workers, then assembly. The orchestrator does not build, place or repair a section itself [7].

`TOKENGEN.md` is split in two. Part A creates the colour and text styles during setup, before any section exists. Part B attaches them after the layers exist [7]. The old order attached the variables first. A variable has to sit on a layer, so an early attach leaves the style with nothing to hold it [7].

`LAYOUT.md` reads the page width from `capture.viewport.width`, which is the field the measurement actually has. The old file read `source.viewport.width`, and that field is not in the measurement, so the width was never taken from the capture [7] [26]. The first section is pushed down by the header's start position. Before that, the first band started at the top of the stack and sat under a fixed header [7].

`GEOMETRY.md` used to turn each positive margin into its own spacer, and each worker did that translation for itself [26]. It now tells the worker to build from the plan in [section 5.3](#53-the-layout-plan-script). A screenshot may override one value, once, and the override is written down [8].

`CONTENT-STYLES.md` names `styles.shadow` and `layout.opacity` [8]. In round 2, section 03 lost a card shadow the measurement already held, and it lost the intro text at 60% opacity. Round 3 kept both. The case study says the reason is unknown [1]. Naming the fields is a response to workers that only read what the skill lists [8]. It is not evidence that the naming caused round 3.

Setup stops when the named project cannot be opened, and it does not write into another project [27]. A link is the address from the measurement. A link variable cannot hold a default, so it would leave the button empty [8]. An icon font the project does not have is recorded and not drawn [8].

### 5.3 The layout plan script

`scripts/digest/layout-plan.mjs` was added because workers had been translating the same measurements into different Framer spacing [1] [8]. The script takes that choice away.

A Framer stack is a row or a column of layers, with padding and a single gap. The live page is CSS: margins, collapsed margins and negative margins. Copying those numbers does not produce the gap a visitor sees. Framer draws the border inside the frame, has no negative margin, does not collapse margins, and cannot combine a gap with space-between [8]. The script reads each element's border box and writes direction, padding, gap, spacers, alignment and size [9]. Where the spaces are uneven, it sets the gap to 0 and stores each measured space as one spacer, so the gap is not added a second time [8] [9].

The worker builds one layer per plan entry, in the plan's order, and does not derive the stack from the page's CSS [8]. That is the general rule. [Section 6.4](#64-what-was-not-rebuilt) is the two cases where the script was wrong, and the page was left wrong.

## 6. What the runs produced

The pages below were built with the kit in [section 5](#5-what-the-skill-and-the-script-changed). The pictures were read as six strips on 14 December 2026 [16] [17]. What those pages are allowed to prove comes first. The counts and the advice follow. The public scores in [section 7](#7-public-tests-compared-with-these-runs) are a separate comparison [5] [18] [19].

### 6.1 Limits on the models

These runs cannot pick a model. Opus 5.5 was allowed to rewrite the kit. The 8 December workers were forbidden to edit it, and the calls that started them do not name a model [3] [11]. This document does not treat those workers as Grok 4.7. The phone and tablet rows for that page are labelled Grok 4.7 [4]. No saved run gave both models the same instructions and the same right to change the kit. [Section 8](#8-recommendation) assigns the next job from the public scores. These runs still do not show which model built the better page.

The limits below are what each run was actually allowed to do.

**Both runs**

- Work stays on a branch. It is never merged into the live Framer project [1].
- The 8 December prompts also forbid publishing staging or production, and merging into main [11].
- From `3309abf` on, one worker builds one section and writes a result file [7]. The 23 November run and the 8 December run both used that split [1] [11].

**Opus 5.5, rewriting the kit**

- The goal, the scope and the checks were set in advance. The test was one Towmotive page at 1200 pixels [1].
- The agent could change the builder. It could not add a rule that fits only one site [1].
- Setup had to stop when Framer could not be opened [1]. How long that wait cost is in [section 6.3.3](#633-claude-kit-run). The reason for the sign-in route that was chosen is not recorded [1].

**Grok 4.7, on the rows that name it**

- The 8 December prompts forbid edits to `scripts/` and to `.cursor/SKILLS/` [11]. The section-worker calls do not name a model [3]. The breakpoint rows are labelled Grok 4.7 [4].
- Those workers follow the named skill and stop. The pass rule is height within 4 pixels and the seven questions in [section 6.3.1](#631-what-metrics-say) [4] [11].
- They were told not to take a Framer screenshot [11].

The December page shows what the frozen kit produced under those rules. A ranking of who built the better Towmotive page would need a run this repository does not contain.

### 6.2 Where the claude-kit page follows the capture

The strips are the Towmotive home page at 1200 pixels, saved from the published Framer pages by `scripts/framer/preview.mjs` [16]. Left is the cursor-kit page. Right is the claude-kit page from 8 December, branch `Towmotive-sprint 4`. The magenta bar is a spacer between the pictures. The right-hand page is compared with the capture saved for that build [17]. A different logo or a different car on the left is not scored: the cursor-kit page has no capture of its own, and the live site swaps those [section 4.1](#41-the-two-kits-and-the-captures).

Navigation, the black footer and the account buttons are the same kind of block on both pages. The content blocks are where the old page builds something else, and the new page follows the capture.

**Hero.** A visitor sees two different first screens. The claude-kit photo is a circle, clear of the cards, the list has a green check on each line, and two buttons carry an external-link mark. The cursor-kit photo is a rectangle in the corner, the list is plain words, and the buttons have no link mark [16].

**Waarom kiest u voor Towmotive.** Both pages put the checklist on the photo, and both use green checks. The cursor-kit page places the two buttons side by side. The claude-kit page stacks them [16].

![Hero. Left, cursor kit. Right, claude kit.](../.scratch/skill-compare/side-by-side-part1.png)

**Product cards.** The claude-kit page puts a red arrow on each card, and the heading sits beside the intro. The cursor-kit page has no arrows. The title "Elektrisch wegneembare trekhaken" is barely visible, because that card has no shadow overlay, and the heading and the intro are stacked [16]. A product name a visitor cannot read is a failed section.

![Benefits block and the first product cards.](../.scratch/skill-compare/side-by-side-part2.png)

**Brand cards.** The claude-kit page puts each logo in an equal white card, and the button is an outline. The cursor-kit page draws the logos loose, at uneven sizes, and the button is a solid red pill. The Tesla mark on that page is a T with a few red dashes under it, which is a broken logo. The brand names are a different set, and that set is not scored. The top of this strip is the rest of the product cards [16].

![Rest of the product cards, then the brand cards.](../.scratch/skill-compare/side-by-side-part3.png)

**New models.** The claude-kit page shows one row of three cars, each with a red arrow, plus the dots and the button "Zie het volledige assortiment". That row matches the live site. The cursor-kit page shows eight smaller cars in a grid, with the name under each car and no arrows, where the live site has one row of three [16].

**Coming soon.** The claude-kit page uses equal pills, each with a name and an arrow. The cursor-kit page uses loose logos at very different sizes, the name under the mark, and no arrow, which is the same kind of invented block as the eight-car grid [16].

![New-model row, then the coming-soon pills.](../.scratch/skill-compare/side-by-side-part4.png)

**Portal.** The claude-kit page puts the checklist on the photo and stacks the two buttons. The cursor-kit page puts the checklist under the heading, beside the photo, and its second action is the red words "Neem contact op" [16]. The top of this strip is the rest of the coming-soon pills.

![Rest of the coming-soon pills, then the portal.](../.scratch/skill-compare/side-by-side-part5.png)

**Partner band.** The claude-kit page uses a black band with a wrench, a key, a barcode and a truck. The cursor-kit page uses white cards on a white band, and those cards have no icons [16]. On a white page those cards disappear.

**Footer.** Both footers are the same kind of black block, and the account buttons match in kind. The claude-kit page shows +31 85 - 000 4123, the number stored in the capture for that build [25]. The cursor-kit page shows +31 852 030 020 [24]. The live site was not opened again for this document. The cursor-kit number differs from the capture saved with the December build [24] [25].

![Partner band, account buttons, and footer.](../.scratch/skill-compare/side-by-side-part6.png)

### 6.3 What the counts measured

Each fraction is matched pairs out of the pairs that were checked. The pictures in [section 6.2](#62-where-the-claude-kit-page-follows-the-capture) stay the comparison for anything this script cannot pair.

#### 6.3.1 What metrics say

`measure.mjs` opens the live Towmotive page and a Framer preview at one width. It pairs a layer only when the layer name is a capture id, a label such as `n-000065` that ties the layer to the element that was measured [29]. `compare.mjs` scores those pairs as M3 to M18. The sprint 4 numbers are that score for the claude kit [10]. The preview address is an argument, so the same script can score another Towmotive preview [29]. The cursor-kit layers have no capture id, so the script has no pairs there [24].

M1 is the time to build. M2 is how many sections are ordinary Framer layers. M3 to M7 are font, size, weight, line height and letter spacing. Font size passes within 0.5 pixels, line height within 1 pixel, and letter spacing within 0.2 pixels [10]. M8 is padding, M9 is margin, and M10 is the gap between neighbours when the live parent uses a CSS gap. A gap passes within 2 pixels [10]. M11 to M13 are text colour, fill and border. M14 to M18 are overflow, clipping, overlap, line breaks and layer order.

At 810 and at 390, an older rule asked for the section height within 4 pixels, plus seven yes answers: words intact, text fully visible, same block order, no extra band, same-role size, no extra overlap, and the same alignment [4]. Those questions do not count pairs. They also do not ask the colour, the font, the icons, or whether the desktop menu is still on the page.

#### 6.3.2 Cursor-kit run

`silken-delta` has no pair table. [Section 6.2](#62-where-the-claude-kit-page-follows-the-capture) is the comparison that remains.

The published preview has 295 named layers, and 113 of them hold text. None is named with a capture id, so font, gap, padding and colour have no matched number on this page [24]. The 11 November note scores the page 15 of 32 and keeps the step clock. It does not list which rows passed. It says the run wrote `build-report.md` and `first-component.md`. No commit contains those files for this branch [23].

The line items were not kept, so the study cannot say how far the old page was from the live site in numbers. That hole is in the research record. The case study, writing up the later rounds, found the same habit: the scoring script and the early run files were temporary, and those results cannot be reproduced [1]. The 11 November total is still in that state. One agent on the whole page may explain the improvised layouts in [section 6.2](#62-where-the-claude-kit-page-follows-the-capture). This repository never ran both kits through the same script, so that explanation has not been tested.

#### 6.3.3 Claude-kit run

`Towmotive-sprint 4` placed 11 of 11 sections. The fractions below are the Playwright pairing on 9 December [10]. The 23 November page on `plush-ridge` also placed 11 of 11. Its scorecard says 17 of 18, background colour failed, and for fonts, colours and spacing a pass means the worker found no difference [1]. Round 1 of that scorecard was 11 of 18 [1]. The case study says the builder scored this itself, by reading its work back from Framer [1]. Those two headlines are the worker's account. The December fractions are the independent measurement.

The earlier tests set 15 minutes as the build-time target [1]. Round 1 took 103 minutes. About 75 minutes of that was waiting: about 45 to get into Framer, and 31 on a merge decision [1]. Round 3 took 81 minutes [1]. The 8 December desktop build took 41 minutes [10]. The zeppelin-cat desktop build took 78 minutes [2]. Time came down. Forty-one minutes is still far from the 15-minute target. The reason for the access route is not recorded [1].

At 1200, text styling is the part that matches. Font, size, weight, line height, letter spacing and text colour are 115 of 115. All 11 sections are ordinary Framer layers. Clipping and overlap are 115 of 115. Wrapping is 103 of 103. Margin is 68 of 71, fill is 79 of 82, and border is 20 of 21 [10].

Spacing and the smaller screens are where the December page leaves the live site. Gap is 18 of 28 at 1200, so 10 gaps missed the 2-pixel band. It is 12 of 21 at 810, and 14 of 21 at 390 [10]. The desktop self-score marked that gap check met, because the worker's own files listed no spacing difference [3] [10]. The menu gap is 8.4 pixels where the live page uses 16, and card titles in sections 04 and 06 sit 3 to 12 pixels off [10]. Padding is 124 of 138 at 1200, and 91 of 122 at 390, which is 14 misses at desktop and 31 misses at the phone width [10].

At the 810 check the page is 855 pixels wide. At the 390 check it is 1170 pixels wide, three times the slot, and the desktop menu is still visible at both widths [10]. Section 04 at 390 keeps a 1140-pixel, three-column layout, and its heading stays 56 pixels where the live heading is 32 [10]. Text colour is 100 of 108 at 810 and 102 of 110 at 390. Eight model names stay `rgb(33, 37, 41)`. The live names are white [10]. A score of 102 of 110 reads as close. On the product row it is the wrong colour.

The worker's list and the script disagree in both directions. The list marked the gap check met, and the script found 18 of 28. The list marked wrapping not met, and the script found 103 of 103. The list marked fill not met, and the script found 79 of 82 [3] [10]. A manager who trusted the list would ignore ten bad gaps, and would also send someone to repair wrapping that already matched.

On zeppelin-cat, all 8 built rows passed the height rule and all seven questions. A later look found the wrong font, missing card icons in section 06, and a title that breaks at another word [2]. The site font was not in the Framer project, so the build used Inter, and later copies inherited it [2]. The kit already allows a missing icon font to be recorded and skipped [8]. This checklist never asks whether the icon, or the font, arrived.

### 6.4 What was not rebuilt

The spacing script made sections 04 and 06 too tall. Both fixes are in the file. The sections were not rebuilt, so neither fix is on a published page, and the December page is not proof of those two fixes [1].

Section 04 wrapped a 40-pixel icon in a 23-pixel link, about 17 extra pixels on each button column [1]. Round 2 measured that section 35 pixels too high. The script now sizes the link as the union of the link box and the icon [9]. The section was not rebuilt [1].

Section 06 put a spacer inside a stack that already had a gap, so the gap was counted twice, and the section was 17 pixels too high [1]. The script now uses the uneven-gap rule in [section 5.3](#53-the-layout-plan-script). The section was not rebuilt [1].

A fix that stays in the script is not a fix a client can see. The case study lists the rebuild as later work, and no decision on it is recorded [1].

### 6.5 What these runs teach

Each problem is stated once. The action under it is the one change for the next run.

#### The card lost a shadow the measurement already had

In round 2, section 03 lost a card shadow. The measurement file already held that shadow, and it held the intro text at 60% opacity. Round 3 kept both. The instructions were then changed to name the shadow and the opacity. That does not explain why round 3 kept them [1].

**Recommended action.** To stop a shadow disappearing unnoticed, I recommend to have the measuring script check that a shadow in the measurement is still on the built layer, and to check opacity the same way.

#### Five mistakes already stopped a run or would have published a broken button

A style was attached before any layer existed, so it had nothing to sit on [7]. A helper was told to start another helper, and on the cursor kit the run ended early [7] [26]. Setup could write into a project other than the one named for the run [27]. More than six workers at once hits the Framer account's session limit [28]. A link variable cannot hold a default, so a button would be published with an empty address [8].

**Recommended action.** I recommend to watch for these five at the start of every future run: the style is attached only after the layer exists, the parent starts the workers, the run stays on the named project, no more than six workers are open, and each button uses the address from the measurement.

#### The page was marked done while it was still wrong

Both full Towmotive runs placed 11 of 11 sections [1] [10]. At 1200 the text styles match 115 of 115, and 10 of 28 gaps do not [10]. The worker's list marked the gap check met. It also marked wrapping not met, where the script found 103 of 103, and fill not met, where the script found 79 of 82 [3] [10]. Section 06 was marked built at 810 and at 390 while eight model names stayed dark grey. The live names are white, on a gradient the measurement does not store as a layer, and the worker wrote `rgb(33, 37, 41)` onto the text [4] [10]. On zeppelin-cat, eight rows passed height and the seven questions. A later look found the wrong font, missing icons and a bad line break. The site font was not in the project, the build used Inter, and later copies inherited it [2]. At the 390 check the Towmotive page is 1170 pixels wide and the desktop menu is still visible [10]. The height rule did catch section 04 at 390, which was 90.04 pixels short and was marked `needs-worker` [4]. The same file's visual answers disagree: the cell is no, no, no, yes, no, yes, yes, and a later note names only answers 1, 2 and 5 as no [4].

**Recommended action.** To stop a wrong page being signed off, I recommend to take the score from the measuring script at 1200, 810 and 390, after a person has read the report, and to fail the row when the font, the icons, the text colour, the line breaks or the desktop menu are wrong. Put the site font in the project before that build [2].

#### A hand repair and a new rule moved the score

In round 1, section 04 was repaired in Framer, outside the instructions. That repair made the score look better than the instructions did [1]. On the pipeline before this kit, each new rule after a miss went with a lower score: 23 of 32, then 21 of 34, then 19 of 34. A later run with no new rule scored 26 of 31 [1]. The spacing fixes for sections 04 and 06 are in the script and not on the published page, as [section 6.4](#64-what-was-not-rebuilt) records [1].

**Recommended action.** To keep the score tied to the instructions, I recommend to leave the instructions unchanged during a build, to write any hand repair on the scorecard, to add no rule for one site, and to rebuild sections 04 and 06 from the current script before treating those fixes as done.

#### These two pages cannot choose the next model

Opus 5.5 was allowed to change the instructions. The December workers were not, and the calls that started them do not name a model [3] [11]. The session log of the rewrite, Claude Code session `2f6186a2`, was not exported [1]. The cursor-kit total of 15 of 32 has no line items in the repository [23].

**Recommended action.** To match the job to the model, I recommend to give coding, a computer task such as a screenshot, and reasoning to a correct answer to Opus 5.5, and to give a long list of simple steps to Grok 4.7. On a legacy Cursor plan, Max Mode costs 20% more than the model's API price [37]. Keep the session log and the line-item score with the run.

[Section 8](#8-recommendation) puts these actions beside the finding each one comes from.

## 7. Public tests compared with these runs

The 20 November rewrite changed the kit. The later build workers had to follow that kit and leave it unchanged. The scores below are Opus 5.5 at the effort setting called max, and Grok 4.7 at the effort setting called xhigh, read on 14 December 2026 [5] [18] [19]. An effort setting is how hard the published test told the model to work. Long office tasks are a ranking score: a higher number is better, and it is not a percentage. Cost is in dollars and time is in minutes. Every other row is a percentage.

**Summary:**
This section compares public test scores for Claude Opus 5.5 at max and Grok 4.7 at xhigh, read on 14 December 2026. The reading is which job fits which model.

Opus 5.5 is the stronger model for coding, for a computer task, and for reasoning through to a correct answer. A change in a real repository scores 46.9% against 28.9%. A computer task where every check must pass scores 59.1% against 24.2%. Driving a page and taking a screenshot of it is that kind of computer work for this tool. Facts the model already knows score 65.50% against 42.70%. The harder exam slice scores 67.9% against 23.2% [5] [18] [19].

Grok 4.7 is about as strong when the job is many simple steps. Following business-software steps scores 69.5% against 65.6%. Long office tasks score 1,790 against 1,630. Grok 4.7 is the stronger model at admitting that it does not know. When an answer is not fully right, 79.99% of its misses were left open or only partly answered, against 49.66% for Opus 5.5. Opus 5.5 more often fills that gap with a wrong answer [5] [18] [19].

On these runs, the rows labelled Grok 4.7 followed the written checks and stopped [4]. Opus 5.5 repaired section 04 in Framer, outside the instructions [1]. That is the evidence here for following a written instruction to the letter. The public scores for those simple steps stay close, and Opus 5.5 is slightly ahead on that row.

One blended task finishes faster for Grok 4.7 (17.7 minutes against 25.2) and costs more ($12.43 against $10.04). On a long document where every page must be right, both models are weak (26.2% and 20.0%).

No stored run gave both models the same prompt and the same right to edit the kit. These scores say which job fits which model. They do not assign the Towmotive pages to a model.


| Test | Opus 5.5 (max) | Grok 4.7 (xhigh) |
| --- | ---: | ---: |
| Follow business-software steps | 69.5% | 65.6% |
| Long office tasks | 1,790 | 1,630 |
| Long text | 84.7% | 76.7% |
| Facts correct | 65.50% | 42.70% |
| Misses that were not a made-up answer | 49.66% | 79.99% |
| Expert exam | 61.4% | 43.1% |
| Harder slice of that exam | 67.9% | 23.2% |
| Computer task, every check must pass | 59.1% | 24.2% |
| Real repository change | 46.9% | 28.9% |
| Office work that includes pictures | 53% | 40% |
| Document, every page must be right | 26.2% | 20.0% |
| Cost of one blended task | $10.04 | $12.43 |
| Minutes for one blended task | 25.2 | 17.7 |

**Follow business-software steps.** AutomationBench-AA runs 657 tasks once each, in simulated mail, sheets and tickets. The model uses those apps, and it may take at most 50 steps. If it breaks a safety rule, the task scores 0. If no safety rule broke, the score is the share of goals met [20]. One published example tells the model to allocate this month's expenses to the right grants, check each expense against the budget and the allowed categories, flag anything that would go over budget or fall outside those categories, and email the report to grants@company.example.com [31]. The 657 scored tasks stay private. Opus 5.5 scores 69.5% and Grok 4.7 scores 65.6% [5]. The 8 December workers had the same kind of limit: finish the given skill, and leave the scripts and skills unchanged [11]. On that kind of job the two scores are close.

**Long office tasks.** AA-Briefcase hands the model a project that lasts several weeks, plus the source files, and asks for finished files. Each task starts with no earlier attempt. Judges score whether the work succeeded, how sound the analysis is, and how the result is presented. The published figure is a ranking score. A higher number is better, and it is not a percentage of tasks passed [20]. A public example, which is not one of the scored projects, asks the model to help a vice president review a possible purchase of a New Zealand egg company. From the emails, notes and reports it has to deliver a one-page market overview, a spreadsheet forecast, a slide deck of risks, and a short briefing video with subtitles [32]. Opus 5.5 scores 1,790 and Grok 4.7 scores 1,630 [5]. A section brief plus a digest has that shape: files in, one finished file out. The two scores are close.

**Long text.** AA-LCR asks 100 questions about sets of documents. Each set is about 10,000 to 100,000 tokens. A token is a small piece of text, shorter than a word. The model has to connect parts of the text. An automatic checker marks a hit when the answer matches the official one [21]. One published question asks for the difference in total stockholders' equity, at 30 June 2023, between the Nasdaq-listed company and the NYSE-listed company that the documents are about, in thousands of dollars [21]. Opus 5.5 scores 84.7% and Grok 4.7 scores 76.7% [18] [19]. A digest and a skill file are long text the builder has to read. Both scores are high, and Opus 5.5 leads by a small margin.

**Facts correct.** AA-Omniscience asks 3,000 factual questions across 42 topics. The model may not look anything up. An automatic checker marks each answer correct, incorrect, partial, or not attempted. Accuracy is the share marked correct [20]. One published question asks what JavaScript string `RegExp.escape(' ')` returns in ECMAScript 2025, and asks for the answer as a JavaScript string [22]. Opus 5.5 scores 65.50% and Grok 4.7 scores 42.70% [18] [19]. This test asks for facts the model already knows. The builder copies colours, sizes and text from the digest, which is a different job.

**Misses that were not a made-up answer.** The same 3,000 questions also score what happens when the answer is not fully right. A made-up answer counts against the model. Leaving the question unanswered, or giving only part of the answer, does not count against it [22]. On the JavaScript question above, a wrong string counts against the model. An unanswered question does not. Opus 5.5 scores 49.66% and Grok 4.7 scores 79.99% [18] [19]. A higher score means more of those misses were left open or only partly answered. Grok 4.7 does that more often. Opus 5.5 more often fills the gap with a wrong answer. For this tool, a colour that was never measured is a made-up answer.

**Expert exam.** Humanity's Last Exam uses 2,158 questions with no pictures. The model may not look anything up. An automatic checker accepts an answer that matches the official one [20]. One question on the exam site asks how many paired tendons a small bone in a hummingbird's tail supports, and asks for a number [33]. Opus 5.5 scores 61.4% and Grok 4.7 scores 43.1% [18] [19]. These are expert questions. Placing a page, or editing the kit, is a different job.

**Harder slice of that exam.** HLE-Diamond is 1,000 questions kept from that exam, half reasoning and half knowledge, including 272 with an image. The same checker scores one try each [20]. The authors ask that these questions not be copied, so this slice publishes no example of its own [34]. The task is still one closed-book question. On 272 of them the model is also shown an image. A published question from the parent exam is the hummingbird question above [33]. Opus 5.5 scores 67.9% and Grok 4.7 scores 23.2% [5]. The questions are a different list from the 2,158-question exam, so 67.9% is not a change from 61.4%. The gap between the models is wider here. That wider gap leaves the build model undecided.

**Computer task, every check must pass.** Terminal-Bench 4.1 uses 66 computer tasks. The checkers were tightened so changing the tests, instead of doing the task, does not count as a pass. Each task is run three times. A run passes only when every test passes, and the score averages those runs [13] [20]. One task tells the agent that an online shop's API still uses MySQL, and asks it to move the shop to PostgreSQL while customers keep buying. No request may fail, no read may be stale, and each answer must match the old server. After the move the shop must not use MySQL [13]. Opus 5.5 scores 59.1% and Grok 4.7 scores 24.2% [5]. Terminal-Bench fails the whole task when one check fails. The Towmotive pair check keeps the row and writes the misses as a fraction, such as 18 of 28 [10]. The desktop self-score still marked that gap check met [3]. This gap is wide. At the medium effort setting Opus 5.5 still scores 53.0%, and Grok 4.7 at xhigh scores 24.2% [5].

**Real repository change.** FrontierCode-AA 2.0 has 132 tasks in real open-source repositories. The agent may type commands on the computer. Tests and a scoring guide grade the change. A required check that fails scores 0, and looking up the published answer scores 0 [14] [20]. One published example is a bug report in the Mock Service Worker library: `resetHandlers()` does not restart a generator that produces the fake responses. The agent is asked to fix that bug in the repository [14]. Opus 5.5 scores 46.9% and Grok 4.7 scores 28.9% [5]. The figure is the average of those graded scores. It does not count how many changes were accepted into a repository. Commits `3309abf` and `67435d0` are the 20 November change to this repository [7] [8]. At the medium effort setting the Opus 5.5 score is 33.1%, and the Grok 4.7 score at xhigh is 28.9% [5].

**Office work that includes pictures.** The test called MKA runs 200 tasks. The files include drawings, scans and documents. The agent can view images and returns files. A judge marks the stricter requirements, and the published score is the average share that passed [20]. One public example asks for a slide deck named `Architectural_Section_Elevation_Opening_Coordination_Audit.pptx`. The agent audits five floor plans against two sections and four elevations, using only those drawings and the attached review standard. The deck reports only mismatches and things that cannot be determined, with crops from the drawings, and it stays within 10 slides [35]. Opus 5.5 scores 53% and Grok 4.7 scores 40% [18] [19]. A capture is one screenshot plus the digest ([section 4.1](#41-the-two-kits-and-the-captures)). This is the nearest public test of reading pictures and files together. The files are drawings and scans. A Framer page is a different kind of picture.

**Document, every page must be right.** The test called GDP.pdf has 100 tasks over 4,592 PDF pages. The model sees the text taken out of the PDF and, when it can see pictures, the page images. It gets one step and may not use other tools. The score is the share of five tries on which every requirement passed [20]. One published task attaches a medical review and asks which Ehlers-Danlos subtypes are linked to mutations in the TNXB gene, and what sets those subtypes apart [36]. Opus 5.5 scores 26.2% and Grok 4.7 scores 20.0% [5]. A full page looks wrong when one section is wrong, as section 06 did on colour [4]. Both models are weak when every part of a long document must be right.

**Cost of one blended task.** One blended task is the average task across nine public tests. The figure averages the cost of the text read and written. Each test has a weight, so some tests count for more of the average [5]. This row has no prompt of its own. The grant-expense email above is an example of the work these tests give the model. Opus 5.5 costs $10.04 and Grok 4.7 costs $12.43 for that average task [5]. Grok 4.7 lists $2 and $6 per million tokens, and Opus 5.5 lists $4 and $20 [5]. The listed price per million tokens is lower for Grok 4.7. The cost of the average task is higher for Grok 4.7. These figures are the public-test average. A Towmotive build has its own cost. On a legacy Cursor plan, Max Mode costs the model's API price plus 20% [37]. A current individual plan bills a third-party model at the API list price, and Grok 4.7 sits in the included pool [37].

**Minutes for one blended task.** The time is an estimate of how long the model takes to write its answer. It divides the amount of text written by the writing speed, then weights that the same way as the cost [5]. This row has no prompt of its own. The same grant-expense email is an example of the work being timed. Opus 5.5 takes 25.2 minutes and Grok 4.7 takes 17.7 minutes [5]. Grok 4.7 is faster on this estimate. The stored Towmotive run took 41 minutes, and the zeppelin-cat run took 78 minutes [2] [10]. Those are stopwatch times from the builds. They are separate from this estimate.

The comparison is the one in the summary above. No stored run gave both models the same prompt and the same right to edit the kit, so the scores do not assign the Towmotive pages to a model.

## 8. Recommendation

These answer SQ4. In each row the recommendation follows from the finding beside it.

| Rank | Finding | Recommendation | Evidence |
| --- | --- | --- | --- |
| Must | Section 03 lost a card shadow the measurement already held. Naming the field afterwards does not explain why the next round kept it. | To stop a shadow disappearing unnoticed, I recommend to have the measuring script check that a shadow in the measurement is still on the built layer, and to check opacity the same way. | [Section 6.5](#65-what-these-runs-teach), [1] |
| Must | The worker marked the gap check met. The script measured 18 of 28 at 1200. Rows also passed while the font, the icons, the text colour or the desktop menu were wrong. | To stop a wrong page being signed off, I recommend to take the score from the script's report at 1200, 810 and 390, after a person has read it, and to fail the row when the font, the icons, the text colour, the line breaks or the desktop menu are wrong. | [Section 6.3.3](#633-claude-kit-run), [section 6.5](#65-what-these-runs-teach) |
| Should | Opus 5.5 is stronger at coding, at a computer task, and at reasoning to a correct answer. Grok 4.7 is about as strong on many simple steps, and stronger at admitting that it does not know. On a legacy Cursor plan, Max Mode costs the API price plus 20%. | To match the job to the model, I recommend to give coding, a computer task such as a screenshot, and reasoning to a correct answer to Opus 5.5, and to give a long list of simple steps to Grok 4.7. Count that extra 20% when the run uses legacy Max Mode. | [Section 7](#7-public-tests-compared-with-these-runs), [37] |
| Should | A style was attached before any layer existed. A helper was told to start another helper. Setup could write into the wrong project. More than six workers hits the session limit. A link variable would publish an empty address. | I recommend to watch for these five at the start of every future run. | [Section 5.2](#52-what-the-claude-kit-added), [section 6.5](#65-what-these-runs-teach) |
| Should | A hand repair in Framer made the round 1 score for section 04 look better. On the earlier pipeline, each new site-only rule went with a lower score: 23 of 32, then 21 of 34, then 19 of 34. A later run with no new rule scored 26 of 31. Sections 04 and 06 were fixed in the script and not rebuilt. | I recommend to leave the instructions unchanged during a build, to write any hand repair on the scorecard, to add no rule for one site, and to rebuild sections 04 and 06 from the current script. | [Section 5.1](#51-the-skill-split), [section 6.4](#64-what-was-not-rebuilt), [section 6.5](#65-what-these-runs-teach), [1] |

## 9. Conclusion

**SQ1.** On 20 November 2026 the builder became setup, one worker per section, and assembly. `layout-plan.mjs` writes the Framer stack from measured boxes. Towmotive then placed 11 of 11 sections on 23 November and again on 8 December. The two height fixes for sections 04 and 06 are in the script and were not rebuilt onto the page. Those changes were not tried one at a time.

**SQ2.** The height check and the seven questions passed zeppelin-cat rows that still had the wrong font, missing icons and a bad line break. On Towmotive they passed section 06 while the names were dark grey, and the later pair check found the desktop menu and the phone layout of section 04. At 1200 the pair check matched 115 of 115 text styles and 18 of 28 gaps.

**SQ3.** Opus 5.5 could edit the builder and could not add a site-only rule. It named five failures in the commit and rewrote the skill. It also repaired section 04 outside the instructions. The Grok 4.7 breakpoint rows could not edit the kit. They marked section 04 at 390 as `needs-worker` when the height missed by 90.04 pixels, and marked section 06 built when the seven questions passed.

**SQ4.** Opus 5.5 is stronger at coding (46.9% against 28.9%) and at a computer task where every check must pass (59.1% against 24.2%). Taking a screenshot of the built page is computer work of that kind. Opus 5.5 is also stronger at reasoning to a correct answer (65.50% against 42.70% on facts). Grok 4.7 is about as strong on many simple steps (69.5% against 65.6%). It more often admits that it does not know (79.99% against 49.66%). On these runs the rows labelled Grok 4.7 followed the written checks, and Opus 5.5 repaired section 04 outside the instructions. These pages do not assign the build to a model. The next run gives coding, a computer task and reasoning to Opus 5.5, and a long list of simple steps to Grok 4.7. On a legacy Cursor plan, Max Mode costs 20% more than the API price [37]. The next run takes the score from the script's report, after a person has reviewed it. The same script checks that a shadow in the measurement is still on the built layer. The split and the layout plan stay unchanged while a page is built. A hand repair is written on the scorecard, and no rule is added for one site.

The new kit placed the full Towmotive page and kept a pair table the old run lost. On the pictures, the new page follows the capture where the old page built a different hero, a different car row and a partner band with no icons. The phone page, the checks the worker scored itself, and the two script fixes that were never rebuilt are still open. The next run should take the score from a script, leave the split and the layout plan unchanged while a page is built, and put sections 04 and 06 on the page from the current script before treating those fixes as done.

## 10. Expert feedback

This section is for the expert. It is empty on purpose.

## 11. Reflection

1. An agent should not be trusted to report how a check came out. On Towmotive the worker marked the gap check met, and the script measured 18 of 28 gaps at 1200. Next time the script will write that result into a markdown report on its own. I will review the report by hand.

2. I ask the agent to research a topic and draft the whole document. I then read the draft and ask for small changes. I do not stop to check whether the information is there, whether the structure is right, or whether I agree with the research direction. The purpose of the document keeps changing while I try to get each paragraph right. Next time I will write an empty markdown file by hand, and ask the agent only for advice on that structure. Once the structure is settled, the agent can research and fill one section at a time.

## 12. Glossary

| Term | Meaning in this document |
| --- | --- |
| Brief | The instruction file for one section. |
| Capture id | A label such as `n-000065` that links a Framer layer to the measured live element. |
| Digest | The JSON file of measured boxes, colours and text from the live page. |
| Framer stack | A row or column of layers with padding and one gap. |
| Capture | The saved live page for one build: one screenshot and the digest. The builder copies this file. |
| Claude kit | The rewritten builder skill plus `layout-plan.mjs`. The Towmotive page in the pictures is branch `Towmotive-sprint 4`, built on 8 December 2026. |
| Cursor kit | The builder skill from before that rewrite. It told one agent to place the whole page. The Towmotive page on branch `silken-delta` was built with it. |
| Kit | The scripts and the skill files. |
| Layout plan | The file `layout-plan.mjs` writes: direction, padding, gap, spacers, alignment and size. |
| Pass rule | The list of facts that must be true before a row is marked built. |
| Playwright | A script that opens two pages in Chromium and reads the computed style of paired elements. |
| Skill | A markdown file the agent has to follow. |
| Worker | One agent run that builds one section from one brief. |

## Appendix A. Sources

1. Case study, `docs/skill-improvement-write-up.md`. Placement, the four change types, round 1 to 3, the hand repair, the shadow, and the decision not to rebuild sections 04 and 06.
2. Test log, `docs/component-tests/2026-11-25-three-breakpoints/test-log.md`, test 18. Grok 4.7 on zeppelin-cat, 78 minutes, and the review that found font, icons and line breaks.
3. Working note `notes/opus-vs-grok.md`, open question 2, and sprint 4 self-score `Database/digest/nesting/home/1200/default/build-report.md`. The organism task calls do not set a model. The self-score marks M10 met.
4. `Database/breakpoints/home/findings.md`. Grok 4.7 label, the seven questions, section 04 at 390, and the section 06 colour fix.
5. Artificial Analysis, Claude Opus 5.5 vs Grok 4.7, read 14 December 2026. https://artificialanalysis.ai/models/comparisons/claude-opus-5-5-vs-grok-4-7
6. Artificial Analysis, Claude Code vs Grok Build, read 14 December 2026. https://artificialanalysis.ai/agents/coding-agents/comparisons/claude-code-vs-grok-build
7. Commit `3309abf`, 20 November 2026, 11:48. Rewrites the six builder files, edits `ORCHESTRATION.md`, and adds `ORGANISM.md`. Setup writes `run.md` and one brief so the state survives between agents. Workers, assembly, and the five listed failures.
8. Commit `67435d0`, 20 November 2026, 14:08. Adds `scripts/digest/layout-plan.mjs`, points `GEOMETRY.md` at it, and edits `CONTENT-STYLES.md`, `LAYOUT.md`, `SVG.md`, `TOKENGEN.md`, `BUILDER.md` and `ORGANISM.md`.
9. `scripts/digest/layout-plan.mjs`, file header.
10. Sprint 4 report, `docs/component-tests/2026-12-09-towmotive-sprint-4/report.md`. Pair rules, 41 minutes, 115/115 text styles, 18/28 gaps, menu, section 04, and grey names.
11. Agent transcript `4ada031f`, 8 December 2026. Worker prompts: do not edit `scripts/` or `.cursor/SKILLS/`, do not publish staging or production, never merge into main, no Framer screenshot.
12. Agent transcript `4ada031f`, 4 December 2026. Section 10 at 390 sent back for alignment. The task model is grok-4.7-high.
13. Artificial Analysis, Terminal-Bench 4.1. https://artificialanalysis.ai/evaluations/terminalbench-4-1
14. Artificial Analysis, FrontierCode-AA 2.0. https://artificialanalysis.ai/evaluations/frontiercode-2-0
15. Artificial Analysis, intelligence benchmarking, AutomationBench-AA. https://artificialanalysis.ai/methodology/intelligence-benchmarking
16. Six strips, `.scratch/skill-compare/side-by-side-part1.png` to `side-by-side-part6.png`, taken 14 December 2026. Left branch `silken-delta` (`v8pu7ab6c`). Right branch `Towmotive-sprint 4` (`fd50g3anl`).
17. Live capture `Database/Screenshots/home/1200/default/screenshot.png`, file time 8 December 2026 16:26. Read as six crops on 14 December 2026.
18. Artificial Analysis, Claude Opus 5.5 model page, read 14 December 2026. https://artificialanalysis.ai/models/claude-opus-5-5
19. Artificial Analysis, Grok 4.7 model page, read 14 December 2026. https://artificialanalysis.ai/models/grok-4-7
20. Artificial Analysis, intelligence benchmarking methodology, read 14 December 2026. https://artificialanalysis.ai/methodology/intelligence-benchmarking
21. Artificial Analysis, AA-LCR v1.1. https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning
22. Artificial Analysis, AA-Omniscience v1.1. https://artificialanalysis.ai/evaluations/omniscience
23. Commit `72ca441`, 11 November 2026, `docs/pipeline-runs/improvement.md`, Pass 2. Towmotive on `silken-delta`, 15 of 32, and the step clock. The note does not list which rows passed. The commit does not add `build-report.md` or `first-component.md`, and no later commit adds them for this branch.
24. Layer names on the `silken-delta` preview, `.scratch/skill-compare/old-skill-boxes.json`, read 14 December 2026. 295 layers, 113 with text, none named with a capture id. The footer text on that page is +31 852 030 020.
25. Phone text in the 1200 capture, `Database/digest/nesting/home/1200/default/digests/clip-04.json`. The same string, +31 85 - 000 4123, is on the claude-kit page in `.scratch/skill-compare/new-skill-boxes.json`.
26. Commit `0e1a575`, 20 November 2026, 11:47. Adds `.cursor/SKILLS/BUILDER/` as the baseline before the rework, and edits `ORCHESTRATION.md`. `BUILDER.md` there says to start one subagent per section. `LAYOUT.md` reads `source.viewport.width`. `GEOMETRY.md` places each positive margin as a spacer. `ORCHESTRATION.md` spawns one subagent per skill.
27. Commit `1931967`, 20 November 2026, 12:17. Setup fixes in `BUILDER.md` and `TOKENGEN.md`, from the first test run of the new flow.
28. Commit `7e52f75`, 20 November 2026, 13:33. Fixes from the first full Towmotive test run, in `BUILDER.md`, `LAYOUT.md`, `ORGANISM.md`, `TOKENGEN.md` and `ORCHESTRATION.md`.
29. `docs/component-tests/2026-12-09-towmotive-sprint-4/data/measure.mjs` opens https://towmotive.com/ and a Framer preview URL, and keeps a layer only when its name is a capture id. `compare.mjs` in that folder scores the pairs as M3 to M18. The sprint 4 report is the run on branch `Towmotive-sprint 4`.
30. Commit `a1e067d`, 20 November 2026, 12:18. Adds a run status, defines an unreachable project, and separates Prompt from Started. The message does not say why.
31. Artificial Analysis, AutomationBench-AA, public example task "Grant Expense Allocation", read 16 December 2026. The 657 scored tasks are a private set. https://artificialanalysis.ai/evaluations/automationbench-aa/
32. Artificial Analysis, AA-Briefcase-Lite, public example scenario, read 16 December 2026. This example is not one of the four scored projects. https://huggingface.co/datasets/ArtificialAnalysis/AA-Briefcase-Lite
33. Humanity's Last Exam, public example questions, read 16 December 2026. https://lastexam.ai/
34. Artificial Analysis, HLE-Diamond, read 16 December 2026. The page states that example questions are not shown because the dataset authors ask that the questions not be shared. https://artificialanalysis.ai/evaluations/hle-diamond
35. Artificial Analysis, MKA, public example prompt for the architectural coordination audit, read 16 December 2026. https://artificialanalysis.ai/evaluations/mka
36. Artificial Analysis, GDP.pdf, published task on TNXB-associated EDS subtypes, read 16 December 2026. https://artificialanalysis.ai/evaluations/gdp-pdf
37. Cursor, models and pricing, read 16 December 2026. Legacy Max Mode is billed at the model's API rate plus 20%. A current individual plan bills a third-party model at the API list price. Grok 4.7 is in the included pool. https://cursor.com/docs/models-and-pricing
