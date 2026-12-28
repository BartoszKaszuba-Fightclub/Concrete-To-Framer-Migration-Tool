# Capture-to-Framer pipeline — Software design

Owner: Bartosz Kaszuba
Last edited time: 17 november 2026 09:48

*Software architecture and capture data design for the Capture-to-Framer POC. Evidence for Design-S2.*

| Document details | Value |
| --- | --- |
| Project | AI-assisted website migration to Framer |
| Author | Bartosz Kaszuba |
| Contributor(s) | Claude (editing support) |
| Date | 2026-10-28 |
| Version | 0.2 |
| Status | Draft — design review, expert feedback and reflection pending |
| Intended audience | Developers, designers and assessors |

## Version control

| Version | Author | Contributor | Date | Change |
| --- | --- | --- | --- | --- |
| 0.1 | Bartosz Kaszuba | - | 2026-10-28 | Moved the architecture diagrams and capture data design from implementation version 0.7. Added requirements traceability, design rationale, integration boundaries and a Design-S2 evidence map. Diagram version 1 retained. |
| 0.2 | Bartosz Kaszuba | Claude (editing support) | 2026-12-04 | Assessment review: rewrote the introduction, extended the background with project, goal and requirement, added the research question and subquestions, wrote the design decisions as choices, collected all assumptions in 4.5, linked recommendations to assumptions, added a reference list (appendix A), fixed section references and spelling. |

## Table of contents

## 1. Introduction

**Purpose:** The gap analysis and the capability and limitation inventory of Framer showed that a new tool is needed to migrate websites from Concrete CMS to Framer. This document explains how that tool is designed in the proof of concept (POC): its software architecture, its capture data design, the reasons behind its main choices and the limits of its integration and handoff. It supports the decision on what must change before the tool can be handed over, and it is evidence for the learning outcome Design-S2.

**Contents:** Chapter 2 gives the background, scope, requirement and research questions. Chapter 3 explains the methods. Chapter 4 presents the architecture, the design decisions (SQ2, SQ3) and the assumptions behind them. Chapter 5 covers incorporation after delivery (SQ4). Chapter 6 gives recommendations and chapter 7 answers the research questions. Expert feedback and reflection follow in chapters 8 and 9. Appendix A lists the references.

**Related documents:** Gap analysis; Capability and limitation inventory of Framer; Capture-to-Framer pipeline — Implementation — Iteration 1 [1]; Capture-to-Framer pipeline — Experimental evaluation [2].

## 2. Background

### 2.1 Organisation and problem

Fightclub is an agency that builds websites for clients with different CMS technologies. Some older clients still use Concrete CMS, which is outdated. This leads to security vulnerabilities, extra costs and a poor development experience.

### 2.2 Project and goal

The project builds a POC (proof of concept) of a migration tool. The tool captures a public Concrete page and rebuilds it in Framer as reusable styles and components. This document designs that tool. The design succeeds when it meets the requirement in 2.4, connects the live website, Cursor and Framer, and can be taken over by another developer or designer after delivery (chapter 5).

### 2.3 Scope

**In scope:** One public page, viewed while logged out; developer-confirmed capture widths; static visual reconstruction; capture files and section digests; reusable Framer styles and components. The recorded example is `https://yellowhive.com/nl`, captured at 390, 768, 992, 1200 and 1500 px.

**Out of scope:** CMS migration, multiple pages, functional forms, SEO, accessibility migration and interaction states such as open menus or advanced carousel slides. The capture may retain reference data outside the rebuild scope. Empty CMS or Framer-code folders do not show implemented functionality.

### 2.4 Requirement

US 5 (user story 5) describes a designer who needs reusable styles and components. It requires content and visual values from the captured page to map to reusable Framer components and styles.

### 2.5 Research question

**Main question:** How is the Capture-to-Framer POC designed to turn a captured public page into reusable Framer styles and components, and how can the design be improved?

| # | Subquestion | Answered in |
| --- | --- | --- |
| SQ1 | Which requirements and constraints shape the design? | 2.3, 2.4 |
| SQ2 | Which parts does the tool have, what is each part responsible for, and how do they connect to the live website, Cursor and Framer? | 4.1–4.3 |
| SQ3 | How is the captured data structured so the agent can rebuild the page? | 4.3–4.4 |
| SQ4 | How does the design deal with uncertainty, and what is still needed before another person can take it over? | 4.5, 5, 6 |

## 3. Methodology

The approach follows the DOT framework [3].

