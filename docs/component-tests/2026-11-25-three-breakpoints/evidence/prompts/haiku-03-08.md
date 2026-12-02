# Prompt

Haiku test of sections 03 and 08. Brief given to the Haiku agent on 2026-11-27 at 10:25.

```text
Follow the skill `.cursor/SKILLS/BREAKPOINTS.md` (in /Users/bartosz/Documents/Concrete-To-Framer-Migration-Tool) exactly. Read it fully first.

Task: add the 810 and 390 breakpoints for two sections of the finished 1200 build:
- section 03 (Waarom kiest u voor TowMotive?)
- section 08 (Het klant- en productportal van TowMotive)
That is 4 rows: 03@810, 03@390, 08@810, 08@390. Do no other sections.

Inputs:
- Slug: `home`. Page URL: https://www.towmotive.nl/ (captures already exist; you should not need it).
- Output folder `<out>`: `.scratch/bp-haiku`
- Framer: use the connected Framer MCP tools (`open_project`, `exec`). Project id `B64kxxljgwceYGrBUPBt`, branch id `zy4twb3k1` (branch name fix-test-10-04). Open exactly that branch. Never open or write any other project or branch.

Work until every row is built or has hit the stop rule. Then write `.scratch/bp-haiku/findings.md` as the skill's Report section says, and reply with the findings table plus the last bp-check summary line of each row.
```
