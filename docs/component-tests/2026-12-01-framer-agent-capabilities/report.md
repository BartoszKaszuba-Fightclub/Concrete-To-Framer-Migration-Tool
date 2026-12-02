**Commit:** `a5c336e` during the test. The report files are in commit `ab58225`. That commit contains only this test folder. [2]
**Date:** 2026-12-01
**Author:** Bartosz Kaszuba
**Related requirement or research question:** Which of the twelve Framer actions can the migration use? [1]

## Introduction

Some Framer actions kept a result that a later read confirmed. [3]
Other named actions were missing, including translation and undo. [3]
Section 6 lists both groups.

The test tried twelve actions on 1 December 2026. [1]
The aim was to see which actions the migration can trust. [1]
Each action ran once, on a new empty Framer project. [1]
The migration files in this repo were not changed. [2]

Framer is the tool that holds the new website.
Concrete is the system the current site runs on.
The migration copies a Concrete site into Framer.

## 1. Assumption and hypothesis

**Why this test?** The migration has to create content, pages, and files in Framer. [1]
Twelve actions were listed, including content calls and translation. [1]
This test records which of those actions returned a saved result. [3]

**Hypothesis:** All twelve actions would finish, and a later read would match. [1]
That did not happen. Section 6 states the split. [3]

**Variable under test:** Each check changed one action. [1]
The twelve checks are written out in section 3.
No migration file was changed between the checks. [2]

**Also changed (confounds):** The first project used Framer's free plan, which blocked branches. [4]
A plan is the feature set on the Framer account.
Later projects used the Fightclub agency plan, which allowed branches. [5]
Nothing was published. [3]

**Success criterion:** A later read had to show the saved value, or the error had to match Framer's notes.
Reason: arbitrary.
One run cannot show that the same action works every time. [6]

## 2. Methodology

Two checks ran first, on new Framer projects. [4] [5]
Four later checks each used a new Fightclub project. [7] [8] [9] [10]
The four later prompts were not saved. Missing.
The first note is saved. [1]

A branch is a separate copy of the Framer project.
A content list is Framer's store of editable records.

The steps were:

1. A new empty Framer project was created.
2. The project was opened.
3. One action was tried.
4. The saved result was read back.
5. The notes were stored in the evidence folder.

**Baseline:** No earlier run of these twelve actions exists. [1]
The code under test was commit `a5c336e`. [2]
Framer itself has no commit in this repo. [2]

**Comparable?** The same Framer login was used. [4] [5]
The projects and the plan were not the same. [4] [5]
The editor was not used by hand. [8]

**Number of runs (required):** One run per check. [3]
A repeat was not run. [3]

DOT sorts evidence into a test, documents, and an expert review. [11]

| DOT strategy | Method | Question | Application and evidence |
| --- | --- | --- | --- |
| Lab | One try of each action on an empty project | Did the action save a result that could be read back? | Six checks on 2026-12-01. Section 3 links the notes. [3] |
| Library | Framer's own notes, plus one capture script | Did the notes already say the action was missing? | Content, project, page-tree, translation, and hosting notes were read. [12] The capture line was read. [13] |
| Expert review | Expert validation | Do these one-run results match the Framer editor? | Planned. Section 7 is not yet filled. |
| Field | Not used | | Left out. Nothing was published, and the editor was not opened. [9] [8] |

**Triangulation:** Missing. No expert has reviewed the projects. [11]
The translation notes and the test agree that translation calls are missing. [7] [12]

## 3. Iterative improvement

Each block below is one check.
A pass means a later read showed the saved value.
A pass also means the notes and the error agreed the action is missing.
These checks have no page sections and no screen widths.

The four later prompts were not saved. The first note is in [evidence/prompts/phase-1-parent.md](evidence/prompts/phase-1-parent.md). [1]

### Project read, 2026-12-01

1. **Test setup.**
   - The first script is described in the findings. It was not saved as its own prompt file. The request wording is in the first note. [1]
   - No sections and no widths. The page was the empty home page.
   - Result: the project read returned. Three named calls were missing. A new branch on the free plan failed. There is no section score. [4]
