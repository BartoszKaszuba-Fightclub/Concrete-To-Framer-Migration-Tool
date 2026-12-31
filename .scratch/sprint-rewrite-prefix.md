# Concrete to Framer sprint notes

| Version | Author | Contributor | Date | Change |
| --- | --- | --- | --- | --- |
| 0.1 | Bartosz Kaszuba | Grok (editing support) | 17/12/2026 | Sprint 0 and Sprint 1 rewritten in the same structure as Sprint 2. Introduction, background and conclusion added. |

# Introduction

These notes follow my Concrete-to-Framer internship at Fightclub from 31 Aug to 16 Dec 2026. Marijn Stuyfzand is my internship supervisor and Bram Tuns is my coach. Imported pages can still need manual correction before they are editable Framer components. Each sprint records what I did, what came out, and what I wanted to change next.

The background is the current rebuild and the assignment. Sprint 0, 31 Aug to 18 Sep, is the preliminary research and project plan 1.5. Sprint 1, 21 Sep to 9 Oct, is the gap analysis, project plan 2.0 and the start of the capability report. Sprint 2 is the first proof of concept. Sprint 3 is the unattended improvement pipeline. Sprint 4 is the rewritten builder, the breakpoint runs and the model comparison. The conclusion collects what those sprints produced.

