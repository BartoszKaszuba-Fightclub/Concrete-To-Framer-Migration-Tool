# Framer tools for a Concrete CMS recreation

| Document details | Value |
| --- | --- |
| Project | Recreating Concrete CMS websites in Framer |
| Author | Bartosz Kaszuba |
| Contributor | Grok (editing support) |
| Date | 11/12/2026 |
| Version | 0.3 |
| Status | Draft for assessor review |
| Stakeholders | Fightclub Agency, Fontys University of Applied Sciences |
| Intended audience | Fontys assessors, Fightclub designers |

# Version control

| Version | Date | Author | Description of changes |
| --- | --- | --- | --- |
| 0.1 | 11/12/2026 | Bartosz Kaszuba | First draft for a non-technical review. Contributor: Grok (editing support). |
| 0.2 | 03/12/2026 | Bartosz Kaszuba | Re-verified the claims against Framer’s pages and the test screenshots, and added the background and Appendices B–C. Restructured the capabilities by tool, checked the open points through Framer MCP, and added [Appendix D](#appendix-d-test-log-3-december-2026). |
| 0.3 | 11/12/2026 | Bartosz Kaszuba | Source numbers open [Appendix A](#appendix-a-sources), and the Page column opens the webpage. The text states what was done. Contributor: Grok (editing support). |

# Contents

1. [Introduction](#1-introduction)
2. [Background](#2-background)
3. [Research questions](#3-research-questions)
4. [How the information was gathered](#4-how-the-information-was-gathered)
5. [The four tools](#5-the-four-tools)
6. [What they can do](#6-what-they-can-do)
7. [Limits](#7-limits)
8. [Tests](#8-tests)
9. [Recommendation](#9-recommendation)
10. [Conclusion](#10-conclusion)
11. [Expert feedback](#11-expert-feedback)
12. [Reflection](#12-reflection)

| Appendix | What it holds |
| --- | --- |
| [A. Sources](#appendix-a-sources) | Each source number, and the page it comes from |
| [B. Expert feedback summary](#appendix-b-expert-feedback-summary) | The designer’s review of the prototype |
| [C. Test evidence index](#appendix-c-test-evidence-index) | Each check, the result, and the screenshot page |
| [D. Test log, 3 December 2026](#appendix-d-test-log-3-december-2026) | What was called on 3 December, and what came back |

# 1 Introduction

This report shows which Framer tools can carry out a recreation of a Concrete CMS website in Framer, and which steps still need a designer. Concrete CMS is the open-source content management system (software for editing website content) in which some of Fightclub's client websites are built. Fightclub wants to recreate those websites as Framer sites that its designers can keep editing.

[Section 2](#2-background) gives the background. [Section 3](#3-research-questions) states the question and the five subquestions. [Section 4](#4-how-the-information-was-gathered) says how the information was gathered. [Section 5](#5-the-four-tools) introduces the four tools, [section 6](#6-what-they-can-do) what they can do and [section 7](#7-limits) where they stop. [Section 8](#8-tests) records the checks. [Section 9](#9-recommendation) ranks what to do with the findings, and [section 10](#10-conclusion) answers each subquestion. [Section 11](#11-expert-feedback) is for the expert. [Section 12](#12-reflection) is the student’s reflection. [Appendix A](#appendix-a-sources) lists every source. A source number opens that table, and the Page column opens the webpage. Appendices B, C and D hold the designer’s review, the test index and the log of 3 December 2026.

# 2 Background

**The organisation.** Fightclub is the agency where this internship takes place. Its designers, among them Jasper Peters and Marijn Verheijen, build client websites in Framer and are the intended users of the recreation workflow.

**The problem.** Some client websites still run on Concrete CMS, and moving them to Framer means rebuilding every page, component and content item by hand. [Not recorded yet: a number or stakeholder statement that shows how long a manual recreation takes today, with its source.]

**The project.** The internship project builds an AI-assisted workflow that reads a Concrete CMS site and produces an editable Framer site. The project prototype, called MindTool in the meeting record, has already produced test recreations of the Tamotor website, each on its own branch in a Framer project [[A63]](#appendix-a-sources).

**The goal.** This report gives an evidence-based set of conditions, limitations and practical boundaries for that workflow. It is successful when each step of a recreation can be assigned to a tool or to a designer, with a source or a test behind the choice.

**Scope.** The report covers the Framer editing canvas, Framer AI, external agents connected through Framer MCP or the Framer CLI, and the Framer Server API. Extracting data from Concrete CMS and optimising the generated output belong to other research questions and are out of scope. Production deployment, billing and account management were not tested.

# 3 Research questions

This report answers the second subquestion of the project plan:

**Which Framer capabilities could support a Concrete CMS to Framer recreation, and how could their limitations be addressed?**

A recreation means rebuilding an existing Concrete CMS website as a native Framer project, with reusable components, styles and CMS content that a designer can keep editing.

| # | Subquestion | Answered in |
| --- | --- | --- |
| SQ1 | What tools does Framer support? | [Section 5](#5-the-four-tools) |
| SQ2 | What are the capabilities of those tools? | [Section 6](#6-what-they-can-do) |
| SQ3 | How could those capabilities support a recreation, and which tool fits which step? | [Section 6](#6-what-they-can-do), [section 9](#9-recommendation) |
| SQ4 | What are the limitations of those tools? | [Section 7](#7-limits) |
| SQ5 | How could those limitations be mitigated? | [Section 7](#7-limits), [section 9](#9-recommendation) |

# 4 How the information was gathered

Four ways, from October to December 2026. The DOT framework is the research frame [A1](#appendix-a-sources). Framer’s pages were read for every subquestion. The tests cover SQ2, SQ4 and SQ5. The Coca-Cola task covers SQ3. The designer’s advice covers SQ3, SQ4 and SQ5.

| Strategy | Method | Subquestions | What was done | When | Record |
| --- | --- | --- | --- | --- | --- |
| Library | Reading Framer’s own pages [A1](#appendix-a-sources) | SQ1–SQ5 | Help articles, developer pages, product pages and update notes. Each claim was matched to a page and checked again on 03/12/2026. | October to December 2026 | [Appendix A](#appendix-a-sources) |
| Lab | Component test [A64](#appendix-a-sources) | SQ2, SQ4, SQ5 | One check at a time. The result was compared with what was expected. 21 checks through Framer MCP and 12 through the Server API on 01/12/2026, then 13 more MCP checks on 03/12/2026. Each check ran once, on a test project. | 01/12/2026 and 03/12/2026 | [screenshots.pdf](#appendix-a-sources), [API notes](#appendix-a-sources) [A10](#appendix-a-sources), [section 8](#8-tests) |
| Field | Task analysis [A2](#appendix-a-sources) | SQ3 | Framer AI was asked to rebuild the Coca-Cola NL homepage from the live site. The notes hold the prompt and the inputs. | October 2026 | [Task analysis notes](#appendix-a-sources) [A9](#appendix-a-sources), Figure 2 |
| Library | Expert interview [A65](#appendix-a-sources) | SQ3, SQ4, SQ5 | One framer designer was asked to review the gathered limitations of the tools| December 2026| |

What this covered:

- Each check ran once, on a test project.
- The outside-assistant checks used Framer MCP [A31](#appendix-a-sources).
- One designer reviewed the prototype recreations [A63](#appendix-a-sources).

# 5 The four tools

The canvas holds the project. The other three change it [A3](#appendix-a-sources).

## 5.1 Editing canvas

The screen where a designer builds the site from layers, reusable components and CMS content. Every change from the other tools lands here. Domains, billing and adding languages are done here by a person.

![The Framer editing canvas on branch plush-ridge, Home open, the Desktop frame selected.](figure-canvas.png)

*Figure 1. Enchanting Whoever, branch plush-ridge, 11 December 2026. Home is open and the Desktop frame is selected.*

## 5.2 Framer AI

The assistant inside the editor. It sees the current canvas and the layers a designer selects [A15](#appendix-a-sources) [A25](#appendix-a-sources). On 8 October 2026 it rebuilt the Coca-Cola NL homepage from a prompt (Figure 2).

![Framer AI after a prompt to rebuild the Coca-Cola NL homepage.](Schermafbeelding_2026-10-08_om_12.42.33.png)

*Figure 2. Framer AI (right) after rebuilding the Coca-Cola NL homepage, 8 October 2026. Task analysis [A9](#appendix-a-sources).*

## 5.3 Outside assistant: MCP and the command line

An outside assistant is a general coding assistant, such as Cursor, working on a Framer project from outside the editor.

**MCP** is Framer’s recommended connection for that assistant [A31](#appendix-a-sources). The editor can stay closed [A30](#appendix-a-sources). The checks in [section 8](#8-tests) are what that connection did.

**Command line** is an older route. Typed commands on the developer’s computer. Framer’s page for it is titled legacy [A32](#appendix-a-sources). The help page says the assistant runs on your computer and remains supported, and that it can update translations in languages that already exist [A20](#appendix-a-sources). MCP does not add languages or write translations [A29](#appendix-a-sources).

![The Framer CLI creating a session and printing the project name.](figure-cli.png)

*Figure 3. Commands run on 11 December 2026. A session opened on Enchanting Whoever, then the project name and branch were printed. This is the text of that run, not a photo of the Terminal window.*

## 5.4 Server API

A script updates and publishes a project without opening the editor [A4](#appendix-a-sources). It connects with the project address and a key from the project settings [A48](#appendix-a-sources). A person writes every step. That suits repeating work, such as importing CMS items.

![A Server API script that connects, writes one CMS item, and publishes.](figure-api.png)

*Figure 4. The shape of a script that connects, writes one CMS item and publishes. The key stays in the environment. The checks that ran are [API-1](#82-server-api-1-december-2026) to [API-13](#82-server-api-1-december-2026) in [section 8](#8-tests).*

# 6 What they can do

Framer AI and the outside assistant can do most of the building. The Server API is the reliable route for CMS content and for publishing a preview.

| Tool | What it can do | Evidence |
| --- | --- | --- |
| Framer AI | It reads the canvas and the layers a designer selects. It can edit pages, components, CMS content, styles and SEO, turn a layer into a component, create a branch from main, and read an attached CSV. | Framer’s pages, and the Coca-Cola rebuild in Figure 2. |
| Outside assistant through MCP | It reads CSV and JSON files from disk, changes a page address, makes a component, draws a simple shape, and creates, reviews, previews and merges a branch. | The checks in [section 8](#8-tests). |
| Server API | It creates a CMS collection, sets the page address (the slug) it is given, updates an item by its ID, changes a field type, publishes a branch preview, and lists the page addresses that changed. | [API-1](#82-server-api-1-december-2026) to [API-13](#82-server-api-1-december-2026). |

For a recreation, the order from the designer’s review is: fonts and styles first, then components from the inside out, then pages [A63](#appendix-a-sources). Use Framer’s default screen widths (1920, 1440, 810 and 390). Pages that share one layout go in the CMS. A Server API script imports them with the original slugs.

# 7 Limits

| Limit | Tool | What it means | How to handle it | Source |
| --- | --- | --- | --- | --- |
| Fonts | Framer AI, MCP | Neither Framer AI nor MCP can upload the client’s font, so the design uses a fallback until the font is in the project. | The designer uploads the font once in the editor. | [A38](#appendix-a-sources), [A63](#appendix-a-sources) |
| Languages | MCP | MCP cannot add a language or fill in the translated text. | The designer adds the language in the editor [A55](#appendix-a-sources). The command line can update a translation that is already there [A20](#appendix-a-sources). | [A29](#appendix-a-sources), [CLI-16](#81-outside-assistant-1-december-2026), [CLI-17](#81-outside-assistant-1-december-2026) |
| Page addresses | Framer AI | Framer AI suggests a page address. If that address differs from the old Concrete one, an existing link opens the wrong page. | A Server API script writes the old address on each CMS item [API-2](#82-server-api-1-december-2026). Sending that same item again through the Server API updates the address instead of adding a second page [API-4](#82-server-api-1-december-2026). | [A26](#appendix-a-sources), [API-2](#82-server-api-1-december-2026), [API-4](#82-server-api-1-december-2026) |
| CMS fields | Framer AI, MCP | Once the content is in, Framer AI and MCP cannot turn a text field into a number or an image. A later change means a new field and every layout that uses the old one. | Agree the field types before the import. A Server API script can change the type on a collection it owns [API-5](#82-server-api-1-december-2026). | [CLI-34](#83-outside-assistant-3-december-2026), [API-5](#82-server-api-1-december-2026), [A12](#appendix-a-sources) |
| The brief | Framer AI, MCP | A new Framer AI chat, and a new MCP session, do not keep the brand rules from the last one, so the next page can drift. | Keep the styles, the names and the map from Concrete blocks to Framer layers in a file that Framer AI or MCP reads. | [CLI-7](#81-outside-assistant-1-december-2026), [CLI-8](#81-outside-assistant-1-december-2026), [A25](#appendix-a-sources) |
| Launch | MCP, command line | MCP and the command line cannot set the project name, the domain, billing or the account. | The designer or the project owner does this when the site goes live. | [A21](#appendix-a-sources), [A32](#appendix-a-sources) |
| Designed sections | Server API | A Server API script does not choose the layout, the spacing or which component to use. Every size and style has to be typed into the script. | Use the Server API for CMS content and for publishing a preview. Use Framer AI or MCP for the design. | [A7](#appendix-a-sources) |
| Drawing by eye | Framer AI, MCP | Neither Framer AI nor MCP uses the pen or the mouse. A mark that has to be drawn by eye stays with the designer. | The designer draws that shape. MCP can draw a simple icon as a vector, or the designer imports an SVG. | [A71](#appendix-a-sources), [A45](#appendix-a-sources), [CLI-32](#83-outside-assistant-3-december-2026) |
| Interactions | MCP | MCP can attach a slider or a tab as code. The MCP check showed that the attachment stayed on the layer | The designer opens the preview and checks each interaction. | [CLI-14](#81-outside-assistant-1-december-2026) |


# 8 Tests

Each row is one check, run once. **Passed** means the recorded result matches the goal. **Partly** means one part matched and another did not. **Failed** means the goal did not happen.

Pages in the first two tables are pages of [screenshots.pdf](#appendix-a-sources).

## 8.1 Outside assistant, 1 December 2026

These checks ran through Framer MCP. The record is commit [6c5cbf2](https://github.com/BartoszKaszuba-Fightclub/Playwrght-demo/commit/6c5cbf2b36de9af0e2a653644b3b0d722c634130) on git branch `component-test/three-breakpoints-spike`. They ran in the Framer project “Probe CLI proper 2026-12-01”, on the Framer branch `probe-cli`. The page picture for CLI-9 is on Framer branch `k4cjx0sw9`. CLI-21 merged Framer branch `s113rrzrg` into main.

| Test | Goal | Result | Why |
| --- | --- | --- | --- |
| [CLI-2](#81-outside-assistant-1-december-2026) | Find a layer by name and change it | Passed | The frame was found and its fill colour was set. p. 1 |
| [CLI-4](#81-outside-assistant-1-december-2026) | Read a CSV file on disk | Passed | The rows were read back. p. 1 |
| [CLI-5](#81-outside-assistant-1-december-2026) | Read a JSON file on disk | Passed | The rows were read back. p. 2 |
| [CLI-6](#81-outside-assistant-1-december-2026) | Run scripts on the project | Passed | The record lists the script calls that ran. p. 2 |
| [CLI-7](#81-outside-assistant-1-december-2026) | Keep a stored value across sessions | Failed | After the MCP session was reopened, the stored value was gone. A note MCP had saved as a file was still there. p. 2 |
| [CLI-8](#81-outside-assistant-1-december-2026) | Read an installed skill in two sessions | Passed | The file could be read in both sessions. p. 3 |
| [CLI-9](#81-outside-assistant-1-december-2026) | Change a page address | Passed | /probe-route became /probe-route-edited. p. 3 |
| [CLI-10](#81-outside-assistant-1-december-2026) | Turn a frame into a component | Passed | A component was returned for “Probe Card”. p. 3 |
| [CLI-11](#81-outside-assistant-1-december-2026) | Turn a component copy back into a frame | Passed | A frame was returned. p. 4 |
| [CLI-12](#81-outside-assistant-1-december-2026) | Add a redirect, and take a picture of one layer | Partly | The redirect was added and read back. The picture failed because the layer had no size. p. 4 |
| [CLI-13](#81-outside-assistant-1-december-2026) | Create a code override file | Passed | The file was created and no error was reported. p. 4 |
| [CLI-14](#81-outside-assistant-1-december-2026) | Attach that override to a layer | Partly | The attachment was still there when read back. p. 5 |
| [CLI-16](#81-outside-assistant-1-december-2026) | Write a translation | Failed | The function was not available. No language had been added. p. 5 |
| [CLI-17](#81-outside-assistant-1-december-2026) | Create a language | Failed | The function was not available. p. 5 |
| [CLI-18](#81-outside-assistant-1-december-2026) | Create a branch | Passed | A branch was created. p. 6 |
| [CLI-19](#81-outside-assistant-1-december-2026) | Read the active branch, the branch list and the changes | Passed | All three worked. p. 6 |
| [CLI-20](#81-outside-assistant-1-december-2026) | Publish from a branch | Passed | A branch preview was published. There was no approval prompt. p. 6 |
| [CLI-21](#81-outside-assistant-1-december-2026) | Merge a test branch | Passed | It was merged into main. p. 7 |
| [CLI-22](#81-outside-assistant-1-december-2026) | Search stock images | Passed | Two photos were returned. p. 7 |
| [CLI-23](#81-outside-assistant-1-december-2026) | Fetch a public page and take a picture of it | Passed | The page returned status 200 and a picture was taken. p. 7 |
| [CLI-24](#81-outside-assistant-1-december-2026) | Find fonts by name, and search for a font | Partly | Inter and Satoshi were found by name. An unknown name returned nothing. Search was not available. p. 8 |

## 8.2 Server API, 1 December 2026

These checks are in the same commit [6c5cbf2](https://github.com/BartoszKaszuba-Fightclub/Playwrght-demo/commit/6c5cbf2b36de9af0e2a653644b3b0d722c634130) on git branch `component-test/three-breakpoints-spike`. They ran in Framer project `B64kxxljgwceYGrBUPBt`, on the Framer branch `probe-server-api-2026-12-01`, created from main.

| Test | Goal | Result | Why |
| --- | --- | --- | --- |
| [API-1](#82-server-api-1-december-2026) | Create a CMS collection and list it | Passed | The list was empty, then the new collection appeared. p. 8 |
| [API-2](#82-server-api-1-december-2026) | Add an item with an ID, a slug and fields | Passed | The item was added. p. 9 |
| [API-3](#82-server-api-1-december-2026) | Read that item back | Passed | ID, slug and fields matched. p. 9 |
| [API-4](#82-server-api-1-december-2026) | Send the same ID with a new slug | Passed | The slug and one field changed. The other field stayed. p. 9 |
| [API-5](#82-server-api-1-december-2026) | Change a field type | Passed | Text became number. The field ID stayed the same. p. 10 |
| [API-6](#82-server-api-1-december-2026) | Run the same sync twice | Passed | The item count stayed at 2. p. 10 |
| [API-7](#82-server-api-1-december-2026) | Create a frame on a page | Passed | The frame was created. p. 11 |
| [API-8](#82-server-api-1-december-2026) | List a frame’s children | Passed | One child was returned. p. 11 |
| [API-9](#82-server-api-1-december-2026) | Read a frame’s size and position | Passed | 240 × 140 at position 0, 0. p. 11 |
| [API-11](#82-server-api-1-december-2026) | Publish from a branch | Passed | A deployment was created on the branch. Status was “optimizing”. p. 12 |
| [API-12](#82-server-api-1-december-2026) | List changed page addresses | Partly | Added page addresses were listed. Renaming a frame was not listed. p. 12 |
| [API-13](#82-server-api-1-december-2026) | Write batches of 1, 5 and 20 items | Passed | All three finished in 94–99 ms. p. 13 |

## 8.3 Outside assistant, 3 December 2026

These checks ran in the Framer project “Capability tests 03-12-2026”, on the Framer branch main, through Framer MCP. This repository has no commit that records them.

| Test | Goal | Result | Why |
| --- | --- | --- | --- |
| [CLI-25](#83-outside-assistant-3-december-2026) | List tools, skills, components and the workspace library | Passed | There is no question tool. The ask-me and vectors skills were present. No outside components. The workspace library was empty. |
| [CLI-26](#83-outside-assistant-3-december-2026) | Store a value and load it in a later script | Passed | The value came back unchanged in the same session. |
| [CLI-27](#83-outside-assistant-3-december-2026) | Create a page and delete it | Passed | The page was removed. Only “/” remained. |
| [CLI-28](#83-outside-assistant-3-december-2026) | Search 12 stock images | Passed | 12 results, all from Unsplash. |
| [CLI-29](#83-outside-assistant-3-december-2026) | Add a built-in component from the insert panel | Passed | The component was added. It was not listed as an outside component. |
| [CLI-30](#83-outside-assistant-3-december-2026) | Make that component local | Failed | Refused: “This component cannot be made local.” It was a built-in component, not one from a library. |
| [CLI-31](#83-outside-assistant-3-december-2026) | Link a copy of the project’s own component by URL | Failed | It resolved as a local component. There was no outside copy to make local. |
| [CLI-32](#83-outside-assistant-3-december-2026) | Draw a triangle | Passed | It was read back as SVG. |
| [CLI-33](#83-outside-assistant-3-december-2026) | Move a layer to the first position | Passed | The order changed. |
| [CLI-34](#83-outside-assistant-3-december-2026) | Change a CMS field type in place | Failed | The change was rejected. The field and its value stayed the same. |
| [CLI-35](#83-outside-assistant-3-december-2026) | View a local file and public image addresses | Failed | The local file was not read. Two Unsplash addresses failed. A Wikimedia address was accepted, but no image came back. |
| [CLI-36](#83-outside-assistant-3-december-2026) | View an image that is already in the project | Passed | The image was returned. |
| [CLI-37](#83-outside-assistant-3-december-2026) | View 11 images in one call | Failed | Rejected. The limit is 10 per call. |

# 9 Recommendation

These answer SQ3 and SQ5. Rank 1 comes first. The findings are in [section 6](#6-what-they-can-do), [section 7](#7-limits) and [section 8](#8-tests).

**Overall direction:** an outside assistant through MCP does the building, a Server API script imports the CMS content, and a designer does the foundation, the review and the release.

| Rank | Finding | Recommendation | Success measure |
| --- | --- | --- | --- |
| 1 | MCP read local files, changed page addresses, made components and ran the branch cycle. Framer AI rebuilt the Coca-Cola homepage from a prompt (Figure 2). | Use MCP as the main builder. Use Framer AI for small fixes on selected layers. | A test page is built on a branch, and a designer can edit it. |
| 2 | The prototype had loose layers, deep nesting and components that could not be adjusted. | Fonts, styles and screen widths first, then components from the inside out, then pages. | Components can be adjusted, and pages use no fixed widths. |
| 3 | The Server API set slugs, updated items by ID and repeated a sync without duplicates. | Import CMS content with a Server API script. Use an ordinary collection when designers must edit it. | Each old address opens the same content, or a redirect, in the preview. |
| 4 | In MCP, a stored value was lost after the session was reopened. A file on disk was still there. | Keep the brief and the source-to-layer map in files that MCP reads. | A new MCP session continues without restating the brief. |
| 5 | MCP published a branch preview with no prompt. A Server API publish from main can reach the live site [A43](#appendix-a-sources). | Build on a branch. A designer merges and publishes. | Nothing reaches the live site without that merge. |
| 6 | MCP does not add a language or write a translation ([CLI-16](#81-outside-assistant-1-december-2026), [CLI-17](#81-outside-assistant-1-december-2026)). | A designer adds the language [A55](#appendix-a-sources). Use the command line for a translation that already exists [A20](#appendix-a-sources). | A test page shows the right text in each language. |

Not recommended: Framer AI alone, the Server API alone for designed sections, or publishing from the main branch.

Next: rebuild the prototype from components up, and ask a designer to review these findings.

# 10 Conclusion

**SQ1 – Tools.** Four tools. The canvas holds the site. Framer AI, an outside assistant through MCP, and a Server API script change it. The outside assistant ran through MCP [A31](#appendix-a-sources). The command line runs on the computer and can update translations in languages that already exist [A20](#appendix-a-sources).

**SQ2 – Capabilities.** Framer AI and MCP can read the project, build pages, make components and work on a branch. For Framer AI, that comes from Framer’s pages and from the Coca-Cola rebuild. For MCP, the checks are in [section 8](#8-tests). The Server API set slugs, field types, batches and a branch preview.

**SQ3 – Recreation.** MCP builds on a branch. A Server API script imports CMS items with the original slugs. Framer AI is for small fixes on a selected layer. A designer prepares fonts and styles, reviews the preview and releases the site.

**SQ4 – Limits.** A person uploads fonts and adds languages. MCP does not translate. Framer AI and MCP cannot change a CMS field type in place. Launch settings and billing stay with a person. A Server API publish from the main branch can go straight to the live site.

**SQ5 – Handling the limits.** Scrape the source into files. Import with a Server API script. Keep the brief in a file that MCP reads. A designer owns fonts, languages, the merge and the release. Work stays on a branch until that review.

**Main question.** An outside assistant through MCP can do most of the building, a Server API script can import and preview the content, and Framer AI can do small canvas fixes. The limits are handled by preparing files first, fixing the CMS shape before import, and keeping a designer at those checkpoints. Every check was a single run on a test project. The findings match Framer as documented and checked in December 2026.

# 11 Expert feedback

Left for the expert and the student.

# 12 Reflection

**What?** At first, my research question was: "Under what conditions can Framer AI recreate a Concrete CMS website as a high-quality, native Framer implementation?" During the research, I saw an opportunity to explore the capabilities of the Framer API plugin.

**So what?** In [47 - Reflection sprint 1](https://app.notion.com/p/47-Reflection-sprint-1-3f237aa43b758038b799ee9a3b65492b?pvs=21), I recorded that exploring the API drew time away from the capability report, which I did not finish within the planned timeframe. The API notes still identify possible uses, so it would be too broad to say that the exploration had no useful result.

**Now what?** As recorded in my Sprint 1 reflection, I intend to spend less time on work outside the question and to test findings more often. I still need to add an example of applying this approach and its result before I can claim that it led to growth. [Not recorded yet: an example of applying this approach and its result.]

### Planning the capability and limitation tables

**What?** At first, I wanted to add MoSCoW prioritisation to the capability and limitation tables.

**So what?** The report was restructured in version 0.2 and MoSCoW was removed. The previous explanation did not show why that decision followed from the research. [Not recorded yet: why MoSCoW was not useful for these tables, and what was learned from that decision.]

**Now what?** Before choosing a prioritisation method, I will state which decision it supports and review whether it still fits once the findings are available. I need to document a later example to show whether this changed my work.

### Making documentation understandable

**What?** The first versions of my document were cluttered and included everything I had researched about the limitations and capabilities.

**So what?** The experts ah

**Now what?** As recorded in my Sprint 1 reflection, I intend to spend less time on work outside the question and to test findings more often. I still need to add an example of applying this approach and its result before I can claim that it led to growth. [Not recorded yet: an example of applying this approach and its result.]

# Appendix A: Sources

All links A3–A25 returned HTTP status 200 (the page loaded) on 03/12/2026. Links A1–A12 were also checked on 30/11/2026. Sources A26–A61, A64–A65 and A66–A76 were accessed on 03/12/2026. Sources A66–A72 are harness docs: Framer documents that the Framer MCP server serves to an agent inside a project session, with no public URL. Framer blog posts are marked "(blog)": they describe the product but do not specify it.

| Source | Description | Page |
| --- | --- | --- |
| A1 | ICT Research Methods: DOT framework. HBO-i. | [https://ictresearchmethods.nl/dot-framework](https://ictresearchmethods.nl/dot-framework) |
| A2 | ICT Research Methods: Task analysis. HBO-i. | [https://ictresearchmethods.nl/field/task-analysis](https://ictresearchmethods.nl/field/task-analysis) |
| A3 | Framer for Developers. Framer. | [https://www.framer.com/developers](https://www.framer.com/developers) |
| A4 | Framer Server API introduction. Framer. | [https://www.framer.com/developers/server-api-introduction](https://www.framer.com/developers/server-api-introduction) |
| A5 | Framer Server API reference. Framer. | [https://www.framer.com/developers/server-api-reference](https://www.framer.com/developers/server-api-reference) |
| A6 | Framer Server API examples. Framer (GitHub). | [https://github.com/framer/server-api-examples](https://github.com/framer/server-api-examples) |
| A7 | Framer: createFrameNode. Framer. | [https://www.framer.com/developers/reference/plugins-create-frame-node](https://www.framer.com/developers/reference/plugins-create-frame-node) |
| A8 | Framer Code Link (README). Framer (GitHub). | [https://github.com/framer/plugins/blob/main/plugins/code-link/README.md](https://github.com/framer/plugins/blob/main/plugins/code-link/README.md) |
| A9 | 31 - Task analysis. Internal project notes (Notion). | [https://app.notion.com/p/31-Task-analysis-3de37aa43b7580149761ea0191df4c24](https://app.notion.com/p/31-Task-analysis-3de37aa43b7580149761ea0191df4c24) |
| A10 | API Experiment. Internal project notes (Notion). | [https://app.notion.com/p/API-Experiment-3f337aa43b7580c3b5cbf8f5a0b7a61f](https://app.notion.com/p/API-Experiment-3f337aa43b7580c3b5cbf8f5a0b7a61f) |
| A11 | Framer: ManagedCollection addItems. Framer. | [https://www.framer.com/developers/reference/plugins-managed-collection-add-items](https://www.framer.com/developers/reference/plugins-managed-collection-add-items) |
| A12 | Framer: Working with CMS Collections. Framer. | [https://www.framer.com/developers/cms](https://www.framer.com/developers/cms) |
| A13 | Framer Academy: Generate layouts and styles from a prompt in Framer. Framer. | [https://www.framer.com/academy/lessons/framer-agents-generation-layout-style](https://www.framer.com/academy/lessons/framer-agents-generation-layout-style) |
| A14 | Framer Academy: Give one Component multiple states with the Agent. Framer. | [https://www.framer.com/academy/lessons/creating-components-and-instances-in-framer](https://www.framer.com/academy/lessons/creating-components-and-instances-in-framer) |
| A15 | Framer Help: How to use Agents. Framer. | [https://www.framer.com/help/articles/how-to-use-agents/](https://www.framer.com/help/articles/how-to-use-agents/) |
| A16 | Framer: Plugin API Reference. Framer. | [https://www.framer.com/developers/reference](https://www.framer.com/developers/reference) |
| A17 | Framer: Working with Nodes. Framer. | [https://www.framer.com/developers/nodes](https://www.framer.com/developers/nodes) |
| A18 | Framer Help: How to set up and use Framer Connectors. Framer. | [https://www.framer.com/help/articles/how-to-use-framer-connectors](https://www.framer.com/help/articles/how-to-use-framer-connectors) |
| A19 | Framer Academy: Review Agent changes safely with Branching. Framer. | [https://www.framer.com/academy/lessons/branching-explore-variations-safely](https://www.framer.com/academy/lessons/branching-explore-variations-safely) |
| A20 | Framer Help: When to use External Agents with Framer. Framer. | [https://www.framer.com/help/articles/what-you-can-do-with-local-agents/](https://www.framer.com/help/articles/what-you-can-do-with-local-agents/) |
| A21 | Framer Help: Use external agents with Framer. Framer. | [https://www.framer.com/help/articles/use-external-agents-with-framer/](https://www.framer.com/help/articles/use-external-agents-with-framer/) |
| A22 | Framer Academy: Connect Framer to External Agents. Framer. | [https://www.framer.com/academy/lessons/external-agents-with-framer](https://www.framer.com/academy/lessons/external-agents-with-framer) |
| A23 | Framer: getManagedCollections. Framer. | [https://www.framer.com/developers/reference/plugins-get-managed-collections](https://www.framer.com/developers/reference/plugins-get-managed-collections) |
| A24 | Framer: setLocalizationData. Framer. | [https://www.framer.com/developers/reference/plugins-set-localization-data](https://www.framer.com/developers/reference/plugins-set-localization-data) |
| A25 | Framer AI: AI agents to design, build, and manage websites. Framer, accessed 03/12/2026. | [https://www.framer.com/ai/](https://www.framer.com/ai/) |
| A26 | Building Agents for Framer (blog). Framer, accessed 03/12/2026. | [https://www.framer.com/blog/building-framer-agents/](https://www.framer.com/blog/building-framer-agents/) |
| A27 | Introducing Skills: Teach the Framer Agent to design more like you and your team (blog). Framer, accessed 03/12/2026. | [https://www.framer.com/blog/skills/](https://www.framer.com/blog/skills/) |
| A28 | Introducing Framer 3.0 with Agents, Branching, and a new Community (blog). Framer, accessed 03/12/2026. | [https://www.framer.com/blog/framer-3/](https://www.framer.com/blog/framer-3/) |
| A29 | Framer Help: What you can do with Framer MCP. Framer, accessed 03/12/2026. | [https://www.framer.com/help/articles/what-you-can-do-with-framer-mcp/](https://www.framer.com/help/articles/what-you-can-do-with-framer-mcp/) |
| A30 | Framer Help: Getting started with Framer MCP. Framer, accessed 03/12/2026. | [https://www.framer.com/help/articles/getting-started-with-framer-mcp/](https://www.framer.com/help/articles/getting-started-with-framer-mcp/) |
| A31 | Framer MCP: Connect Claude, Codex, Cursor and more to Framer. Framer, accessed 03/12/2026. | [https://www.framer.com/mcp/](https://www.framer.com/mcp/) |
| A32 | Framer External Agents (legacy): Connect local AI agents. Framer, accessed 03/12/2026. | [https://www.framer.com/agents/external/](https://www.framer.com/agents/external/) |
| A33 | Framer: Agents. Framer, accessed 03/12/2026. | [https://www.framer.com/agents/](https://www.framer.com/agents/) |
| A34 | Framer Analytics: Website analytics with AI agents. Framer, accessed 03/12/2026. | [https://www.framer.com/analytics](https://www.framer.com/analytics) |
| A35 | Framer Help: Framer Automations: Set Up AI Workflows for Your Site. Framer, accessed 03/12/2026. | [https://www.framer.com/help/articles/how-to-use-framer-automations/](https://www.framer.com/help/articles/how-to-use-framer-automations/) |
| A36 | Framer Help: How to add content to your CMS with Framer Agents. Framer, accessed 03/12/2026. | [https://www.framer.com/help/articles/how-to-add-content-to-your-cms-with-framer-agents/](https://www.framer.com/help/articles/how-to-add-content-to-your-cms-with-framer-agents/) |
| A37 | Framer Help: Unlinking components. Framer, accessed 03/12/2026. | [https://www.framer.com/help/articles/unlink-components/](https://www.framer.com/help/articles/unlink-components/) |
| A38 | Framer Help: Adding custom fonts. Framer, accessed 03/12/2026. | [https://www.framer.com/help/articles/how-to-add-custom-fonts/](https://www.framer.com/help/articles/how-to-add-custom-fonts/) |
| A39 | Framer Help: How to choose the right font license for Framer. Framer, accessed 03/12/2026. | [https://www.framer.com/help/articles/how-to-choose-the-right-font-license-for-framer/](https://www.framer.com/help/articles/how-to-choose-the-right-font-license-for-framer/) |
| A40 | Framer Developers: getFonts. Framer, accessed 03/12/2026. | [https://www.framer.com/developers/reference/plugins-get-fonts](https://www.framer.com/developers/reference/plugins-get-fonts) |
| A41 | Framer Developers: getSelection. Framer, accessed 03/12/2026. | [https://www.framer.com/developers/reference/plugins-get-selection](https://www.framer.com/developers/reference/plugins-get-selection) |
| A42 | Framer Developers: Branch. Framer, accessed 03/12/2026. | [https://www.framer.com/developers/reference/plugins-branch](https://www.framer.com/developers/reference/plugins-branch) |
| A43 | Framer Developers: publish. Framer, accessed 03/12/2026. | [https://www.framer.com/developers/reference/plugins-publish](https://www.framer.com/developers/reference/plugins-publish) |
| A44 | Framer Developers: deploy. Framer, accessed 03/12/2026. | [https://www.framer.com/developers/reference/plugins-deploy](https://www.framer.com/developers/reference/plugins-deploy) |
| A45 | Framer Developers: addSVG. Framer, accessed 03/12/2026. | [https://www.framer.com/developers/reference/plugins-add-svg](https://www.framer.com/developers/reference/plugins-add-svg) |
| A46 | Framer Developers: Changelog. Framer, accessed 03/12/2026. | [https://www.framer.com/developers/changelog](https://www.framer.com/developers/changelog) |
| A47 | Framer Help: Choosing a model in the Framer Agent. Framer, accessed 03/12/2026. | [https://www.framer.com/help/articles/choosing-a-model-in-the-framer-agent/](https://www.framer.com/help/articles/choosing-a-model-in-the-framer-agent/) |
| A48 | Framer Developers: Server API Quick Start. Framer, accessed 03/12/2026. | [https://www.framer.com/developers/server-api-quick-start](https://www.framer.com/developers/server-api-quick-start) |
| A49 | Framer Developers: Server API FAQ. Framer, accessed 03/12/2026. | [https://www.framer.com/developers/server-api-faq](https://www.framer.com/developers/server-api-faq) |
| A50 | Framer Developers: WebPageNode path. Framer, accessed 03/12/2026. | [https://www.framer.com/developers/reference/plugins-web-page-node-path](https://www.framer.com/developers/reference/plugins-web-page-node-path) |
| A51 | Framer Developers: WebPageNode remove. Framer, accessed 03/12/2026. | [https://www.framer.com/developers/reference/plugins-web-page-node-remove](https://www.framer.com/developers/reference/plugins-web-page-node-remove) |
| A52 | Framer Developers: createWebPage. Framer, accessed 03/12/2026. | [https://www.framer.com/developers/reference/plugins-create-web-page](https://www.framer.com/developers/reference/plugins-create-web-page) |
| A53 | Framer Developers: uploadImage. Framer, accessed 03/12/2026. | [https://www.framer.com/developers/reference/plugins-upload-image](https://www.framer.com/developers/reference/plugins-upload-image) |
| A54 | Framer Help: Using pages. Framer, accessed 03/12/2026. | [https://www.framer.com/help/articles/how-to-use-pages/](https://www.framer.com/help/articles/how-to-use-pages/) |
| A55 | Framer Help: Adding a new locale. Framer, accessed 03/12/2026. | [https://www.framer.com/help/articles/adding-a-new-locale/](https://www.framer.com/help/articles/adding-a-new-locale/) |
| A56 | Framer Help: How can I revert to a previous working version of my file. Framer, accessed 03/12/2026. | [https://www.framer.com/help/articles/how-can-i-revert-to-a-previous-working-version-of-my-file/](https://www.framer.com/help/articles/how-can-i-revert-to-a-previous-working-version-of-my-file/) |
| A57 | Framer Academy: Polish your pages with the Agent. Framer, accessed 03/12/2026. | [https://www.framer.com/academy/lessons/polish-your-page-with-agents](https://www.framer.com/academy/lessons/polish-your-page-with-agents) |
| A58 | Framer: Collaboration with branches, reviews, and staging. Framer, accessed 03/12/2026. | [https://www.framer.com/collaborate/](https://www.framer.com/collaborate/) |
| A59 | Framer: Migrate a full site with an AI agent. Framer, accessed 03/12/2026. | [https://www.framer.com/guides/migrate-with-mcp-full-site/](https://www.framer.com/guides/migrate-with-mcp-full-site/) |
| A60 | Framer: What to expect from AI website migration. Framer, accessed 03/12/2026. | [https://www.framer.com/guides/migrate-with-mcp-what-to-expect/](https://www.framer.com/guides/migrate-with-mcp-what-to-expect/) |
| A61 | Notion to Framer sync example (server-api-examples). Framer (GitHub), accessed 03/12/2026. | [https://github.com/framer/server-api-examples/tree/main/examples/notion-automations-sync](https://github.com/framer/server-api-examples/tree/main/examples/notion-automations-sync) |
| A62 | Test screenshots of the Framer MCP and Server API tests, 13 pages, tests of 01/12/2026. Internal test record. | [screenshots.pdf](screenshots.pdf) |
| A63 |Screenshot of Slack conversation |  |
| A64 | ICT Research Methods: Component test. HBO-i, accessed 03/12/2026. | [https://ictresearchmethods.nl/lab/component-test/](https://ictresearchmethods.nl/lab/component-test/) |
| A65 | ICT Research Methods: Expert interview. HBO-i, accessed 03/12/2026. | [https://ictresearchmethods.nl/library/expert-interview/](https://ictresearchmethods.nl/library/expert-interview/) |
| A66 | README.md, sections "Capability Gate" and "Images" (harness docs, returned by `open_project`). Framer, served through the Framer MCP server, accessed 03/12/2026. | No public URL |
| A67 | Tool Guidance, references/tools/part-1.md (`view_image`, `exec`) (harness docs). Framer, Framer MCP `read_docs`, accessed 03/12/2026. | No public URL |
| A68 | Script Project APIs, references/script/project-apis/part-1.md and part-2.md (`api.images.search`, `api.store`, `api.load`) (harness docs). Framer, Framer MCP `read_docs`, accessed 03/12/2026. | No public URL |
| A69 | Script Tree API, references/script/tree-api/part-1.md (`remove`, `move`, `flattenComponentInstance`, `makeExternalComponentLocal`) (harness docs). Framer, Framer MCP `read_docs`, accessed 03/12/2026. | No public URL |
| A70 | Skill: cms, skills/cms/part-1.md, section "Changing Field Types" (harness docs). Framer, Framer MCP `read_docs`, accessed 03/12/2026. | No public URL |
| A71 | Skill: vectors, skills/vectors/part-1.md (harness docs). Framer, Framer MCP `read_docs`, accessed 03/12/2026. | No public URL |
| A72 | Skill: ask-me, skills/ask-me/part-1.md (harness docs). Framer, Framer MCP `read_docs`, accessed 03/12/2026. | No public URL |
| A73 | Framer Updates: Harness 2. Framer, accessed 03/12/2026. | [https://www.framer.com/updates/harness-2](https://www.framer.com/updates/harness-2) |
| A74 | Framer Updates: July Update 2026. Framer, accessed 03/12/2026. | [https://www.framer.com/updates/july-update-2026](https://www.framer.com/updates/july-update-2026) |
| A75 | Framer Updates: Automations, Connectors, and Slack Agent. Framer, accessed 03/12/2026. | [https://www.framer.com/updates/automations-connectors-slack](https://www.framer.com/updates/automations-connectors-slack) |
| A76 | Framer Updates: Airtable plugin. Framer, accessed 03/12/2026. Secondary for this report: it shows that the Airtable sync is a plugin, not an Agent tool. | [https://www.framer.com/updates/airtable-plugin](https://www.framer.com/updates/airtable-plugin) |

# Appendix B: Expert feedback summary

This is a short English summary of the meeting record [[A63]](#appendix-a-sources), which is written in Dutch.

- **Date:** [Not recorded yet: meeting date]
- **Expert:** a Framer designer at Fightclub who works with Framer daily. The record does not name the expert.
- **Purpose:** review the recreations of the Tamotor website made by the project prototype (MindTool), each on its own branch. A second part, questions about which Framer functions are feasible, was dropped during the meeting; the author researches those questions in the documentation and tests (sections 6 and 7).

**Observations on the prototype output**

- The output held loose layers instead of components.
- Frames were nested deeper than needed.
- Framer AI struggled to reproduce a gradient.
- The recreations used breakpoints of 1200, 800 and about 300 pixels.
- The version with several breakpoints had small errors in the header.
- A translucent "backlight" background detail was pointed out.

**Decisions**

- No fixed widths or heights on page elements: use fill (100 %) or relative positioning.
- Use Framer's default breakpoints of 1920, 1440, 810 and 390 pixels.
- Build components before pages and breakpoints.

**Advice**

- Build inside out: button, card, slider, section.
- Pass each child's variables up to its parent component.
- Use one repeated component for a list of similar items.
- Text styles H1 to H6, body and intro; colours primary, secondary and background, each with shades. Figma plugins exist to generate shades.
- Use the client's own fonts. A designer uploads a TTF file to the workspace by hand. A second route was mentioned but not explained.
- Pages that repeat the same layout become a CMS collection.
- Ask Marijn, Kristie or Raf for help when stuck.

**Open questions**

- How the CMS should be set up was not yet examined.
- The second route for adding fonts.

**Action items**

- Rebuild the prototype output from the core components up.
- A new review round, possibly in two weeks.
- Research the remaining feasibility questions independently.
- Ask colleagues for help when needed.

# Appendix C: Test evidence index

The tests in the first table ran once on 01/12/2026 on test projects: the external-agent tests through Framer MCP and the Server API tests through a Server API script. Test IDs CLI-1, CLI-3, CLI-15 and API-10 have no record in screenshots.pdf [[A62]](#appendix-a-sources). The tests in the second table ran once on 03/12/2026 through Framer MCP and are recorded in [Appendix D](#appendix-d-test-log-3-december-2026).

**Tests of 01/12/2026**

| Test ID | Route | What was checked | Result | screenshots.pdf page |
| --- | --- | --- | --- | --- |
| CLI-2 | Framer MCP | Find a layer by name and change it | Frame found by name; fill set to #E24B4A | 1 |
| CLI-4 | Framer MCP | Read a local CSV file | Rows read back | 1 |
| CLI-5 | Framer MCP | Read a local JSON file | Rows read back | 2 |
| CLI-6 | Framer MCP | Run scripts against the project | The record lists the script calls that ran, among them the component conversion | 2 |
| CLI-7 | Framer MCP | Keep a stored value across sessions | Stored value gone after reopening; note on disk kept | 2 |
| CLI-8 | Framer MCP | Read an installed skill file in two sessions | Readable in both sessions | 3 |
| CLI-9 | Framer MCP | Change a page path | /probe-route changed to /probe-route-edited | 3 |
| CLI-10 | Framer MCP | Turn a frame into a component | Component returned for the frame "Probe Card" | 3 |
| CLI-11 | Framer MCP | Turn an instance back into a frame | Frame returned | 4 |
| CLI-12 | Framer MCP | Add a redirect; screenshot a node | Redirect added and read back; node screenshot failed on a node with no size | 4 |
| CLI-13 | Framer MCP | Create a code override file | File created; no errors reported | 4 |
| CLI-14 | Framer MCP | Assign the override to a layer | Assignment kept on read-back; runtime not checked | 5 |
| CLI-16 | Framer MCP | Write a translation | Function not available; no locale existed | 5 |
| CLI-17 | Framer MCP | Create a locale | Function not available | 5 |
| CLI-18 | Framer MCP | Create a branch | Branch created | 6 |
| CLI-19 | Framer MCP | Read the active branch, branch list and changes | All three worked | 6 |
| CLI-20 | Framer MCP | Publish from a branch | Branch preview published; no approval prompt | 6 |
| CLI-21 | Framer MCP | Merge a test branch | Merged into main | 7 |
| CLI-22 | Framer MCP | Search stock images | Two photos returned | 7 |
| CLI-23 | Framer MCP | Fetch and screenshot a public page | Status 200; screenshot taken | 7 |
| CLI-24 | Framer MCP | Find and search fonts | Inter and Satoshi found by name; unknown name returned nothing; search unavailable | 8 |
| API-1 | Server API | Create and list a managed collection | Empty list, then the new collection | 8 |
| API-2 | Server API | Add an item with ID, slug and fields | Item added | 9 |
| API-3 | Server API | Read the item back | ID, slug and fields matched | 9 |
| API-4 | Server API | Send the same ID with a new slug and field | Slug and one field updated; other field unchanged | 9 |
| API-5 | Server API | Change a field type | Text changed to number; field ID kept | 10 |
| API-6 | Server API | Send the same sync twice | Item count stayed at 2 | 10 |
| API-7 | Server API | Create a frame on a page | Frame created | 11 |
| API-8 | Server API | List a frame's children | One child returned | 11 |
| API-9 | Server API | Read a frame's size and position | 240 × 140 at position 0, 0 | 11 |
| API-11 | Server API | Publish from a branch | Deployment created on the branch; status "optimizing" | 12 |
| API-12 | Server API | List changed page paths | Added paths listed; a frame rename not listed | 12 |
| API-13 | Server API | Write batches of 1, 5 and 20 items | All succeeded in 94–99 ms | 13 |

**Tests of 03/12/2026**

| Test ID | Date | Project | Route | What was checked | Result | Record |
| --- | --- | --- | --- | --- | --- | --- |
| CLI-25 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | List the tools, skills, components and workspace library | No question tool; `ask-me` and `vectors` skills present; no external components; workspace library empty | [Appendix D](#appendix-d-test-log-3-december-2026) |
| CLI-26 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | Store a value and load it in a later script | Value loaded unchanged | [Appendix D](#appendix-d-test-log-3-december-2026) |
| CLI-27 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | Create and delete a page | Page removed; only "/" left | [Appendix D](#appendix-d-test-log-3-december-2026) |
| CLI-28 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | Search 12 stock images | 12 results, all from images.unsplash.com | [Appendix D](#appendix-d-test-log-3-december-2026) |
| CLI-29 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | Add a built-in insert-panel component | Component added; not listed as external | [Appendix D](#appendix-d-test-log-3-december-2026) |
| CLI-30 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | Make that component local | Refused: "This component cannot be made local." | [Appendix D](#appendix-d-test-log-3-december-2026) |
| CLI-31 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | Link an instance of the project's own component by URL | Resolved to a local module; no external instance | [Appendix D](#appendix-d-test-log-3-december-2026) |
| CLI-32 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | Draw a vector triangle | Read back as SVG | [Appendix D](#appendix-d-test-log-3-december-2026) |
| CLI-33 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | Move a layer to the first position | Layer order changed | [Appendix D](#appendix-d-test-log-3-december-2026) |
| CLI-34 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | Change a CMS field type in place | Rejected; field and value unchanged | [Appendix D](#appendix-d-test-log-3-december-2026) |
| CLI-35 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | View a local file and public image URLs | Local file not read; two Unsplash URLs failed | [Appendix D](#appendix-d-test-log-3-december-2026) |
| CLI-36 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | View a project image | Image returned to the agent | [Appendix D](#appendix-d-test-log-3-december-2026) |
| CLI-37 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | View 11 images in one call | Rejected: at most 10 per call | [Appendix D](#appendix-d-test-log-3-december-2026) |

# Appendix D: Test log, 3 December 2026

All tests ran once on 03/12/2026 in the disposable project "Capability tests 03-12-2026", on the main branch, in one Framer MCP session. They ran through Framer MCP, not Framer AI (section 5.3). The test IDs continue the CLI numbering of [Appendix C](#appendix-c-test-evidence-index). Nothing was published or deployed, and no Framer screenshots were taken. An attempt to open Framer AI for the same project in a browser stopped at the Framer login page, so Framer AI was not prompted.

**CLI-25: Environment probe**
- Call: `api.getCapabilities()`, `api.skills.list()`, `api.components.list()`, `api.workspace.components.list()` and the list of API keys.
- Result: publishing, editing, connectors, code files, search and enrichment were all enabled. There were 17 skills, among them `ask-me` and `vectors`. The project had no external components and 49 built-in insert-panel components; the workspace library was empty. The Framer MCP tools were list_workspaces, list_projects, create_project, open_project, exec, read_docs, view_image, create_upload_url and submit_feedback; none of them asks the user a question or offers choices. Two undocumented API areas (`ui` and `connectors`) were listed but not called, because the README allows only documented APIs.
- Outcome: no library component was available. Framer MCP has no question tool.

**CLI-26: Store data between scripts**
- Call: `api.store("cli26-probe", { written: "2026-12-03", n: 42 })`, then `api.load("cli26-probe")` in a separate `exec` call in the same session.
- Result: `{"written":"2026-12-03","n":42}`.
- Outcome: a stored value is available to a later script in the same session. CLI-7 (screenshots.pdf p. 2) covers a new session, where the value was gone.

**CLI-27: Delete a page**
- Call: insert a page with path `/delete-probe`, remove it with `api.tree.remove`, read the sitemap.
- Result: before removal the pages were "/" and "/delete-probe"; after removal only "/". Reading the removed page returned `null`.
- Outcome: a page can be deleted through the tree API.

**CLI-28: Stock-image search**
- Call: `api.images.search({ query: "red ceramic cup", count: 12 })`.
- Result: 12 results, all hosted on images.unsplash.com with Unsplash photo IDs.
- Outcome: the search works, its results come from Unsplash, and one call returned more than 10 images.

**CLI-29: Add a built-in insert-panel component**
- Call: `api.tree.installComponent` for the built-in "Download" component, then two instances.
- Result: the component and both instances were added. The component list still showed no external components.
- Outcome: the component was added, but it does not count as an external (library) component.

**CLI-30: Make an external component local**
- Call: `api.tree.makeExternalComponentLocal` on one "Download" instance, with `replaceAll: false`.
- Result: error "This component cannot be made local." Both instances were unchanged.
- Outcome: built-in insert-panel components are not library components, so this does not show what happens to a library component.

**CLI-31: Linked instance of the project's own component**
- Call: create the component "M6 Probe Card", read its share URL (the first attempt failed with "not saved yet", the retry worked), look the URL up as a module and insert two instances.
- Result: the URL resolved to a local module, so both instances were local.
- Outcome: an external instance cannot be made inside a single project. That needs a second project or a workspace library item.

**CLI-32: Draw a vector shape**
- Call: insert a 48 × 48 vector container "E2 Triangle Vector" with a red triangle path, then read it back with `api.tree.toSVG` in a second `exec` call. The read-back in the first call failed because the new node was not yet available.
- Result: an SVG with the triangle path and the red fill.
- Outcome: the agent can draw vectors in code.

**CLI-33: Move a layer**
- Call: `api.tree.move` to place one instance first in its parent frame.
- Result: the layer order changed as requested.
- Outcome: layers can be moved in code. This is not a mouse drag.

**CLI-34: Change a CMS field type in place**
- Call: create the collection "L6 Probe" with a text field "Note" and one item (Note = "12"), then patch the field type to number.
- Result: rejected with "Existing variable types cannot be changed." The field was still text, with the same ID and the value "12".
- Outcome: a direct type change is rejected. The documented route is to add a replacement field, copy the values and remove the original [[A70]](#appendix-a-sources).

**CLI-35: View a local file and public image URLs**
- Call: `view_image` with an Unsplash URL, then with a second Unsplash URL, a local file path and a Wikimedia PNG URL.
- Result: both Unsplash URLs returned "URL did not resolve to an image." The local path was rewritten to an invalid web address and not read. The Wikimedia URL was accepted, but no image reached the agent.
- Outcome: Framer MCP cannot open local files, and some public URLs fail.

**CLI-36: View a project image**
- Call: turn an image URL into a project asset reference with `api.tree.assetReference`, then pass it to `view_image`.
- Result: the image was returned to the agent from framerusercontent.com.
- Outcome: the image viewer works on project images.

**CLI-37: View 11 images in one call**
- Call: `view_image` with 11 URLs.
- Result: rejected with "Too big: expected array to have <=10 items".
- Outcome: the limit of 10 applies per `view_image` call.

Objects left in the test project: the page "/" with the frame "M6 test wrap" (two "Download" instances, two "M6 Probe Card" instances and the triangle vector), the component "M6 Probe Card", the collection "L6 Probe" and one uploaded image.
