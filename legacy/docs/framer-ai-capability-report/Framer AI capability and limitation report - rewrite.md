# Framer AI capability and limitation report

## Internship assignment for Fightclub agency

| Document details | Value |
| --- | --- |
| Project | Recreating Concrete CMS websites in Framer |
| Author | Bartosz Kaszuba |
| Contributor | Claude (research and editing support, versions 0.3 and 0.4) |
| Date | 03/12/2026 |
| Version | 0.4 |
| Status | Draft: expert validation, the problem evidence in the Background and parts of the Reflection still need input |
| Stakeholders | Fightclub Agency, Fontys University of Applied Sciences |
| Intended audience | Fontys assessors, Fightclub designers |

# Version control

| Version | Date | Author | Description of changes |
| --- | --- | --- | --- |
| 0.1 | 05/10/2026 | Bartosz Kaszuba | Created the report structure: introduction, research question, methodology, placeholder capability and limitation matrices, recommendations, and conclusion. |
| 0.2 | 30/10/2026 | Bartosz Kaszuba | Restructured the report around the subquestions: tools, capabilities, limitations and mitigations, and recommendations. Removed the requirements prioritization method and MoSCoW. |
| Not recorded yet | 27/11/2026 | Bartosz Kaszuba | Simplified wording, responded to comments, and moved detailed matrices to an appendix. |
| Not recorded yet | 30/11/2026 | Bartosz Kaszuba | Checked source links and reviewed comments. Contributor: Notion AI (editing support). |
| Not recorded yet | 01/12/2026 | Bartosz Kaszuba | Shortened the introduction, then restored it and merged the AI and CLI comparison. Clarified documented Framer AI capabilities and added sources. Added a documentation crosswalk and practical checks for the matrices, updated matrix evidence statuses against screenshots.pdf, added sourced quotations to [Appendix B](#appendix-b-evidence-tables) and references to [Appendix A](#appendix-a-sources), and clarified verification status in [Appendix B](#appendix-b-evidence-tables). Contributor: Notion AI (editing support). |
| Not recorded yet | Not recorded yet | Bartosz Kaszuba | Removed pending-verification details in [Appendix B](#appendix-b-evidence-tables), clarified Server API test results and their scope, and linked report references to the relevant appendix tables. Contributor: Notion AI (editing support). |
| Not recorded yet | 02/12/2026 | Bartosz Kaszuba | Simplified the introduction. Contributor: Notion AI (editing support). |
| 0.4 | 03/12/2026 | Bartosz Kaszuba | Added sources and evidence scope for C11–C16. Rewrote the body from the evidence tables, re-verified all claims against Framer documentation and the test screenshots, merged duplicate tables, and added Background and Appendices C–D (version 0.3). Restructured section 6 by tool, settled 13 of 14 unconfirmed claims through Framer MCP documentation and tests [CLI-25](#appendix-d-test-evidence-index) to [CLI-37](#appendix-d-test-evidence-index), and added [Appendix E](#appendix-e-test-log-3-december-2026) (version 0.4). Contributors: Notion AI and Claude (research and editing support). |

# Table of contents

1. [Introduction](#1-introduction)
2. [Background](#2-background)
3. [Research question](#3-research-question)
4. [Methodology](#4-methodology)
   - [4.1 Research methods (DOT table)](#41-research-methods-dot-table)
   - [4.2 Evidence status labels](#42-evidence-status-labels)
   - [4.3 Limitations of the method](#43-limitations-of-the-method)
5. [Framer tools](#5-framer-tools)
   - [5.1 Framer editing canvas](#51-framer-editing-canvas)
   - [5.2 Framer AI](#52-framer-ai)
   - [5.3 External agents: Framer MCP and Framer CLI](#53-external-agents-framer-mcp-and-framer-cli)
   - [5.4 Framer Server API](#54-framer-server-api)
6. [Capabilities of the Framer tools](#6-capabilities-of-the-framer-tools)
   - [6.1 What counts for both agents](#61-what-counts-for-both-agents)
   - [6.2 Framer AI (internal agent)](#62-framer-ai-internal-agent)
   - [6.3 External agent](#63-external-agent)
   - [6.4 Server API](#64-server-api)
   - [6.5 For the recreation](#65-for-the-recreation)
7. [Limitations and mitigations](#7-limitations-and-mitigations)
   - [7.1 Canvas work the tools cannot reach](#71-canvas-work-the-tools-cannot-reach)
   - [7.2 Assets and fonts](#72-assets-and-fonts)
   - [7.3 Source data access](#73-source-data-access)
   - [7.4 CMS fields, slugs and synchronisation](#74-cms-fields-slugs-and-synchronisation)
   - [7.5 Scale and context](#75-scale-and-context)
   - [7.6 Control, approval and undo](#76-control-approval-and-undo)
   - [7.7 Platform administration and localisation](#77-platform-administration-and-localisation)
   - [7.8 Server API limits](#78-server-api-limits)
   - [7.9 Still unknown](#79-still-unknown)
8. [Recommendations](#8-recommendations)
9. [Conclusion](#9-conclusion)
10. [Expert validation](#10-expert-validation)
11. [Reflection](#11-reflection)
- [Appendix A: Sources](#appendix-a-sources)
- [Appendix B: Evidence tables](#appendix-b-evidence-tables)
- [Appendix C: Expert feedback summary](#appendix-c-expert-feedback-summary)
- [Appendix D: Test evidence index](#appendix-d-test-evidence-index)
- [Appendix E: Test log, 3 December 2026](#appendix-e-test-log-3-december-2026)

# 1 Introduction

This report shows which Framer tools can carry out a recreation of a Concrete CMS website in Framer, and which steps still need a designer. Concrete CMS is the open-source content management system (software for editing website content) in which some of Fightclub's client websites are built. Fightclub wants to recreate those websites as Framer sites that its designers can keep editing. The report supports one decision: how to divide the recreation work between AI agents, scripts and designers. It is also evidence for the learning outcomes Analysis-S2, Advise-S2, Professional standard and Personal leadership ([section 10](#10-expert-validation)).

The report reads in this order. [Section 2](#2-background) gives the background and [section 3](#3-research-question) the research question. [Section 4](#4-methodology) describes the methods and the evidence labels. [Section 5](#5-framer-tools) introduces the four Framer tools, [section 6](#6-capabilities-of-the-framer-tools) their capabilities and [section 7](#7-limitations-and-mitigations) their limitations with mitigations. [Section 8](#8-recommendations) gives ranked recommendations and [section 9](#9-conclusion) answers each subquestion. Sections [10](#10-expert-validation) and [11](#11-reflection) hold the expert validation and the reflection. [Appendix A](#appendix-a-sources) lists the sources, [Appendix B](#appendix-b-evidence-tables) holds one evidence table per tool, [Appendix C](#appendix-c-expert-feedback-summary) summarises the expert meeting, [Appendix D](#appendix-d-test-evidence-index) indexes the tests and [Appendix E](#appendix-e-test-log-3-december-2026) holds the test log of 3 December 2026.

# 2 Background

**The organisation.** Fightclub is the agency where this internship takes place. Its designers, among them Jasper Peters and Marijn Verheijen, build client websites in Framer and are the intended users of the recreation workflow.

**The problem.** Some client websites still run on Concrete CMS, and moving them to Framer means rebuilding every page, component and content item by hand. [Not recorded yet: a number or stakeholder statement that shows how long a manual recreation takes today, with its source.]

**The project.** The internship project builds an AI-assisted workflow that reads a Concrete CMS site and produces an editable Framer site. The project prototype, called MindTool in the meeting record, has already produced test recreations of the Tamotor website, each on its own branch in a Framer project [[A63]](#appendix-a-sources).

**The goal.** This report gives an evidence-based set of conditions, limitations and practical boundaries for that workflow. It is successful when each step of a recreation can be assigned to a tool or to a designer, with a source or a test behind the choice.

**Scope.** The report covers the Framer editing canvas, Framer AI, external agents connected through Framer MCP or the Framer CLI, and the Framer Server API. Extracting data from Concrete CMS and optimising the generated output belong to other research questions and are out of scope. Production deployment, billing and account management were not tested.

# 3 Research question

The report answers the second subquestion of the project plan:

**Which Framer capabilities could support a Concrete CMS to Framer recreation, and how could their limitations be addressed?**

A recreation here means rebuilding an existing Concrete CMS website as a native Framer project, with reusable components, styles and CMS content that a designer can keep editing.

| # | Subquestion | Answered in |
| --- | --- | --- |
| SQ1 | What tools does Framer support? | [Section 5](#5-framer-tools); Conclusion SQ1 |
| SQ2 | What are the capabilities of those tools? | [Sections 6.1–6.4](#61-what-counts-for-both-agents); [Appendix B](#appendix-b-evidence-tables); Conclusion SQ2 |
| SQ3 | How could those capabilities support a Concrete CMS to Framer recreation, and which tool fits which step? | [Section 6.5](#65-for-the-recreation); [Section 8](#8-recommendations); Conclusion SQ3 |
| SQ4 | What are the limitations of those tools? | [Sections 7.1–7.9](#71-canvas-work-the-tools-cannot-reach); [Appendix B](#appendix-b-evidence-tables); Conclusion SQ4 |
| SQ5 | How could those limitations be mitigated? | [Sections 7.1–7.8](#71-canvas-work-the-tools-cannot-reach); [Section 8](#8-recommendations); Conclusion SQ5 |

# 4 Methodology

The research combined four methods from the DOT framework (Development Oriented Triangulation, a framework that combines research strategies so that each finding rests on more than one kind of evidence) [[A1]](#appendix-a-sources). Documentation was the base for every subquestion, and tests and expert advice checked it for SQ2 to SQ5.

## 4.1 Research methods (DOT table)

| Strategy | Method | Subquestions | Application | Carried out | Evidence |
| --- | --- | --- | --- | --- | --- |
| Library | Literature study [[A1]](#appendix-a-sources) | SQ1–SQ5 | Framer help articles, Academy lessons, developer reference pages, product pages and Framer blog posts were read, together with the harness docs (the agent documentation that the Framer MCP server serves inside a project session, [section 4.3](#43-limitations-of-the-method)) and Framer's product update pages. Every claim in [Appendix B](#appendix-b-evidence-tables) was matched to a source and re-checked on 03/12/2026. | October to December 2026 | [Appendix A](#appendix-a-sources), [Appendix B](#appendix-b-evidence-tables) |
| Lab | Component test [[A64]](#appendix-a-sources) (a test of one function in isolation, comparing the output with the expected result) | SQ2, SQ4, SQ5 | 21 checks of an external agent through Framer MCP and 12 checks of the Server API on 01/12/2026, and 13 further Framer MCP checks ([CLI-25](#appendix-d-test-evidence-index) to [CLI-37](#appendix-d-test-evidence-index)) on 03/12/2026, each run once on a test project. | 01/12/2026 and 03/12/2026 | screenshots.pdf [[A62]](#appendix-a-sources), API experiment notes [[A10]](#appendix-a-sources), Appendices D and E |
| Field | Task analysis [[A2]](#appendix-a-sources) | SQ3 | Framer AI was asked to rebuild the Coca-Cola NL homepage from the live site. The notes hold the prompt and inputs, not a complete observed workflow or a result per capability. | October 2026 (screenshot dated 08/10/2026) | Task analysis notes [[A9]](#appendix-a-sources), Figure 1 |
| Library | Expert interview [[A65]](#appendix-a-sources) | SQ3, SQ4, SQ5 | A Framer designer reviewed recreations made by the project prototype and gave advice on components, styles, breakpoints, fonts and CMS. The planned check of this report's findings did not take place. | [Not recorded yet: meeting date] | Meeting record [[A63]](#appendix-a-sources), [Appendix C](#appendix-c-expert-feedback-summary) |

## 4.2 Evidence status labels

Every row in [Appendix B](#appendix-b-evidence-tables) carries one status. The status judges the claim as it was first recorded in the tables of 26 November 2026. The Description column already holds the corrected wording.

- **Documented:** a Framer source states the claim.
- **Partly documented:** a Framer source supports part of the claim. The row names the part that has no source.
- **Tested:** at least one recorded test in screenshots.pdf or in the test log ([Appendix E](#appendix-e-test-log-3-december-2026)) shows the behaviour. The claim may also be documented.
- **Contradicted:** a Framer source or a test shows that the claim as first recorded was wrong. For a limitation this usually means the tool can do more than first thought.
- **Not confirmed:** no Framer source and no test was found. The row names the sources that were searched.

## 4.3 Limitations of the method

- Every test ran once on a test project, not on a real Concrete CMS site. One run shows that a function worked once, not that it works reliably.
- All external-agent tests ran through Framer MCP. The Framer CLI and Framer AI itself were not tested, and Framer documents different features for each route ([section 5.3](#53-external-agents-framer-mcp-and-framer-cli)).
- Production deployment and staging were not tested for any tool.
- The expert meeting covered a review of the prototype output, not a validation of this report. The second planned part, checking which Framer functions are feasible, was dropped during the meeting, and those questions were researched in the documentation and tests instead [[A63]](#appendix-a-sources). The advice comes from one person.
- The task analysis is partial: no complete observed workflow exists.
- Many Framer AI findings rest on the harness docs: the README, references and skills that the Framer MCP server serves to an agent inside a project session [[A66]](#appendix-a-sources). Framer's Harness 2 update says that the rebuilt Framer Agent harness "brings the same capabilities to external agents through MCP" [[A73]](#appendix-a-sources), but no Framer page states that Framer AI and Framer MCP use the same docs. Applying the harness docs to Framer AI is therefore an inference. [Appendix B](#appendix-b-evidence-tables) marks every piece of evidence that depends on it "via harness docs".
- Tests [CLI-25](#appendix-d-test-evidence-index) to [CLI-37](#appendix-d-test-evidence-index) show what the shared harness does when an external agent calls it through Framer MCP. They do not show what Framer AI decides to do with a prompt. An attempt to open Framer AI in a browser stopped at the Framer login page, so Framer AI was not prompted.
- Framer changes quickly. All findings reflect the documentation of 03/12/2026 and the tests of 01/12/2026 and 03/12/2026.

# 5 Framer tools

*Subquestion SQ1: What tools does Framer support?*

Four Framer tools matter for a recreation: the editing canvas, Framer AI, external agents and the Framer Server API. The canvas holds the project, and the other three are different ways to read and change it. Framer's developer portal documents the plugin interface, the Server API and the routes for external agents [[A3]](#appendix-a-sources).

This report uses one name per tool:

- **Framer AI** is the AI agent built into the Framer editor. Framer's own pages also call it "the Agent".
- **Framer MCP** is Framer's remote connector for external agents. All external-agent tests in this report used it.
- **Framer CLI** is the local command-line route for external agents (the `@framer/agent` package). Framer's pages call it "External Agents" and now mark it as legacy.

## 5.1 Framer editing canvas

The editing canvas is Framer's visual workspace, where a website is built from layers, components and CMS content. Layers are single elements such as text, images and frames (boxes that hold other layers). Components are reusable elements whose copies, called instances, update together. CMS content is content stored in collections of items, such as blog posts. Every change made by the other three tools lands in this project, so the canvas is also where a designer checks and finishes the result. Domains, billing and adding languages are done here by a person ([section 7.7](#77-platform-administration-and-localisation)).

![The Framer editing canvas on branch plush-ridge, Home open, the Desktop frame selected.](figure-canvas.png)

*Figure 2. The editing canvas in Enchanting Whoever, branch plush-ridge, on 11 December 2026. Home is open, the Desktop frame is selected, and the pages list is on the left.*

## 5.2 Framer AI

Framer AI is the AI agent inside the Framer editor. It reads the current canvas and can use layers that a designer selects as context for a request [[A15]](#appendix-a-sources) [[A25]](#appendix-a-sources). For work across the project it queries and updates the layer tree with short pieces of JavaScript (a programming language) in the background [[A26]](#appendix-a-sources). It accepts images, files and URLs attached to a prompt [[A25]](#appendix-a-sources), and it can run on several AI models [[A47]](#appendix-a-sources).

![Framer AI in the editor after a prompt to rebuild the Coca-Cola NL homepage, on a branch named crawl-web-content (screenshot of 8 October 2026, task analysis).](Schermafbeelding_2026-10-08_om_12.42.33.png)

*Figure 1. The Framer AI panel (right) reports added, edited and removed layers and a summary of the rebuilt homepage. The run belongs to the task analysis [[A9]](#appendix-a-sources).*

An earlier version of this report stated that Framer AI uses a custom command syntax with shortened words. No source or test for this was recorded, so the claim is left out.

## 5.3 External agents: Framer MCP and Framer CLI

An external agent is a general AI coding assistant, such as Claude Code, Cursor or Codex, that works on a Framer project from outside the editor. It can connect in two ways:

- **Framer MCP.** MCP (Model Context Protocol) is a standard way to give an AI agent access to an outside tool. Framer calls Framer MCP the recommended way to connect AI tools to Framer [[A21]](#appendix-a-sources) [[A31]](#appendix-a-sources). Once connected, the agent can work on a project while the editor is closed [[A30]](#appendix-a-sources).
- **Framer CLI.** A CLI (command-line interface) is a program controlled by typed commands. The Framer CLI runs on the developer's computer and is now labelled legacy [[A32]](#appendix-a-sources) [[A20]](#appendix-a-sources).

The two routes do not offer the same features. For example, the Framer CLI can update translations in existing languages, while Framer MCP has no localisation support at launch [[A20]](#appendix-a-sources) [[A29]](#appendix-a-sources). All external-agent tests in this report ran through Framer MCP, so test results apply to Framer MCP only. Statements about the Framer CLI come from documentation.

![The Framer CLI creating a session and printing the project name.](figure-cli.png)

*Figure 3. The Framer CLI on 11 December 2026. The first command opens a session on Enchanting Whoever and prints the session id. The second command prints the project name and the active branch, main.*

## 5.4 Framer Server API

The Framer Server API lets a script update and publish a Framer project from a server without opening the editor [[A4]](#appendix-a-sources). An API (application programming interface) is a set of functions that one program calls in another. The script connects with the project URL and an API key that is created in the project's site settings, and the connection stays open until the script closes it [[A48]](#appendix-a-sources) [[A5]](#appendix-a-sources). The Server API shares most of its functions with the Plugin API, the interface that Framer plugins use [[A5]](#appendix-a-sources).

A script does not interpret a design request: a developer writes every step. That makes the Server API suited to repeatable work such as importing CMS content and publishing. Framer's own examples include syncing a Notion database to a site's CMS [[A4]](#appendix-a-sources) [[A61]](#appendix-a-sources).

![A Server API script that connects, writes one CMS item, and publishes.](figure-api.png)

*Figure 4. A Server API script connects with the project URL and an API key from the environment, creates a collection, writes one item with an id and a slug, publishes, and disconnects.*

# 6 Capabilities of the Framer tools

*Subquestions SQ2 and SQ3: What are the capabilities of those tools, and how could they support a recreation?*

Framer AI and external agents can do most of the same building work, while the Server API is the strongest route for CMS content and release steps. The evidence differs per tool. For Framer AI, 6 of 23 capabilities are documented in full and 17 in part, and Framer AI itself has no test results; four of the fully documented ones rest on the harness docs ([section 4.3](#43-limitations-of-the-method)). For the external agent through Framer MCP, 16 of 17 capabilities were checked in at least one test. For the Server API, 4 of 6 capabilities have a test result. Every test ran once on a test project, on 01/12/2026 or 03/12/2026. Test IDs in this section, such as ([CLI-9](#appendix-d-test-evidence-index)), point to [Appendix D](#appendix-d-test-evidence-index), which gives each test's result and record. Open points for all tools are listed in [section 7.9](#79-still-unknown).

## 6.1 What counts for both agents

Framer AI and the external agent share one set of tools for changing a project, so most building work is open to both. Framer's rebuilt agent harness (the tools an agent uses to read and change a project) brings the same capabilities to external agents through Framer MCP [[A73]](#appendix-a-sources). For Framer AI, the functions below rest on the documentation of that shared harness ([section 4.3](#43-limitations-of-the-method)).

Both read and change the project through short scripts on the layer tree (the hierarchy of pages, frames and layers) [[A26]](#appendix-a-sources) ([CLI-2](#appendix-d-test-evidence-index)). Both take source data from files: Framer AI from an attached CSV file [[A36]](#appendix-a-sources), and the external agent from files on disk ([CLI-4](#appendix-d-test-evidence-index), [CLI-5](#appendix-d-test-evidence-index)).

Both build and edit pages section by section [[A28]](#appendix-a-sources) ([CLI-9](#appendix-d-test-evidence-index)). Both delete pages, except the Home page [[A69]](#appendix-a-sources) [[A54]](#appendix-a-sources) ([CLI-27](#appendix-d-test-evidence-index)). Both draw icons, logos and simple illustrations as vector layers in code [[A71]](#appendix-a-sources) ([CLI-32](#appendix-d-test-evidence-index)), and neither draws by hand with the mouse or the pen tool. Both search stock photos, and the results came from Unsplash [[A68]](#appendix-a-sources) ([CLI-28](#appendix-d-test-evidence-index)).

Both turn a layer into a component, the step that makes a recreation editable for a designer [[A14]](#appendix-a-sources) ([CLI-10](#appendix-d-test-evidence-index)). Both detach an instance (a copy of a component that updates with it) back into editable layers [[A69]](#appendix-a-sources) [[A74]](#appendix-a-sources) ([CLI-11](#appendix-d-test-evidence-index)). Both make a library component (a component shared from another project or the workspace) local to the project, by default for the selected instance only [[A69]](#appendix-a-sources).

Both create code components and code overrides [[A35]](#appendix-a-sources) [[A25]](#appendix-a-sources) ([CLI-13](#appendix-d-test-evidence-index)). These are written in React (a JavaScript library for building interfaces). A code override is a small piece of code attached to a layer that changes its behaviour, for example to animate it on scroll.

Neither changes a CMS field type in place. Both add a replacement field, copy every value, update every binding and then remove the original [[A70]](#appendix-a-sources) ([CLI-34](#appendix-d-test-evidence-index)).

Both work on a branch, a separate copy of the project where changes are made and reviewed before they reach the main site [[A19]](#appendix-a-sources) ([CLI-18](#appendix-d-test-evidence-index)). Both keep data between scripts within one session with `api.store` [[A68]](#appendix-a-sources) ([CLI-26](#appendix-d-test-evidence-index)), but neither keeps knowledge between sessions by itself ([CLI-7](#appendix-d-test-evidence-index)). Skills (sets of reusable instructions for a specific task) carry knowledge from one session to the next [[A27]](#appendix-a-sources) ([CLI-8](#appendix-d-test-evidence-index)).

## 6.2 Framer AI (internal agent)

Framer AI's strength is working directly on the canvas, with the designer's selection as context. That makes it the best fit for targeted fixes and for work a designer wants to steer while watching the result.

Framer AI reads the current canvas and uses the selected layers as context for a request [[A15]](#appendix-a-sources) [[A25]](#appendix-a-sources). It gets back the position of what it builds as rectangles, and it renders its output to an image when needed [[A26]](#appendix-a-sources). It follows the project's existing design system when it generates layouts [[A13]](#appendix-a-sources). It can summarise the site's analytics [[A34]](#appendix-a-sources), and it fetches other websites and parses their data [[A26]](#appendix-a-sources).

For building, Framer AI edits the canvas, components, CMS content, styles and SEO settings [[A28]](#appendix-a-sources). Framer's example prompts include setting up redirects (rules that send an old address to a new one) from a spreadsheet [[A33]](#appendix-a-sources). When it turns a layer into a component, it can also replace visually matching elements across the site with instances of that component [[A14]](#appendix-a-sources). When a request is vague, it may ask for direction or offer options [[A26]](#appendix-a-sources).

For CMS content, Framer AI creates a collection from an attached CSV file and gives each field a type [[A36]](#appendix-a-sources). It suggests titles and slugs, and sets up redirects for old slugs [[A26]](#appendix-a-sources). A slug is the item's part of the page address, such as /news/opening-day.

For review, Framer AI creates a branch automatically when it is prompted from the main branch, and the Changes panel shows what was edited [[A19]](#appendix-a-sources) [[A58]](#appendix-a-sources). The designer merges the branch [[A26]](#appendix-a-sources), and publishing from the editor stays a separate action [[A57]](#appendix-a-sources). Framer Automations (scheduled AI workflows) can be allowed to publish the site [[A35]](#appendix-a-sources).

For memory, Framer AI keeps context within one chat, and Framer recommends a new chat for each task [[A15]](#appendix-a-sources). It loads a skill when the skill's description matches the task. Skills can be Framer's ready-made ones or a team's own instructions, and they stay with the project [[A27]](#appendix-a-sources) [[A46]](#appendix-a-sources).

## 6.3 External agent

The external agent's main strength is that it works from the developer's computer. It reads the scraped source files directly, combines Framer with other tools and runs the whole branch cycle, from building to merging. The results in this section come from Framer MCP.

The agent reads CSV and JSON files on disk ([CLI-4](#appendix-d-test-evidence-index), [CLI-5](#appendix-d-test-evidence-index)). A scraped Concrete site can therefore be one structured file that the agent reads at every step, instead of an attachment to every prompt. Framer states that local agents do not get the editor's canvas context [[A26]](#appendix-a-sources), so the agent finds a layer by its name and changes it ([CLI-2](#appendix-d-test-evidence-index)).

The agent combines Framer's tools with those of its AI client. The client adds web search, browser automation such as Playwright (a tool that opens and screenshots web pages from a script) and version control with Git [[A29]](#appendix-a-sources). Framer MCP adds a page fetch with a screenshot of the page ([CLI-23](#appendix-d-test-evidence-index)), a screenshot of a single layer ([CLI-12](#appendix-d-test-evidence-index)) and a stock-photo search whose results came from Unsplash ([CLI-28](#appendix-d-test-evidence-index)). Its image viewer, `view_image`, shows up to 10 project images per call [[A67]](#appendix-a-sources) ([CLI-36](#appendix-d-test-evidence-index), [CLI-37](#appendix-d-test-evidence-index)). Local images and screenshots are opened by the client's own tools instead [[A66]](#appendix-a-sources) ([CLI-35](#appendix-d-test-evidence-index)).

For building, the agent sets page paths and adds redirects, so old Concrete addresses can keep working ([CLI-9](#appendix-d-test-evidence-index), [CLI-12](#appendix-d-test-evidence-index)). It turns a frame into a component and an instance back into plain layers ([CLI-10](#appendix-d-test-evidence-index), [CLI-11](#appendix-d-test-evidence-index)). It deletes pages, except the Home page, and draws vector shapes such as icons in code ([CLI-27](#appendix-d-test-evidence-index), [CLI-32](#appendix-d-test-evidence-index)). It can make a library component local, by default for the selected instance only [[A69]](#appendix-a-sources).

For code, the agent writes code components and code overrides as files and assigns an override to a layer ([CLI-13](#appendix-d-test-evidence-index), [CLI-14](#appendix-d-test-evidence-index)). The Plugin API type-checks code files before they are used [[A16]](#appendix-a-sources), and the client's Git keeps a history of every change.

For review, the agent covers the full branch cycle: it creates a branch, lists its changes, publishes a branch preview and merges the branch into main ([CLI-18](#appendix-d-test-evidence-index) to [CLI-21](#appendix-d-test-evidence-index)) [[A42]](#appendix-a-sources) [[A29]](#appendix-a-sources). It publishes a preview without asking for approval ([CLI-20](#appendix-d-test-evidence-index)), and Framer states it can publish to production when asked [[A30]](#appendix-a-sources). Release therefore stays with a designer ([section 7.6](#76-control-approval-and-undo)).

For memory, files and skills on disk stay available in every new session ([CLI-7](#appendix-d-test-evidence-index), [CLI-8](#appendix-d-test-evidence-index)). A value kept with `api.store` lasts only for the current session ([CLI-26](#appendix-d-test-evidence-index)). A project brief therefore belongs in a file.

The agent asks clarifying questions through the AI client's chat, because Framer MCP has no question tool of its own ([CLI-25](#appendix-d-test-evidence-index)). Framer's instructions tell it when to ask and to offer concrete options [[A66]](#appendix-a-sources) [[A72]](#appendix-a-sources).

## 6.4 Server API

The Server API's strength is exact, repeatable work. A script sets IDs and slugs exactly and repeats the same steps on every run, which makes it the most reliable route for importing CMS content and for release steps.

For CMS content, the Server API works with managed collections: CMS collections owned by a script or plugin. `getManagedCollections` lists only the collections that the calling script created or controls [[A23]](#appendix-a-sources), while `getCollections` lists all collections [[A16]](#appendix-a-sources). A script creates a managed collection ([API-1](#appendix-d-test-evidence-index)) and adds items with an ID, a slug and field values ([API-2](#appendix-d-test-evidence-index), [API-3](#appendix-d-test-evidence-index)). Sending the same ID again updates the item instead of adding a copy, which Framer calls an upsert (insert or update by ID) [[A11]](#appendix-a-sources) ([API-4](#appendix-d-test-evidence-index)). A field type changes while the field keeps its ID ([API-5](#appendix-d-test-evidence-index)). A repeated sync creates no duplicates ([API-6](#appendix-d-test-evidence-index)), and batches of 1, 5 and 20 items each finish in under a tenth of a second ([API-13](#appendix-d-test-evidence-index)).

Only the owning script or plugin can change items in a managed collection; a designer cannot [[A12]](#appendix-a-sources). Content that designers must edit later therefore belongs in an ordinary collection, which a script can also fill, as Framer's CSV importer example shows [[A6]](#appendix-a-sources).

For release, a script publishes a preview from a branch and gets back a deployment ID, the identifier of one published version ([API-11](#appendix-d-test-evidence-index)). Publishing from a branch only updates that branch's preview. Publishing from the main branch goes to staging when staging is on, and otherwise straight to production [[A43]](#appendix-a-sources). The `deploy` function points the project's custom domains at a published version, and does nothing on a project without a custom domain [[A44]](#appendix-a-sources). A script can list the page paths that changed between versions, but the list covers page addresses only, not changes inside a page ([API-12](#appendix-d-test-evidence-index)).

The Server API also reads the project structure, such as the children of a frame and its exact size and position ([API-8](#appendix-d-test-evidence-index), [API-9](#appendix-d-test-evidence-index)). It can create layout with `createFrameNode` [[A7]](#appendix-a-sources) ([API-7](#appendix-d-test-evidence-index)), but every element, size and style has to be written into the script. That makes it impractical for designed sections.

## 6.5 For the recreation

*Subquestion SQ3.*

The tools fit together as one workflow: scripts and an external agent do the bulk work on a branch, and a designer sets the foundation, checks the result and releases it.

The expert's advice sets the order: foundation first, then components, then pages ([expert interview](#appendix-c-expert-feedback-summary)). Elements placed on a page should use "fill" (100 % of the parent width) or relative positioning instead of fixed widths, because a fixed size leaves an empty band when the screen grows. Framer's default breakpoints (the screen widths at which a layout switches) of 1920, 1440, 810 and 390 pixels should be used. Breakpoints only matter once components are in place, so components come before pages.

Components are built inside out: a button sits in a card, the card in a slider and the slider in a section ([expert interview](#appendix-c-expert-feedback-summary)). Each child passes its variables (editable properties such as text or colour) up to its parent, otherwise the result contains components that cannot be adjusted. A list of similar items, such as a list of cars, should use one repeated component instead of many copies. Text styles should be H1 to H6, body and intro. Colours should be primary, secondary and background, each with shades such as primary 100, 90 and 80. The expert also found that the prototype's output held loose layers instead of components, and frames nested deeper than needed.

The capabilities above lead to five choices for a recreation:

- **Source data.** The Concrete site is scraped once into a structured file that the external agent reads from disk as the single source of truth ([section 6.3](#63-external-agent)). Framer AI can read the same data only as an attachment, which suits a single CSV import better than a whole site.
- **Content.** Pages that always share the same layout, such as news items or product pages, belong in a CMS collection ([expert interview](#appendix-c-expert-feedback-summary)). A Server API script imports the Concrete content into it with the original slugs, so old addresses keep working ([section 6.4](#64-server-api)).
- **Interaction.** Interactive parts of a Concrete site, such as sliders or tabs, are written as code by an external agent. A designer then checks in a preview that each override runs on the right layer ([section 6.3](#63-external-agent)).
- **Review.** All building happens on a branch, and a designer reviews the preview before anything reaches the live site. The changed-paths list helps target that review, but it does not prove that other pages are unaffected ([section 6.4](#64-server-api)).
- **Memory.** The project brief belongs in a file that the external agent reads at the start of every session. It holds the brand styles, IDs, naming rules and the mapping from Concrete blocks to Framer layers. For Framer AI, the same brief can be stored as a project skill [[A27]](#appendix-a-sources).

The workflow below puts these choices in order. Steps that rest on documentation or expert advice alone say so.

1. An external agent or script scrapes the Concrete site into a structured JSON file, with screenshots and image files (documentation only; browser tools depend on the AI client [[A29]](#appendix-a-sources)).
2. A designer prepares the Framer project: uploads the client's fonts, keeps the default breakpoints of 1920, 1440, 810 and 390 pixels and handles project settings ([section 7.2](#72-assets-and-fonts), expert interview).
3. An external agent creates a working branch for the recreation ([CLI-18](#appendix-d-test-evidence-index)).
4. An external agent or Framer AI creates the text styles (H1 to H6, body, intro) and colour styles with shades from the scraped data (expert advice only).
5. An external agent builds components from the inside out, from buttons to cards to sections, using fill widths instead of fixed widths ([CLI-10](#appendix-d-test-evidence-index); [expert interview](#appendix-c-expert-feedback-summary)). A designer checks that each component's properties can be edited from its parent.
6. A script defines the CMS collections from the Concrete data and imports the items through the Server API with their original slugs, in batches ([API-2](#appendix-d-test-evidence-index), [API-4](#appendix-d-test-evidence-index) and [API-13](#appendix-d-test-evidence-index)).
7. An external agent builds the pages from the components, and turns repeated page types into CMS collection pages (expert advice only).
8. An external agent sets the page paths and adds redirects from old Concrete addresses ([CLI-9](#appendix-d-test-evidence-index) and [CLI-12](#appendix-d-test-evidence-index)).
9. An external agent writes code overrides for interactive parts ([CLI-13](#appendix-d-test-evidence-index) and [CLI-14](#appendix-d-test-evidence-index)). A designer checks in a preview that they run, and attaches any that failed.
10. A designer adds the languages of a multilingual site in the editor [[A55]](#appendix-a-sources). Translations follow through the Framer CLI or Framer's AI Translation [[A20]](#appendix-a-sources) [[A55]](#appendix-a-sources) (documentation only).
11. An external agent publishes a branch preview and compares its screenshots with the Concrete screenshots, section by section ([CLI-20](#appendix-d-test-evidence-index)). Opening local screenshots depends on the AI client, because Framer MCP's image viewer does not read local files ([CLI-35](#appendix-d-test-evidence-index)). A designer checks interactions by hand, fixes what the agents cannot reach and uses Framer AI with the editor selection for small corrections [[A15]](#appendix-a-sources).
12. A designer reviews the list of branch changes and merges the branch ([CLI-19](#appendix-d-test-evidence-index)).
13. A designer or the project owner publishes to production and completes the launch checklist for the domain and other settings [[A59]](#appendix-a-sources).


# 7 Limitations and mitigations

*Subquestions SQ4 and SQ5: What are the limitations of those tools, and how could they be mitigated?*

Most limitations have a workaround through another tool, and the rest become fixed designer steps. Each limitation below states what it is, what it means for a recreation, the mitigation and who carries it out. Test IDs point to [Appendix D](#appendix-d-test-evidence-index), and [Appendix B](#appendix-b-evidence-tables) gives the full evidence per row.

Thirteen limitations from the earlier tables do not hold, because a source or a test shows that the tool can do more ([Appendix B](#appendix-b-evidence-tables)):

- Framer AI accepts file attachments, creates branches, suggests slugs and rolls back its own changes ([L1](#b5-framer-ai-limitations-l), [L4](#b5-framer-ai-limitations-l), [L7](#b5-framer-ai-limitations-l), [SL5](#b7-shared-limitations-sl)).
- Framer AI reads the current canvas and the designer's selection ([E1](#b4-canvas-work-e)).
- Both agents delete pages other than the Home page and draw vectors in code ([L3](#b5-framer-ai-limitations-l), [E2](#b4-canvas-work-e), [SL2](#b7-shared-limitations-sl)).
- The limit of ten images applies to one call of the image viewer, not to a request ([L12](#b5-framer-ai-limitations-l)).
- An external agent changes page paths, turns layers into components and merges branches through Framer MCP ([CL1](#b6-external-agent-limitations-cl), [CL2](#b6-external-agent-limitations-cl), [CL4](#b6-external-agent-limitations-cl)).
- Translations in existing languages can be updated through the Framer CLI ([SL4](#b7-shared-limitations-sl)).

What still limits a recreation within these rows is covered below.

## 7.1 Canvas work the tools cannot reach

The agents work on the canvas in code, so some hands-on work stays with a designer.

**Live selection for external agents.** Framer states that local agents do not get the editor's canvas context [[A26]](#appendix-a-sources), and they work while the editor is closed [[A30]](#appendix-a-sources). Whether an external agent can read the designer's live selection is not stated ([Appendix B](#appendix-b-evidence-tables), [CL5](#b6-external-agent-limitations-cl)). The mitigation is to name the layer or page in the request, because the external agent finds a layer by its name ([CLI-2](#appendix-d-test-evidence-index)). A designer supplies the name. Framer AI does not have this limit: it uses the selected layers as context [[A15]](#appendix-a-sources) [[A25]](#appendix-a-sources).

**Drawing by eye.** Neither agent uses the mouse or the pen tool. Both draw icons, logos and simple illustrations as vectors in code [[A71]](#appendix-a-sources) (via harness docs for Framer AI) ([CLI-32](#appendix-d-test-evidence-index)) and move layers ([CLI-33](#appendix-d-test-evidence-index)), but a shape that must be drawn by eye stays a designer task ([Appendix B](#appendix-b-evidence-tables), [E2](#b4-canvas-work-e)). Vector graphics from the Concrete site can also be imported as SVG files [[A45]](#appendix-a-sources).

**Platform administration.** External agents cannot change project names or domains [[A21]](#appendix-a-sources), and the Framer CLI cannot reach account settings or billing [[A32]](#appendix-a-sources). Framer MCP only works with supported project settings [[A31]](#appendix-a-sources). Framer AI can change some settings through Framer Automations [[A35]](#appendix-a-sources). Plans, team members, permissions, integrations and plugins are not documented for either agent ([Appendix B](#appendix-b-evidence-tables), [E3](#b4-canvas-work-e)). These tasks go on a launch checklist ([section 7.7](#77-platform-administration-and-localisation)).

## 7.2 Assets and fonts

**Bulk uploads.** Framer AI accepts images, CSV files and other files attached to a prompt [[A25]](#appendix-a-sources) [[A36]](#appendix-a-sources), but no size or count limit and no bulk upload of a whole asset folder is documented ([Appendix B](#appendix-b-evidence-tables), [L1](#b5-framer-ai-limitations-l)). A full set of client assets is easier to place through an external agent, which works with uploaded assets from supplied files [[A22]](#appendix-a-sources), or through a script with the `uploadImage` function [[A53]](#appendix-a-sources). An agent or script carries this out.

**Fonts.** Custom font files are uploaded by a person in the editor, and no source says Framer AI can upload them [[A38]](#appendix-a-sources) ([Appendix B](#appendix-b-evidence-tables), [L2](#b5-framer-ai-limitations-l)). A recreation that uses the client's own typeface cannot reproduce it until the font exists in the project. The expert stated that the client's font must be used and that a designer uploads a TTF font file to the workspace by hand ([expert interview](#appendix-c-expert-feedback-summary)). Framer advises web formats (WOFF or WOFF2) instead of desktop formats such as TTF [[A39]](#appendix-a-sources), so the file format should be checked with the designer. Framer's migration guide also leaves custom fonts to a person [[A59]](#appendix-a-sources). The external agent finds installed fonts such as Inter and Satoshi by exact name, but has no font search ([CLI-24](#appendix-d-test-evidence-index)). Plugins cannot access custom fonts [[A40]](#appendix-a-sources), so whether an external agent can apply an uploaded custom font is unknown ([section 7.9](#79-still-unknown)). A designer does the upload once per project.

**Images per call.** The agent's image viewer, `view_image`, takes at most 10 images per call, and Framer tells the agent to batch larger sets [[A67]](#appendix-a-sources) (via harness docs for Framer AI) ([CLI-37](#appendix-d-test-evidence-index)) ([Appendix B](#appendix-b-evidence-tables), [L12](#b5-framer-ai-limitations-l)). An image search is not bound by this limit and returns more results in one call ([CLI-28](#appendix-d-test-evidence-index)). No limit on images attached to a Framer AI prompt is documented. The mitigation is to inspect large image sets in batches of ten, which the agent does itself.

## 7.3 Source data access

**Private and binary content.** Framer AI fetches public websites and parses data [[A26]](#appendix-a-sources), and it reaches private services only through connectors that the designer authorises [[A18]](#appendix-a-sources) ([Appendix B](#appendix-b-evidence-tables), [L9](#b5-framer-ai-limitations-l)). Framer warns that an AI migration may miss content behind a login [[A60]](#appendix-a-sources), and rules for binary files such as PDFs are not documented. Content behind a Concrete login therefore cannot be read directly. The mitigation is to scrape the source site beforehand, for example with Playwright, and supply the result as a JSON or CSV file. An external agent reads such files from disk ([CLI-4](#appendix-d-test-evidence-index), [CLI-5](#appendix-d-test-evidence-index)) and can use local scripts and tools [[A20]](#appendix-a-sources). An external agent or script does the scraping.

**Screenshots of a private source.** The external agent takes screenshots of public pages ([CLI-23](#appendix-d-test-evidence-index)), but a local or login-protected Concrete site has no result. Screenshots of such a site come from a browser tool in the AI client, such as Playwright, if the client provides one [[A29]](#appendix-a-sources).

## 7.4 CMS fields, slugs and synchronisation

**Field types.** Neither agent can change a CMS field type in place ([Appendix B](#appendix-b-evidence-tables), [L6](#b5-framer-ai-limitations-l)). Framer's `cms` skill has the agent create a replacement field, copy every value and relationship, update every binding and only then delete the original [[A70]](#appendix-a-sources) (via harness docs for Framer AI). An in-place change is rejected, and the field keeps its value ([CLI-34](#appendix-d-test-evidence-index)). The same skill lets the agent go ahead without extra approval when the user asks for the change explicitly [[A70]](#appendix-a-sources). A type change after import therefore touches every binding and adds risk. The mitigation is to define the field types from the Concrete data before importing content, as Framer's CMS guide advises [[A36]](#appendix-a-sources). For a collection managed by a script, the Server API changes a field type while the field keeps its ID [[A12]](#appendix-a-sources) ([API-5](#appendix-d-test-evidence-index)). A script or agent defines the structure, and a designer approves it.

**Exact slugs.** Framer AI suggests slugs and sets up redirects for old slugs [[A26]](#appendix-a-sources), but whether it keeps an exact slug that it is given is unknown ([Appendix B](#appendix-b-evidence-tables), [L7](#b5-framer-ai-limitations-l)). Without exact slugs, old Concrete addresses break. The mitigation is to import CMS items through a Server API script, which sets and updates item slugs exactly ([API-2](#appendix-d-test-evidence-index), [API-4](#appendix-d-test-evidence-index)), and to add redirects for addresses that must change ([CLI-12](#appendix-d-test-evidence-index)). A script carries this out.

**Synchronisation.** Framer AI cannot run CMS sync plugins, because the agent's script API has no function that opens or runs a plugin [[A68]](#appendix-a-sources) (via harness docs) ([Appendix B](#appendix-b-evidence-tables), [L8](#b5-framer-ai-limitations-l)). Sync from Airtable, for example, is a separate plugin that a person runs [[A76]](#appendix-a-sources). Connectors give the agent access to listed services such as Slack, Notion and Ahrefs, but not Airtable, and they offer no ongoing CMS sync [[A75]](#appendix-a-sources) [[A18]](#appendix-a-sources). The mitigation is a Server API sync. Framer lists syncing a Notion database as a Server API use case [[A4]](#appendix-a-sources) and publishes a working example [[A61]](#appendix-a-sources), and a repeated sync creates no duplicates ([API-6](#appendix-d-test-evidence-index)). A sync from Concrete follows the same pattern but has no result yet ([section 7.9](#79-still-unknown)).

## 7.5 Scale and context

**Context window.** Framer sends a selection of the project to the AI model, not the whole project [[A26]](#appendix-a-sources), and the amount of context affects credit use [[A47]](#appendix-a-sources) ([Appendix B](#appendix-b-evidence-tables), [SL6](#b7-shared-limitations-sl)). A context window is the amount of text a model can hold in view at once, and its size is not documented. Large projects need short inputs and staged work, or details get lost. The mitigation is to split the work per page or section, start a new chat per task and keep reusable knowledge in skills or files. An external agent carries this out.

**Memory between sessions.** Neither agent keeps knowledge between sessions by itself. Framer does not document whether Framer AI remembers earlier chats, and it recommends a new chat per task [[A25]](#appendix-a-sources) ([Appendix B](#appendix-b-evidence-tables), [L5](#b5-framer-ai-limitations-l)). The agent's script storage lasts only for "this agent context" [[A68]](#appendix-a-sources): a value survives between scripts in one session but not in a new one ([CLI-26](#appendix-d-test-evidence-index), [CLI-7](#appendix-d-test-evidence-index)). A recreation that spans several days therefore needs its context restated. The mitigation is a short project brief stored as a Framer skill [[A27]](#appendix-a-sources) or attached to each chat. For an external agent the brief must be a file on disk, because files and skills on disk stay available in every new session ([CLI-7](#appendix-d-test-evidence-index), [CLI-8](#appendix-d-test-evidence-index)). An agent carries this out, from a brief that a designer checks once.

**Large jobs.** Framer gives no time or size limits, recommends generating one section at a time [[A15]](#appendix-a-sources) and states that Server API writes are not transactional, so a large job can stop half-way [[A49]](#appendix-a-sources) ([Appendix B](#appendix-b-evidence-tables), [L10](#b5-framer-ai-limitations-l)). A full recreation therefore needs batches and checks. The mitigation is to work per page or CMS collection, to make imports repeatable with stable item IDs and to check each batch. Batches of 1, 5 and 20 items run without errors ([API-13](#appendix-d-test-evidence-index)); larger batches have no result yet. An agent or script carries this out.

## 7.6 Control, approval and undo

**Irreversible deletion.** Both agents delete pages other than the Home page, and a removed node takes everything inside it [[A69]](#appendix-a-sources) [[A54]](#appendix-a-sources) ([CLI-27](#appendix-d-test-evidence-index)) ([Appendix B](#appendix-b-evidence-tables), [L3](#b5-framer-ai-limitations-l)). A wrong deletion is hard to reverse, because version history only lets elements be copied back [[A56]](#appendix-a-sources). The mitigation is that the agent lists the pages to remove, a designer approves the list, and the deletion happens on a branch.

**Branches in Framer AI.** Framer AI creates a branch automatically when it is prompted from the main branch [[A19]](#appendix-a-sources), but switching or merging branches on request is not documented, and working across branches needs a second browser tab [[A26]](#appendix-a-sources) ([Appendix B](#appendix-b-evidence-tables), [L4](#b5-framer-ai-limitations-l)). The mitigation is to create or switch branches in the editor or through an external agent ([CLI-18](#appendix-d-test-evidence-index)), and to let a designer merge.

**Approval.** No built-in approval step guards the risky actions ([Appendix B](#appendix-b-evidence-tables), [L11](#b5-framer-ai-limitations-l)). Framer AI does not publish on its own, because publishing stays a separate action [[A57]](#appendix-a-sources), but no source documents approval prompts for merges or for deleting content that other content depends on. The agent changes a CMS field type without extra approval when the user asks for it explicitly [[A70]](#appendix-a-sources), and it makes a library component local for the selected instance by default instead of asking whether all instances should change [[A69]](#appendix-a-sources). Actions through connectors run without asking for approval each time, and connector tools cannot be selected one by one [[A18]](#appendix-a-sources). The external agent publishes a branch preview without any prompt ([CLI-20](#appendix-d-test-evidence-index)). The mitigation is a fixed review step in the workflow (branch review, then merge, then publish) that does not rely on built-in prompts. A designer gives the approval.

**Undo.** Framer AI rolls back its changes per message [[A26]](#appendix-a-sources), and changes by the Framer CLI happen on a branch automatically [[A32]](#appendix-a-sources) ([Appendix B](#appendix-b-evidence-tables), [SL5](#b7-shared-limitations-sl)). No source says whether an external agent can call the editor's undo itself. Framer's version history shows earlier versions as view-only, with elements that can be copied back into the canvas [[A56]](#appendix-a-sources), so it does not restore a whole project in one step. The mitigation is to work on a branch that can be discarded and to save layer and CMS data to files before bulk edits. An agent saves the data; a designer discards or restores.

**Complex components and overrides.** Framer documents site-wide instance replacement only for Framer AI [[A14]](#appendix-a-sources), and override assignment as unsupported for the Framer CLI [[A21]](#appendix-a-sources) ([Appendix B](#appendix-b-evidence-tables), [CL2](#b6-external-agent-limitations-cl) and [CL3](#b6-external-agent-limitations-cl)). Through Framer MCP both work in simple cases, but an assigned override has no runtime result ([CLI-10](#appendix-d-test-evidence-index), [CLI-14](#appendix-d-test-evidence-index)). The mitigation is to convert complex components with breakpoint-specific changes in the editor or with Framer AI, and to check each override in a preview. A designer carries out both checks.

## 7.7 Platform administration and localisation

**Launch settings.** Domains, billing and account settings are outside the external agents' reach [[A21]](#appendix-a-sources) [[A32]](#appendix-a-sources) ([Appendix B](#appendix-b-evidence-tables), [SL3](#b7-shared-limitations-sl)). Framer's guide on AI migration names forms, integrations, tracking, consent tools and the domain as follow-up tasks after the rebuild [[A60]](#appendix-a-sources). A/B tests, rewrites, proxies, custom headers, static files, team and plugin management are not documented for either agent. These tasks go on a fixed launch checklist for a designer or the project owner, matching the final step of Framer's own migration guide [[A59]](#appendix-a-sources).

**Localisation.** Localisation means offering a site in several languages; each language version is a locale. Locales are added in the editor [[A55]](#appendix-a-sources) ([Appendix B](#appendix-b-evidence-tables), [SL4](#b7-shared-limitations-sl)). Framer MCP has no localisation support at launch [[A29]](#appendix-a-sources), so it can neither create a locale nor write a translation ([CLI-16](#appendix-d-test-evidence-index), [CLI-17](#appendix-d-test-evidence-index)). A plugin function for translations exists [[A24]](#appendix-a-sources), but it is not available to the external agent. The Framer CLI updates translations in existing locales [[A20]](#appendix-a-sources). A multilingual Concrete site therefore cannot be recreated fully automatically through Framer MCP. A designer adds the languages in the editor, and translations follow through the Framer CLI or Framer's built-in AI Translation [[A55]](#appendix-a-sources), neither of which has a result yet.

## 7.8 Server API limits

The Server API needs a developer to write and maintain every script, and it carries three risks for a recreation. First, publishing from the main branch goes to staging when staging is on and otherwise straight to production [[A43]](#appendix-a-sources). Second, `deploy` can point the live domains at branch content [[A44]](#appendix-a-sources). Third, writes are not transactional, so a failed import can leave partial data [[A49]](#appendix-a-sources). Items in a managed collection cannot be edited by a designer [[A12]](#appendix-a-sources). The mitigation is to run scripts on a branch, to keep `deploy` behind a designer's approval, to make imports repeatable by item ID and to choose an ordinary collection for content that designers will edit.

## 7.9 Still unknown

These open points decide whether more steps can be automated. Each needs one run on a test project before the workflow is used on a client site ([section 8](#8-recommendations), rank 7).

- Whether Framer AI itself behaves as its documentation describes, including the shared harness functions in [section 6.1](#61-what-counts-for-both-agents). Framer AI was not prompted, and parts of its capabilities rest on the harness docs ([section 4.3](#43-limitations-of-the-method)).
- Whether a new Framer AI chat remembers earlier chats ([Appendix B](#appendix-b-evidence-tables), [L5](#b5-framer-ai-limitations-l)). A two-chat check would settle it: give a code word in one chat and ask for it in a new one.
- Whether Framer AI keeps an exact slug that it is given ([Appendix B](#appendix-b-evidence-tables), [L7](#b5-framer-ai-limitations-l)).
- Whether Framer AI takes screenshots of external websites, searches fonts, lists components and icons, reads JSON attachments, measures any layer on request and duplicates pages. These earlier claims have no source ([Appendix B](#appendix-b-evidence-tables), [C1](#b1-framer-ai-capabilities-c), [C2.2](#b1-framer-ai-capabilities-c), [C2.3](#b1-framer-ai-capabilities-c), [C2.6](#b1-framer-ai-capabilities-c) and [C3](#b1-framer-ai-capabilities-c)).
- How either agent makes a real library component local, and whether Framer AI asks "this instance or all instances?" ([Appendix B](#appendix-b-evidence-tables), [C6](#b1-framer-ai-capabilities-c) and [M6](#b2-framer-mcp-comparison-m)). The test project had no library component ([CLI-25](#appendix-d-test-evidence-index), [CLI-30](#appendix-d-test-evidence-index), [CLI-31](#appendix-d-test-evidence-index)).
- Whether an external agent can read the designer's live selection ([Appendix B](#appendix-b-evidence-tables), [CL5](#b6-external-agent-limitations-cl)).
- Whether an external agent can apply an uploaded custom font, and which font format the designers prefer (TTF or WOFF/WOFF2).
- Whether an assigned code override runs on the published page ([Appendix B](#appendix-b-evidence-tables), [CL3](#b6-external-agent-limitations-cl)).
- How the AI client's web search and browser tools handle a real Concrete site, including pages behind a login.
- Whether the Framer CLI behaves like Framer MCP for components, page paths, merging and translations.
- Publishing to staging and production for every tool, and `deploy` on a project with a custom domain.
- Creating components and code through a Server API script.
- Imports at the size of a real Concrete site, beyond 20 items per batch, and an ongoing sync from Concrete CMS.
- How long a manual recreation takes today, which is needed to judge the gain of the workflow.


# 8 Recommendations

*These recommendations answer SQ3 and SQ5.*

**Overall direction:** use an external agent through Framer MCP as the main builder, a Server API script for CMS content, and a designer at fixed checkpoints for the foundation, review and release. The table is ranked: the first row should be applied first, because the later rows build on it.

| Rank | Finding | Evidence | Recommendation | Effort | Success measure |
| --- | --- | --- | --- | --- | --- |
| 1 | The external agent read local files, changed page paths, created components and covered the full branch cycle. Framer AI's capabilities rest on documentation only, and its memory across chats is not documented. | Sections [6.1](#61-what-counts-for-both-agents), [6.3](#63-external-agent); tests [CLI-4](#appendix-d-test-evidence-index), [CLI-9](#appendix-d-test-evidence-index), [CLI-10](#appendix-d-test-evidence-index), [CLI-18](#appendix-d-test-evidence-index) to [CLI-21](#appendix-d-test-evidence-index) | Use an external agent through Framer MCP as the main builder, and Framer AI for small fixes on selected layers. | Set up an AI client with the Framer MCP connection once per project. | A test page is built on a branch, and a designer can edit it without rebuilding parts. |
| 2 | The expert found loose layers, deep nesting and components that could not be adjusted in the prototype output. | [Section 6.5](#65-for-the-recreation); [Appendix C](#appendix-c-expert-feedback-summary) | Build the foundation before pages: fonts, styles and breakpoints first, then components from the inside out with fill widths, then pages. | Designer time for the font upload and a review of the styles; agent time for the components. | Components appear in the assets panel, pass their variables to their parent, and use no fixed widths on pages. |
| 3 | The Server API set exact slugs, updated items by ID, changed a field type and ran repeated syncs and batches without errors. Framer AI's exact-slug behaviour is untested. | [Section 6.4](#64-server-api); tests [API-2](#appendix-d-test-evidence-index) to [API-6](#appendix-d-test-evidence-index), [API-13](#appendix-d-test-evidence-index) | Import CMS content through a Server API script with the original slugs. Use an ordinary collection for content that designers will edit. | A developer writes and maintains the import script. | Every old Concrete URL in the import list opens the same content or a redirect in the preview. |
| 4 | A stored value in the external agent was lost after reopening, while files on disk survived. Framer AI keeps context within one chat. | Sections [6.1](#61-what-counts-for-both-agents), [6.3](#63-external-agent), [7.5](#75-scale-and-context); tests [CLI-7](#appendix-d-test-evidence-index), [CLI-8](#appendix-d-test-evidence-index) | Keep a project brief and a source-to-layer mapping in files, and work in batches per page or collection. | Keep the files up to date when the project changes. | A new session continues the recreation without restating the brief. |
| 5 | The external agent published without an approval prompt. Publishing from the main branch can go straight to production, and `deploy` can point live domains at branch content. | Sections [6.3](#63-external-agent), [6.4](#64-server-api), [7.6](#76-control-approval-and-undo), [7.8](#78-server-api-limits); test [CLI-20](#appendix-d-test-evidence-index); [[A43]](#appendix-a-sources) [[A44]](#appendix-a-sources) | Do all building on a branch, and keep merging, production publishing and `deploy` with a designer. | Every release waits for a manual review. | No change reaches the live site without a designer's merge. |
| 6 | Framer MCP cannot create locales or write translations; the Framer CLI and AI Translation are documented for translations but untested. | [Section 7.7](#77-platform-administration-and-localisation); tests [CLI-16](#appendix-d-test-evidence-index), [CLI-17](#appendix-d-test-evidence-index) | Let a designer add the languages in the editor, and test the Framer CLI or AI Translation on one page before a multilingual recreation. | One test on a test project. | A translated test page shows the right text in each language in the preview. |
| 7 | Several items in [section 7.9](#79-still-unknown) decide whether steps can be automated: override runtime, custom fonts, Framer AI slugs, Framer AI memory across chats and library components. | [Section 7.9](#79-still-unknown) | Test these items before relying on the workflow for a client site. | One run per item on a test project. | Each item has a recorded result in the test log. |

**Rejected options:**

- Framer AI alone: it has no access to local files beyond attachments and no documented memory across chats, and Framer AI itself has no test results.
- The Server API alone: every element, size and style would have to be written into a script, which is impractical for designed sections.
- Letting an agent enter CMS items one by one: exact slugs are untested for Framer AI, and a script repeats the import reliably.
- Agents publishing straight from the main branch: a mistake would reach the live site.
- Building whole pages first and extracting components afterwards: this repeats the problems the expert pointed out.

A manual rebuild by a designer was not compared, because no time measurement exists ([section 7.9](#79-still-unknown)).

**Next iteration:**

1. Rebuild the prototype output from components up, following the expert's advice ([Appendix C](#appendix-c-expert-feedback-summary)).
2. Run the tests from rank 7, including the open Framer AI checks in a signed-in editor, and add the results to Appendices D and E.
3. Run one full recreation of a single Concrete page through the workflow in [section 6.5](#65-for-the-recreation), and record the time per step and the manual corrections.
4. Ask a Fightclub designer to validate the findings of this report, which the expert meeting did not cover.

# 9 Conclusion

**SQ1 – Tools.** Framer offers four relevant tools: the editing canvas, Framer AI, external agents and the Server API. The canvas holds the project, and the other three read and change it. External agents connect through Framer MCP, which has test results, or through the Framer CLI, which is only documented, and the two routes offer different features ([section 5](#5-framer-tools)).

**SQ2 – Capabilities.** Framer AI and external agents can both read the project, build pages, create components, write code and work with branches ([section 6](#6-capabilities-of-the-framer-tools)). For Framer AI this rests on documentation: 6 of 23 capabilities are fully documented and 17 in part, and four of the six rest on the harness docs that the Framer MCP server serves ([section 4.3](#43-limitations-of-the-method)). Both agents can also detach instances, search stock images, delete pages other than Home and draw vectors in code. For the external agent through Framer MCP, 16 of 17 capabilities were checked in a test, and 5 of those tests contradicted the earlier claims, 4 of them in the agent's favour. The Server API passed 4 of its 6 capabilities in tests, including slugs, field types, batches, previews and changed paths.

**SQ3 – Support for a recreation.** An external agent can turn a scraped Concrete site into styles, components and pages on a branch, and a Server API script can import the content into CMS collections with the original slugs (sections [6.5](#65-for-the-recreation) and [8](#8-recommendations)). Framer AI handles small corrections on selected layers. A designer prepares the foundation, reviews previews and releases the site.

**SQ4 – Limitations.** The firm limits are manual font upload, adding locales in the editor, missing localisation in Framer MCP, CMS field types that agents cannot change in place, no agent access to sync plugins, launch settings such as domains and billing, and the Server API's direct path to production from the main branch ([section 7](#7-limitations-and-mitigations)). Several limits recorded earlier did not hold: page paths, components, branch merging, page deletion and vector drawing in code worked through Framer MCP; the ten-image limit applies to one image-viewer call, not to a request; and Framer AI accepts attachments, creates branches, suggests slugs and rolls back its changes. One limitation remains not confirmed: whether Framer AI remembers earlier chats.

**SQ5 – Mitigations.** Most limits are covered by moving the step to another tool: scraped files for private content, Server API scripts for slugs and syncs, and files on disk for memory ([section 7](#7-limitations-and-mitigations)). The rest become fixed designer steps: font upload, language setup, merging, production publishing and launch settings. Working on a branch with screenshot and manual review protects the live site.

**Main research question.** External agents through Framer MCP can support most of the building work, the Server API supports content import and publishing, and Framer AI supports targeted fixes on the canvas. Their limitations are addressed by preparing the source data as files, defining the CMS structure before import, building the foundation before pages, and keeping a designer at fixed checkpoints for fonts, languages, review and release. All tests were single runs on test projects through Framer MCP and the Server API. The Framer CLI, Framer AI itself and production deployment were not tested, several Framer AI findings rest on the assumption that the harness docs apply to it, and the findings reflect Framer as of December 2026.

# 10 Expert validation

As a company expert, please assess the student's proficiency in each learning outcome below, based on the evidence presented in this document. Use the proficiency classifications listed below.

Proficiency classifications:

- Unsatisfactory
- Satisfactory
- Good
- Outstanding

**Earlier feedback (6 November 2026).** Kristie van den Biggelaar rated Analysis-S2 and Advise-S2 satisfactory, and Professional standard and Personal leadership unsatisfactory. She noted missing validation evidence and insufficient depth and demonstrated growth in the reflection. These ratings have not been reassessed after the later edits.

### Does this document prove achievement of the following learning outcomes?

#### Analysis-S2

Analyze software development processes and products in varied environments. Solve problems creatively using basic and advanced concepts independently.

**Rating:** [Fill in the proficiency classifications:]

#### Advise-S2

Advice for organizing processes and information for new software: adapt to changes, select from limited approaches, tailor solutions to constraints.

**Rating:** [Fill in the proficiency classifications:]

#### Professional standard

You use professional methods to set goals, involve stakeholders, conduct research, provide advice, make decisions, and deliver reports ethically and sustainably, both individually and in teams.

**Rating:** [Fill in the proficiency classifications:]

#### Personal leadership

You know your strengths and weaknesses in ICT and personal growth. You act according to your values to improve and learn continuously.

**Rating:** [Fill in the proficiency classifications:]

### What could be improved?

[Describe or summarize improvements on the current document]

# 11 Reflection

### Exploring the Framer API plugin

**What?** At first, my research question was: "Under what conditions can Framer AI recreate a Concrete CMS website as a high-quality, native Framer implementation?" During the research, I saw an opportunity to explore the capabilities of the Framer API plugin.

**So what?** In [47 - Reflection sprint 1](https://app.notion.com/p/47-Reflection-sprint-1-3f237aa43b758038b799ee9a3b65492b?pvs=21), I recorded that exploring the API drew time away from the capability report, which I did not finish within the planned timeframe. The API notes still identify possible uses, so it would be too broad to say that the exploration had no useful result.

**Now what?** As recorded in my Sprint 1 reflection, I intend to spend less time on work outside the question and to test findings more often. I still need to add an example of applying this approach and its result before I can claim that it led to growth. [Not recorded yet: an example of applying this approach and its result.]

### Planning the capability and limitation tables

**What?** At first, I wanted to add MoSCoW prioritisation to the capability and limitation tables.

**So what?** The report was restructured in version 0.2 and MoSCoW was removed. The previous explanation did not show why that decision followed from the research. [Not recorded yet: why MoSCoW was not useful for these tables, and what was learned from that decision.]

**Now what?** Before choosing a prioritisation method, I will state which decision it supports and review whether it still fits once the findings are available. I need to document a later example to show whether this changed my work.



# Appendix A: Sources

All links A3–A25 returned HTTP status 200 (the page loaded) on 03/12/2026. Links A1–A12 were also checked on 30/11/2026. Sources A26–A61 and A64–A65 were added in version 0.3 and accessed on 03/12/2026. Sources A66–A76 were added in version 0.4 and accessed on 03/12/2026. Sources A66–A72 are harness docs: Framer documents that the Framer MCP server serves to an agent inside a project session, with no public URL (section 4.3). Framer blog posts are marked "(blog)": they describe the product but do not specify it.

1. **A1** ICT Research Methods: DOT framework. HBO-i. https://ictresearchmethods.nl/dot-framework
2. **A2** ICT Research Methods: Task analysis. HBO-i. https://ictresearchmethods.nl/field/task-analysis
3. **A3** Framer for Developers. Framer. https://www.framer.com/developers
4. **A4** Framer Server API introduction. Framer. https://www.framer.com/developers/server-api-introduction
5. **A5** Framer Server API reference. Framer. https://www.framer.com/developers/server-api-reference
6. **A6** Framer Server API examples. Framer (GitHub). https://github.com/framer/server-api-examples
7. **A7** Framer: createFrameNode. Framer. https://www.framer.com/developers/reference/plugins-create-frame-node
8. **A8** Framer Code Link (README). Framer (GitHub). https://github.com/framer/plugins/blob/main/plugins/code-link/README.md
9. **A9** 31 - Task analysis. Internal project notes (Notion). https://app.notion.com/p/31-Task-analysis-3de37aa43b7580149761ea0191df4c24
10. **A10** API Experiment. Internal project notes (Notion). https://app.notion.com/p/API-Experiment-3f337aa43b7580c3b5cbf8f5a0b7a61f
11. **A11** Framer: ManagedCollection addItems. Framer. https://www.framer.com/developers/reference/plugins-managed-collection-add-items
12. **A12** Framer: Working with CMS Collections. Framer. https://www.framer.com/developers/cms
13. **A13** Framer Academy: Generate layouts and styles from a prompt in Framer. Framer. https://www.framer.com/academy/lessons/framer-agents-generation-layout-style
14. **A14** Framer Academy: Give one Component multiple states with the Agent. Framer. https://www.framer.com/academy/lessons/creating-components-and-instances-in-framer
15. **A15** Framer Help: How to use Agents. Framer. https://www.framer.com/help/articles/how-to-use-agents/
16. **A16** Framer: Plugin API Reference. Framer. https://www.framer.com/developers/reference
17. **A17** Framer: Working with Nodes. Framer. https://www.framer.com/developers/nodes
18. **A18** Framer Help: How to set up and use Framer Connectors. Framer. https://www.framer.com/help/articles/how-to-use-framer-connectors
19. **A19** Framer Academy: Review Agent changes safely with Branching. Framer. https://www.framer.com/academy/lessons/branching-explore-variations-safely
20. **A20** Framer Help: When to use External Agents with Framer. Framer. https://www.framer.com/help/articles/what-you-can-do-with-local-agents/
21. **A21** Framer Help: Use external agents with Framer. Framer. https://www.framer.com/help/articles/use-external-agents-with-framer/
22. **A22** Framer Academy: Connect Framer to External Agents. Framer. https://www.framer.com/academy/lessons/external-agents-with-framer
23. **A23** Framer: getManagedCollections. Framer. https://www.framer.com/developers/reference/plugins-get-managed-collections
24. **A24** Framer: setLocalizationData. Framer. https://www.framer.com/developers/reference/plugins-set-localization-data
25. **A25** Framer AI: AI agents to design, build, and manage websites. Framer, accessed 03/12/2026. https://www.framer.com/ai/
26. **A26** Building Agents for Framer (blog). Framer, accessed 03/12/2026. https://www.framer.com/blog/building-framer-agents/
27. **A27** Introducing Skills: Teach the Framer Agent to design more like you and your team (blog). Framer, accessed 03/12/2026. https://www.framer.com/blog/skills/
28. **A28** Introducing Framer 3.0 with Agents, Branching, and a new Community (blog). Framer, accessed 03/12/2026. https://www.framer.com/blog/framer-3/
29. **A29** Framer Help: What you can do with Framer MCP. Framer, accessed 03/12/2026. https://www.framer.com/help/articles/what-you-can-do-with-framer-mcp/
30. **A30** Framer Help: Getting started with Framer MCP. Framer, accessed 03/12/2026. https://www.framer.com/help/articles/getting-started-with-framer-mcp/
31. **A31** Framer MCP: Connect Claude, Codex, Cursor and more to Framer. Framer, accessed 03/12/2026. https://www.framer.com/mcp/
32. **A32** Framer External Agents (legacy): Connect local AI agents. Framer, accessed 03/12/2026. https://www.framer.com/agents/external/
33. **A33** Framer: Agents. Framer, accessed 03/12/2026. https://www.framer.com/agents/
34. **A34** Framer Analytics: Website analytics with AI agents. Framer, accessed 03/12/2026. https://www.framer.com/analytics
35. **A35** Framer Help: Framer Automations: Set Up AI Workflows for Your Site. Framer, accessed 03/12/2026. https://www.framer.com/help/articles/how-to-use-framer-automations/
36. **A36** Framer Help: How to add content to your CMS with Framer Agents. Framer, accessed 03/12/2026. https://www.framer.com/help/articles/how-to-add-content-to-your-cms-with-framer-agents/
37. **A37** Framer Help: Unlinking components. Framer, accessed 03/12/2026. https://www.framer.com/help/articles/unlink-components/
38. **A38** Framer Help: Adding custom fonts. Framer, accessed 03/12/2026. https://www.framer.com/help/articles/how-to-add-custom-fonts/
39. **A39** Framer Help: How to choose the right font license for Framer. Framer, accessed 03/12/2026. https://www.framer.com/help/articles/how-to-choose-the-right-font-license-for-framer/
40. **A40** Framer Developers: getFonts. Framer, accessed 03/12/2026. https://www.framer.com/developers/reference/plugins-get-fonts
41. **A41** Framer Developers: getSelection. Framer, accessed 03/12/2026. https://www.framer.com/developers/reference/plugins-get-selection
42. **A42** Framer Developers: Branch. Framer, accessed 03/12/2026. https://www.framer.com/developers/reference/plugins-branch
43. **A43** Framer Developers: publish. Framer, accessed 03/12/2026. https://www.framer.com/developers/reference/plugins-publish
44. **A44** Framer Developers: deploy. Framer, accessed 03/12/2026. https://www.framer.com/developers/reference/plugins-deploy
45. **A45** Framer Developers: addSVG. Framer, accessed 03/12/2026. https://www.framer.com/developers/reference/plugins-add-svg
46. **A46** Framer Developers: Changelog. Framer, accessed 03/12/2026. https://www.framer.com/developers/changelog
47. **A47** Framer Help: Choosing a model in the Framer Agent. Framer, accessed 03/12/2026. https://www.framer.com/help/articles/choosing-a-model-in-the-framer-agent/
48. **A48** Framer Developers: Server API Quick Start. Framer, accessed 03/12/2026. https://www.framer.com/developers/server-api-quick-start
49. **A49** Framer Developers: Server API FAQ. Framer, accessed 03/12/2026. https://www.framer.com/developers/server-api-faq
50. **A50** Framer Developers: WebPageNode path. Framer, accessed 03/12/2026. https://www.framer.com/developers/reference/plugins-web-page-node-path
51. **A51** Framer Developers: WebPageNode remove. Framer, accessed 03/12/2026. https://www.framer.com/developers/reference/plugins-web-page-node-remove
52. **A52** Framer Developers: createWebPage. Framer, accessed 03/12/2026. https://www.framer.com/developers/reference/plugins-create-web-page
53. **A53** Framer Developers: uploadImage. Framer, accessed 03/12/2026. https://www.framer.com/developers/reference/plugins-upload-image
54. **A54** Framer Help: Using pages. Framer, accessed 03/12/2026. https://www.framer.com/help/articles/how-to-use-pages/
55. **A55** Framer Help: Adding a new locale. Framer, accessed 03/12/2026. https://www.framer.com/help/articles/adding-a-new-locale/
56. **A56** Framer Help: How can I revert to a previous working version of my file. Framer, accessed 03/12/2026. https://www.framer.com/help/articles/how-can-i-revert-to-a-previous-working-version-of-my-file/
57. **A57** Framer Academy: Polish your pages with the Agent. Framer, accessed 03/12/2026. https://www.framer.com/academy/lessons/polish-your-page-with-agents
58. **A58** Framer: Collaboration with branches, reviews, and staging. Framer, accessed 03/12/2026. https://www.framer.com/collaborate/
59. **A59** Framer: Migrate a full site with an AI agent. Framer, accessed 03/12/2026. https://www.framer.com/guides/migrate-with-mcp-full-site/
60. **A60** Framer: What to expect from AI website migration. Framer, accessed 03/12/2026. https://www.framer.com/guides/migrate-with-mcp-what-to-expect/
61. **A61** Notion to Framer sync example (server-api-examples). Framer (GitHub), accessed 03/12/2026. https://github.com/framer/server-api-examples/tree/main/examples/notion-automations-sync
62. **A62** Test screenshots of the Framer MCP and Server API tests, 13 pages, tests of 01/12/2026. Internal test record. [screenshots.pdf](screenshots.pdf)
63. **A63** Framer feedback op MindTool-uitkomsten (meeting record, in Dutch). Internal meeting record (Notion). https://app.notion.com/p/42a37aa43b75806e89bae3c1d0e1110a
64. **A64** ICT Research Methods: Component test. HBO-i, accessed 03/12/2026. https://ictresearchmethods.nl/lab/component-test/
65. **A65** ICT Research Methods: Expert interview. HBO-i, accessed 03/12/2026. https://ictresearchmethods.nl/library/expert-interview/
66. **A66** README.md, sections "Capability Gate" and "Images" (harness docs, returned by `open_project`). Framer, served through the Framer MCP server, accessed 03/12/2026. No public URL.
67. **A67** Tool Guidance, references/tools/part-1.md (`view_image`, `exec`) (harness docs). Framer, Framer MCP `read_docs`, accessed 03/12/2026. No public URL.
68. **A68** Script Project APIs, references/script/project-apis/part-1.md and part-2.md (`api.images.search`, `api.store`, `api.load`) (harness docs). Framer, Framer MCP `read_docs`, accessed 03/12/2026. No public URL.
69. **A69** Script Tree API, references/script/tree-api/part-1.md (`remove`, `move`, `flattenComponentInstance`, `makeExternalComponentLocal`) (harness docs). Framer, Framer MCP `read_docs`, accessed 03/12/2026. No public URL.
70. **A70** Skill: cms, skills/cms/part-1.md, section "Changing Field Types" (harness docs). Framer, Framer MCP `read_docs`, accessed 03/12/2026. No public URL.
71. **A71** Skill: vectors, skills/vectors/part-1.md (harness docs). Framer, Framer MCP `read_docs`, accessed 03/12/2026. No public URL.
72. **A72** Skill: ask-me, skills/ask-me/part-1.md (harness docs). Framer, Framer MCP `read_docs`, accessed 03/12/2026. No public URL.
73. **A73** Framer Updates: Harness 2. Framer, accessed 03/12/2026. https://www.framer.com/updates/harness-2
74. **A74** Framer Updates: July Update 2026. Framer, accessed 03/12/2026. https://www.framer.com/updates/july-update-2026
75. **A75** Framer Updates: Automations, Connectors, and Slack Agent. Framer, accessed 03/12/2026. https://www.framer.com/updates/automations-connectors-slack
76. **A76** Framer Updates: Airtable plugin. Framer, accessed 03/12/2026. https://www.framer.com/updates/airtable-plugin. Secondary for this report: it shows that the Airtable sync is a plugin, not an Agent tool.

# Appendix B: Evidence tables

Each ID set appears in one table. The status labels are defined in section 4.2. The Description column holds the corrected claim. The Evidence column paraphrases the source or test and names its reference; short key phrases from a source appear in quotation marks. "Searched" lists the sources that were checked when nothing was found. Tests are single runs on a test project, listed in [Appendix D](#appendix-d-test-evidence-index). Tests up to [CLI-24](#appendix-d-test-evidence-index) and all API tests are recorded in screenshots.pdf [[A62]](#appendix-a-sources) and cited with a page number; tests [CLI-25](#appendix-d-test-evidence-index) to [CLI-37](#appendix-d-test-evidence-index) are recorded in the test log in [Appendix E](#appendix-e-test-log-3-december-2026). "Via harness docs" marks Framer AI evidence that rests on the documentation served by the Framer MCP server, which is assumed to apply to Framer AI (section 4.3).

| Status | Framer AI capabilities | Framer MCP comparison | Server API | Canvas | Framer AI limitations | External-agent limitations | Shared limitations | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Documented | 6 | 1 | 1 | 0 | 2 | 1 | 0 | 11 |
| Partly documented | 17 | 3 | 1 | 1 | 4 | 1 | 3 | 30 |
| Tested | 0 | 8 | 4 | 0 | 0 | 0 | 0 | 12 |
| Contradicted | 0 | 5 | 0 | 2 | 5 | 3 | 3 | 18 |
| Not confirmed | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 1 |
| **Total** | 23 | 17 | 6 | 3 | 12 | 5 | 6 | 72 |

## B.1 Framer AI capabilities (C)

Framer AI itself has no test results. Framer MCP tests cited below show what the shared harness does when an external agent calls it, not what Framer AI does with a prompt.

| ID | Capability | Description | Impact | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| C1 | Project reader | Framer AI can render its own output to an image on request and loads task-specific instructions. Screenshots of external websites, component-variant screenshots and a separate font-search tool are not documented. | Visual checks of its own work are possible; source-site screenshots need another tool. | Partly documented | Rendering to pixels on request and loading a detailed manual per task [[A26]](#appendix-a-sources). Fonts appear only as an example prompt [[A33]](#appendix-a-sources). |
| C2 | Scripting | For project-wide work, Framer AI queries and updates the layer tree with JavaScript snippets. Framer does not list which data areas the scripts cover. | Bulk edits across the project are possible; their reach is unclear. | Partly documented | Queries and updates the tree "with snippets of JavaScript" and sends a selection of the project, not all of it [[A26]](#appendix-a-sources). Token savings not documented. |
| C2.1 | Reading the layer tree | Framer AI reads the current canvas and can query the layer tree with scripts. The exact properties it reads are not documented. | The project structure can be inspected before edits. | Partly documented | Reads the current canvas [[A15]](#appendix-a-sources); scripts on the tree [[A26]](#appendix-a-sources). Node properties are documented for plugins only [[A17]](#appendix-a-sources). |
| C2.2 | Measuring layers | Framer AI receives layout rectangles for what it produces, so it can check placement. Measuring any layer on request is not documented. | Placement of new work can be checked. | Partly documented | Layout comes back as rectangles of where everything landed [[A26]](#appendix-a-sources). |
| C2.3 | Listing components | Framer AI reuses the project's existing components and styles when it builds pages. A list of components and icons is not documented. | Existing components are reused, which keeps the result consistent. | Partly documented | Uses components, styles, spacing and layouts to create pages [[A25]](#appendix-a-sources). Icons not documented. |
| C2.4 | Following design patterns | Framer AI follows the project's existing design system and styles when it generates work. An automatic extraction step is not documented. | New sections match existing styles. | Partly documented | Uses the project's existing design system [[A13]](#appendix-a-sources); example prompt replaces hardcoded colours with tokens [[A33]](#appendix-a-sources). |
| C2.5 | Analytics queries | Framer AI can query the site's built-in analytics, for example to summarise traffic or investigate a page. | Not needed for the recreation itself; useful after launch. | Documented | Ask the Agent to summarise traffic or compare performance [[A34]](#appendix-a-sources); it can query anything Framer tracks [[A26]](#appendix-a-sources). |
| C2.6 | Parsing attached files | Framer AI can read an attached CSV file and import it into the CMS. Other formats, such as JSON, are not documented. | Scraped content must be delivered as CSV for this route. | Partly documented | Attach the CSV; the agent maps columns to CMS fields [[A36]](#appendix-a-sources); tools to read CSVs [[A26]](#appendix-a-sources). JSON not documented. |
| C2.7 | Storing data between scripts | Within one chat, Framer AI can keep data between its scripts with `api.store` and `api.load`. The data does not carry over to a new session. | Intermediate results can be reused within one task, not across sessions. | Documented | Stores a value "for later scripts in this agent context" [[A68]](#appendix-a-sources) (via harness docs). Framer MCP loaded a stored value in a later script ([CLI-26](#appendix-d-test-evidence-index), [Appendix E](#appendix-e-test-log-3-december-2026)); the value was gone after a new session ([CLI-7](#appendix-d-test-evidence-index), p. 2). |
| C3 | Project editor | Framer AI can edit the canvas, components, CMS content, styles and SEO settings. Support for each page, link, form and redirect action is not documented one by one; page deletion is covered in L3. | Most building work is in reach; single actions need a check. | Partly documented | Agents see and edit canvas, components, CMS, styles, SEO settings and publishing [[A28]](#appendix-a-sources). Redirects only as an example prompt [[A33]](#appendix-a-sources). |
| C4 | Component from layer | Framer AI can turn a selected layer into a component and replace visually matching elements with instances across the site. | Repeated sections become one editable component. | Documented | Turn an existing layer into a Component and replace matching elements [[A14]](#appendix-a-sources). |
| C5 | Flatten instance | Framer AI can detach (flatten) a local component instance into editable layers. The tree API documents this under the editor label "Detach Instance". | Instances can be turned back into layers without a designer. | Documented | `flattenComponentInstance` replaces a local instance with editable canvas layers [[A69]](#appendix-a-sources) (via harness docs); "detached Components" listed in Agent summaries [[A74]](#appendix-a-sources); editor option [[A37]](#appendix-a-sources). Framer MCP turned an instance into a frame ([CLI-11](#appendix-d-test-evidence-index), p. 4). |
| C6 | Make library component local | Framer AI has a documented function to make a library (external) component local, for the selected instance or for all instances. It has no test result. | Library components can be made local by the agent; a designer decides whether all instances change. | Documented | `makeExternalComponentLocal`, editor label "Unlink" [[A69]](#appendix-a-sources) (via harness docs); editor option [[A37]](#appendix-a-sources). No library component was available for a test ([CLI-25](#appendix-d-test-evidence-index), [CLI-30](#appendix-d-test-evidence-index), [CLI-31](#appendix-d-test-evidence-index), [Appendix E](#appendix-e-test-log-3-december-2026)). |
| C7 | Coding assistant | Framer AI can create and change code components and overrides. Explaining code is not documented. | Interactions can be written as code. | Partly documented | Automations can change code components and overrides [[A35]](#appendix-a-sources); the agent can build a code component [[A25]](#appendix-a-sources). |
| C8 | Image search | Framer AI has a built-in stock-image search. Framer's docs do not name the provider; through Framer MCP all results came from Unsplash. | Placeholder images can be found by the agent; attribution rules are not documented. | Documented | `api.images.search` in the agent script API [[A68]](#appendix-a-sources) (via harness docs). 12 results, all from images.unsplash.com ([CLI-28](#appendix-d-test-evidence-index), [Appendix E](#appendix-e-test-log-3-december-2026)). |
| C9 | Image viewer | Framer AI can use attached images and renders of its own output as visual context. Comparing or sorting images is not documented. | Source screenshots can guide a section build. | Partly documented | Attached images serve as visual context [[A15]](#appendix-a-sources); render to pixels on request [[A26]](#appendix-a-sources). |
| C10 | Web fetch | Framer AI has tools to fetch other websites and parse data. Reading APIs and documentation is not stated separately. | Public parts of a Concrete site can be read directly. | Partly documented | Ships with tools to fetch other sites and parse data [[A26]](#appendix-a-sources); a live URL can serve as a reference [[A15]](#appendix-a-sources). |
| C11 | Clarification | Framer AI may ask for direction or offer options when a request is vague. A multiple-choice format is not documented. | Vague prompts lead to questions instead of guesses. | Partly documented | May ask for direction or float a few options [[A26]](#appendix-a-sources); include answers in the prompt [[A15]](#appendix-a-sources); the `ask-me` skill tells the agent to offer concrete options [[A72]](#appendix-a-sources) (via harness docs). |
| C12 | Branching | Framer AI creates a branch automatically when prompted from the main branch, and changes appear in the Changes panel. Whether it can merge is not documented. | Work stays off the live site by default. | Partly documented | Automatic branch from Main and the Changes panel [[A19]](#appendix-a-sources). Merging is described as the user's step [[A26]](#appendix-a-sources). |
| C13 | Publishing | Framer Automations can be allowed to publish the site. Publishing to staging or production by Framer AI on request is not documented. | Release stays a human step. | Partly documented | Automations can publish the site [[A35]](#appendix-a-sources); branch preview as a user action [[A19]](#appendix-a-sources). Main-branch publishing rules for plugins [[A43]](#appendix-a-sources). |
| C14 | Document reading | Framer AI accepts uploaded images, files and URLs as references. Supported formats and size limits are not documented. | A brief or source data can be attached. | Partly documented | Upload images, files or URLs as references [[A25]](#appendix-a-sources). |
| C15 | Context | Framer AI keeps context within one chat, and Framer recommends a new chat per task. Context size and memory across chats are not documented. | Long recreations need the context restated or stored. | Partly documented | Continue prompting in the same session [[A15]](#appendix-a-sources); start a new chat for each task [[A25]](#appendix-a-sources); several models available [[A47]](#appendix-a-sources). |
| C16 | Skills | Framer AI loads a skill when its description matches the task. Skills can be Framer's ready-made ones or a team's own instructions. | A project brief can be stored once as a skill. | Partly documented | Skills load when the description matches the task [[A27]](#appendix-a-sources); reusable instructions for agents [[A25]](#appendix-a-sources). |

## B.2 Framer MCP comparison (M)

Each M-row compares Framer MCP with the Framer AI capability of the same number (M1 with C1, and so on). M17 covers font libraries. All tests ran through Framer MCP; the Framer CLI was not tested.

| ID | Capability | Description | Impact | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| M1 | Project reader | Framer MCP offers a URL screenshot, which worked on a public page, and a node screenshot call, which failed on a node with no size. Font lookup by exact name works, font search was unavailable, and installed skill guides can be read. | The claim that screenshots only accept public URLs was wrong; font search was overstated. | Contradicted | Tests [CLI-23](#appendix-d-test-evidence-index) (p. 7), [CLI-12](#appendix-d-test-evidence-index) (p. 4), [CLI-24](#appendix-d-test-evidence-index) (p. 8), [CLI-8](#appendix-d-test-evidence-index) (p. 3). No Framer MCP page documents these tools. |
| M2 | Scripting and local files | Through Framer MCP the agent runs scripts against the project and reads local CSV and JSON files. A value saved with the built-in store did not survive a new session. | Scraped files can be read from disk; memory must live in files. | Tested | Tests [CLI-4](#appendix-d-test-evidence-index), [CLI-5](#appendix-d-test-evidence-index) (pp. 1–2), [CLI-6](#appendix-d-test-evidence-index), [CLI-7](#appendix-d-test-evidence-index) (p. 2). The agent can use files, scripts and APIs from its client [[A29]](#appendix-a-sources). |
| M3 | Project editor | Through Framer MCP the agent changed a page path and added a redirect. Localisation calls were unavailable, which matches Framer's note that Framer MCP lacks localisation at launch. Links, forms and styles were not tested. | Concrete addresses can be copied; languages cannot be set up. | Contradicted | Tests [CLI-9](#appendix-d-test-evidence-index) (p. 3), [CLI-12](#appendix-d-test-evidence-index) (p. 4), [CLI-16](#appendix-d-test-evidence-index), [CLI-17](#appendix-d-test-evidence-index) (p. 5). No localisation in Framer MCP at launch [[A29]](#appendix-a-sources); the Framer CLI can update translations [[A20]](#appendix-a-sources). |
| M4 | Component from layer | Through Framer MCP, a frame was turned into a component. Whether matching layers are replaced by instances was not tested. | Repeated sections can become components outside Framer AI. | Contradicted | Test [CLI-10](#appendix-d-test-evidence-index) (p. 3): a ComponentNode was returned. |
| M5 | Flatten instance | Through Framer MCP, an instance was turned back into a frame in one test. | Instances can be unlinked by the agent. | Tested | Test [CLI-11](#appendix-d-test-evidence-index) (p. 4). `flattenComponentInstance`, editor label "Detach Instance" [[A69]](#appendix-a-sources). |
| M6 | Make library component local | An external agent can make a library component local through Framer MCP. By default it does so for the selected instance only, and for all instances only when the user asks explicitly. Framer documents no "this instance or all instances?" question. It has no test result with a real library component. | Library components can be made local by the agent; a designer decides whether all instances change. | Documented | `makeExternalComponentLocal(node, { replaceAll })`, with `replaceAll` false unless the user explicitly requests all instances [[A69]](#appendix-a-sources). A built-in insert-panel component was refused, the project's own component resolved to a local module, and the workspace library was empty ([CLI-30](#appendix-d-test-evidence-index), [CLI-31](#appendix-d-test-evidence-index), [CLI-25](#appendix-d-test-evidence-index), [Appendix E](#appendix-e-test-log-3-december-2026)). |
| M7 | Coding assistant | Through Framer MCP the agent created an override file and a layer kept the assigned override when read back. Framer documents override assignment as unsupported for the Framer CLI. Runtime behaviour is untested. Git is a client feature. | Interactions can be wired by the agent, but need a preview check. | Tested | Tests [CLI-13](#appendix-d-test-evidence-index) (p. 4), [CLI-14](#appendix-d-test-evidence-index) (p. 5). External agents cannot assign overrides [[A21]](#appendix-a-sources); type checks in the Plugin API [[A16]](#appendix-a-sources). |
| M8 | Image search | Through Framer MCP an image search returned stock photos. The provider and attribution rules are not documented. | Placeholder images can be found by the agent. | Tested | Test [CLI-22](#appendix-d-test-evidence-index) (p. 7). `api.images.search` [[A68]](#appendix-a-sources); no Framer source names the provider. All 12 results of a second search came from Unsplash ([CLI-28](#appendix-d-test-evidence-index), [Appendix E](#appendix-e-test-log-3-december-2026)). |
| M9 | Image viewer | Framer MCP can show the agent project images and some public image URLs with `view_image`, at most 10 per call. Opening and comparing local images or screenshots depends on the AI client. | Comparing source screenshots with the result depends on the chosen client. | Tested | `view_image` takes URLs or project asset references, at most 10 per call [[A67]](#appendix-a-sources); local files need the client's own image tools or an upload [[A66]](#appendix-a-sources). A project image was returned ([CLI-36](#appendix-d-test-evidence-index)); a local path and two Unsplash URLs failed ([CLI-35](#appendix-d-test-evidence-index)); 11 images were rejected ([CLI-37](#appendix-d-test-evidence-index)) ([Appendix E](#appendix-e-test-log-3-december-2026)). |
| M10 | Web fetch | Through Framer MCP a public page was fetched with status 200. Web search and browser automation depend on the client. | Public source pages can be read. | Tested | Test [CLI-23](#appendix-d-test-evidence-index) (p. 7). Access depends on the client and its connected tools [[A29]](#appendix-a-sources). |
| M11 | Clarification | Framer MCP has no question or multiple-choice tool. Clarifying questions, with or without options, come from the AI client's chat, prompted by Framer's README and its `ask-me` skill. | Depends on the chosen client. | Tested | The Framer MCP tool list has no question tool ([CLI-25](#appendix-d-test-evidence-index), [Appendix E](#appendix-e-test-log-3-december-2026)). README: ask the user for clarification [[A66]](#appendix-a-sources); `ask-me` skill: provide concrete options [[A72]](#appendix-a-sources). |
| M12 | Branching | Through Framer MCP the agent created, inspected and merged a branch, and publishing from a branch updated only the branch preview. Renaming was not tested. | The full branch cycle is possible; the earlier "no merge" claim was wrong. | Contradicted | Tests [CLI-18](#appendix-d-test-evidence-index) to [CLI-21](#appendix-d-test-evidence-index) (pp. 6–7). Branch.merge exists [[A42]](#appendix-a-sources); review before merging [[A29]](#appendix-a-sources); branch publishing [[A43]](#appendix-a-sources). |
| M13 | Publishing | Through Framer MCP the agent published a branch preview without an approval prompt. Staging, production and promotion were not tested. | Previews are automatic; release needs a human checkpoint. | Partly documented | Test [CLI-20](#appendix-d-test-evidence-index) (p. 6). Publish yourself or ask the agent to publish [[A30]](#appendix-a-sources); deploy only when promoting on purpose [[A44]](#appendix-a-sources). |
| M14 | Document reading | Through Framer MCP the agent read local CSV and JSON files. A docs command and PDF reading are not documented or tested. | Briefs and data in text formats can be used. | Partly documented | Tests [CLI-4](#appendix-d-test-evidence-index), [CLI-5](#appendix-d-test-evidence-index) (pp. 1–2). Files, scripts, APIs and research from the client [[A29]](#appendix-a-sources). |
| M15 | Context | Through Framer MCP, script state lasted between scripts in one session but did not survive a new session, while notes in local files did. | The project brief must be a file. | Tested | Test [CLI-7](#appendix-d-test-evidence-index) (p. 2); [CLI-26](#appendix-d-test-evidence-index) ([Appendix E](#appendix-e-test-log-3-december-2026)). Storage limited to "this agent context" [[A68]](#appendix-a-sources). |
| M16 | Skills | The external agent can read installed skill files across sessions. Framer stores skills at project level, but creating them through Framer MCP is not documented or tested. | Reusable instructions are available to the agent. | Partly documented | Test [CLI-8](#appendix-d-test-evidence-index) (p. 3). Installed skills for the Framer CLI [[A21]](#appendix-a-sources); skills as a branch settings category [[A46]](#appendix-a-sources); skills stay with a project [[A27]](#appendix-a-sources); local code editing through Code Link [[A8]](#appendix-a-sources). |
| M17 | Font libraries | Through Framer MCP, fonts were found by exact name, but font search was unavailable. Custom-font access is not shown, and the Plugin API excludes custom fonts. | The client's own font cannot be confirmed through the agent. | Contradicted | Test [CLI-24](#appendix-d-test-evidence-index) (p. 8). Built-in fonts, Google Fonts and Fontshare [[A38]](#appendix-a-sources); custom fonts not available to plugins [[A40]](#appendix-a-sources). |

## B.3 Server API capabilities (S)

| ID | Capability | Method | Description | Impact | Status | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| S1 | Headless connection | `connect`, `disconnect` | A server script connects to one project with the project URL and a project-bound API key, without opening the editor. The connection stays open until it is closed. | Imports and releases can run unattended. | Documented | Long-lived connection [[A5]](#appendix-a-sources); update and publish from any server [[A4]](#appendix-a-sources); key from site settings [[A48]](#appendix-a-sources). All API tests needed a working connection. |
| S2 | Read CMS collections | `getManagedCollections` | Lists only the collections that the calling script created or controls. `getCollections` lists all collections. | A script sees only its own collections unless it uses `getCollections`. | Tested | Test [API-1](#appendix-d-test-evidence-index) (p. 8): empty list, then the new collection. Only collections of the calling plugin appear [[A23]](#appendix-a-sources); all collections [[A16]](#appendix-a-sources). |
| S3 | Write CMS items | `addItems` | Inserts or updates items by ID, with a required slug and field data. | Exact Concrete slugs can be kept, and imports can be repeated safely. | Tested | Tests [API-2](#appendix-d-test-evidence-index) to [API-4](#appendix-d-test-evidence-index) (p. 9), [API-6](#appendix-d-test-evidence-index) (p. 10). Upsert by ID, id and slug required [[A11]](#appendix-a-sources). |
| S4 | Publish a preview | `publish` | Creates a deployment and returns its ID. From a branch it updates only the branch preview; from the main branch it goes to staging when staging is on, otherwise straight to production. | A script on main can reach the live site. | Tested | Test [API-11](#appendix-d-test-evidence-index) (p. 12): branch deployment. Main-branch behaviour [[A43]](#appendix-a-sources). Production not tested. |
| S5 | Deploy | `deploy` | Points the project's custom domains at a published deployment. Without a custom domain it does nothing. Not tested. | Can point live domains at branch content. | Partly documented | Promote a published link [[A5]](#appendix-a-sources); custom-domain condition and branch deployments [[A44]](#appendix-a-sources). |
| S6 | Track changes | `getChangedPaths` | Returns the page paths added, removed or modified since the last published version. It reports pages, not layer edits. | Helps target a review; does not prove other pages are unchanged. | Tested | Test [API-12](#appendix-d-test-evidence-index) (p. 12): added paths listed, rename not listed. Return type in [[A5]](#appendix-a-sources); used before publishing in [[A6]](#appendix-a-sources). |

## B.4 Canvas work (E)

| ID | Limitation | Description | Impact | Mitigation | Status | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| E1 | Live canvas and selection | Framer AI reads the current canvas and uses selected layers as context. Whether an external agent through Framer MCP can read the editor selection is not documented or tested. | Targeted fixes are easier in Framer AI. | Name the layer, page or screenshot in the request to an external agent. | Contradicted | Reads the current canvas [[A15]](#appendix-a-sources); select layers as context [[A25]](#appendix-a-sources); agent works with the editor closed [[A30]](#appendix-a-sources); selection for plugins only [[A41]](#appendix-a-sources). Test [CLI-2](#appendix-d-test-evidence-index) (p. 1): layer found by name. |
| E2 | Hands-on drawing | Both agents can draw vector shapes and move layers through code. Neither draws by hand with the mouse or the pen tool. | Icons and simple shapes can be drawn by an agent; freehand drawing by eye stays with a designer. | Let the agent draw simple vectors or import source vectors as SVG; leave freehand drawing to a designer. | Contradicted | `vectors` skill: draw icons, logos and simple illustrations as native vectors [[A71]](#appendix-a-sources) (via harness docs for Framer AI); `move` in the tree API [[A69]](#appendix-a-sources); vector node classes [[A46]](#appendix-a-sources); addSVG [[A45]](#appendix-a-sources). A triangle was drawn and read back as SVG ([CLI-32](#appendix-d-test-evidence-index)); layers were reordered ([CLI-33](#appendix-d-test-evidence-index)) ([Appendix E](#appendix-e-test-log-3-december-2026)). |
| E3 | Platform administration | External agents cannot change project names, domains, account settings or billing. Framer AI can change some project settings. Plans, team members, permissions, integrations and plugins are not documented for either tool. | Launch settings stay with a person. | Launch checklist for a designer or the project owner (section 7.7). | Partly documented | Names and domains unsupported [[A21]](#appendix-a-sources); no account settings or billing [[A32]](#appendix-a-sources); supported project settings only [[A31]](#appendix-a-sources); Automations edit settings [[A35]](#appendix-a-sources). |

## B.5 Framer AI limitations (L)

Framer AI itself has no test results. Tests named in the Mitigation and Evidence columns concern the mitigation route or the shared harness called through Framer MCP.

| ID | Limitation | Description | Impact | Mitigation | Status | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| L1 | File uploads | Framer AI accepts files attached to a prompt (images, CSV and other files). No file-size or count limit and no bulk upload of an asset folder is documented. | Large asset sets are slow to attach one by one. | Use an external agent with supplied files, or a script with `uploadImage`. | Contradicted | Upload images, files or URLs [[A25]](#appendix-a-sources); attach the CSV [[A36]](#appendix-a-sources); external agent with uploaded assets [[A22]](#appendix-a-sources); uploadImage [[A53]](#appendix-a-sources). |
| L2 | Font uploads | Font files are uploaded by a person in the editor. No source documents font upload by Framer AI. | The client's typography is missing until a designer uploads it. | A designer uploads the licensed font once. Framer advises WOFF or WOFF2; the expert advised TTF; check with the designer. | Partly documented | Manual upload steps [[A38]](#appendix-a-sources); WOFF/WOFF2 advice [[A39]](#appendix-a-sources); custom fonts left to a person [[A59]](#appendix-a-sources); custom fonts not available to plugins [[A40]](#appendix-a-sources); manual TTF upload (expert interview); test [CLI-24](#appendix-d-test-evidence-index) (p. 8). |
| L3 | Page deletion | Framer AI can delete pages other than the Home page through its tree API. The Home page cannot be deleted. Framer AI itself has not been prompted to delete a page. | Clean-up can be done by the agent; a wrong deletion is hard to reverse. | The agent lists the pages to remove, a designer approves the list, and the deletion happens on a branch. | Contradicted | `tree.remove` removes a node and its descendants [[A69]](#appendix-a-sources) (via harness docs); Home page cannot be deleted [[A54]](#appendix-a-sources); WebPageNode remove [[A51]](#appendix-a-sources). Framer MCP deleted a page ([CLI-27](#appendix-d-test-evidence-index), [Appendix E](#appendix-e-test-log-3-december-2026)). |
| L4 | Branch control | Framer AI creates a branch automatically when prompted from the main branch. Switching or merging on request is not documented. | A person or external agent handles switching and merging. | Create or switch branches in the editor or through an external agent; a designer merges. | Contradicted | Automatic branch [[A19]](#appendix-a-sources); agents work in branches [[A58]](#appendix-a-sources); second tab needed across branches [[A26]](#appendix-a-sources). Test [CLI-18](#appendix-d-test-evidence-index) (p. 6). |
| L5 | Memory across chats | Framer does not document whether a new Framer AI chat remembers earlier chats, and it recommends a new chat per task. The agent's script storage lasts only for one agent context and does not survive a new session. | Context must be restated in long recreations. | Store the brief as a skill or attach a brief file; for external agents keep it in files. | Not confirmed | Same-session prompting [[A15]](#appendix-a-sources); new chat per task [[A25]](#appendix-a-sources); skills [[A27]](#appendix-a-sources); storage for "this agent context" [[A68]](#appendix-a-sources). Test [CLI-7](#appendix-d-test-evidence-index) (p. 2). Searched: [[A15]](#appendix-a-sources), [[A47]](#appendix-a-sources), [[A25]](#appendix-a-sources), [[A33]](#appendix-a-sources), [[A26]](#appendix-a-sources), [[A29]](#appendix-a-sources), [[A73]](#appendix-a-sources). |
| L6 | CMS field types | Framer AI cannot change a CMS field type in place. It adds a replacement field, copies the values, updates the bindings and removes the original. When the user asks for the change explicitly, it needs no extra approval. Collections managed by a plugin or script can change type in place. | A late type change touches every binding and adds risk. | Define field types from the Concrete data before import; change types in place through the Server API for script-managed collections. | Documented | "Changing Field Types": replacement field, transfer of values, binding updates, and no extra confirmation when the user asks explicitly [[A70]](#appendix-a-sources) (via harness docs). In-place change rejected, value kept ([CLI-34](#appendix-d-test-evidence-index), [Appendix E](#appendix-e-test-log-3-december-2026)). Agent sets up fields with a type [[A36]](#appendix-a-sources); type change keeps the ID for plugins [[A12]](#appendix-a-sources); test [API-5](#appendix-d-test-evidence-index) (p. 10). |
| L7 | Slugs | Framer writes that Framer AI can suggest slugs and set up redirects for old slugs. Whether it sets an exact given slug was not tested. | Old Concrete addresses may break without exact slugs. | Import items through a Server API script with explicit slugs; use an ordinary collection for designer-editable items; add redirects. | Contradicted | Suggests slugs and redirects for old slugs [[A26]](#appendix-a-sources); slug field in a sample prompt [[A33]](#appendix-a-sources); managed items are plugin-only [[A12]](#appendix-a-sources); CSV importer example [[A6]](#appendix-a-sources). Tests [API-2](#appendix-d-test-evidence-index), [API-4](#appendix-d-test-evidence-index) (p. 9). |
| L8 | CMS sync plugins | No documented agent function opens or runs a plugin, so Framer AI cannot run CMS sync plugins. It reaches Notion through a connector, not Airtable, and offers no ongoing sync. | Ongoing sync from Concrete needs a plugin run by a person or a Server API script. | A Server API sync script, following Framer's Notion example; no test result for Concrete yet. | Documented | No plugin function in the agent script API [[A68]](#appendix-a-sources) (via harness docs); connectors for Slack, Notion and Ahrefs [[A75]](#appendix-a-sources), connector list [[A18]](#appendix-a-sources); Airtable sync is a plugin [[A76]](#appendix-a-sources); Notion sync as a Server API use case [[A4]](#appendix-a-sources); example [[A61]](#appendix-a-sources). Test [API-6](#appendix-d-test-evidence-index) (p. 10). |
| L9 | Web access | Framer AI can fetch public sites and parse data, and reaches private services only through authorised connectors. Pages behind a login may be missed. Limits for binary files are not documented. | Private Concrete content cannot be read directly. | Scrape the site beforehand and attach or supply the result as JSON or CSV; or use an external agent with local tools. | Partly documented | Fetch other sites [[A26]](#appendix-a-sources); access depends on authorisation [[A18]](#appendix-a-sources); may miss pages behind a login [[A60]](#appendix-a-sources); local scripts and tools [[A20]](#appendix-a-sources). Test [CLI-23](#appendix-d-test-evidence-index) (p. 7). |
| L10 | Large jobs | Framer gives no time or size limits. It recommends one section at a time, and Server API writes are not transactional. | A large job can stop half-way. | Work per page or collection, check each batch, make imports repeatable with stable IDs. | Partly documented | One section instead of a whole page [[A15]](#appendix-a-sources); not transactional [[A49]](#appendix-a-sources). Tests [API-6](#appendix-d-test-evidence-index) (p. 10), [API-13](#appendix-d-test-evidence-index) (p. 13). |
| L11 | Approval | Framer AI does not publish on its own. No source documents approval prompts for merges or dependent deletions, and connector actions run without approval each time. | No built-in safety net for merges and deletions. | A fixed review step: branch review, merge, publish. Limit connectors, since single connector tools cannot be selected. | Partly documented | Publishing remains a separate action [[A57]](#appendix-a-sources); connector actions without approval, no per-tool selection [[A18]](#appendix-a-sources). Test [CLI-20](#appendix-d-test-evidence-index) (p. 6). |
| L12 | Images per request | The limit of ten applies to one call of `view_image`, the agent's image viewer, and the agent can make several calls. No limit on images per request or per attachment is documented. | None for the recreation; large image sets are inspected in batches. | Let the agent inspect images in batches of ten. | Contradicted | At most 10 URLs per call, batch when necessary [[A67]](#appendix-a-sources) (via harness docs for Framer AI). 11 URLs rejected ([CLI-37](#appendix-d-test-evidence-index)); an image search returned 12 results in one call ([CLI-28](#appendix-d-test-evidence-index)) ([Appendix E](#appendix-e-test-log-3-december-2026)). Searched for a per-request limit: [[A15]](#appendix-a-sources), [[A25]](#appendix-a-sources), [[A33]](#appendix-a-sources), the Framer help article on AI credits and Agent pricing, [[A26]](#appendix-a-sources). |

## B.6 External-agent limitations (CL)

| ID | Limitation | Description | Impact | Mitigation | Status | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| CL1 | Page paths | Framer MCP changed a page path in one test. No source documents a page-path restriction for external agents. | The Concrete address structure can be copied. | Set paths when creating pages, or change them later; add redirects from old addresses. | Contradicted | Test [CLI-9](#appendix-d-test-evidence-index) (p. 3). Path as a page property [[A50]](#appendix-a-sources); page created at a path [[A52]](#appendix-a-sources); redirect mappings [[A20]](#appendix-a-sources). |
| CL2 | Component from layer | Framer MCP turned a frame into a component in one test. Replacing matching layers with instances across the site is documented only for Framer AI. | Components can be made outside the editor. | Use the agent for the conversion and check instances with screenshots; complex breakpoint layers stay with Framer AI or a designer. | Contradicted | Tests [CLI-6](#appendix-d-test-evidence-index) (p. 2), [CLI-10](#appendix-d-test-evidence-index) (p. 3). Instance replacement by the Agent [[A14]](#appendix-a-sources). |
| CL3 | Override assignment | Framer documents that the Framer CLI cannot assign overrides to layers. Framer MCP kept an override assignment in one test; runtime behaviour was not checked. | Interactions may not run on the right layer. | Write the override with the agent, check it in a preview and attach it in the editor if it does not run. | Documented | Cannot assign overrides to nodes, for the Framer CLI [[A21]](#appendix-a-sources). Tests [CLI-13](#appendix-d-test-evidence-index) (p. 4), [CLI-14](#appendix-d-test-evidence-index) (p. 5) conflict for Framer MCP. |
| CL4 | Branch merge | The Plugin API documents a branch merge, and Framer MCP merged a branch in a test. Publishing from a branch updates only the branch preview. | Branch work can reach main without leaving the agent. | Let the agent list changes and merge only after a designer's review; publish from main as a separate step. | Contradicted | Branch methods include merging [[A46]](#appendix-a-sources); Branch.merge [[A42]](#appendix-a-sources); branch publishing [[A43]](#appendix-a-sources). Tests [CLI-20](#appendix-d-test-evidence-index) (p. 6), [CLI-21](#appendix-d-test-evidence-index) (p. 7). |
| CL5 | Editor selection | External agents do not get the editor's canvas context. Whether they can read the live selection is not documented or tested. | Small targeted fixes need a layer name. | Point the agent to a layer name, node ID, page path or screenshot. | Partly documented | getSelection for plugins [[A41]](#appendix-a-sources); works with the editor closed [[A30]](#appendix-a-sources); no canvas context for local agents [[A26]](#appendix-a-sources). Test [CLI-2](#appendix-d-test-evidence-index) (p. 1). |

## B.7 Shared limitations (SL)

| ID | Limitation | Description | Impact | Mitigation | Status | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| SL1 | Live canvas view | Both tools read the project as structured data and see rendered pixels only when a screenshot is requested. Framer AI also gets selection and canvas context, which external agents do not. | Visual polish needs extra review. | Compare screenshots per section, and check interactions by hand in a preview. | Partly documented | Reads the current canvas [[A15]](#appendix-a-sources); rectangles, renders on request, no canvas context for local agents [[A26]](#appendix-a-sources); screenshots cannot prove interactions [[A60]](#appendix-a-sources). Tests [CLI-23](#appendix-d-test-evidence-index) (p. 7), [CLI-12](#appendix-d-test-evidence-index) (p. 4). |
| SL2 | Hands-on drawing | Both agents can draw vector shapes and move layers through code; neither draws by hand. Same finding as E2. | Freehand drawing by eye stays with a designer. | Let the agent draw simple vectors or import source vectors as SVG; leave freehand drawing to a designer. | Contradicted | `vectors` skill [[A71]](#appendix-a-sources) (via harness docs for Framer AI); `move` [[A69]](#appendix-a-sources); vector node classes [[A46]](#appendix-a-sources); addSVG [[A45]](#appendix-a-sources). [CLI-32](#appendix-d-test-evidence-index), [CLI-33](#appendix-d-test-evidence-index) ([Appendix E](#appendix-e-test-log-3-december-2026)). |
| SL3 | Platform administration | External agents cannot change project names, domains, account settings or billing. Forms, integrations, tracking, consent tools and domains are follow-up tasks after a rebuild. The rest of the list and Framer AI's limits are not documented. | Launch tasks stay with a person. | A launch checklist owned by a designer or the project owner. | Partly documented | [[A21]](#appendix-a-sources); [[A32]](#appendix-a-sources); follow-up tasks [[A60]](#appendix-a-sources); supported project settings only [[A31]](#appendix-a-sources); finish account setup by hand [[A59]](#appendix-a-sources). |
| SL4 | Localisation | Locales are added in the editor. The Framer CLI can update translations in existing locales; Framer MCP cannot (documentation and tests agree). Framer AI is not documented. | Multilingual sites cannot be recreated fully automatically through Framer MCP. | A designer adds locales; translate with the Framer CLI or AI Translation; do not use Framer MCP for translations. | Contradicted | Framer CLI translations [[A20]](#appendix-a-sources); no localisation in Framer MCP at launch [[A29]](#appendix-a-sources); Add Locale and AI Translation [[A55]](#appendix-a-sources); plugin translation function [[A24]](#appendix-a-sources). Tests [CLI-16](#appendix-d-test-evidence-index), [CLI-17](#appendix-d-test-evidence-index) (p. 5). |
| SL5 | Undo | Framer AI can roll back its changes per message, and Framer CLI changes happen on a branch. No source says whether an external agent can call the editor's undo. Version history is view-only. | Mistakes can be undone, but not by restoring a whole project. | Work on a branch that can be discarded; save layer and CMS data to files before bulk edits. | Contradicted | Rollback on every message [[A26]](#appendix-a-sources); changes on a branch [[A32]](#appendix-a-sources); earlier versions view-only, elements can be copied [[A56]](#appendix-a-sources). |
| SL6 | Context window | Framer sends a selection of the project to the model, and context size affects credit use. Window sizes are not documented. | Large projects lose details without staged work. | Work per page or section, start a new chat per task, keep knowledge in skills or files. | Partly documented | Smart selection of the project [[A26]](#appendix-a-sources); credit use depends on context [[A47]](#appendix-a-sources). Test [CLI-8](#appendix-d-test-evidence-index) (p. 3). |

# Appendix C: Expert feedback summary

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

# Appendix D: Test evidence index

The tests in the first table ran once on 01/12/2026 on test projects: the external-agent tests through Framer MCP and the Server API tests through a Server API script. Test IDs CLI-1, CLI-3, CLI-15 and API-10 have no record in screenshots.pdf [[A62]](#appendix-a-sources). The tests in the second table ran once on 03/12/2026 through Framer MCP and are recorded in [Appendix E](#appendix-e-test-log-3-december-2026).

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
| CLI-25 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | List the tools, skills, components and workspace library | No question tool; `ask-me` and `vectors` skills present; no external components; workspace library empty | [Appendix E](#appendix-e-test-log-3-december-2026) |
| CLI-26 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | Store a value and load it in a later script | Value loaded unchanged | [Appendix E](#appendix-e-test-log-3-december-2026) |
| CLI-27 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | Create and delete a page | Page removed; only "/" left | [Appendix E](#appendix-e-test-log-3-december-2026) |
| CLI-28 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | Search 12 stock images | 12 results, all from images.unsplash.com | [Appendix E](#appendix-e-test-log-3-december-2026) |
| CLI-29 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | Add a built-in insert-panel component | Component added; not listed as external | [Appendix E](#appendix-e-test-log-3-december-2026) |
| CLI-30 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | Make that component local | Refused: "This component cannot be made local." | [Appendix E](#appendix-e-test-log-3-december-2026) |
| CLI-31 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | Link an instance of the project's own component by URL | Resolved to a local module; no external instance | [Appendix E](#appendix-e-test-log-3-december-2026) |
| CLI-32 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | Draw a vector triangle | Read back as SVG | [Appendix E](#appendix-e-test-log-3-december-2026) |
| CLI-33 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | Move a layer to the first position | Layer order changed | [Appendix E](#appendix-e-test-log-3-december-2026) |
| CLI-34 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | Change a CMS field type in place | Rejected; field and value unchanged | [Appendix E](#appendix-e-test-log-3-december-2026) |
| CLI-35 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | View a local file and public image URLs | Local file not read; two Unsplash URLs failed | [Appendix E](#appendix-e-test-log-3-december-2026) |
| CLI-36 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | View a project image | Image returned to the agent | [Appendix E](#appendix-e-test-log-3-december-2026) |
| CLI-37 | 03/12/2026 | Capability tests 03-12-2026 | Framer MCP | View 11 images in one call | Rejected: at most 10 per call | [Appendix E](#appendix-e-test-log-3-december-2026) |

# Appendix E: Test log, 3 December 2026

All tests ran once on 03/12/2026 in the disposable project "Capability tests 03-12-2026", on the main branch, in one Framer MCP session. They ran through Framer MCP, not Framer AI (section 4.3). The test IDs continue the CLI numbering of [Appendix D](#appendix-d-test-evidence-index). Nothing was published or deployed, and no Framer screenshots were taken. An attempt to open Framer AI for the same project in a browser stopped at the Framer login page, so Framer AI was not prompted.

**CLI-25: Environment probe (M6, M11)**
- Call: `api.getCapabilities()`, `api.skills.list()`, `api.components.list()`, `api.workspace.components.list()` and the list of API keys.
- Result: publishing, editing, connectors, code files, search and enrichment were all enabled. There were 17 skills, among them `ask-me` and `vectors`. The project had no external components and 49 built-in insert-panel components; the workspace library was empty. The Framer MCP tools were list_workspaces, list_projects, create_project, open_project, exec, read_docs, view_image, create_upload_url and submit_feedback; none of them asks the user a question or offers choices. Two undocumented API areas (`ui` and `connectors`) were listed but not called, because the README allows only documented APIs.
- Outcome: no library component was available for M6; Framer MCP has no question tool (M11).

**CLI-26: Store data between scripts (C2.7)**
- Call: `api.store("cli26-probe", { written: "2026-12-03", n: 42 })`, then `api.load("cli26-probe")` in a separate `exec` call in the same session.
- Result: `{"written":"2026-12-03","n":42}`.
- Outcome: a stored value is available to a later script in the same session. CLI-7 (screenshots.pdf p. 2) covers a new session, where the value was gone.

**CLI-27: Delete a page (L3)**
- Call: insert a page with path `/delete-probe`, remove it with `api.tree.remove`, read the sitemap.
- Result: before removal the pages were "/" and "/delete-probe"; after removal only "/". Reading the removed page returned `null`.
- Outcome: a page can be deleted through the tree API.

**CLI-28: Stock-image search (C8, L12)**
- Call: `api.images.search({ query: "red ceramic cup", count: 12 })`.
- Result: 12 results, all hosted on images.unsplash.com with Unsplash photo IDs.
- Outcome: the search works, its results come from Unsplash, and one call returned more than 10 images.

**CLI-29: Add a built-in insert-panel component (M6)**
- Call: `api.tree.installComponent` for the built-in "Download" component, then two instances.
- Result: the component and both instances were added. The component list still showed no external components.
- Outcome: the component was added, but it does not count as an external (library) component.

**CLI-30: Make an external component local (M6, C6)**
- Call: `api.tree.makeExternalComponentLocal` on one "Download" instance, with `replaceAll: false`.
- Result: error "This component cannot be made local." Both instances were unchanged.
- Outcome: not a valid test of M6, because built-in insert-panel components are not library components.

**CLI-31: Linked instance of the project's own component (M6)**
- Call: create the component "M6 Probe Card", read its share URL (the first attempt failed with "not saved yet", the retry worked), look the URL up as a module and insert two instances.
- Result: the URL resolved to a local module, so both instances were local.
- Outcome: an external instance cannot be made inside a single project. M6 needs a second project or a workspace library item.

**CLI-32: Draw a vector shape (E2, SL2)**
- Call: insert a 48 × 48 vector container "E2 Triangle Vector" with a red triangle path, then read it back with `api.tree.toSVG` in a second `exec` call. The read-back in the first call failed because the new node was not yet available.
- Result: an SVG with the triangle path and the red fill.
- Outcome: the agent can draw vectors in code.

**CLI-33: Move a layer (E2, SL2)**
- Call: `api.tree.move` to place one instance first in its parent frame.
- Result: the layer order changed as requested.
- Outcome: layers can be moved in code. This is not a mouse drag.

**CLI-34: Change a CMS field type in place (L6)**
- Call: create the collection "L6 Probe" with a text field "Note" and one item (Note = "12"), then patch the field type to number.
- Result: rejected with "Existing variable types cannot be changed." The field was still text, with the same ID and the value "12".
- Outcome: a direct type change is rejected. The documented route is to add a replacement field, copy the values and remove the original [[A70]](#appendix-a-sources).

**CLI-35: View a local file and public image URLs (M9)**
- Call: `view_image` with an Unsplash URL, then with a second Unsplash URL, a local file path and a Wikimedia PNG URL.
- Result: both Unsplash URLs returned "URL did not resolve to an image." The local path was rewritten to an invalid web address and not read. The Wikimedia URL was accepted, but no image reached the agent.
- Outcome: Framer MCP cannot open local files, and some public URLs fail.

**CLI-36: View a project image (M9)**
- Call: turn an image URL into a project asset reference with `api.tree.assetReference`, then pass it to `view_image`.
- Result: the image was returned to the agent from framerusercontent.com.
- Outcome: the image viewer works on project images.

**CLI-37: View 11 images in one call (L12, M9)**
- Call: `view_image` with 11 URLs.
- Result: rejected with "Too big: expected array to have <=10 items".
- Outcome: the limit of 10 applies per `view_image` call.

Objects left in the test project: the page "/" with the frame "M6 test wrap" (two "Download" instances, two "M6 Probe Card" instances and the triangle vector), the component "M6 Probe Card", the collection "L6 Probe" and one uploaded image.
