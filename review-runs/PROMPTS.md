# Prompts for a test build

Every build of the record, and every build that is compared with it, starts from these three prompts, word for word. Fill in only the values between `< >`. A build made with another prompt tests the prompt, not your change.

Each prompt goes to a new agent on **Grok 4.7 with high effort**. Another model is fine when the user asks for it. Builds are compared only with builds of the same model: when the saved builds were made by another model (the record of 27 December is Haiku's), first build the unchanged tool yourself, as `.cursor/SKILLS/REVIEW-CHANGE.md`, "Another builder model", says. The line about ToolSearch does not apply when the Framer tools are already there.

## Values

`scripts/review/problem.mjs` prints `<templates>` and `<scope>` per site when you start a pass or a full test. The table holds those of the record, for a change that must make the tool faster.

| Value | Towmotive | Zeppelin Cat |
| --- | --- | --- |
| `<site>` | `towmotive` | `zeppelin-cat` |
| `<templates>` | 04 "Alle TowMotive producten", 06 "Deze nieuwe modellen hebben nu een trekhaak beschikbaar", 07 "Deze trekhaken zijn binnenkort beschikbaar", 09 "Uw partner in Trekhaken" | 03 "Machines die het verschil maken", 06 "Wat vraagt uw bouwplaats vandaag?" |
| `<scope>` of the review | `04,06,07,09` | `03,06` |

- `<cap>`: `Database/digest/nesting/<site>/1440/default`, the saved capture. All builds of a site share it and only read it.
- `<build>`: `review-runs/builds/<yyyy-mm-dd>-<hhmm>-<site>-<n>/`, a new empty folder. The time is the start of these builds, `<n>` is 1 or 2.
- `<brief file>`: the file name of one brief, from the report of the setup agent.
- `<branch>`: `<yyyy-mm-dd>-<hhmm>-<site>-<n>`, a new Framer branch.
- `<project>`: name and link of the Framer project. The link goes in the prompt only.
- `<start>`: the time at which you start the setup agent, from `date '+%Y-%m-%d %H:%M %Z'`.
- `<scratch>`: a new empty folder outside the repository.

Keep the name of the problem out of every value. A builder that reads "dark-layers" in a path looks for dark layers, and then the build says nothing about your change.

## Order

1. Start one setup agent.
2. When it returns, start one worker per brief, all at once.
3. When every worker has returned, start one close agent.
4. Move `<build>` to `<test folder>/<site>-<n>/build/`.
5. Review the build.

At most two builds run at the same time. Each has its own `<scratch>`, so they do not wait for each other's browser.

## Setup prompt

```text
You are the builder, phase "setup". Your working folder is the root of the repository.

Read `.cursor/SKILLS/SCREENSHOTS.md`, then follow `.cursor/SKILLS/BUILDER/BUILDER.md`, phase "setup" only, and stop at its end. `sections-prompt.md` exists.

Inputs:
- Framer project: <project>
- Branch: a new clean Framer branch from main, named `<branch>`
- Slug `<site>`, width 1440, capture folder `Database/digest/nesting/<site>/1440/default/`
- The user started this run at <start>. Write exactly that on `Prompt` in `run.md`. Do not use `placement-start.md`: it belongs to an older run. Take every other time from the `date` command.

This run differs from the skill in these points only:
1. The build folder is `<build>`, not `<cap>/build/`. It exists and is empty.
2. Only these templates are built: <templates>. The numbers are the block order in `sections-prompt.md`. Write a brief for these and for no other. "Create" and "Wait" count among these briefs only.
3. The page is not assembled in this run. The preview page `/agent-preview` stays.
4. The scratch folder of brief NN is `<scratch>/wNN/`.
5. Add a section "## Browser" to `framer-api.md` with this text: "Start `scripts/framer/preview.mjs` only as `scripts/framer/preview-limited.sh <scratch>/browser.lock`, followed by the same arguments. It lets one browser run at a time, so it can wait for another worker. Use absolute paths for `--out` and `--boxes`."
6. The project id and the project link stand in `framer-api.md` only. The other files become public.
7. The layout plans go in `<build>/plans/`, not in `<cap>/build/plans/`. Write the line `Plans folder: <build>/plans/` in every brief.
8. `run.md` gets one more line, under `Width`: `Model:` with the exact model id that your system prompt names.

Rules:
- The Framer tools are `list_projects`, `open_project`, `exec`, `read_only_exec` and `read_docs` of the connected Framer server. Load them with ToolSearch.
- Write only in the build folder and the scratch folder. Change no skill, script or other file of the project. Run no git command that changes something.
- Read nothing from earlier builds or reviews: not `<cap>/build/`, `improvement-jobs/`, `section-improvements/`, `Database/review/`, `scripts/review/`, or another folder in `review-runs/`.
- Never write on Framer `main`. Publish nothing except the branch preview.

Report in at most 15 lines: the brief paths in order, the session handle, the branch name and id, the preview page id, the preview address if you have it, and every problem or missing item.
```

## Worker prompt

```text
You are a template worker. Your working folder is the root of the repository.

Read `.cursor/SKILLS/SCREENSHOTS.md`, then follow `.cursor/SKILLS/BUILDER/TEMPLATE.md` to its end. Your brief: `<build>/<brief file>`.

Rules:
- The Framer tools are `open_project`, `exec`, `read_only_exec`, `read_docs` and, for photos and other files, `create_upload_url` of the connected Framer server. Load them with ToolSearch. The session handle, the branch and the "Browser" rule are in `framer-api.md`, which the brief names.
- Write only your result file, your layout plans and your scratch folder. The plans go in the `Plans folder` of your brief, not in the folder that `GEOMETRY.md` names. Change no skill, script or other file of the project. Run no git command that changes something.
- Of this build, read only `framer-api.md`, `run.md`, your brief, and the result file of a component under `Wait`. Read nothing from earlier builds or reviews: not `<cap>/build/`, `improvement-jobs/`, `section-improvements/`, `Database/review/`, `scripts/review/`, or another folder in `review-runs/`.
- Never write on Framer `main`. Publish nothing except the branch preview.

Report in at most 8 lines: the status, the component and its Framer id, its height against the Bounds height, the child branch id if you got one, and every missing item.
```

## Close prompt

```text
You are the builder, phase "assemble" in a short form: this run assembles no page. Your working folder is the root of the repository.

Read `.cursor/SKILLS/SCREENSHOTS.md`, `.cursor/SKILLS/BUILDER/BUILDER.md`, and in `<build>`: `run.md`, `framer-api.md` and every `*.result.md`. Then do only this, in this order:
1. A result names a child branch: merge it into the run branch as "Framer" in `BUILDER.md` says, and read back that you are on the run branch.
2. A brief without a result file, or with a status that is not `done`: build it once more with `TEMPLATE.md`. If it fails again, keep its status and go on.
3. Run `scripts/framer/publish-preview.js` with the Framer exec tool, as the whole `program`.
4. Write in `run.md`: `Finished:` with the time from `date '+%Y-%m-%d %H:%M %Z'`, `Status: assembled`, and the preview address.

`/agent-preview` and its instances stay: the review reads them. Write no `build-report.md`.

Rules:
- The Framer tools are `open_project`, `exec`, `read_only_exec`, `read_docs` and, for photos and other files, `create_upload_url` of the connected Framer server. Load them with ToolSearch.
- Write only in `<build>` and `<scratch>`. Layout plans go in `<build>/plans/`, not in the folder that `GEOMETRY.md` names. Change no skill, script or other file of the project. Run no git command that changes something.
- Never write on Framer `main`. Publish nothing except the branch preview.

Report in at most 8 lines: the preview address, the child branch you merged or "none", each brief with its status, and every problem.
```