2. **What was done.** Project `7TiNSt60v6HwDoPHRgx9`, on the main copy, was read and not edited. [4]
3. **Screenshots.** No screenshot. The check listed pages and call names only. [4]
4. **Findings and recommendations.**
   - **Finding 1.** `getManagedCollections`, `addItems`, and `setLocalizationData` were missing. [4] Publish status was `ready`, aimed at production, with staging off. [4]
   - **Recommendation 1.** Carried out in the later checks. They used the page tree for content, and did not call those three names. [5] [7] The migration files were not changed. [2]
   - **Finding 2.** Creating a branch threw `BranchingError: Branching is not included in this project’s plan`. [4]
   - **Recommendation 2.** Carried out from the next check on. Those projects were created in the Fightclub workspace. [5]

### Content readback, 2026-12-01

Scope change: this check moved to the Fightclub workspace. The free plan had blocked branches. [4]

1. **Test setup.**
   - The script is described in the findings. [5] The named content calls were tried, then the record's id, address, and fields were read.
   - No sections and no widths.
   - Result: the id and two text fields came back. The address came back only after a second write. [5]
2. **What was done.** Project `578uRJOQiTuLpyont6In` was created. Branch `probe-cms` (`a1intg3xi`) received one content record. [5] [Open the branch](https://framer.com/projects/Agent-capability-probe-2026-12-01--578uRJOQiTuLpyont6In-9XlAS?branch=a1intg3xi).
3. **Screenshots.** No screenshot. A content record has no picture on the page. [5]
4. **Findings and recommendations.**
   - **Finding 1.** Recommendation 1 of the project read was in place. The named calls were still missing. [5] Collection `R9vhEkKIX` and item `j6r8RDquX` were created. The title was `Readback note`. The body was `Field check`. [5] A slug is the address of one record. That address was empty until it was written as `readback-note`. The next read returned it. [5]
   - **Recommendation 1.** Still open. A script that needs a slug must write that field itself. Linking the slug to the title was not enough. [5]
   - **Finding 2.** On the branch, publish status was `ready` and the target was `branch`. Publishing was not tried. [5]
   - **Recommendation 2.** No change needed.

### Content, translation, and memory, 2026-12-01

1. **Test setup.**
   - The prompt was not saved. The check looked up the named content calls and created one record. [7]
   - It tried translation once, stored a value, and inserted 3 records then 30. [7]
   - No sections and no widths.
   - Result: the content record and both batches were saved. Translation failed. The stored value was gone in a new connection. [7]
2. **What was done.** Project `53eOAWrDZ9TdMKJgE3Ih`, branch `o8j7sk0qo`. [7] [Open the branch](https://framer.com/projects/Probe-CMS-locale-memory--53eOAWrDZ9TdMKJgE3Ih-flFPG?branch=o8j7sk0qo&node=augiA20Il).
3. **Screenshots.** No screenshot. These checks did not draw a page. [7]
4. **Findings and recommendations.**
   - **Finding 1.** The named content calls were missing, so they were not used. [7] Recommendation 1 of the project read was in place. Item `phzXGxhi0` had title `Readback note` and body `Field check`. The slug value was empty. [7] Recommendation 1 of the content readback was not yet in place.
   - **Recommendation 1.** No change needed. The slug action stays recommendation 1 of the content readback.
   - **Finding 2.** Framer's translation note says this cannot be done with the current tools. [12] `setLocalizationData` threw `TypeError: api.setLocalizationData is not a function`. [7] No call exists to create a language, and none exists to update a translation. [7] No page text was translated. [7] This is the same gap as recommendation 1 of the project read.
   - **Recommendation 2.** No change needed.
   - **Finding 3.** A stored value `{ n: 1 }` came back in the same connection. [7] A new connection threw `Error: api.load could not find key "probe". Available keys: (none).` [7] Three new records changed 4 nodes. Thirty new records changed 31 nodes. [7] Both batches finished with no error. [7] How long they took is left out. The result had no time field. [7]
   - **Recommendation 3.** Still open. Keep the next step's data in the project, or in the script result. A stored value did not survive a new connection. [7]

### Pages, pieces, selection, and code, 2026-12-01

A component is a reusable piece of a page. A layer is one box on the page.

1. **Test setup.**
   - The prompt was not saved. The check renamed a page, made a component, and flattened it. [8]
   - It made one library piece local, read the selection, and created code. [8]
   - No section score. One page, `/probe-renamed`, on a frame 1200 pixels wide. [8]
   - Result: the path, the component, the flatten, the local piece, and the code link read back. The selection stayed empty. [8]
2. **What was done.** Project `aCIXmh8e3WyRABScUjpJ`, branch `z32lir2j4` (`smooth-grain`). [8] [Open the branch](https://framer.com/projects/Probe-pages-code-selection--aCIXmh8e3WyRABScUjpJ-asIaS?branch=z32lir2j4&node=augiA20Il).
3. **Screenshots.** The picture shows a beige box, a black box, and an accordion from the library. There is no live site beside it. The editor was not opened. [8]

| The beige box, the black box, and the accordion are the layers that were created. | |
| --- | --- |
| ![Probe page](evidence/pages-code-selection/probe-page.jpg) | No editor picture. The editor was not opened. [8] |

4. **Findings and recommendations.**
   - **Finding 1.** Page `UCR7eyX_O` read `/probe-start`, then `/probe-renamed`. [8] The new component was `rp4plCR5v`. The instance was `Bc1bZCLlS`. Flattening returned frame `CIboYYkx7`, and the instance was gone. [8] The library listed four pieces. The first became local component `H4GmKCLVK`. [8]
   - **Recommendation 1.** No change needed for these four calls, on this one run. [8]
   - **Finding 2.** The selection was empty both times the project was opened. [8] The open page stayed Home `augiA20Il`. [8] No call name contained `select`. [8] Frame `eTo_AP8sP` changed from `#111111` to `#E10600` because the script named that id. [8]
   - **Recommendation 2.** Still open. Put the layer id in the instructions. The editor selection does not arrive with the script. [8]
   - **Finding 3.** Code files `ProbeLabel.tsx` and `withProbeBehavior.tsx` were created, and a later read returned the source. [8] The code note quoted in the findings says to attach the override id. [8] An override is extra code on a layer. The layer still showed that id after a later read. [8] The request said Framer documents this as unsupported. The quoted note says the opposite. [1] [8] That note was not re-read for this report. The editor was not opened. [8]
   - **Recommendation 3.** Still open. Look at the override in the editor before the migration trusts it. [8]
   - **Finding 4.** One call returned `exec needs the session handle open_project returned.` [8] A session is one open connection to the project. The retry used a new connection. Two later calls failed the same way and did not change the project. [8]
   - **Recommendation 4.** Still open. Every script needs the current connection id. [8]

### Branches, publishing, and recovery, 2026-12-01

Scope change: the request asked for the branch check on every connection, and for the approval prompt before publishing. [1]
Only one Framer connection was available. [9]
A second product was not run. [9]
Publishing was not tried, because the component-test skill says not to publish. [6]

1. **Test setup.**
   - The prompt was not saved. The check created a branch, switched, and listed the changes. [9]
   - It read publish status, looked for undo, deleted one new page, and exported one drawing. [9]
   - No sections and no widths.
   - Result: one create, switch, inspect, and merge returned. No approval prompt appeared. Undo is missing. The page delete and a later drawing export returned. [9]
2. **What was done.** Project `Gf8j2ghzte90Umk7puWr`. The finished branch was `uu5gucfnl` (`crisp-prism`). [9]
3. **Screenshots.** No screenshot. The checks were branch data, a deleted page, and a drawing file. [9]
4. **Findings and recommendations.**
   - **Finding 1.** Two early scripts stopped with `Assertion Error Updates may have partially applied` and `Assertion Error`. [9] Branch `d3t16wgji` (`lucid-cove`) then disappeared. [9] Branch `ub8lqeb5r` (`amber-horizon`) stayed, with no listed changes. [9] It was not deleted. [9]
   - **Recommendation 1.** Still open. Keep a branch script short. A long script stopped after a partial write. [9] Cleanup of `amber-horizon` is left out. [9]
   - **Finding 2.** Branch `uu5gucfnl` was created, and frame `WmIYr6K56` was added. [9] The change list named Home. [9] Publish status matched finding 2 of the content readback: `ready`, target `branch`. [5] [9] New here: the production address was empty, and there was no branch preview address. [9] The merge back to main returned main, and the frame was still on Home. [9] The old branch id then threw `Branch not found`. [9] No approval prompt appeared. [9] Framer's publish note says publish resolves only on success. [12]
   - **Recommendation 2.** Still open. A preview address and an approval prompt need one publish on an empty project. This run did not publish. [6] [9]
   - **Finding 3.** 121 call names were collected. None contained undo. [9] Page `kMQnOTcn6` at `/probe-delete` was removed, and the next read was empty. Home remained. [9] That script did not create a branch, but the project moved to branch `u3mz7fzsq` (`airy-foil`). [9] A drawing export in the same script as the insert threw `Node … doesn't exist`. [9] A later script returned an SVG file 24 by 24 pixels. [9] Hosting notes say proxies, custom headers, static files, and invites cannot be done with these tools. [12] Site settings were read and not written. [9]
   - **Recommendation 3.** Still open. This only changes the order of steps. Export the drawing in a later script. No other fix was tried. [9] Do not plan on an undo call. [9]
   - **Recommendation 4.** The move to `airy-foil` is left out. The hosting limits are left out. Those calls were not tried. [9] [12]

### Files, inspection, outside pages, and a rebuild, 2026-12-01

Scope change: the sample page was example.com, not a Concrete page. [10] A client project was not opened. [10]

1. **Test setup.**
   - The prompt was not saved. The check uploaded one image, read the Inter font, and added two records. [10]
   - It measured the page, counted visits, fetched example.com, added a redirect, and rebuilt a heading. [10]
   - No section grid. The built page is one card on the home frame. [10]
   - Result: the file, font, records, measures, visit query, fetch, and redirect read back. The card does not match example.com. [10]
2. **What was done.** Project `AhnYQ2c0loIDKx9q3Gvh`, branch `t9hbu6ce9`. [10] [Open the branch](https://framer.com/projects/Probe-assets-inspection--AhnYQ2c0loIDKx9q3Gvh-1JMJe?branch=t9hbu6ce9).
3. **Screenshots.**

| The Framer card is a left heading and one short paragraph. example.com is centered, with an icon, more sentences, translations, and a link. | |
| --- | --- |
| ![Framer card](evidence/assets-inspection/example-card.jpg) | ![example.com](evidence/assets-inspection/example-com.jpg) |

4. **Findings and recommendations.**
   - **Finding 1.** The image upload returned HTTP 201. [10] The frame still held that image on a later read. [10] Inter came back with weights 100 through 900, in normal and italic. [10] The notes that were read name no custom-font upload. [10] Two records were added from a local JSON file. Their slugs were `probe-row-one` and `probe-row-two`. [10] The notes do not say whether the slug was written by hand. [10] Recommendation 1 of the content readback was not yet in place. No file-attachment call was used. [10] The image viewer allows at most 10 images. An eleventh image was not sent. [10]
   - **Recommendation 1.** Still open. Send an eleventh image only if a later test needs that limit. [10] A custom font needs a documented upload before the migration can send one. [10] The slug action remains recommendation 1 of the content readback.
   - **Finding 2.** The home page measured 0 by 0. The desktop frame measured 1200 by 483. The image frame measured 80 by 80. [10] No project components were listed. [10] A text style and a colour style were created and read. [10] A visit query returned 0 page views, with no error. The site was not published. [10] A height setting on the breakpoint was rejected. The message said to put it on a child section. [10]
   - **Recommendation 2.** No change needed for the measures, the styles, or the zero visit count. [10]
   - **Recommendation 3.** Still open. Put the minimum height on a child section. [10] When the page measures 0 by 0, measure a frame. [10]
   - **Finding 3.** A picture of `https://example.com` was returned. A fetch of that address returned HTTP 200. [10] Redirect `A2I2DnjqS` read back `/old-probe` to `/new-probe`. [10] No private address was fetched. [10] The capture script opens a public page with `page.goto`. [13] Two other repo notes were cited in the findings and were not re-read for this report. [10] No Concrete call was made. [10]
   - **Recommendation 4.** Still open. A private source, and a Concrete content payload, were not part of this run. [10]
   - **Finding 4.** The card is editable page layers, not code. The heading is "Example Domain". [10]
   - The example.com picture is centered and grey. It has a book icon, a longer paragraph, translations, and a link. [10]
   - The text is readable. The layout was not reproduced. [10]
   - **Recommendation 5.** Still open. Repeat the comparison on one captured Concrete section, at the same width. [10]

### Other changes before the next run

No migration file changed. [2] The new Framer projects remain in the Fightclub workspace and in the personal workspace. [4] [5]

Still open:

- Recommendation 1 of the content readback. Write the slug field. [5]
- Recommendation 3 of the memory check. A stored value died in a new connection. [7]
- Recommendations 2, 3, and 4 of the pages check. Pass the layer id, check the override in the editor, and send the connection id. [8]
- Recommendations 1, 2, and 3 of the branch check. Use a short script, try one publish, and export the drawing later. [9] Recommendation 4 left the `airy-foil` move and the hosting limits out. [9]
- Recommendations 1, 3, 4, and 5 of the files check. Font upload, the image cap, height on a child, a private source, and a Concrete section. [10]

Recommendation 1 and recommendation 2 of the project read were carried out in the later checks. [5] [7] Recommendation 2 of the content readback needed no further change. [5] Recommendation 2 of the translation check needed no further change. [7] Recommendation 1 of the pages check and recommendation 2 of the files check needed no further change. [8] [10]

## 4. Limitations

Each check ran once. A second run could fail where this one returned. [3]

Publishing was not tried, so the approval prompt was not seen. [6] [9]
On a branch, the production address came back empty. [9]

The selection was empty because no layer was picked in the editor. [8]
The override id was saved, and the editor was not opened. [8]
The code note behind that id was not re-read for this report. [8]

The ten-image limit was read from the tool rules. An eleventh image was not sent. [10]

Translation, undo, a custom font upload, and the named content calls were missing on this login. [4] [7] [9] [10]
Another Framer plan was not tried. [4]

The rebuild used example.com, not a Concrete page. [10]
A second product was not run. [9]

Memory across connections failed once. Memory in the same connection worked once. [7]

The page-delete script moved the project to `airy-foil` without creating a branch. [9]
The findings do not say why. [9]

Four prompts were not saved as files. [7] [8] [9] [10]

**Still unknown:**

- Whether an approval prompt appears before publishing. [9]
- Whether the override is visible in the editor. [8]
- Whether a slug appears on its own when the title is set. [5] [10]
- Why the page delete moved the project to `airy-foil`. [9]
- How a custom font file would be uploaded. [10]
- How a private or Concrete source would be read. [10] [13]

## 5. Recommendations

| Priority | Finding and evidence | Next change or test | Success measure |
| --- | --- | --- | --- |
| Must | The named content calls are missing. [7] | Create the content list in the page tree. Write the slug in the same script. | A later read shows the id, the slug, and the fields. |
| Must | Translation is not a function. [7] | Leave languages out until Framer documents a call. | One call returns a language id. A second call changes one translation. |
| Must | A stored value was lost in a new connection. [7] | Keep the data in the project. | A new connection can read that value from the project. |
| Should | The free plan blocked a branch. [4] | Create test projects in the Fightclub workspace. | Creating a branch returns an id. |
| Should | The selection stayed empty. [8] | Put the layer id in the instructions. | The named layer changes, and the selection text is quoted. |
| Should | No preview address and no approval prompt were seen. [9] | On an empty project, publish once and stop if a prompt appears. | The prompt text, or the branch address, is in the evidence. |
| Could | The example.com card does not match the page. [10] | Repeat on one captured Concrete section. | The Framer crop and the live crop show the same blocks. |
| Could | The override id was saved, and the editor was not opened. [8] | Open the layer and record the override field. | A picture of that field, or a note that it is empty. |

## 6. Conclusion

The hypothesis is not supported. [3]
Some actions returned a saved result once. Several named calls were missing. [3]

Content records, page paths, components, and one local library piece read back. [5] [8]
Code files, an override id, branches, and page removal read back. [8] [9]
A drawing export, an image upload, the Inter font, and two JSON records read back. [9] [10]
Measurements, a zero visit count, a public fetch, and a redirect read back. [10]
`getManagedCollections`, `addItems`, and `setLocalizationData` are not functions. [7]
Translation cannot be split into create and update, because neither call exists. [7]
A stored value lasted for one connection. [7]
No undo call was found. [9]
The selection was empty. [8]
The example.com card is editable text and does not match the page. [10]
Publishing was not tried, so the approval prompt is untested. [6] [9]

The strongest limit is the single run, plus the closed editor. [3] [8]

## 7. Expert validation

**Expert / role / date:** To be completed by the expert

**Relevant learning outcome(s):** To be completed by the expert

**Feedback and evidence:** To be completed by the expert

**Suggested improvement:** To be completed by the expert

## Appendix: References

1. Request note, [evidence/prompts/phase-1-parent.md](evidence/prompts/phase-1-parent.md), 2026-12-01. Supports the twelve actions, the aim, and the request to check publishing. Used in the introduction, section 1, and section 3.
2. Git commit `ab58225`, 2026-12-01. The commit contains only this test folder. The test ran on parent commit `a5c336e`. Supports the claim that the migration files were not changed. Used in the header, section 1, section 2, and section 3.
3. Findings under [evidence/](evidence/), one run each, 2026-12-01. Supports the result sentences in the introduction, section 1, section 2, and section 6.
4. [evidence/probe-inspection/findings.md](evidence/probe-inspection/findings.md), one run, free-plan project `7TiNSt60v6HwDoPHRgx9`. Supports the missing calls and the blocked branch. Used in sections 1, 2, 3, and 4.
5. [evidence/probe-cms/findings.md](evidence/probe-cms/findings.md), one run, Fightclub project `578uRJOQiTuLpyont6In`. Supports the content readback and the branch status. Used in sections 1, 2, 3, and 6.
6. Component-test skill, `.claude/skills/component-test/SKILL.md`. Supports the one-run limit and the choice not to publish. The skill says one run cannot separate improvement from chance, and not to publish a Framer site. Used in sections 1, 3, 4, and 6.
7. [evidence/cms-locale-memory/findings.md](evidence/cms-locale-memory/findings.md), one run, project `53eOAWrDZ9TdMKJgE3Ih`. Supports the content, translation, and memory results. Used in sections 2, 3, 4, 5, and 6.
8. [evidence/pages-code-selection/findings.md](evidence/pages-code-selection/findings.md), one run, project `aCIXmh8e3WyRABScUjpJ`. Supports the page, component, selection, and code results, and the page picture. Used in sections 2, 3, 4, 5, and 6.
9. [evidence/branches-recovery/findings.md](evidence/branches-recovery/findings.md), one run, project `Gf8j2ghzte90Umk7puWr`. Supports the branch, publish-status, undo, page-delete, and drawing results. Used in sections 2, 3, 4, 5, and 6.
10. [evidence/assets-inspection/findings.md](evidence/assets-inspection/findings.md), one run, project `AhnYQ2c0loIDKx9q3Gvh`. Supports the file, measure, fetch, redirect, and rebuild results, and the two pictures. Used in sections 2, 3, 4, 5, and 6.
11. Report template, [docs/templates/component-test-report.md](../../templates/component-test-report.md). Supports the DOT label and the report sections. The template points at https://ictresearchmethods.nl. That site was not re-read for this rewrite.
12. Framer project notes read on 2026-12-01: content lists, project calls, the page tree, translation, and hosting. A public link was not recorded. The translation and hosting sentences are also quoted in [7] and [9]. Supports the missing translation calls, the hosting limits, and the publish sentence. Used in sections 2, 3, and 4.
13. `scripts/generic-extractor/cli.ts` line 52, `page.goto(url, { waitUntil: "load", timeout: 60_000 })`. Supports the public-page capture step. Used in sections 2 and 3.

The code-component, drawing, analytics, and content-import notes were quoted inside [8], [9], and [10]. They were not re-read for this rewrite.