| Strategy | Method | Subquestions | Application |
| --- | --- | --- | --- |
| Field | Document analysis [4] | SQ1, SQ3, SQ4 | Analyse the implementation record [1] and the evaluation [2] to identify boundaries, data needs and gaps. |
| Workshop | IT architecture sketching [5] | SQ2, SQ3 | Draw the architecture of the POC in four C4 diagrams and describe the responsibilities and data boundaries (chapter 4). |
| Workshop | Prototyping [6] | SQ2, SQ4 | Use the POC to separate implemented interfaces from planned handoff outputs. The run and demo are in the implementation document [1]. |

## 4. Architecture design

*The structure of the migration tool in this POC, modelled with the C4 model (diagrams version 1). This chapter answers SQ2 and, in 4.3–4.4, SQ3. Section 4.5 lists the assumptions behind all four diagrams.*

Section and step references in the tables of this chapter refer to chapter 4 of the implementation document [1].

The C4 model describes software at different levels of zoom [7]. The context diagram shows the system and the people and systems around it. The container diagram shows the main parts of the system. The component diagrams show what is inside each part.

### 4.1 System context

```mermaid
%%{init: {"c4": {"c4ShapeMargin": 120, "c4ShapePadding": 30, "diagramMarginX": 60, "diagramMarginY": 60}}}%%
C4Context
  title System Context - Capture-to-Framer POC (version 1)
  Person(designer, "Designer", "Runs and reviews the migration")
  System_Ext(cursor, "Cursor", "IDE and AI agent that runs skills and scripts")
  System(tool, "Migration tool", "Capture-to-Framer pipeline for one public page")
  System_Ext(live, "Live website", "Public Concrete page, source of truth")
  System_Ext(framer, "Framer", "Target canvas")
  Rel_R(designer, cursor, "Prompts and reviews")
  Rel_R(cursor, tool, "Runs")
  Rel_D(tool, live, "Captures DOM, styles, screenshots, HTML")
  Rel_D(tool, framer, "Builds styles and components")
  UpdateRelStyle(tool, live, $offsetX="-115", $offsetY="30")
  UpdateLayoutConfig($c4ShapeInRow="2", $c4BoundaryInRow="1")
```

The designer works through Cursor, which runs the migration tool. The tool captures one public page and builds styles and components in Framer.

| Element | Role in the diagram | In this POC |
| --- | --- | --- |
| Designer | Prompts the agent and reviews the migration. | A developer confirms the widths and clip boundaries (4.1 step 1, 4.2 step 8). |
| Cursor | IDE and AI agent that runs the skills and scripts. | Runs the agent steps 8–14 (4.2, 4.3). |
| Migration tool | The capture-to-Framer pipeline for one public page. | The capture, digest and handoff steps described in chapter 4. |
| Live website | The public Concrete page that is the source of truth. | `https://yellowhive.com/nl`, viewed while logged out (2.3). |
| Framer | Target canvas. | Colour and text styles, components and section templates (4.3). |

#### Design decisions

- **The designer works through Cursor.** US 5 describes a designer who needs reusable styles and components. The designer prompts a Cursor agent and reviews its work [1].
- **The live website and Framer stay outside the tool.** The public page supplies the source data. Framer receives the reusable styles and components. The migration tool connects the two and owns neither [1].

### 4.2 Container diagram

```mermaid
%%{init: {"c4": {"c4ShapeMargin": 120, "c4ShapePadding": 30, "diagramMarginX": 60, "diagramMarginY": 60}}}%%
C4Container
  title Container diagram - Migration tool (version 1)
  Person(designer, "Designer")
  System_Ext(cursor, "Cursor", "IDE and AI agent")
  System_Boundary(tool, "Migration tool") {
    Container(toolkit, "Toolkit", "Skills and scripts", "Runs capture, digest and Framer build")
    ContainerDb(db, "Database", "Files and folders", "Screenshots, snapshots, digests")
  }
  System_Ext(live, "Live website")
  System_Ext(framer, "Framer")
  Rel_R(designer, cursor, "Prompts")
  Rel_D(cursor, toolkit, "Runs skills and scripts")
  Rel_R(toolkit, db, "Reads and writes")
  Rel_R(toolkit, live, "Capture")
  Rel_U(toolkit, framer, "Framer CLI / API")
  UpdateRelStyle(toolkit, framer, $offsetX="-60", $offsetY="-30")
  UpdateLayoutConfig($c4ShapeInRow="2", $c4BoundaryInRow="1")
```

