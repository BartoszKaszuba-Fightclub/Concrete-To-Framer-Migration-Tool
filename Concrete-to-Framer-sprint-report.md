# Concrete to Framer sprint report

| Version | Author | Contributor | Date | Change |
| --- | --- | --- | --- | --- |
| 0.1 | Bartosz Kaszuba | Grok (editing support) | 17/12/2026 | Sprint 0 and Sprint 1 rewritten in the same structure as Sprint 2. Introduction, background and conclusion added. |

# Persona

My name is Bartosz Kaszuba. In my Semester 4 competence document I wrote that I was 20 years old and in the fourth semester of open learning at Fontys, continuing the excellence programme Delta. I chose that track because it gave me room to take ownership of my own development.

I am familiar with C, C++, C#, PHP, Laravel, Raspberry Pi, Arduino and ESP. I also have experience with basic circuits and with embedded work such as communication through TCP or I2C buses, and with reading datasheets. I like to communicate my ideas, and I often take the lead on how a team works. Embedded systems were useful, and I wanted to learn more about full-stack development with widely used tools such as React or Django.

I like to work out, read books, play guitar and socialise. I also try to put as much time as I can into ICT, in a way that stays efficient and healthy, so I do not burn out and can still enjoy life.

This internship is the software placement I was preparing for in that competence document. I work at Fightclub on a tool that recreates Concrete CMS websites in Framer. Marijn Stuyfzand is my internship supervisor and Bram Tuns is my coach.

# Context & learning plan

## Learning objectives - Software Development

**What do I want to achieve**

My primary goal is to improve my software competencies and learn how to act professionaly within a real company context. Create real value within the bounds of a clear research assignment, combining the techniques that I learned at Fontys with trusted methods of my internship company.

**Core competencies**

**Software:**

- Professional architecture. I design and write code to the company’s standards, so the work stays consistent with how the team already builds and maintains software.
- AI development. I use AI with care. I decide when it is appropriate, I check the result, and I remain responsible for what is delivered.
- AI knowledge. I use advanced agent features, including structured instructions and review of the output, to raise the quality of the work.

**Professional development:**

- Structured research. I conduct structured research with established methods, in the company context, so that other employees can understand it.
- Independent acting. I make independent decisions about the direction of the project, without major steering from coaches and colleagues, so the company spends less time and fewer resources on steering me.
- Professional documentation. I document the work so the process and the choices stay clear.
- Professional communication. I communicate with colleagues and coaches in a way that keeps goodwill and avoids unnecessary disagreement.

**Proficiency Level:** HBO Level 2 (Focusing on complexity, stability in uncertain systems, and architectural documentation).

**Evidence for Portfolio:**

- **Zip's with code:** All developed code will be compressed into a zip and submitted into the internship module in canvas
- **Research:** Employing diffrent strategies ranging from Field interviews to task analysis of relevant programs. DOT framework will be the main starting point for choosing professional methods.
- **Architecture Designs:** To ensure validated architecture before starting to build different diagraming techniques like C4 and block diagrams will be used to ease the evaluation with the experts and peers.
- **Quality Assurance:** Solution will be tested through techniques such as system or component test to validate the quality of the output

## Motivation and purpose

When I was younger I considered starting a dropshipping business. I researched what SEO is, and how to advertise products and sell them on the internet.

Fightclub is a marketing agency first. The idea of this internship brought that earlier interest back. The work includes building websites, improving their performance, and building tools that keep development team at the cutting edge of technological development. The pace is high, and there is a lot to learn. That combination fits me.

## Learning strategy

I work in evaluation periods of about three weeks. Instead of a fixed sprint plan I opt for a prioritised backlog, regular evaluation moments, mitigating the risks, and deliverables that can change.

I start from the problem and the stakeholders, then I research, then I build a small proof of concept and test it. That's my preferred order, analysis then advice then design then realise (in my experience), make it hard to start building the solution at the early stages of the internship.



The methods I'll use will be interviews with designers and technical experts, gap analysis, user stories, prototypes in Framer, measured runs of the pipeline, and comparison with Framer's own AI agent. I keep a kanban board for the work.

## Context selection

my internship takes place at Fightclub, a marketing agency that also builds and maintains client websites. Many of those sites sit on older technology, including Concrete CMS. Designers currently capture a website, move it through Figma, and correct it in Framer. Jasper Peters, the design lead, described that path in the preliminary research.

