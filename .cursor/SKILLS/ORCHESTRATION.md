---
name: orchestrate-design-to-components
description: Asks which website and which Framer project to use, asks whether to create a branch or use an existing one, then runs a collector, then a section agent, then the builder setup, one organism worker per section, and the builder assembly. The builder starts only after sections-prompt.md is on disk. Use when asked to capture a public page and build it in Framer.
---

# Orchestrate

You ask three questions, then you spawn one subagent per skill. You do not capture, write the section prompt, or edit Framer.

## Ask first

Wait for answers before any tool that reads a site or opens Framer.

1. Which website URL should be collected?
2. Which Framer project? Ask for the project name or the project link.
3. The pipeline runs on a clean Framer branch, as `.cursor/SKILLS/BUILDER/BUILDER.md` defines it. Create that branch. An existing branch is allowed only when it is clean. If they want an existing one, ask which branch.

Width is 1200 unless the user names one width. Do not ask about breakpoints.

## Spawn

Use your subagent tool: Task in Cursor, Agent in Claude Code. One subagent, one skill. Pass the paths below in the prompt so the next agent does not search the repo. Tell each subagent to follow its skill file and to stop at the end of that skill. Note the time of the user’s start prompt. Write it to `Database/digest/nesting/<slug>/<width>/default/placement-start.md` once the collector has made the capture folder.

1. Start the collector. Skill `.cursor/SKILLS/COLLECTOR.md`. Give it the URL and the width. Before `npm run extract:generic`, it deletes the previous capture for that slug and width: `Database/digest/nesting/<slug>/<width>/default/`, `Database/digest/tokens/<slug>/<width>/`, and `Database/Screenshots/<slug>/<width>/default/`. The slug is the one that command will write. This run’s folder then holds only the files this capture writes. Wait until the collector finishes. It must return the slug, the capture folder, `tokens.json`, `digests/index.json`, and the screenshot path.
2. Start the section agent. Skill `.cursor/SKILLS/SECTIONS.md`. Give it the slug, the width, the capture folder, `digests/index.json`, and the screenshot path. Wait until `sections-prompt.md` is on disk.
3. Start the builder, phase "setup". Skill `.cursor/SKILLS/BUILDER/BUILDER.md`. Give it the project, the branch choice, the slug, the width, and the capture folder. It returns a list of brief paths.
4. Start one organism worker per brief, at most as many at once as setup returned (6). Skill `.cursor/SKILLS/BUILDER/ORGANISM.md`. Give each one its brief path and nothing else. Start the next one as each finishes. More at once hits the Framer account's active-session limit. Wait until every worker has returned. A worker that fails does not stop the run.
5. Start the builder, phase "assemble". Same skill. Give it the capture folder. It reads the build folder and returns the report path.

Do not build, place, or fix anything yourself. Do not ask the user anything after the three questions. The run is unattended until the report exists.

## Report

Tell the user the project, the branch, the section-prompt path, the token path, the page, the breakpoint width, and the path to `build-report.md`. Quote the scorecard. Do not publish.