The migration tool has two parts: a toolkit that does the work and a Database that stores the results.

| Element | Role in the diagram | In this POC |
| --- | --- | --- |
| Toolkit | Skills and scripts that run capture, digest and the Framer build. | The capture script (steps 1–7) and the agent steps (8–14). |
| Database | Files and folders that store screenshots, snapshots and digests. | The `Database/` folder. It is a folder of files, not a database service (glossary). |

#### Design decisions

- **Work and stored data are separate containers.** The capture script writes screenshots, HTML and JSON. The agent reads these capture files and writes section digests. Two containers make this read/write boundary visible [1].
- **Storage is a folder of files.** The Database is a project folder. Every step reads and writes plain files that a person can open and check [1].
- **The toolkit has one connection to the source and one to the target.** Playwright measures the live page. The agent creates the assets in Framer. One connection collects data, the other builds with it [1].

### 4.3 Component diagram — Toolkit

```mermaid
%%{init: {"c4": {"c4ShapeMargin": 120, "c4ShapePadding": 30, "diagramMarginX": 60, "diagramMarginY": 60}}}%%
C4Component
  title Component diagram - Toolkit (version 1)
  Container_Boundary(toolkit, "Toolkit") {
    Component(skills, "Skills", "Markdown", "Clip review, clip digests, Framer styles and components (steps 8-14)")
    Component(scripts, "Capture script", "Node, Playwright", "npm run extract:generic: structure, computed styles, clips, screenshots, snapshot, matches (steps 1-7)")
  }
  ContainerDb(db, "Database", "Files and folders")
  Rel_R(skills, scripts, "Calls")
  Rel_D(scripts, db, "Writes capture files")
  Rel_D(skills, db, "Reads capture files, writes digests")
  UpdateRelStyle(scripts, db, $offsetX="70")
  UpdateLayoutConfig($c4ShapeInRow="2", $c4BoundaryInRow="1")
```

The toolkit uses a script for the fixed capture steps and skills for the steps that need judgement.

| Element | Role in the diagram | In this POC |
| --- | --- | --- |
| Skills | Markdown instructions the agent follows for judgement steps. | Clip review, clip digests and supporting files, and the Framer styles and components (steps 8–14). |
| Capture script | Node and Playwright script that captures the page at each confirmed width. | `npm run extract:generic`, the only script that writes capture files (steps 1–7). The agent writes the digests instead of a script (4.2 step 9); implementation recommendation 6.3 proposes a script. |

#### Design decisions

- **Scripts do the fixed work, skills do the judgement.** Work that can be fully automated is a script: one Node/Playwright script captures the page. Work that needs judgement is a skill: the agent reviews clips, writes digests and builds the Framer assets [1].
- **Script and skills share data through files.** The script writes the capture outputs. The agent reads them and writes the digests [1].
- **Node IDs link structure to appearance.** The full tree and the computed styles share node IDs. The agent therefore works from structure and measured values, not only from a screenshot [1].

### 4.4 Component diagram — Database

```mermaid
%%{init: {"c4": {"c4ShapeMargin": 120, "c4ShapePadding": 30, "diagramMarginX": 60, "diagramMarginY": 60}}}%%
C4Component
  title Component diagram - Database (version 1)
  Container_Boundary(db, "Database") {
    Component(shots, "Screenshots", "PNG", "Full page and sections preview per width")
    Component(snap, "Snapshots", "HTML", "Raw page HTML per width")
    Component(nest, "Nesting", "JSON", "Structure, computed styles, reconstruction, report, approved clips, proposed matches")
    Component(digest, "Clip digests", "JSON", "One digest per clip and width, with index")
    Component(media, "Media", "JSON", "Image, video and background URLs per clip")
    Component(links, "Links", "JSON", "Visible link labels per clip")
    Component(widget, "Widget type", "JSON", "Features a static capture cannot show")
    Component(clean, "Cleaned HTML tree", "HTML", "Clip HTML without scripts and styles")
    Component(prompts, "Prompts", "Folder", "Empty (.gitkeep)")
    Component(fcode, "Framer code", "Folder", "Empty (.gitkeep)")
    Component(cms, "CMS", "Folder", "Empty (.gitkeep)")
  }
  UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```

The Database is split into folders, one for each type of output.