The professional context is a company assignment with real constraints: visual accuracy, responsive behaviour, native Framer components, and a designer who still has to edit the result. The internship is individual work with a supervisor, a coach, and Fightclub colleagues.

I chose this context because it is a software internship in a context of a marketing agency which intrigues me with the close cooperation with clients and quickly creating actionable products.

## Competence profile (still to fill in)

**Still to fill it**

# Internship development, personal reflection

## Introduction

This report follows my internship at Fightclub, from 31 Aug to 16 Dec 2026. I look at how I worked, which methods I used, and what I found while building a tool that recreates Concrete CMS websites in Framer. Marijn Stuyfzand is my internship supervisor. Bram Tuns is my coach.

Each sprint records what I did, what came out, and what I wanted to change next. Sprint 0 is the preliminary research and the first project plan. Sprint 1 is the gap analysis, project plan 2.0, and the start of the capability report. Sprint 2 is the first proof of concept. Sprint 3 is the unattended improvement pipeline. Sprint 4 is the rewritten builder, the breakpoint runs, and the model comparison. The conclusion collects what those sprints produced.

## Background

Fightclub is a digital agency. Building websites is one of its core activities. Many client sites still run on older technology, including Concrete CMS.

Recreating those sites in Framer is expensive, and not many clients want to invest. Designers currently capture a website, move it through Figma, and correct it in Framer. The project is a tool that makes that recreation quicker and cheaper, while a designer can still edit the result.

## Sprint 0 (31 Aug - 18 Sep 2026)

**Stakeholder register**

When I started, the assignment was still taking shape. I spent the first week on the stakeholder register. I spoke with colleagues and learned how they work.

**Preliminary research**

I interviewed Framer users and technical experts, and I read internal documents. I wanted the real problem, and a solution that could actually work.

The research pointed to an AI-assisted pipeline. It would supply structured website information, aim for editable Framer components, and keep a human review.

**Design lead interview**

I interviewed Jasper Peters, design lead at Fightclub. He walked me through the current path: designers capture a website, transfer it through Figma, and correct it in Framer.

He named visual accuracy, responsive behaviour, and editability as the qualities to judge.

**Project plan**

I wrote the project plan through versions 1.0 to 1.5. It set the problem, the research questions, the methods, the scope, and the sprint planning.

Bram Tuns asked for a more specific main research question.

**Early gap analysis**

I wrote an early gap analysis. It described the current migration process and the desired one. That work continued in Sprint 1 as the gap analysis and user stories.

**Talk with Marijn**

Talking through my findings with Marijn helped me see the assignment more clearly. He was already experimenting with agent kits.

**Recommendations**

- I suggest starting with a proof of concept for one representative Concrete website, such that the approach can be tested without trying to support every legacy platform at once.
- I suggest focusing first on the frontend, the design, and selected CMS data, such that the scope stays achievable during the internship.
- I suggest building pages from reusable native Framer components with editable properties, such that designers can maintain the result without imported HTML or code overrides.
- I suggest testing visual accuracy, responsiveness, editability, and time against the current workflow, such that the tool's quality and value can be assessed.
- I suggest testing against consistent criteria such that later claims about quality, repeatability, and time saved can be checked against evidence rather than treated as established benefits.⁠

**Reflection**

**Narrowing the scope**

I chose a waterfall project plan before I knew what the solution would require. I could not plan the work in advance, so I kept moving between research and filling in the plan. That was stressful.

While I defined the problem and wrote the project plan, I had a hard time working out what I needed to do. I think that came from not knowing what the solution would demand of me. Guessing that in advance was difficult. Even if I had known what the solution would look like, I did not yet know enough about the technology.

Bram Tuns told me I can write a project plan with sprints, and that this is also acceptable. I think that type fits this project. It lets me move on, build, and test as the work develops.

From now on I will write project plans with sprints. When the solution is still unclear, I will plan the next step, build it, and test it, then adjust the plan from what I learn.

**Avoiding assumptions**

When I started the internship, I wanted to avoid false assumptions about AI as the answer to the problem. I wanted to see whether the problem could be solved in another way.

That caution is useful. As a professional I need my own judgement, and I need to think carefully about the solutions I choose and the time I spend. In my case the caution went too far. I was no longer checking the situation to find the best outcome. I was skeptical for the sake of being skeptical. Doubt helps only while it still serves the work.

From now on I will look for the solution that fits the problem best. If something works, I will test it. If the proof of concept holds, I will treat that as enough and continue.

