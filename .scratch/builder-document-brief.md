# What the document is, and the advice for the tool

Taken from the prompts on 14 December 2026. This file is the brief for the next edit. It is a process note. It is not a finding, and it does not go in the assessment document.

## What the document is

The document extracts insights from the runs. It explains the builder rewrite: what changed in the skill and in the scripts, what the Towmotive runs then produced, and what the next run should change because of that. A section ends with a summary of the insights in that section. What an agent did, and what it did wrong, belongs in that summary.

Two people read it. Assessors read it as evidence that each question was analysed and that each recommendation comes from a finding. The team reads it to decide how the next migration run is structured, and to show the result in the sprint.

The comparison is the cursor kit against the claude kit. The pictures are the 8 December page on branch `Towmotive-sprint 4`, at 1200 pixels, set against `silken-delta`. The 23 November page on `plush-ridge` is earlier context. That page had no breakpoints. It is not the page in the pictures. The document says this scope in the method, before the results.

A reader who has never seen a run should understand every test, every capture, and every kit name from the text alone.

## How the document has to read

Cursor kit and claude kit are the names. A date is only there to say when a page or a commit happened. The method says what a capture is and why it exists, before the results.

Each claim is one sentence of at most 30 words. A sentence stays only when it can become a change in a later run.

The tone is neutral. The text does not name a person as the one who chose, asked, or forgot. "The script was added because..." is the shape. The same rule is already in the component-test skill: no person's name as the subject of a choice or a manual step.

Nothing is filled in from memory. A visual claim has to be visible in the picture under that paragraph. If the picture does not show it, the sentence goes. Metrics are written as matched pairs out of checked pairs, for example 18 of 28 gaps. A metric records a pass. How close the page looks is in the picture under that part.

File history matches the commits. A file is not described as already present before the commit that added it.

The script that measures visual similarity is named. The text also says it was meant to score the old kit, and why that score is missing: the old layers have no capture ids, so the script cannot pair them.

Plain labels replace compressed ones. "What it still caught" becomes what the agent did, what it marked as not done, and what it marked as done while the page was still wrong.

Public tests stay short. Each one says how the test was run, what the score was, and what that means for this tool, in ordinary language. Blended score and practical deliverables stay out. Where the engineering blend is Terminal-Bench and FrontierCode, those two names are used. "Did not invent an answer" is written so a non-technical reader can see what the test did. "Facts correct" stays worded as it is until it is clear whether it means the model holds onto a fact.

## What the document has to contain

The old failures, each with the reason it breaks a build. Binding a variable before a layer exists. Telling the builder to spawn an agent it cannot spawn. Building the same nested digest twice. Reading a viewport field that does not exist. Leaving the first band with nothing that places it below a fixed header.

The visual comparison, before the skill changes. Side by side. Under each part, what that part of the earlier page got wrong and what the later page got right. Real shortcomings only.

The limits open the results. A shared list comes first, then a list for each model. The insight summary closes that section. Strengths, weaknesses, what each count means, and what the agents did sit in that closing summary.

The limits on both models, in a short list, and inside those limits what each model still did. Opus was allowed to change the kit. The Grok rows were not. Within that, the text says where a model noticed a miss and where it marked a wrong page as done.

The skill split and the new files, set against the old single skill. A short list of added files and what each one contributed. The layout plan, and the two fixes that are in the script and are not on the published page.

Where the short brief gets its information, and how that brief has to be shaped so the section agent can use it with the skills.

Whether packing the cursor kit's instructions into one skill made the run worse, worded only as far as the files support.

Checked facts live in `.scratch/builder-improvement-facts.md`, at most three sentences each, re-read from the repo. A claim that is not in that file was not re-checked.

## Advice for the next version of the tool

This is the advice in the prompts. The assessment document keeps the lines a later run can act on. Those lines are already in section 8.

### How the work is split

One agent builds one section. One agent for the whole page has too much in front of it, and the section comes out thinner.

A setup step writes one brief and a memory file per section. The section agent reads that and writes a result file. An assembly step places the sections. Another agent can pick up a section from the memory file without starting over.

Memory files are for the larger workflows, so the agent stays on one goal and the next agent can continue the work.

### How skills are written

One skill per activity, with the steps, the constraints, and the goal of that activity. Smaller skills, written in descriptive language. The cursor kit put the whole job in one place.

The claude kit's brief is very short. The next skill edit has to say where that brief's facts come from, and how the brief is structured so the section agent can use it.

Do not add a site-only rule after one failed section.

Claude is the model for improving the kit. The reason given is that it can rewrite a skill, name a failure in the same day, and has a skill checker that makes a weak skill easier to see. That reason is a working conclusion from the prompts. It is not a measured result of the Towmotive runs.

Grok follows a written workflow about as well. It is weaker when the task is to solve a code problem, to pass every check on a computer task, or to take the harder slice of an expert exam. It more often leaves a question open instead of writing a wrong answer. Assign Grok the workflow that is already written. When a kit step is assigned, record Terminal-Bench 4.1 and FrontierCode for that model and that effort, from the model page, on that day.

### How a run is scored and closed

Freeze the kit while a page is being built. A build worker does not edit the skill. A hand repair in Framer is written on the scorecard and does not count as a skill pass.

A row is not done when the font, the icons, the text colour, the line count, or the desktop menu is wrong, including at 810 and 390. Height within 4 pixels and seven yes answers are not enough. Gap and the other pair checks are a fraction: matched pairs out of checked pairs.

Put the site font in the Framer project before the 1200 build, when it is not already there.

Name the styles the section has to keep, including shadow and opacity, in the worker skill. The measurement file already held the shadow when a later round dropped it. The text says what a round is. It does not say the agent forgot, unless a source says that.

Rebuild sections 04 and 06 from the current layout plan, outside a worker who is banned from editing the kit. Section 04 uses the union box, so the link box covers the 40-pixel icon. Section 06 uses gap 0 and one spacer where the spaces differ, so the spacer does not add a second gap. Then run the pair check at 1200, 810 and 390. The published December page does not show those two fixes.

Reports stay in the neutral voice already required by the component-test skill.

## Still open

These were asked and were not closed as advice.

How the short brief tells the agent where to look, and how the brief should be structured.

Which structural differences, besides the split and the memory file, make the claude kit more likely to succeed.

Whether "facts correct" means the model is better at holding onto a fact. Leave that wording until it is answered.