| Element | Role in the diagram | In this POC |
| --- | --- | --- |
| Screenshots | Full-page screenshot and sections preview per width. | `Database/Screenshots/`: `screenshot.png`, `sections-preview.png` (4.1 step 6). |
| Snapshots | Raw page HTML per width. | `Database/snapshots/`: `snapshot.html` (4.1 step 6). |
| Nesting | Capture files per width, plus approved clips and proposed matches. | `Database/digest/nesting/`: `structure.json`, `elements.json`, `computed.json`, `reconstruction.json`, `report.json`, `sections.approved.json`, `matches.proposed.json` (4.1 steps 2–7, 4.2 step 8). |
| Clip digests | One digest per clip and width. | 50 digests, catalogued in `index.json` (4.2 step 9). |
| Media | Image, video and background URLs per clip. | `Database/digest/media/`; media is not downloaded (4.2 step 10). |
| Links | Visible link labels per clip. | `Database/digest/links/`; no link destinations (4.2 step 10). |
| Widget type | Features a static capture cannot show. | `Database/digest/widget type/`, for example a carousel in clip-04 (4.2 step 10). |
| Cleaned HTML tree | Clip HTML without scripts and styles. | `Database/digest/cleaned HTML tree/`; keeps `href` values (4.2 step 11). |
| Prompts, Framer code, CMS | Folders for later iterations. | Contain only `.gitkeep` (4.3). CMS migration is out of scope (2.3). |

#### Design decisions

- **Visual data and structured data are stored side by side.** Screenshots show the rendered page. Snapshots keep the captured HTML. Structure, measurements and computed styles hold the hierarchy and values that an image cannot show [1].
- **Data is grouped by clip and width.** The agent produced 50 digests, one for each approved clip at each of the five widths, so it works section by section. Media, links and widget types have their own files. The cleaned HTML keeps the source attributes [1].
- **Folders for later iterations are already in place.** Prompts, Framer code and CMS each have a folder. They contain only `.gitkeep` [1].

### 4.5 Assumptions

The design decisions in 4.1–4.4 rest on the assumptions below. Each assumption is tested by the recommendation named in the last column (chapter 6).

| # | Assumption | Diagram | Tested by |
| --- | --- | --- | --- |
| A1 | All four diagrams describe the recorded POC (version 1), not a finished production system. | All | 6.1 |
| A2 | One “Designer” role is enough. In the recorded run, a developer confirms the widths and clip boundaries [1] [2]. | 4.1 | 6.1 |
| A3 | The route from live website to Framer works end to end. Styles and five templates were recorded; coverage of all approved clips and the final handoff report are not checked [1]. | 4.1 | R4 |
| A4 | The Framer connection works through a “CLI / API”. The exact calls and the behaviour on failure are not specified [1]. | 4.2 | R3 |
| A5 | A folder of files is enough as storage. No comparison with a database service was made; a database service stays an option for later. | 4.2 | 6.1 |
| A6 | Skills call the capture script. The exact way the script is started from a skill is not documented [1]. | 4.3 | R3 |
| A7 | The agent can write the digests itself. The digest format is defined by the agent and not agreed [1]. | 4.3 | R1 |
| A8 | Node IDs stay valid for the whole rebuild. They are only known to work within one capture. | 4.3 | R2 |
| A9 | Grouping data by clip and width is the best layout. It was not compared with other layouts; the implementation recommends keeping supporting data with the section input [1]. | 4.4 | R1 |
| A10 | Data that is captured correctly reaches the builder correctly. The evaluation found wrong button styling and single-column layouts at larger widths [2]. | 4.4 | R5 |
| A11 | The Database diagram shows how files are organised, not executable software components. | 4.4 | – |

## 5. Incorporation after delivery

This chapter answers SQ4.

Missing fonts and unsupported Framer elements require a developer decision. The recorded POC does not establish a tested fallback implementation. These review points keep uncertain data from silently becoming a design fact.

The named file structure, node-linked data and reusable Framer assets provide a starting point for another developer or designer. They do not yet demonstrate an independent handoff.

Before delivery, the design needs an agreed digest schema with a worked example, setup instructions, required tool versions, font and asset handling, error behaviour and a completed clip-to-template inventory. A colleague should then run the workflow from those instructions and record where help is still needed. These are proposed handoff checks, not completed results.

## 6. Recommendation

This chapter answers SQ4. **Overall direction:** keep the script/skill separation, but make the data and handoff contracts explicit before treating the POC as deliverable.