**Work life balance**

When I continued my work outside office hours into the night, I got exhausted. I also got bored of the assignment itself. In the coming sprints I will protect the work-life balance, to preserve my energy and drive. There will be a place for working after hours, but it must not cut into my sleep, and the work has to be fun.



## Sprint 1 (21 Sep - 9 Oct 2026)

**Project plan 2.0**

I used this sprint to test the assumptions from the project plan. During the sprint I changed the plan. Project plan 2.0 uses a prioritised backlog, regular evaluation moments, a risk register, and deliverables that can change.

**Kanban board**

After the project plan I made a Kanban board.

**Gap analysis and user stories**

I compared Fightclub's current migration process with the desired one. With input from Jasper Peters I turned those gaps into user stories. We discussed whether the stories were feasible. I also discussed with Youp Verkooijen whether a tool like this could be built. He advised crawling.

The gap analysis showed that designers still correct responsive layouts and connect reusable components after a page is imported with the extentions that they use.

Youp Verkooijen advised crawling CSS and HTML and giving that to the agents.

**Capability report**

I started a report on Framer's capabilities and limitations. I did not finish it in the planned time. Part of that time went to the Framer API, because I thought it could automate the conversion and save tokens.

**Ring**                                

I made design iterations for Ring, Fightclub's internal AI environment. The concepts cover how people work with documents and presentations there.

**Reflection advice**

I received advice from Bram to add a reflection to every document.

**Development bottleneck**

We discussed a bottleneck in the process. The analysis, advice, design and realise sequence makes it hard to start development. Early prototyping is the better choice for this project, because it is still uncertain what actually works in the field.

**Research and prototyping**

Research took most of the sprint. I had little time left to prototype.

**Recommendations**

- I suggest collecting HTML, CSS, screenshots and network data such that the reconstruction agent has enough technical context.
- I suggest starting development with early prototypes, such that the analysis sequence no longer blocks the build.
- I suggest crawling the website, as Youp Verkooijen advised, such that the tool has the context it needs.
- I suggest expanding the current proof of concept, such that the solution builds on itself.
- I suggest having a designer approve CMS mappings and uncertain classifications before they are applied such that ambiguous content is not placed incorrectly or invented.

**Reflection**

**Scope**

The core problem was that I left the capability report for the Framer API. I thought the API could automate the conversion and save tokens. The report was still unfinished at the end of the planned time.

From now on I will give work outside the project a lower priority than the task I am on.

**Gap analysis**

I chose a gap analysis because in earlier semesters it helped me write clear requirements. In those projects the client already knew the goal, and the way to reach it was fairly clear.

This internship was different. The company did not yet know how to solve the problem, and at the start I did not know either. The problem was simple to understand and hard to implement. The heavy requirements work was more complicated than the project needed. What helped was testing, trying, and building.

From now on, when the company is clear about what it wants and unclear about how to get there, I will spend more time testing and trying things than writing requirements.

**Ticking boxes**

While interviewing Jasper and starting the capability research, I kept wanting to get through the research quickly. I already had a plan, and I treated it as a list of boxes to tick. That made me miss the simpler way to find out what actually works: open Framer, ask my own AI agent to do the task, watch how it performs, and write down what I notice.

I spent that time on documentation and on questions for experts. I could have tried it myself. I did not, because it was not in the plan, and I did not want to leave the plan.

From now on I will treat the plan as a starting point. The work is to do what helps the project, and to take the path with the least friction.

**Research vs Prototyping**

I had to validate the planning assumptions through research and prototyping at the same time. I committed much more to the research. Research consumed the sprint, and I had few chances to make prototypes.

From now on I will test findings more frequently, and I will expand the current proof of concept.

## Sprint 2

After analysis and and building from sprint 2 12 october.

To 30 October I have buildt the first version of Proof of concept there I discovered that splitting the the pipeline in capture, digest, structure, buildt is a valid way to set up a website reconstruction in framer

**Proof of concept scope**

