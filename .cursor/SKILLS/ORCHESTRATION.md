---
name: orchestrate-design-to-components
description: Asks which website and which Framer project to use, asks whether to create a branch or use an existing one, then runs one collector that also writes the section prompt, then the builder setup, one template worker per section, the builder assembly, and the breakpoint phase for 1920, 810 and 390. The builder starts only after sections-prompt.md is on disk. Use when asked to capture a public page and build it in Framer.
---

# Orchestrate

You ask three questions, then you spawn subagents. The first agent captures the page and writes the section prompt in the same session. You do not capture, write the section prompt, or edit Framer.

## Ask first

Wait for answers before any tool that reads a site or opens Framer.

1. Which website URL should be collected?
2. Which Framer project? Ask for the project name or the project link.
3. The pipeline runs on a clean Framer branch, as `.cursor/SKILLS/BUILDER/BUILDER.md` defines it. Create that branch. An existing branch is allowed only when it is clean. If they want an existing one, ask which branch.

The build width is 1440 unless the user names one width. The breakpoint phase then adds 1920, 810 and 390, and sets the page breakpoints to Desktop 1920, Laptop 1440, Tablet 810 and Phone 390. Do not ask about breakpoints. Skip the breakpoint phase only when the user asks for one width only.

## Spawn

Use your subagent tool: Task in Cursor, Agent in Claude Code. Pass the paths below in the prompt so the next agent does not search the repo. Tell each later subagent to follow its skill file and to stop at the end of that skill. Tell every subagent that touches Framer to read `.cursor/SKILLS/SCREENSHOTS.md` first: no Framer program takes a screenshot, and pictures and sizes come only from `scripts/framer/preview.mjs` on the published branch preview. Note the time of the user’s start prompt. After the collector returns, write that time to `Database/digest/nesting/<slug>/<width>/default/placement-start.md`.

1. Start the collector. Skills `.cursor/SKILLS/COLLECTOR.md`, then `.cursor/SKILLS/SECTIONS.md` in that same session. Give it the URL and the width, and tell it to write the section prompt after the capture. Before `npm run extract:generic`, it deletes the previous capture for that slug and width: `Database/digest/nesting/<slug>/<width>/default/`, `Database/digest/tokens/<slug>/<width>/`, and `Database/Screenshots/<slug>/<width>/default/`. Unless the user asked for one width only, it also deletes the same three folders for 1920, 810 and 390, and `Database/breakpoints/<slug>/`. The breakpoint phase reuses any capture, `FIX` and row status it finds there, so data from an earlier build must not stay. The slug is the one that command will write. This run’s folder then holds only the files this capture writes. Wait until `sections-prompt.md` is on disk. It must return the slug, the capture folder, `tokens.json`, `digests/index.json`, the screenshot path, the section-prompt path, the page name, and each template’s name and bounds.
2. Start the builder, phase "setup". Skill `.cursor/SKILLS/BUILDER/BUILDER.md`. Give it the project, the branch choice, the slug, the width, and the capture folder. It returns a list of brief paths.
3. Start one template worker per brief, all at once. Skill `.cursor/SKILLS/BUILDER/TEMPLATE.md`. Give each one its brief path and nothing else. They share the session handle that setup wrote in `framer-api.md`, so the Framer session limit does not apply. If a worker returns `own session`, start the remaining workers at most 6 at once. Wait until every worker has returned. A worker that fails does not stop the run.
4. Start the builder, phase "assemble". Same skill. Give it the capture folder. It reads the build folder and returns the report path.
5. Start the breakpoint coordinator, phase "setup". Skill `.cursor/SKILLS/BREAKPOINTS.md`. Give it the slug, the URL, the project, the branch, and `<out>` = `Database/breakpoints/<slug>`. In Claude Code, use the coordinator model in `BREAKPOINTS.md` "Models". In Cursor, use the model of this run. It returns the list of sections to build, each with its status (`patchable`, `partial` or `needs-worker`).
6. Start one breakpoint worker per section, all at once, as in step 3. Skill `.cursor/SKILLS/BREAKPOINT-WORKER.md`. Give each one the slug, the section number, the project, the branch, `<out>`, and the session handle that setup returned. A worker builds 1920 (unless that row is `same`), then 810, then 390, of its section. In Claude Code, choose the model as `BREAKPOINTS.md` "Models" says. In Cursor, use the model of this run.
7. Start the breakpoint coordinator, phase "close". Same skill, inputs and model as step 5. It verifies the built rows, sets the page breakpoints to Desktop 1920, Laptop 1440, Tablet 810 and Phone 390 with each section on its checked variant, writes `<out>/findings.md`, and marks `<out>/state.json` complete.

Do not build, place, or fix anything yourself. Do not ask the user anything after the three questions. The run is unattended until the report exists.

## Report

Tell the user the project, the branch, the section-prompt path, the token path, the page, the breakpoint width, the path to `build-report.md`, and the path to `<out>/findings.md`. Quote the scorecard, the breakpoint table (rows built and rows `needs-worker`), and the "Page" table (sections on their replica and sections kept on Desktop, per width). Give the branch preview URL. Do not publish anything beyond the branch preview; never staging or production.