| # | Finding | Evidence | Recommendation |
| --- | --- | --- | --- |
| R1 | Digest files have an agent-defined format. | 4.5 A7, A9; implementation 4.2 step 9 [1] | Agree a versioned digest contract, include one worked example, and test a scripted generator. |
| R2 | Node IDs are only known to work within the recorded capture. | 4.5 A8; data research; implementation 4.3 [1] | Document ID lifetime and test repeated captures before relying on persistent references. |
| R3 | The Framer boundary and the skill-to-script call are only described at a high level. | 4.5 A4, A6 | Specify required tools, calls, inputs, outputs and failure handling for the integration. |
| R4 | The report and independent handoff evidence are missing. | 4.5 A3; 5 | Complete the template inventory and run a colleague handoff trial. |
| R5 | Correct captured values did not ensure correct Framer output. | 4.5 A10; evaluation 5.2 [2] | Link button and breakpoint values directly to build input, then recheck the same output metrics. |

### 6.1 Next iteration

Review the diagrams and rationale with a technical expert. Record which choices were accepted, which need changes and why. Test the digest contract and handoff before claiming that the design is easy to incorporate after delivery.

## 7. Conclusion

**SQ1 – Requirements and constraints:** US 5 requires content and visual values to map to reusable Framer components and styles. The POC limits this to one public page and static visual output (2.3, 2.4).

**SQ2 – Responsibilities:** The toolkit combines a Node/Playwright capture script with agent skills, and reads and writes a file-based Database (4). Cursor runs the workflow between the public website and Framer, with developer review at uncertain steps (4).

**SQ3 – Data design:** Node IDs connect hierarchy, content and computed styles; metadata separates captures, widths and states (data research). Section digests group this evidence for the rebuild, but their contract is not agreed (4.3–4.5).

**SQ4 – Uncertainty and handoff:** The design identifies missing measurements, ambiguous matches and cases needing developer decisions (4–5). Section 4.5 lists eleven assumptions, each tested by a recommendation. A stable digest contract, a specified Framer interface and independent handoff evidence are still needed (5–6).

**Main question:** The design connects webpage capture to an AI-assisted Framer rebuild through scripts, skills and node-linked files. It explains how US 5 shapes those parts, but does not yet prove full requirement fulfilment or an independent post-delivery handoff. Those limits should be considered when assessing Design-S2.

## 8. Expert feedback

### Does this document provide sufficient evidence for Design-S2?

Create software that integrates into ICT systems, meets specific requirements, and can be easily incorporated post-delivery. Deal with unpredictability using a limited range of approaches to design efficiently.

### What could be improved?

## 9. Reflection

what: When I first made the design

so what: 

now what:

## Glossary

| Term | Meaning |
| --- | --- |
| C4 model | Architecture views at context, container, component and code levels. This document uses the first three. |
| Toolkit | Capture scripts and agent skills that run the migration steps. |
| Database | The local `Database/` folder, not a database service. |
| Clip | A full-width page section. |
| Digest | Captured data grouped for one clip at one width. |
| Digest contract | An agreed schema for that input; not yet defined in this POC. |
| Node ID | Identifier used to join data within the same capture. |
| Computed styles | Final style values resolved by the browser. |
| Design tokens | Reusable colour and text styles derived from measured values. |
| Handoff | The files, assets and instructions another person needs to continue the work. |

## Appendix A — References

[1] Kaszuba, B. (2026). *Capture-to-Framer pipeline — Implementation — Iteration 1*. Fightclub. https://app.notion.com/p/Capture-to-Framer-pipeline-Implementation-Iteration-1-58c0a9e19af24b6b9e31cceb3a136a77?pvs=21

[2] Kaszuba, B. (2026). *Capture-to-Framer pipeline — Experimental evaluation*. Fightclub. https://app.notion.com/p/Capture-to-Framer-pipeline-Experimental-evaluation-ff2b7c16b54a4a8bac915858cf779eee?pvs=21

[3] HBO-i. (n.d.). *DOT framework*. ICT research methods. https://ictresearchmethods.nl/dot-framework

[4] HBO-i. (n.d.). *Document analysis*. ICT research methods. https://ictresearchmethods.nl/field/document-analysis/

[5] HBO-i. (n.d.). *IT architecture sketching*. ICT research methods. https://ictresearchmethods.nl/workshop/it-architecture-sketching/

[6] HBO-i. (n.d.). *Prototyping*. ICT research methods. https://ictresearchmethods.nl/workshop/prototyping/

[7] Brown, S. (n.d.). *The C4 model for visualising software architecture*. https://c4model.com/
