# Builder changes, checks, and the next run

| Document details | Value |
| --- | --- |
| Project | Recreating Concrete CMS websites in Framer |
| Author | Bartosz Kaszuba |
| Contributor(s) | Grok (editing support) |
| Date | 14/12/2026 |
| Version | 0.21 |
| Status | Draft. Expert feedback and reflection are empty. |
| Intended audience | Fontys assessors, Fightclub |
| Learning outcomes | Analysis-S2, Advise-S2 |

# Version control

| Version | Author | Contributor | Date | Change |
| --- | --- | --- | --- | --- |
| 0.1 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | First draft from the 20 November builder commits, the Towmotive and zeppelin-cat run files, and the Artificial Analysis pages read on this date. |
| 0.2 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | Added the reason each old-flow failure stops a build, and the 1200 px picture comparison of `silken-delta` with `Towmotive-sprint 4`. |
| 0.3 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | Moved each picture to sit under the part it shows. |
| 0.4 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | Corrected picture claims that the strips do not show, and marked each part label in bold. |
| 0.5 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | Named the cursor kit, the claude kit, and a capture before the comparison. |
| 0.6 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | Named the two layout-plan fixes for sections 04 and 06, and put both in the recommendation. |
| 0.7 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | Restated the run results as matched pairs out of checked pairs, with a possible cause for each miss. |
| 0.8 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | Listed the new skill files against the old one-builder structure, next to the failure each file stops. |
| 0.9 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | Restated the model limits as a short list of what was forbidden and what each run still caught. |
| 0.10 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | Cut the public-test section to the follow-orders score and the two code-problem scores. |
| 0.11 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | Expanded section 9 to seventeen public scores, each with the test method, the result, and the matching job in this tool. |
| 0.12 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | Split section 6.4 into the old kit and the new kit, and removed personal names from choices in the body. |
| 0.13 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | Removed the blended score, practical deliverables and the engineering blend from section 9. Restated the made-up-answer score in plain words. |
| 0.14 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | Recorded that the cursor-kit scores are lost. Restated section 7 as done well and still to improve, and named the claude kit as an improvement on the previous kit. |
| 0.15 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | Restated the section 9 test descriptions in plain words: what each test does, what the number counts, and what that means for this tool. |
| 0.16 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | Moved the run counts and the run mistakes under section 5, and opened that section with what those results teach. Corrected the phone punctuation, the size tolerances, the pair-check comparison, and the widest public gap. |
| 0.17 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | Section 6.4 now follows the 20 November commits. The six builder files were added at 11:47 that day, then rewritten at 11:48, 12:17, 13:33 and 14:08. |
| 0.18 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | Named `measure.mjs` and `compare.mjs` as the pair check. They scored the claude kit. The cursor-kit layers have no capture id, so the same script has no pairs there. |
| 0.19 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | Restated section 5.4 in plain words: what each run was allowed to do, what the agent did, and which wrong pages were marked done. |
| 0.20 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | Named the pictured page as the 8 December `Towmotive-sprint 4` build. Named `plush-ridge` as the earlier 23 November page, which is not in the pictures. |
| 0.21 | Bartosz Kaszuba | Grok (editing support) | 14/12/2026 | Section 6.4 now lists what the claude kit added, with no times. Section 6.5 lists the five failures from the commit message as short bullets. |

# Table of contents