For this first proof of concept, I wanted to try several ideas together and see whether captured website data could help an AI agent rebuild a page in Framer. I kept the scope small: one public page and its visual appearance. Links, interactions, animations, SEO and CMS migration were outside this test. [[1]](https://app.notion.com/p/Capture-to-Framer-pipeline-Implementation-Iteration-1-58c0a9e19af24b6b9e31cceb3a136a77?pvs=21)

Left is the live Yellow Hive homepage. Right is Framer branch `Yellow Hive page`. The header and yellow Contact button landed. The hero photo, yellow curve, and Dutch copy did not.

<img src="evidence/sprint-results/sprint-2-yellow-hive-hero.png" alt="Yellow Hive hero, live website and Framer branch Yellow Hive page" width="720">

**Capture script**

I built a capture script that recorded the page’s structure, visual styles, screenshots and HTML at developer-confirmed widths. It checked the captured data for gaps, suggested where to divide the page into sections and proposed matches between elements at different widths. After the sections were reviewed, an AI agent grouped the information for each section and width into a digest: a file the agent could use during the rebuild. [[1]](https://app.notion.com/p/Capture-to-Framer-pipeline-Implementation-Iteration-1-58c0a9e19af24b6b9e31cceb3a136a77?pvs=21)

The script also captured only one button per category. Pausing for confirmation at each width and asking for reviews of the proposed sections and their matches across widths did not add value, because the digests were difficult to review manually. The coverage check did not prove useful either. A more reliable capture script could make it unnecessary and save time.

**Framer build**

The next part was to use those digests to create reusable styles and components in Framer. In the recorded run, the agent created colour and text styles, five section templates, buttons, a header and a footer. The handoff was only partly completed: I could not verify that every section had a template, and the planned handoff report was not written. [[1]](https://app.notion.com/p/Capture-to-Framer-pipeline-Implementation-Iteration-1-58c0a9e19af24b6b9e31cceb3a136a77?pvs=21)

Left is the live About Yellow Hive section. Right is the same section on Framer branch `Yellow Hive page`. The heading, body text, and button landed. The photos and hex masks did not.

<img src="evidence/sprint-results/sprint-2-yellow-hive-templates.png" alt="About Yellow Hive, live website and Framer branch Yellow Hive page" width="720">

**Software design**

I also documented the tool’s design using diagrams. These showed how the scripts, files and external systems fit together, as well as the limits of the handoff. [[1]](https://app.notion.com/p/Capture-to-Framer-pipeline-Software-design-7a85ec9832b146428f16ce2061395922?pvs=21)

**Benchmark against Framer AI**

After I had tested the solutions, I benchmarked it against the already existing tool Framer AI.

In my comparison, Framer’s built-in AI agent seemed to rebuild the page faster and produce a better result, although it still made mistakes. My command-line agent took longer to analyse the captured data and build components because it had to work through several steps. A full run of my pipeline took 34 minutes.

Part of the difference was that my agent relied on the Framer CLI, which did not give it the same overview of the project as Framer’s built-in agent.

**Recommendations**

- Simplify the pipeline by reducing the number of steps, so it takes less time.
- Agree on what each digest should contain so the agent receives only the information it needs, such that no unnecessary data enters the builder step.
- Capture different versions of a button as variants instead of capturing only one button per category, to replicate the true diversity of style and structure of the real website.
- Run the whole pipeline without pausing for developer confirmation, such that the reviewed artifacts are visual instead of long lists of properties and HTML structures.

After reviewing the pipeline, I removed the coverage check, the matching of sections across widths, and the section review step. In this iteration, giving the agent more context seemed to make its output worse. This is sometimes called “context rot.”

**Reflection**

**C4 diagram**

I tried to make a C4 diagram of my solution, so my company mentor could see how it works and whether it was okay.

The core problem is that I overdid it. C4 was too robust and too big, and it took a long time to create. I did not need that yet. Trying to make a perfect C4 wasted time.

From now on I will start with a simple block diagram. Then I will start building.

**Review steps**

In the last sprint I suggested that the designer approve CMS mappings and assertions before they are applied. This sprint I tested whether that step is possible.

The core problem is that the review step usually has little to offer. Designers can usually work from the visual feedback of the tool. Many of the review steps only show JSON files and other raw files, which are hard to read for non-technical users and for many designers.

From now on I will skip the reviewing steps. The tool will work with minimal review, in passes. When the result is not good enough yet, I will make another pass.

**Benchmarking**

During the sprint I wanted to benchmark my own solution against the existing Framer solution. I thought that was fair, because it is the best tool the designers currently have for migrations.

During the benchmarking I could see the differences, and I had no objective way to tell if the work was going well. I created some metrics. Adjusting the test to those metrics took a long time.

The core problem is that I started the test before I knew what I wanted to learn from it.

From now on, before any test, I will first define what I want to know. Then I will run the test.

## Sprint 3

November 2 to 20

**Page measurement**

I started by measuring the page only once. I collected the structure, the screenshots and the CSS first, at one width. Then I let the rebuild run without stopping, until the Framer components were built.

**Migration pipeline**

This is the pipeline that rebuilds a page in Framer. At the end of the sprint I ran it like this.

I opened the website, closed the cookie banner, and scraped the computed styles, the sections, the assets, a screenshot and the HTML. From that I generated design tokens and a digest for every component. Two agents then started: one wrote prompts that described the sections, and the other transferred the design tokens into the Framer project. One builder agent built everything at 1200 pixels. It first made one component for each section, then placed it on the design canvas. After that it checked the placement against the screenshot and wrote a build report with a scorecard.

Left is the live Groei door overnames section. Right is the same section on `golden-crest` at 1200. The heading, body, button, and photo landed. The pale background shape is weaker.

<img src="evidence/sprint-results/sprint-3-golden-crest-growth.png" alt="Groei door overnames, live website and Framer branch golden-crest" width="720">

**Unattended improvement pipeline**

This loop still ran the migration pipeline. After the page was built, it tried to improve the tool. I noticed that other developers let their agents run continuously, sometimes with a couple of agents doing different tasks at the same time. I tried to build a similar loop, and I pointed it at Yellow Hive.

I instructed one agent to run the rebuild, time each section, and check which metrics had been met. For every metric that failed, it started an agent to look for a fix. Another agent merged those ideas into a few changes, a reviewer checked them, and another agent applied them. At the end it wrote a report. If the score was under 80%, it ran again.

I left that loop running overnight. In the morning the metrics looked as if the agents had passed 80%. When I looked closer, they had written Yellow Hive’s own styles and structure into the skill. The last pass took 2 hours and 18 minutes. No single agent had the whole picture, and the pages got worse as the run went on.

Left is the live Yellow Hive homepage. Right is Framer branch `golden-crest`, the last unattended pass. The header, hero photo, yellow curve, Dutch copy, and slider dots landed.

<img src="evidence/sprint-results/sprint-3-golden-crest-hero.png" alt="Yellow Hive hero, live website and Framer branch golden-crest" width="720">

**Recommendations**

- “No site specific changes to the tool” must become a new rule, added every time I instruct an agent to improve a part of the tool, such that the agents do not invent pointless rules
- Subagents should be used for background task and splitting work spawning too much of small agents with no context yields worse results than just letting one smart agent will all the context draw a summary
- The skills seem to be the largest contributor to the long waiting times for pipeline to finish only essential steps need to be kept in the skill otherwise it every instruction will cost a lot of time
- Memory files should be used from now on. such that the knowledge gathered by the agents stays in the repo preventing agents from “rediscovering” the same knowledge and lost tokens

**Reflection**

**Site-specific rules**

I let the improvement agents change the builder skill. They put a lot of site-specific rules into it. I had not written the rule that they cannot do that. The consequences were grave. The builder started carrying one site, and the result was very bad.

I still needed the agents to improve the tool. After that I should have told them, in the instructions, that site-specific rules do not belong in the skill.

The core problem is that I left that rule unsaid.

From now on I will specify it: no site-specific rules.

**Shared context**

I used too many agents and too many steps. The agents did not have the context they needed to move forward. The pages got worse as the run went on.

I still needed agents to split the work. After that I should have given fewer agents the context for the next step.

The core problem is that I treated more agents as better output.

From now on I will use fewer agents, and I will give them the context they need before they continue.

**Smaller iterations**

I wanted the pipeline to work, so I stayed on the surface. I did not look at the lower level, at what the agents were actually doing, or whether my assumptions about the skills and their behaviour were true.

I still needed to build the big things first and get something running. After that I should have refined it, tried a new idea, and tested it quickly.

The core problem is that I tried to improve a big system in one shallow pass.

From now on I will pick one feature, look at what actually happens, and test a small change before I move on.

## **Sprint 4**

20 November to 16 December.

**Builder rewrite**

On 20 November I gave the builder to Claude Opus 5.5 and instructed it to change the builder. The goal, the scope and the checks were already set. The test was the Towmotive home page, 11 sections, at 1200 pixels.

Before hand one agent had been trying to place the whole page. My hypothesis was that it was too much for one agent, so I split the work into three jobs.

Setup writes one short instruction file per section. I start a subagent for every section and give it that file as its prompt. The subagent builds that one section from a compact digest and writes a result file, also when the section fails. It does not put the section on the design canvas. A last step places the finished sections on the page and writes the scorecard.

The workers could not reliably turn the measurements into Framer spacing. CSS margins do not map onto a Framer stack, so copying the numbers failed. I added `layout-plan.mjs`. It reads the measured boxes and writes the stack, and the worker builds that.

I ran this builder twice on Towmotive. Both times it placed all 11 sections. I compared the 8 December page with the older Towmotive page from before the rewrite. The new one was better.

On the rewritten builder, Towmotive:

|  |  |
| --- | --- |
| Sections placed | 11 of 11, on 23 November and on 8 December |
| Desktop build, 8 December | 41 minutes |
| Font, size, weight, line height, letter spacing, text colour | 115 of 115 |

The gaps were the miss. The script found 18 of 28 within 2 pixels. Unfortunately, the worker had marked that check done. One card also lost a shadow that was already in the measurement.

The two pictures are that 8 December page, Framer branch `Towmotive-sprint 4`. Left is the capture, right is the published branch preview. The hero is the section where the text sits in the same places. The product cards are the section the build notes tie to a missing card shadow: on the preview the titles sit flatter on the photos than on the capture.

![Towmotive hero, capture and Framer branch Towmotive-sprint 4](evidence/sprint-results/sprint-4-towmotive-hero-1200-compare.png)

![Towmotive product cards, capture and Framer branch Towmotive-sprint 4](evidence/sprint-results/sprint-4-towmotive-cards-1200-compare.png)

**Breakpoints**

From 25 November to 4 December I added tablet and phone on top of a finished desktop build. A script compares that build with the live page at 810 and at 390 and writes what differs. A short program applies the list to a replica, Framer's linked copy of the desktop section. A replica cannot add, remove or move a layer, so an agent builds the row when the list cannot describe the change. The first tests were single Towmotive sections. The full runs were on zeppelin-cat.nl. I repeated that run three times, and I interviewed Jasper Peters.

On the breakpoints, zeppelin-cat. A desktop build of that site took 78 minutes.

|  | **2 December** | **4 December** | **4 December, again** |
| --- | --- | --- | --- |
| Time | 35 min | 44 min | 40 min |
| Rows built, of 20 | 16 | 15 | 16 |
| Height of the built rows | within 1 px | within 1 px | within 1 px |

The height was met by making the text smaller, so Inter still wrapped onto the same number of lines. The page looked wrong anyway.

These two are section 02, Gouden Lease Deals, from the second 4 December run, Framer branch `zeppelin-cat-nl-bp4`. Left is the live page, right is the preview. At 390 the live body is larger and is cut off. The preview text is smaller, so the sentence fits, and the row stays the same height.

![Zeppelin-cat section 02 at 810, live and Framer branch zeppelin-cat-nl-bp4](evidence/sprint-results/sprint-4-zeppelin-02-810-compare.png)

![Zeppelin-cat section 02 at 390, live and Framer branch zeppelin-cat-nl-bp4](evidence/sprint-results/sprint-4-zeppelin-02-390-compare.png)

**Model comparison**

The builder had just gotten so much better that I wanted to check whether Claude Opus 5.5 really is the stronger model. I read the Artificial Analysis comparison with Grok 4.7.

When it comes to my Benchmark analysis Opus 5.5 did came out like the stronger model. On the public tests it was better at solving coding tasks, computer tasks (like gathering information and sending an email), following a long list of simple steps is close and Grok 4.7 was better in admitting that he does not know something. For innovative problem solving, Opus comes out ahead.

**Recommendations**

I recommend Claude opus 5.5 the innovative problem-solving tasks, such that less time will be spent debugging the outputs of a less competent model

I recommend writing a table with the measurement score straight from a script, such that the agents are not able to hallucinate the outcomes themselves.

I recommend adding a percentage based review scripts to make the make the improvement more measurable, such that it is clear between versions how much the metrics improve exactly.

I recommend changing the breakpoints that tool buildts to 1920, 1440, 810, 390, as the industry standard used by the designers at fightclub.

I recommend adding the brand fonts to the framer project by hand before the rebuild, because it cannot be automated

**Reflection**

I almost signed the Towmotive page off. Eleven sections were on the page, the text styles all matched, and the worker said the gaps were fine. Ten of them were not.

The breakpoint runs got me the same way. The heights were within a pixel and I was happy with that table. Then I saw the letters were just smaller. The height was right because the text had been squeezed.

**Builder and instructions**

In sprint two and three I mostly focused on the data side. I tried to make the data fit and make the data work. I tested a lot of different configurations with different data types.

In sprint four I discovered that the builder, and the command I give to an agent, matter more than the data I give him.

The core problem is that I started with the data, and only later looked at the builder and the instructions.

From now on I will focus first on the skills and on what I instruct the agent to do. After that I will decide what data to give him. That makes it easier to test whether the agent can do the task, and then to get the data he needs.

## Conclusion

From 31 Aug to 18 Sep the assignment moved from a Directus-to-frontend proposal to a Concrete-to-Framer proof of concept. The preliminary research found that existing imports can produce flat frames or code instead of reusable native Framer components, and that responsive behaviour, interactions and content mapping can still require manual correction. The AI-assisted pipeline in the project plan was a proposal. I had not validated it. The pages from that phase are Preliminary research overview, project plan 1.5, an early gap analysis and a stakeholder register. There was no kanban board.

From 21 Sep to 9 Oct I replaced the fixed plan with project plan 2.0: a prioritised backlog, regular evaluation moments, a risk register, and indicative deliverables. Interviews with Jasper Peters turned the gaps between the current and desired process into user stories. Youp Verkooijen advised collecting enough website context, dividing the migration into steps, crawling HTML, CSS and screenshots in several passes, and giving native Framer components explicit instructions. The Playwright and MCP workflow was a proposed direction. I had not validated it. The capability report started on 5 Oct and was not finished in the sprint. I spent much more time on research than on prototyping, including time on the Framer API. The kanban board existed and no task had been started. The deliverables I listed were Ring and the gap analysis.

The notes place Sprint 2 from 12 Oct to 30 Oct. I wrote that splitting the pipeline into capture, digest, structure and build was a valid way to set up a website reconstruction in Framer. In the recorded run the agent created colour and text styles, five section templates, buttons, a header and a footer. I could not verify that every section had a template, and the planned handoff report was not written. A full run took 34 minutes. In my comparison, Framer's built-in AI agent seemed to rebuild the page faster and produce a better result, although it still made mistakes. My command-line agent took longer, and the Framer CLI did not give it the same overview of the project. The script captured only one button per category. Pausing for confirmation at each width, and reviewing the proposed sections, did not add value, because the digests were difficult to review manually. The coverage check did not prove useful either. I then removed the coverage check, the matching of sections across widths, and the section review. In this iteration, giving the agent more context seemed to make the output worse.

Sprint 3 runs from 2 Nov to 20 Nov. I captured one width and let the pipeline run through to Framer components without stopping. I also left an unattended improvement loop running overnight on Yellow Hive. For every metric that had not been met, an agent analysed it and looked for a fix. Another agent synthesised those outputs into a few fixes, another reviewed them, and another implemented them. The loop ran again when the score was under 80%. The metrics looked as if the agents had passed 80%. The same run had written Yellow Hive's computed styles and structure into the skill. The last pass took 2 hours and 18 minutes. No single agent had the whole picture, and the outputs got worse as the run went on. There was a small improvement in the visual quality. The unattended experiment did not yield the expected results.

Sprint 4 runs from 20 Nov to 16 Dec. I gave the builder to Claude Opus 5.5 for the Towmotive home page, 11 sections, at 1200 pixels. Setup wrote one instruction file per section. A subagent built that section from a digest and did not place it on the canvas. A last step placed the finished sections and wrote the scorecard. I added `layout-plan.mjs` because CSS margins do not map onto a Framer stack. Both runs placed 11 of 11 sections. The 8 Dec desktop build took 41 minutes. Font, size, weight, line height, letter spacing and text colour matched on 115 of 115. The script found 18 of 28 gaps within 2 pixels. The worker had marked that check done. One card lost a shadow that was already in the measurement. On the Artificial Analysis comparison I read, Opus 5.5 was better at coding tasks, computer tasks and innovative problem solving. Following a long list of simple steps was close, and Grok 4.7 was better at admitting that it does not know something. A desktop build of zeppelin-cat.nl took 78 minutes. The three breakpoint runs took 35, 44 and 40 minutes, built 16, 15 and 16 of 20 rows, and kept the height of the built rows within 1 pixel. The height was met by making the text smaller. The page looked wrong anyway.