The early pages are [33 - Preliminary research overview](https://app.notion.com/p/33-Preliminary-research-overview-a07ed03aee404b87a23a16c6cbb164f3?pvs=21), [13 - Refleksie week 1](https://app.notion.com/p/13-Refleksie-week-1-31-augustus-3d137aa43b758071acddcb2b5403a5e8?pvs=21), [22 - Refleksie week 2](https://app.notion.com/p/22-Refleksie-week-2-7-09-3d537aa43b758044aa69e8933e9d18aa?pvs=21) and [24 - Project plan 1.5](https://app.notion.com/p/24-Project-plan-1-5-3d737aa43b7580468014effb2f7db11d?pvs=21). Sprint 1 also uses the gap analysis and user stories, project plan 2.0, the Framer capability report and 47 - Reflection sprint 1. Those four have no link in these notes. Sprint 2 uses the [implementation write-up](https://app.notion.com/p/Capture-to-Framer-pipeline-Implementation-Iteration-1-58c0a9e19af24b6b9e31cceb3a136a77?pvs=21) and the [software design](https://app.notion.com/p/Capture-to-Framer-pipeline-Software-design-7a85ec9832b146428f16ce2061395922?pvs=21).

# Background

Fightclub recreates older websites. In the preliminary phase Jasper Peters described the designers' path: they capture a website, transfer it through Figma, and then correct it in Framer. [33 - Preliminary research overview](https://app.notion.com/p/33-Preliminary-research-overview-a07ed03aee404b87a23a16c6cbb164f3?pvs=21)

I investigated that process through interviews with Framer users and technical experts, internal documents and a root-cause analysis. Existing imports can produce flat frames or code instead of reusable native Framer components. Responsive behaviour, interactions and content mapping can still require manual correction.

The proposal I arrived with was a Directus-to-frontend tool. Conversations at Fightclub opened a broader question: how the company could rebuild older websites more efficiently. Project plan 1.5 then focused on a Concrete-to-Framer proof of concept that uses AI, with a designer reviewing the result. [24 - Project plan 1.5](https://app.notion.com/p/24-Project-plan-1-5-3d737aa43b7580468014effb2f7db11d?pvs=21)

The plan names visual accuracy, responsive behaviour and editability as the qualities to evaluate. The pipeline in that plan supplies structured website information, aims at editable Framer components, and includes a human review. I had not run it during Sprint 0.

Sprint 0 was still narrowing the assignment. The first proof of concept, in Sprint 2, stayed on one public page and its visual appearance. Links, interactions, animations, SEO and CMS migration were outside that test. [Capture-to-Framer pipeline, implementation, iteration 1](https://app.notion.com/p/Capture-to-Framer-pipeline-Implementation-Iteration-1-58c0a9e19af24b6b9e31cceb3a136a77?pvs=21)

## Sprint 0 (31 Aug - 18 Sep 2026)

**What was done?**

When I started, the assignment was still taking shape. I spent the first week speaking with colleagues and learning about their work. [33 - Preliminary research overview](https://app.notion.com/p/33-Preliminary-research-overview-a07ed03aee404b87a23a16c6cbb164f3?pvs=21) [13 - Refleksie week 1](https://app.notion.com/p/13-Refleksie-week-1-31-augustus-3d137aa43b758071acddcb2b5403a5e8?pvs=21)

I found it difficult to narrow the project down while there was still so much I did not know. I spent a long time on the project plan, and I felt drained when I could not finish it on time. Talking through my findings with Marijn helped me get a clearer picture of the assignment. [22 - Refleksie week 2](https://app.notion.com/p/22-Refleksie-week-2-7-09-3d537aa43b758044aa69e8933e9d18aa?pvs=21)

For the preliminary research overview I interviewed Framer users and technical experts, read internal documents and did a root-cause analysis. The goal was to identify the underlying problem and a feasible solution direction.

Jasper explained how designers capture a website, transfer it through Figma and then correct it in Framer. I wrote the project plan through versions 1.0 to 1.5, archived as 24 - Project plan 1.5. The plan defined the problem, research questions, methods, scope and sprint planning.

On 9 Sep I wrote an early version of 25 - Gap analysis. It described the current and desired migration process. That work continued in Sprint 1 as the gap analysis and user stories. I also have 3 - Stakeholder Register from this phase. No kanban board was created yet.

Bram Tuns gave feedback on the project plan and asked for a more specific main research question. Marijn discussed project-plan risks, including avoiding fixed performance KPIs, and next steps such as the gap analysis and requirements.

**Result**

The preliminary research proposed an AI-assisted pipeline that supplies structured website information, aims to create editable Framer components and includes human review. I had not validated that pipeline.

The plan proposed capturing website data and using it to recreate editable Framer pages. It identified visual accuracy, responsive behaviour and editability as qualities to evaluate.

The pages from this phase are 33 - Preliminary research overview, 24 - Project plan 1.5 and the earlier plan versions, 25 - Gap analysis, and 3 - Stakeholder Register. The pages may also contain later revisions.

**Recommendations**

- Define the problem, and what to do at a high level, before writing any documentation. [22 - Refleksie week 2](https://app.notion.com/p/22-Refleksie-week-2-7-09-3d537aa43b758044aa69e8933e9d18aa?pvs=21)
- Discuss important insights about the assignment with Marijn, so that he stays involved and keeps an overview of my progress. [13 - Refleksie week 1](https://app.notion.com/p/13-Refleksie-week-1-31-augustus-3d137aa43b758071acddcb2b5403a5e8?pvs=21)
- Describe the project plan timeline as a day plan, and start on the other work instead of refining the plan further. I based that choice on the previous semester. 30 - reflection week 14 September.

**Reflection**

I found it difficult to narrow the scope of the project so quickly. Working on the project plan for a full day drained me, so I decided to work in at least two different contexts per day. I also planned to stop all activities at 9 pm to get enough sleep and stay productive. [13 - Refleksie week 1](https://app.notion.com/p/13-Refleksie-week-1-31-augustus-3d137aa43b758071acddcb2b5403a5e8?pvs=21) [22 - Refleksie week 2](https://app.notion.com/p/22-Refleksie-week-2-7-09-3d537aa43b758044aa69e8933e9d18aa?pvs=21)

I learned to define the problem properly before working out a research approach, and to bring important insights to my internship supervisor so that he stays involved.

## Sprint 1 (21 Sep - 9 Oct 2026)

**What was done?**

I started Sprint 1 wanting to test the assumptions from my project plan through research and prototyping. I had originally chosen a fixed plan because it gave me certainty about what I had to deliver. During the sprint I changed the plan. Project plan 2.0, dated 30 Sep, uses a prioritised backlog and regular evaluation moments, adds a risk register, and makes the planned deliverables indicative rather than fixed.

I investigated the difference between Fightclub's current and desired migration process, turning the findings into user stories with input from designer Jasper Peters. On 29 Sep Jasper discussed the feasibility of the draft user stories. I also discussed technical feasibility with Youp Verkooijen. On 30 Sep Youp advised that crawling needs HTML, CSS and screenshots in several passes, and that native Framer components need explicit instructions.

On 5 Oct I started a report on Framer's capabilities and limitations. I did not finish the analysis within the planned time. The report was revised after Sprint 1. While I was writing it I got sidetracked by the Framer API, an interface for working with Framer, because I thought it might automate conversion and reduce AI token costs.

I made the sprint review presentation Sprint-Review-Concrete-to-Framer-Project kopie.key. The deliverables I listed for the sprint were Ring and the gap analysis. I created a kanban board, `Concrete CMS to Framer Website Migration - Current iteration (1).tsv.tsv)`, and no task was started on it yet.

On 2 Oct, after the project plan, gap analysis and Ring design iterations were delivered, Bram advised adding a reflection to every delivered document and explicitly showing stakeholder involvement. On 9 Oct I noted a development bottleneck to discuss with Bram. My preferred Analysis, Advice, Design, Realise sequence makes it difficult to start development before I understand the solution. The education programme calls for early prototyping, accepting that early versions may fail, and iterative improvement. I wanted to discuss how to bridge the two approaches. I also planned to add a section to my documents where company experts can explicitly confirm achievement of the learning outcomes. At the end-of-sprint review, Marijn discussed the Sprint 1 results and action points for Sprint 2. Detailed feedback from that review is not included here.

**Result**

Designers still need to correct responsive layouts and connect reusable components after importing a page. Youp advised collecting sufficient website context and dividing the migration into separate steps. The resulting Playwright and MCP workflow was a proposed direction. I had not validated it. Source: gap analysis and user stories.

Project plan 2.0 set out how to investigate an AI-assisted pipeline for capturing website data and recreating editable Framer pages. It proposed evaluating the result for visual accuracy, responsive behaviour and editability. These stayed evaluation goals. This sprint did not produce those measurements.

The later capability report describes Framer AI, its command-line interface (CLI), and the Server API as different ways to work with a Framer project. The CLI is a candidate for the workflow. The report says further tests and documented expert confirmation are needed. I did not finish that analysis within the planned time. Source: capability report, 47 - Reflection sprint 1.

Research consumed a lot of time, with few opportunities to make prototypes.

**Recommendations**

- Give work outside the project scope a lower priority than the report it interrupts. The Framer API research took the time I had planned for the capability report. 47 - Reflection sprint 1.
- Test findings more frequently, with research questions aimed at validating concepts instead of pure knowledge acquisition. 47 - Reflection sprint 1.
- Expand the current proof of concept instead of creating new ones, so that the solution builds upon itself. 47 - Reflection sprint 1.

**Reflection**

I was in the research phase of the internship, which aims at creating a migration tool from Concrete to Framer. My task was the capability and limitations report. Next to that report I started researching the Framer API, because I thought it could automate the conversion process algorithmically and save money on tokens. I was unable to complete the analysis within the specified timeframe. Thorough research is important, but if something is outside the scope of the project, it should receive a lower priority. 47 - Reflection sprint 1.

In this first sprint I had to validate the assumptions from the planning phase through applied research. The task was to research and prototype at the same time, so that findings could be introduced directly into the proof of concept. I committed much more to the research. 47 - Reflection sprint 1.