1. [Introduction](#1-introduction)
2. [Background](#2-background)
3. [Research question](#3-research-question)
4. [Methodology](#4-methodology)
5. [What the runs produced](#5-what-the-runs-produced)
6. [What the skill and the script changed](#6-what-the-skill-and-the-script-changed)
7. [Public tests compared with these runs](#7-public-tests-compared-with-these-runs)
8. [Recommendation](#8-recommendation)
9. [Conclusion](#9-conclusion)
10. [Expert feedback](#10-expert-feedback)
11. [Reflection](#11-reflection)
12. [Glossary](#12-glossary)
15. [Appendix A. Sources](#appendix-a-sources)

## 1. Introduction

**Why.** Fightclub recreates client websites from Concrete CMS in Framer. The builder is the step that places those sections. Before 20 November 2026 it often stopped before the page was complete, so the result could not be judged [1].

**Objective.** This document records what the 20 November skill and script change did, which later checks passed while the page was still wrong, and what the next run should change.

**Document structure.** [Section 2](#2-background) gives the scope. [Section 3](#3-research-question) states the question. [Section 4](#4-methodology) defines the cursor kit, the claude kit, and a capture, then lists the methods. [Section 5](#5-what-the-runs-produced) is the outcome. It compares the two pages, states the measured counts, records what the agents got wrong, and opens with what those results teach. [Section 6](#6-what-the-skill-and-the-script-changed) records the skill and script change. [Section 7](#7-public-tests-compared-with-these-runs) lines each public test up with a job in this tool. [Section 8](#8-recommendation) lists the next-run changes. [Section 9](#9-conclusion) answers the question.

This document is evidence for Analysis-S2 and Advise-S2. It does not claim Realise-S2. The scripts and skills were already written in the cited commits.

## 2. Background

Concrete CMS is the system in which some Fightclub client sites are built. Framer is the design tool in which the copy must stay editable. The pipeline measures the live page, splits it into sections, and rebuilds each section.

A skill is a markdown file the agent has to follow. A brief is the file for one section. A worker is one agent run on one brief. A digest is the JSON file of measured boxes, colours and text. The kit is the set of scripts plus these skill files. This document compares two kits. [Section 4](#41-the-two-kits-and-the-captures) names them.

This document covers the builder and the checks after a build. Collecting the page, search ranking, animation and production release are out of scope. The test page for the November runs is the Towmotive home page, 11 sections, captured on 20 November 2026 at 1200 pixels wide [1]. A second site, zeppelin-cat.nl, was built on 27 November 2026 [2].

## 3. Research question

How did the claude kit place a full Towmotive page? How should the next run change the checks, and the split between editing the kit and building the page?

What was done, the result, research, advice 

| # | Subquestion | Answered in |
| --- | --- | --- |
| SQ1 | What was the difference between the output of the old kit and the new one, including the result from metrics the insights form it, runtime mistakes of the agent | [Section 5](#5-what-the-runs-produced) |
| SQ2 | Which checks passed while the page was still wrong? | [Section 5.3](#53-what-the-counts-measured) |
| SQ1 | What changes were made through claude opus 5.5 tool rebuild | [Section 6](#6-what-the-skill-and-the-script-changed), [section 5.3](#53-what-the-counts-measured) |
| SQ3 | what are the improvements in claude opus 5.5 implementation.  | [Section 6](#6-what-the-skill-and-the-script-changed), [section 5.4](#54-mistakes-during-the-runs) |
| SQ4 | Which public tests match those jobs, and what should the next run change? | [Section 7](#7-public-tests-compared-with-these-runs), [section 8](#8-recommendation) |

## 4. Methodology

The methods follow the DOT framework at [ictresearchmethods.nl](https://ictresearchmethods.nl/). No new build was started for this document. The lab results below were already stored by the earlier runs.

### 4.1 The two kits and the captures

The cursor kit is the builder skill from before the rewrite. It told one agent to place the whole page. Branch `silken-delta` is the Towmotive home page built with that kit. The run file does not name a model [16].

The claude kit is the rewritten skill plus `layout-plan.mjs`. Claude Opus 5.5 is named on commits `3309abf` and `67435d0` [7] [8]. Setup writes one brief per section. A worker builds that section from the measured boxes. Branch `Towmotive-sprint 4` is the Towmotive home page built with that kit on 8 December 2026. The pictures and the 1200 counts in this document are that page. Branch `plush-ridge`, built on 23 November, is an earlier page and is not in the pictures [1]. Those workers were told not to edit the kit. Their task calls do not name a model [3] [11].

A capture is the saved live page: one screenshot and the digest of measured boxes. The builder copies the capture. It does not open the live site again. The capture exists so Framer can be checked against the page as it was for that build. The live site later swaps logos and cards, so a later visit is a different picture.

The strips in [section 5](#5-what-the-runs-produced) put the two Framer pages side by side. Left is the cursor-kit page. Right is the 8 December claude-kit page, branch `Towmotive-sprint 4`. The reference screenshot is the capture saved with the claude-kit build, `Database/Screenshots/home/1200/default/screenshot.png` [17]. No live capture is stored with the cursor-kit page. A different logo or a different car is not scored as the kit.

### 4.2 Research methods

| Strategy | Method | Subquestions | Application |
| --- | --- | --- | --- |
| Library | Document analysis of the case study, the test log, the sprint 4 report, and the Artificial Analysis comparison pages | SQ1, SQ4 | Read on 14 December 2026. Scores are copied from those pages. |
| Field | Read of commits `3309abf` and `67435d0`, `findings.md`, and the claude-kit worker prompts in transcript `4ada031f` | SQ1, SQ3 | The prompts are quoted only where this document uses them. |
| Lab | Existing height check and Playwright pair check | SQ2 | Results are taken from the stored reports. They were not rerun. |
| Showroom | Not used | | |
| Workshop | Not used | | |

### 4.3 Limits of the method

The session log for the claude-kit rewrite is not in this repository. Claims about that rewrite come from the case study and the commit messages [1]. The two Framer pages and the claude-kit capture were read as six strips each [16] [17].

The claude-kit organism workers have no model name in the task call [3]. This document does not assign those workers to Grok 4.7. The breakpoint rows for that page are labelled Grok 4.7 in `findings.md` [4].

No stored run gives both models the same prompt and the same right to edit the kit. [Section 8](#8-recommendation) names no build model.

Artificial Analysis scores move. The numbers in [section 7](#7-public-tests-compared-with-these-runs) are from the pages read on 14 December 2026 [5] [18] [19].

## 5. What the runs produced

### What these runs teach

The claude kit placed all 11 Towmotive sections and kept a pair table. The cursor kit's pair scores for the same page were not kept, so the pictures in [section 5.1](#51-where-the-claude-kit-page-follows-the-capture) are the comparison that remains [10] [23].

Shapes the pair check never scores still differ between the two pages. Those shapes are the hero photo, the card arrows and the partner icons [16].

A count can pass while the page is still wrong. At 1200 the text styles matched 115 of 115, and 18 of 28 gaps were within 2 pixels. The worker's own list still marked the gap check met [10] [3].

The same two lists disagree the other way on wrapping and on fill. The worker's list marked wrapping not met, and the pair check matched 103 of 103 lines. The worker's list marked fill not met, and the pair check found 79 of 82 [3] [10].

The phone and tablet rule asks for height within 4 pixels and seven yes answers. It marked section 06 built while eight model names stayed dark grey. On zeppelin-cat it marked 8 rows passed while the font, the icons and a line break were wrong [4] [2] [10].

The height rule did catch one large miss. Section 04 at 390 was 90.04 pixels short, and the row was marked `needs-worker` [4].

Two recorded actions changed a score without being the skill. In round 1, section 04 was repaired in Framer outside the instructions. In round 2, section 03 lost a card shadow the measurement file already held [1].

The script fixes for sections 04 and 06 are already in the file. Those sections were not rebuilt, so the published page does not show them [1]. [Section 8](#8-recommendation) lists the next-run changes that follow from these misses.

Each strip is the published Home page at 1200 pixels, from `scripts/framer/preview.mjs` [16]. It sits under the part it shows. Left is the cursor-kit page. Right is the 8 December claude-kit page, branch `Towmotive-sprint 4` [16]. [Section 4.1](#41-the-two-kits-and-the-captures) says what those kits are, and why the capture exists. The magenta bar is only the gap between the pictures.

### 5.1 Where the claude-kit page follows the capture

The claude-kit page matches the capture saved with that build. The cursor-kit page differs only where the sentence says so.

**Hero:** The claude-kit photo is a circle, clear of the cards. The cursor-kit photo is a rectangle in the corner. The claude-kit list has a green check on each line. The cursor-kit list is plain words, with no checks. Two claude-kit buttons have an external-link mark. The cursor-kit buttons do not. The navigation is the same kind of block on both pages.

**Waarom kiest u voor Towmotive:** Both pages put the checklist on the photo, and both use green checks. The cursor-kit page places the two buttons side by side. The claude-kit page stacks them.

![Hero. Left, cursor kit. Right, claude kit.](../.scratch/skill-compare/side-by-side-part1.png)



**Product cards:** The claude-kit page puts a red arrow on each card. The cursor-kit page has no arrows. Its title "Elektrisch wegneembare trekhaken" is barely visible, because that card has no shadow overlay. The cursor-kit heading and the intro are stacked. The claude-kit heading sits beside the intro.

![Benefits block and the first product cards.](../.scratch/skill-compare/side-by-side-part2.png)

**Brand cards:** The claude-kit page puts each logo in an equal white card, and the button is an outline. The cursor-kit page draws the logos loose, at uneven sizes, and the button is a solid red pill. The Tesla mark on the cursor-kit page is a T with a few red dashes under it. The names are a different set, so the set is not scored. The top of this strip is the rest of the product cards.

![Rest of the product cards, then the brand cards.](../.scratch/skill-compare/side-by-side-part3.png)

**New models:** The claude-kit page shows one row of three cars, each with a red arrow, plus dots and the button "Zie het volledige assortiment". That row matches the live website. The cursor-kit page shows eight smaller cars in a grid, with the name under each car and no arrows. 

**Coming soon:** The claude-kit page uses equal pills, each with a name and an arrow. The cursor-kit page uses loose logos at very different sizes, with the name under the mark and no arrow.

![New-model row, then the coming-soon pills.](../.scratch/skill-compare/side-by-side-part4.png)

**Portal:** The claude-kit page puts the checklist on the photo and stacks the two buttons. The cursor-kit page puts the checklist under the heading, beside the photo. Its second action is the red words "Neem contact op". The top of this strip is the rest of the coming-soon pills.

![Rest of the coming-soon pills, then the portal.](../.scratch/skill-compare/side-by-side-part5.png)

**Partner band:** The claude-kit page uses a black band with a wrench, a key, a barcode and a truck. The cursor-kit page uses white cards on a white band, and those cards have no icons.

**Footer:** Both pages use the same kind of black footer. The claude-kit page shows +31 85 - 000 4123, the number stored in the capture saved with that build [25]. The cursor-kit page shows +31 852 030 020 [24]. The closing account buttons are the same kind of block on both pages.

![Partner band, account buttons, and footer.](../.scratch/skill-compare/side-by-side-part6.png)

### 5.2 What a passing count leaves out

The pair check of the claude-kit page scores 115 of 115 text styles at 1200, and 18 of 28 gaps [10]. A passing font pair says the family and the size match. It does not say that a photo is a circle, that a card has an arrow, or that a check icon is there. The strips in [section 5.1](#51-where-the-claude-kit-page-follows-the-capture) are the record of those shapes.

### 5.3 What the counts measured

Each line is matched pairs out of the pairs that were checked. The second number is the maximum for that check.

#### 5.3.1 What metrics say

`measure.mjs` opens the live Towmotive page and a Framer preview at one width. It pairs a layer only when the layer name is a capture id such as `n-000065` [29]. `compare.mjs`, in the same folder, scores those pairs as M3 to M18. The sprint 4 numbers are that score for the claude kit [10].

The preview address is an argument, so the same script can score another Towmotive preview [29]. The cursor-kit layers have no capture id, so it has no pairs to score on that page [24].

- M1 is the time to build. M2 is how many sections are normal Framer layers.
- M3 to M7 are font, size, weight, line height and letter spacing. Font size passes within 0.5 pixels, line height within 1 pixel, and letter spacing within 0.2 pixels [10].
- M8 is padding. M9 is margin. M10 is gap: the space between neighbours when the live parent uses CSS gap. A pair passes within 2 pixels [10].
- M11 to M13 are text colour, fill and border. M14 to M18 are overflow, clipping, overlap, line breaks and layer order.
- At 810 and 390, an older rule asked for height within 4 pixels, plus seven yes answers [4]. The questions are words intact, text fully visible, same block order, no extra band, same-role size, no extra overlap, and the same alignment. Those questions do not count pairs.

#### 5.3.2 Cursor-kit run

`silken-delta` has no pair table. The pictures are in [section 5.1](#51-where-the-claude-kit-page-follows-the-capture).

The 11 November run scored this page 15 of 32. Commit `72ca441` keeps that total and the step clock. It does not list which rows passed. The pass note says the run wrote `build-report.md` and `first-component.md`. No commit contains those files for this branch. Those scores are lost [23].

The published preview has 295 named layers, and 113 of them hold text. None is named with a capture id [24]. The pair check in [section 5.3.3](#533-claude-kit-run) matches a layer only when its name is that id. Font, gap, padding and colour have no matched number on this page.

**Done well.** The navigation, the footer and the account buttons match the kind of block on the claude-kit page. The checklist sits on the photo, with green checks.

**Gaps** The hero photo is a rectangle, with plain list words and no external-link marks. Product cards have no arrows and no shadow overlay. Brand marks, coming-soon marks and the partner cards are loose, and the partner cards have no icons.

**What the missing count means.** There is no maximum and no matched number for gap, padding or colour on this page. The file that would have held them was not kept.

**Possible cause.** One agent placed the whole page. No script wrote the gaps, and no check stored how many of them matched.

#### 5.3.3 Claude-kit run

The claude kit is an improvement on the previous version of the kit. `Towmotive-sprint 4` placed 11 of 11 sections, and the pair table is in the sprint 4 report. The cursor-kit scores for the same page are lost. [Section 5.1](#51-where-the-claude-kit-page-follows-the-capture) shows a round hero photo, green checks, card arrows and partner cards on this page.

The counts below are that December page. The desktop build took 41 minutes [10]. Playwright paired layers on 9 December [10]. The 23 November page on `plush-ridge` also placed 11 of 11. Its own scorecard says 17 of 18 checks, and a pass meant the worker listed no difference [1].

**Done well at 1200.**

- Font, size, weight, line height, letter spacing and text colour: 115 of 115.
- Native layers: 11 of 11 sections. Clipping and overlap: 115 of 115. Wrapping: 103 of 103.
- Margin: 68 of 71. Fill: 79 of 82. Border: 20 of 21.

**Gaps** These rows are the checks the next run should still change.

- Gap: 18 of 28 at 1200, 12 of 21 at 810, and 14 of 21 at 390. The desktop self-score marked M10 met, because the result files listed no spacing difference [3] [10].
- Padding: 124 of 138 at 1200, and 91 of 122 at 390.
- At 810 the page is 855 pixels wide. At 390 it is 1170. The desktop menu stays visible at both widths.
- Section 04 at 390 keeps a 1140 pixel, three-column layout. Its heading stays 56 pixels. The live heading is 32 pixels. Text colour is 100 of 108 at 810 and 102 of 110 at 390. Eight model names stay dark grey. The live names are white.
- On zeppelin-cat, 8 rows passed height and all seven questions. A later review found the wrong font, missing icons and a bad line break. The site font was missing, so the build used Inter [2].

**What the gap count means.** Of 28 gaps checked at 1200, 18 were within 2 pixels of the live gap. Ten were not. "M10 met" hides those ten.

**What the two lists disagree on.** The worker's list marked the gap check met, and the pair check found 18 of 28. The worker's list marked wrapping not met, and the pair check found 103 of 103. The worker's list marked fill not met, and the pair check found 79 of 82 [3] [10]. The pair count is the Playwright measurement [10].

**Possible cause.** The menu gap is 8.4 pixels where the live page uses 16. Card titles in sections 04 and 06 sit 3 to 12 pixels off [10]. The self-score trusted the worker's own list. The seven questions do not ask colour, icons, line count, or whether the desktop menu is hidden. Section 04 at 390 kept the desktop grid [10]. The zeppelin font miss follows from the missing font file [2].

### 5.4 Mistakes during the runs

Each run had rules it had to follow. Under the Opus rules, the notes say what the agent did. Under the Grok rules, the notes say which mistakes were marked not done, and which wrong pages were marked done.

#### 5.4.1 Rules for both runs

- Work stays on a branch. It is never merged into the live Framer project [1].
- The 8 December prompts also forbid publishing staging or production, and merging into main [11].
- From `3309abf` on, one worker builds one section and writes a result file [7]. The 23 November run and the 8 December run both used that split [1] [11].

#### 5.4.2 What Opus 5.5 was allowed to change

**Rules.**

- The goal, the scope and the checks were set for this test. The test was one Towmotive page at 1200 pixels [1].
- The agent could change the builder step. It could not add a rule that fits only one site [1].
- Setup had to stop when Framer could not be opened. The connector was signed about 45 minutes later [1].

**What the agent did.**

- The same day, `3309abf` names the five failures in [section 6.5](#65-failures-the-commit-lists), and the skill was rewritten [7].
- In round 1 it repaired section 04 in Framer, outside the instructions. That repair flatters the round 1 score [1].
- Round 2 lost the section 03 shadow. The digest already held `styles.shadow` and `layout.opacity`. The skill was then changed to name those fields. Why round 3 kept them is unknown [1] [8].

#### 5.4.3 What the Grok 4.7 rows were allowed to change

**Rules.**

- The 8 December prompts forbid edits to `scripts/` and `.cursor/SKILLS/` [11]. The organism task calls do not name a model [3]. The breakpoint rows are labelled Grok 4.7 [4].
- Those workers follow the named skill and stop. The pass rule is height within 4 pixels and the seven questions in [section 5.3.1](#531-what-metrics-say) [4] [11].
- They were told not to take a Framer screenshot [11].

**Marked as not done.**

- Section 04 at 390 missed the height by 90.04 pixels. The row was marked `needs-worker` [4].
- On 4 December a grok-4.7 worker was sent back on zeppelin-cat section 10 at 390. The footer links were left-aligned where the live page centres them [12].

**Marked as done, while the page was still wrong.**

- Section 06 was marked built at 810 and at 390. Height matched and the seven answers were yes. The findings file also marks both rows partial, and they stayed built. The eight names stay dark grey. The live names are white, because those titles sit on a gradient that is not a layer. The worker's fix wrote that dark grey onto the text. The seven questions do not ask the colour [4] [10].
- The zeppelin-cat rows were marked passed. A later review found the wrong font, missing icons and a bad line break [2].

[Section 8](#8-recommendation) lists the next-run changes that follow from these misses.

## 6. What the skill and the script changed

The pictures in [section 5.1](#51-where-the-claude-kit-page-follows-the-capture) are the cursor-kit page and the claude-kit page. This section records the skill and script changes that sit between those two outputs.

### 6.1 The skill split

Commit `3309abf` (20 November 2026, trailer Claude Opus 5.5) replaced one builder with three stages [7].

Setup writes `run.md` and one brief per section. A worker builds one component and writes a result file. Assembly places the components and writes the M1 to M18 scorecard. M1 to M18 are the eighteen checks listed in [section 5.3.1](#531-what-metrics-say).

The commit message lists five failures. [Section 6.5](#65-failures-the-commit-lists) gives each one, and why it stops a build or draws the page in the wrong place [7].

The rule that was set for this rewrite. Workers may not add a rule that only fits one site [1].

### 6.2 The layout plan script

Commit `67435d0` (20 November 2026, same trailer) adds `scripts/digest/layout-plan.mjs` [8]. The script was added because each worker translated the page's style into Framer in its own way [1].

A Framer stack is a row or a column of layers, with padding and one gap. The live page uses CSS margins, collapsed margins and negative margins. Those do not become a Framer gap by copying the CSS. The script reads each element's border box and writes direction, padding, gap, spacers, alignment and size [9].

`GEOMETRY.md` tells the worker to use those values. A screenshot may override a value once, and the override is stored [1].

The same commit tells workers to read `styles.shadow` and `layout.opacity`. In round 2, section 03 lost a card shadow that was in the measurement file. Round 3 kept the shadow and the 60% opacity on the intro text. The case study says why round 3 kept them is unknown [1].

### 6.3 What was not rebuilt

The layout plan had two errors that made sections too tall. Both fixes are already in `layout-plan.mjs`. It was chosen not to rebuild sections 04 and 06 after the fix, so neither fix is shown in a later Framer build [1].

The case study reports a 23-pixel link around a 40-pixel icon, about 17 pixels extra per button column [1]. That was section 04. The script now sizes that link as the union of its box and the icon [9].

The case study reports that uneven spaces got a spacer inside a stack that already had a gap, so the gap was added twice [1]. That was section 06. The script now sets that gap to 0 and stores the whole space in one spacer [9].

### 6.4 What the claude kit added

Two files are new. The other builder files were rewritten. Each line is the claude kit, then the step it replaced.

**Added**

- `ORGANISM.md`. One worker builds one section from one brief and writes a result file [7]. The old kit had no file for that worker.
- `scripts/digest/layout-plan.mjs`. It writes direction, padding, gap, spacers, alignment and size from measured boxes [8] [9]. The old kit left each worker to translate spacing on its own [1].

**Rewritten**

- `BUILDER.md` holds setup, the briefs and assembly. Setup writes `run.md` and marks nested digests, so an inner digest is not built twice [7]. The old file told the builder to start one subagent per section [26].
- `TOKENGEN.md` has Part A and Part B. Part A creates the styles in setup. Part B binds them after the layers exist [7]. The old file bound colour and text variables before any layer existed [7].
- `LAYOUT.md` reads `capture.viewport.width`. It sets the stack's top padding to the template start y, so the first band starts below a fixed header [7]. The old file read `source.viewport.width`, a field that is not in the digest [26].
- `GEOMETRY.md` tells the worker to use the plan. A screenshot may override one value, and that override is stored [8]. The old file placed each positive margin as its own spacer [26].
- `CONTENT-STYLES.md` names `styles.shadow` and `layout.opacity` [8].
- `ORCHESTRATION.md` starts setup, one worker per brief, then assembly [7]. The old file spawned one subagent per skill, and that file did not itself edit Framer [26].

### 6.5 Failures the commit lists

Commit `3309abf` lists the failures it was written to stop [7]. Each one stops the build, or draws the page in the wrong place.

- TOKENGEN bound variables before any layer existed. A variable has to attach to a layer, so an early bind leaves the style with nothing to attach to.
- The builder was told to spawn subagents it could not spawn. A builder that is already a subagent cannot start another agent, so that step stopped the run.
- Nested digests were built twice. Building an inner digest again draws the same content a second time.
- LAYOUT read `source.viewport.width`, a field that does not exist. The page width was not taken from the measurement.
- Nothing placed the first band below a fixed header. The first band started at the top of the stack, so it sat under the header.

## 7. Public tests compared with these runs

The 20 November rewrite changed the kit. The later build workers had to follow that kit and leave it unchanged. The scores below are Opus 5.5 at the effort setting called max, and Grok 4.7 at the effort setting called xhigh, read on 14 December 2026 [5] [18] [19]. An effort setting is how hard the published test told the model to work. Long office tasks are a ranking score: a higher number is better, and it is not a percentage. Cost is in dollars and time is in minutes. Every other row is a percentage.

**Summary:**
This section compares public test scores for Claude Opus 5.5 at max and Grok 4.7 at xhigh, read on 14 December 2026. Each score is lined up with a job the builder does.

Opus 5.5 scores higher on almost every quality test. The gap is small on following business-software steps (69.5% against 65.6%) and on long office tasks (1,790 against 1,630). It is wider on long text (84.7% against 76.7%) and on facts with no tools (65.50% against 42.70%). The widest gap is the harder slice of the expert exam (67.9% against 23.2%). The computer task is the next widest (59.1% against 24.2%). On a long document where every page must be right, both models are weak (26.2% and 20.0%).

Grok 4.7 leads on two points. When an answer is not fully right, it more often leaves the question open or answers only part of it (79.99% against 49.66%). Opus 5.5 more often fills that gap with a wrong answer. One blended task also finishes faster for Grok 4.7 (17.7 minutes against 25.2) and costs more ($12.43 against $10.04).

The section closes on a limit. No stored run gave both models the same prompt and the same right to edit the kit. The scores match the jobs named above. They do not, by themselves, assign the Towmotive pages to a model.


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

**Follow business-software steps.** AutomationBench-AA runs 657 tasks once each, in simulated mail, sheets and tickets. The model uses those apps, and it may take at most 50 steps. If it breaks a safety rule, the task scores 0. If no safety rule broke, the score is the share of goals met [20]. Opus 5.5 scores 69.5% and Grok 4.7 scores 65.6% [5]. The 8 December workers had the same kind of limit: finish the given skill, and leave the scripts and skills unchanged [11]. On that kind of job the two scores are close.

**Long office tasks.** AA-Briefcase hands the model a project that lasts several weeks, plus the source files, and asks for finished files. Each task starts with no earlier attempt. Judges score whether the work succeeded, how sound the analysis is, and how the result is presented. The published figure is a ranking score. A higher number is better, and it is not a percentage of tasks passed [20]. Opus 5.5 scores 1,790 and Grok 4.7 scores 1,630 [5]. A section brief plus a digest has that shape: files in, one finished file out. The two scores are close.

**Long text.** AA-LCR asks 100 questions about sets of documents. Each set is about 10,000 to 100,000 tokens. A token is a small piece of text, shorter than a word. The model has to connect parts of the text. An automatic checker marks a hit when the answer matches the official one [21]. Opus 5.5 scores 84.7% and Grok 4.7 scores 76.7% [18] [19]. A digest and a skill file are long text the builder has to read. Both scores are high, and Opus 5.5 leads by a small margin.

**Facts correct.** AA-Omniscience asks 3,000 factual questions across 42 topics. The model may not look anything up. An automatic checker marks each answer correct, incorrect, partial, or not attempted. Accuracy is the share marked correct [20]. Opus 5.5 scores 65.50% and Grok 4.7 scores 42.70% [18] [19]. This test asks for facts the model already knows. The builder copies colours, sizes and text from the digest, which is a different job.

**Misses that were not a made-up answer.** The same 3,000 questions also score what happens when the answer is not fully right. A made-up answer counts against the model. Leaving the question unanswered, or giving only part of the answer, does not count against it [22]. Opus 5.5 scores 49.66% and Grok 4.7 scores 79.99% [18] [19]. A higher score means more of those misses were left open or only partly answered. Grok 4.7 does that more often. Opus 5.5 more often fills the gap with a wrong answer. For this tool, a colour that was never measured is a made-up answer.

**Expert exam.** Humanity's Last Exam uses 2,158 questions with no pictures. The model may not look anything up. An automatic checker accepts an answer that matches the official one [20]. Opus 5.5 scores 61.4% and Grok 4.7 scores 43.1% [18] [19]. These are expert questions. Placing a page, or editing the kit, is a different job.

**Harder slice of that exam.** HLE-Diamond is 1,000 questions kept from that exam, half reasoning and half knowledge, including 272 with an image. The same checker scores one try each [20]. Opus 5.5 scores 67.9% and Grok 4.7 scores 23.2% [5]. The questions are a different list from the 2,158-question exam, so 67.9% is not a change from 61.4%. The gap between the models is wider here. That wider gap leaves the build model undecided.

**Computer task, every check must pass.** Terminal-Bench 4.1 uses 66 computer tasks. The checkers were tightened so changing the tests, instead of doing the task, does not count as a pass. Each task is run three times. A run passes only when every test passes, and the score averages those runs [13] [20]. Opus 5.5 scores 59.1% and Grok 4.7 scores 24.2% [5]. Terminal-Bench fails the whole task when one check fails. The Towmotive pair check keeps the row and writes the misses as a fraction, such as 18 of 28 [10]. The desktop self-score still marked that gap check met [3]. This gap is wide. At the medium effort setting Opus 5.5 still scores 53.0%, and Grok 4.7 at xhigh scores 24.2% [5].

**Real repository change.** FrontierCode-AA 2.0 has 132 tasks in real open-source repositories. The agent may type commands on the computer. Tests and a scoring guide grade the change. A required check that fails scores 0, and looking up the published answer scores 0 [14] [20]. Opus 5.5 scores 46.9% and Grok 4.7 scores 28.9% [5]. The figure is the average of those graded scores. It does not count how many changes were accepted into a repository. Commits `3309abf` and `67435d0` are the 20 November change to this repository [7] [8]. At the medium effort setting the Opus 5.5 score is 33.1%, and the Grok 4.7 score at xhigh is 28.9% [5].

**Office work that includes pictures.** The test called MKA runs 200 tasks that are not published. The files include drawings, scans and documents. The agent can view images and returns files. A judge marks the stricter requirements, and the published score is the average share that passed [20]. Opus 5.5 scores 53% and Grok 4.7 scores 40% [18] [19]. A capture is one screenshot plus the digest ([section 4.1](#41-the-two-kits-and-the-captures)). This is the nearest public test of reading pictures and files together. The files are drawings and scans. A Framer page is a different kind of picture.

**Document, every page must be right.** The test called GDP.pdf has 100 tasks over 4,592 PDF pages. The model sees the text taken out of the PDF and, when it can see pictures, the page images. It gets one step and may not use other tools. The score is the share of five tries on which every requirement passed [20]. Opus 5.5 scores 26.2% and Grok 4.7 scores 20.0% [5]. A full page looks wrong when one section is wrong, as section 06 did on colour [4]. Both models are weak when every part of a long document must be right.

**Cost of one blended task.** One blended task is the average task across nine public tests. The figure averages the cost of the text read and written. Each test has a weight, so some tests count for more of the average [5]. Opus 5.5 costs $10.04 and Grok 4.7 costs $12.43 for that average task [5]. Grok 4.7 lists $2 and $6 per million tokens, and Opus 5.5 lists $4 and $20 [5]. The listed price per million tokens is lower for Grok 4.7. The cost of the average task is higher for Grok 4.7. These figures are the public-test average. A Towmotive build has its own cost.

**Minutes for one blended task.** The time is an estimate of how long the model takes to write its answer. It divides the amount of text written by the writing speed, then weights that the same way as the cost [5]. Opus 5.5 takes 25.2 minutes and Grok 4.7 takes 17.7 minutes [5]. Grok 4.7 is faster on this estimate. The stored Towmotive run took 41 minutes, and the zeppelin-cat run took 78 minutes [2] [10]. Those are stopwatch times from the builds. They are separate from this estimate.

No stored run gave both models the same prompt and the same right to edit the kit. The scores match the jobs named above. They do not, by themselves, assign the Towmotive pages to a model.

## 8. Recommendation

These recommendations answer SQ4. The direction is: keep the split and the layout plan, freeze them during a build, and fail a row when font, icons, colour, line count or the menu is wrong.

| Rank | Finding | Evidence | Recommendation | Effort | Success measure |
| --- | --- | --- | --- | --- | --- |
| Must | One brief, one result file and assembly sit between the aborted pages and 11 of 11 placed sections. | [Section 6.1](#61-the-skill-split), [section 5.3.3](#533-claude-kit-run) | Keep setup, one worker per section, and assembly. | Already in the repo | The next full page places every section, with a result file per section. |
| Must | Extra site-only rules matched falling scores. | 23/32, then 21/34, then 19/34, then 26/31 with no new commit [1] | Do not add a site-only rule after one failed section. | No new file | The next run's skill diff has no rule named for one site. |
| Must | Height and the seven questions passed rows the later review failed. | [Section 5.3.3](#533-claude-kit-run) | Add font, icons, text colour, line count and desktop-menu visibility to the 810 and 390 pass rule. A spacing check states matched pairs out of checked pairs. | One edit to the breakpoint skill | A row with a wrong font, a missing icon, the wrong colour, the wrong line count, or a visible desktop menu is not `built`. Gap is a fraction, as in 18 of 28. |
| Must | Section 04 grew about 17 pixels per button column. Section 06 added a gap on top of a spacer. Neither section was rebuilt. | [Section 6.3](#63-what-was-not-rebuilt) | Keep the ban on build workers. Rebuild sections 04 and 06 from the current plan: the union box for the inline link, and gap 0 with one spacer when the spaces differ. | The case study estimated half a day [1] | Both sections are within 4 pixels of the source height, and the scorecard names this build. |
| Must | The self-score marked M10 met. Of 28 gaps at 1200, 18 were within 2 pixels. | [Section 5.3.3](#533-claude-kit-run) | Publish each check as matched pairs out of checked pairs. | The script already exists [10] | The run folder contains the pair table for 1200, 810 and 390. Gap reads as a fraction. |
| Should | ZType was missing, so zeppelin-cat was built in Inter. Towmotive used Poppins and M3 was 115 of 115 at 1200. | [2] [10] | Put the site font in the Framer project before the 1200 build, when it is not already there. | Upload before the next new site | M3 passes on that 1200 build, and no later fix changes a font size to fit a fallback font. |
| Should | Round 2 dropped a shadow that the digest already stored. | [Section 6.2](#62-the-layout-plan-script) | Name `styles.shadow`, `layout.opacity`, and any other style the section must keep, in the worker skill. | One skill edit | The next pair check reports those fields. The case study does not show that naming caused the round 3 result. |
| Should | A hand repair outside the instructions flattered section 04 in round 1. | [Section 5.4.2](#542-what-opus-55-was-allowed-to-change) | Write the hand repair on the scorecard. That section is not a skill pass. | A line in the scorecard | The next comparison run has no unmarked hand repair. |
| Could | Terminal-Bench and FrontierCode are the public tests that match the check and the kit edit. | [Section 7](#7-public-tests-compared-with-these-runs) | When a kit step is assigned, record Terminal-Bench 4.1 and FrontierCode-AA 2.0 for that model and effort, from the model page, on that day. | A line in the kit-step note | The note has both scores, the effort, the date and the URL. |

### 8.1 Next iteration

Rebuild sections 04 and 06 from the current layout plan. Section 04 should use the union box, so the link box covers the 40-pixel icon. Section 06 should use gap 0 and one spacer per uneven space, so the spacer does not add a second gap. Run the Playwright pair check on that page at 1200, 810 and 390. Do not start that rebuild inside a worker who is banned from editing the kit.

## 9. Conclusion

**SQ1.** On 20 November 2026 the builder became setup, one worker per section, and assembly. `layout-plan.mjs` writes the Framer stack from measured boxes. Towmotive then placed 11 of 11 sections on 23 November and again on 8 December.

**SQ2.** The height check and the seven questions passed zeppelin-cat rows that still had the wrong font, missing icons and a bad line break. On Towmotive they passed section 06 while the names were dark grey, and the later pair check found the desktop menu and the phone layout of section 04. At 1200 the pair check matched 115 of 115 text styles and 18 of 28 gaps.

**SQ3.** Opus 5.5 could edit the builder and could not add a site-only rule. The same day it named five failures in the commit and rewrote the skill. It also repaired section 04 outside the instructions. The Grok 4.7 breakpoint rows could not edit the kit. They marked section 04 at 390 as `needs-worker` when the height missed by 90.04 pixels, and marked section 06 built when the seven questions passed.

**SQ4.** Grok 4.7 is close to Opus 5.5 on a given workflow, on long office tasks, and on long text. The widest gap in this set is the harder exam slice, 67.9% against 23.2%. On the computer task the gap is 59.1% against 24.2%. Grok 4.7 more often leaves a question open instead of filling it with a wrong answer. The next run keeps the split and the layout plan, freezes them during the build, and adds font, icons, colour, line count and menu visibility to the pass rule.

The claude kit is an improvement on the previous version of the kit. It placed the full Towmotive page by splitting the work and taking spacing from measured boxes, and it kept a pair table the cursor-kit run lost. The next run should keep that kit frozen while building, rebuild the sections a kit edit touches, and fail a row the current height rule still passes.

## 10. Expert feedback

This section is for the expert. It is empty on purpose.

## 11. Reflection

This section is for the student. It is empty on purpose.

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
7. Commit `3309abf`, 20 November 2026, 11:48. Rewrites the six builder files, edits `ORCHESTRATION.md`, and adds `ORGANISM.md`. Setup, workers, assembly, and the five listed failures.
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
