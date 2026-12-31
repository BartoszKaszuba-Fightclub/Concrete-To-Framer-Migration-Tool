# Handover: Concrete to Framer migration tool

Date: 21 December 2026
Git branch: `clean-layers-optimization`
Last commit on this branch: `b7293a2`

This note is for the next person who runs or changes the tool. Design, current capabilities with test results, and next steps are left empty on purpose.

The working tree is not the same as the last commit. Skills and breakpoint scripts on disk already use a 1440 build and the 1920, 1440, 810 and 390 breakpoints. Older documents still describe 1200, 810 and 390.

## Research conducted - Most important advice

The assignment is to recreate Concrete CMS pages in Framer so a designer can still edit the result. Fightclub designers currently capture a site, move it through Figma, and correct it in Framer. Jasper Peters named visual accuracy, responsive behaviour and editability as the qualities to judge. Youp Verkooijen advised collecting HTML, CSS and screenshots in several passes, and giving native Framer components explicit instructions. Sources: `Concrete-to-Framer-sprint-report.md`, Sprint 0 and Sprint 1.

### Split the work, and keep the files

A full page is too much for one agent. The builder that finishes a page writes one brief per section, starts one worker per brief, and places the finished sections in a last step. Progress lives in files, so a new worker can replace a failed one. Source: `docs/skill-improvement-write-up.md`, `docs/builder-improvement-2026-12-14.md`.

One skill per activity. A short skill is cheaper than a skill that holds the whole job. After the November unattended loop, extra rules made the last pass take 2 hours and 18 minutes. Source: sprint report, Sprint 3.

Keep the brief, the capture and the source-to-layer map in files. A Framer MCP session does not keep a stored value after it is reopened. Source: capability report, recommendation 4, `legacy/docs/framer-ai-capability-report/Framer AI capability report - assessor brief.md`.

Use a few agents with shared context. Too many small agents, each with a snippet, made the November outputs worse. Source: sprint report, Sprint 3.

### Do not change the kit for one site

A rule that copies one site's classes, sizes or structure is not allowed. In the November loop the agents wrote Yellow Hive's styles into the skill, and the scores then fell: 23 of 32, then 21 of 34, then 19 of 34. A later run with no new rule scored 26 of 31. Source: sprint report, Sprint 3; `docs/builder-improvement-2026-12-14.md`.

Leave the skills and scripts unchanged while a page is being built. A hand repair in Framer goes on the scorecard. It does not count as a skill pass. Source: builder-improvement document, section 8.

### Measure the page. Do not trust the agent's own score

Spacing comes from measured boxes. CSS margins do not map onto a Framer stack. `scripts/digest/layout-plan.mjs` writes the stack from those boxes. Source: `GEOMETRY.md`; sprint report, Sprint 4.

A worker must not mark its own check as done. On the 8 December Towmotive page the worker marked the gap check met. The script found 18 of 28 gaps within 2 pixels. Source: sprint report, Sprint 4.

A height within 1 pixel is not a pass. On zeppelin-cat the breakpoint rows kept the height by making the text smaller, so Inter still wrapped onto the same number of lines. The page looked wrong. Source: sprint report, Sprint 4.

Take the score from a script report, after a person has read the compare images. Fail a row when the font, the icons, the text colour, the line breaks or the desktop menu are wrong. Source: builder-improvement document, section 8.

Pictures of Framer work come only from the published branch preview, through `scripts/framer/preview.mjs`. A Framer screenshot in the agent context can end the chat. On zeppelin-cat, two 672 × 1 px lines in section 10 did that. Source: `.cursor/SKILLS/SCREENSHOTS.md`.

### Build on a branch. A person releases the site

Use Framer MCP as the builder. Build on a Framer branch. Publish only the branch preview. A designer merges and publishes. A Server API publish from main can reach the live site. Source: capability report, recommendations 1 and 5.

Upload the client's fonts by hand before the rebuild. Framer MCP cannot upload a font file. Source: sprint report, Sprint 4; `docs/atomic-reuse/research/custom-fonts.md`.

Use Framer's default breakpoints: Desktop 1920, Laptop 1440, Tablet 810, Phone 390. Build components first, then the page, then the breakpoints. Avoid fixed widths on page elements. Source: Jasper Peters interview, `docs/component-tests/2026-11-25-three-breakpoints/evidence/expert-interview.md`.

### Match the model to the job

On the Artificial Analysis pages read on 14 December 2026, Claude Opus 5.5 was stronger at coding, at a computer task where every check must pass, and at reasoning to a correct answer. Grok 4.7 was close on a long list of simple steps, and more often left a miss open instead of writing a wrong answer. No stored run gave both models the same prompt and the same right to edit the kit, so those scores do not assign a Towmotive page to a model. Source: `docs/builder-improvement-2026-12-14.md`, section 7.

Give coding, a screenshot-style computer task, and reasoning to Opus 5.5. Give a long written workflow to Grok 4.7. On a legacy Cursor plan, Max Mode costs the API price plus 20 percent. Source: same document, section 8.

### What the paused atomic-reuse work advised

Jasper Peters said the 1200 builds used too many loose layers. He asked for components from the inside out: button, card, slider, section. The atomic-reuse test on branch `atomic-reuse` copied Basis components and then adjusted them. That work is paused. The last handoff is `docs/atomic-reuse/handoff.md`, dated 9 December 2026. The active pipeline on this branch builds from the capture. It does not start from Basis.

## design

Left empty on request.

## current capabilities/testing and results

Left empty on request.

## How to use it

The tool captures one public page, writes measured files, and rebuilds that page in Framer through an agent. A person starts the run and reviews the preview. The agent follows the skills in `.cursor/SKILLS/`.

### Setup, once per machine

Node.js 22 or newer. This machine has Node v24.20.0.

```bash
npm install
npx @framer/agent setup
```

`npm install` adds the `@framer/agent` CLI. `setup` installs the Framer skills into the home directory. Each person runs `setup` once. Source: `README.md`.

Connect Framer MCP at `https://mcp.framer.com/mcp`. In Cursor that server is `framer` in `.cursor/mcp.json`. Sign in when the tool asks.

The Framer project used in the recorded runs is Enchanting Whoever, id `B64kxxljgwceYGrBUPBt`. Name the project you want. Do not let the agent pick a project on its own.

Upload the site's fonts in Framer before the run: Workspace Settings, Fonts, or the font picker on that project. The builder does not substitute a missing font. A missing font is one line in `run.md`.

`.env` holds `FRAMER_TOKEN` for Server API scripts. The active builder uses Framer MCP. Do not print the token. Do not commit `.env`.

### Start a full run

Open this repo in Cursor or Claude Code. Ask the agent to capture a public page and build it in Framer. The orchestrator skill is `.cursor/SKILLS/ORCHESTRATION.md`.

Answer three questions before any capture:

1. The website URL.
2. The Framer project name or link.
3. Whether to create a new Framer branch, or use an existing branch that is still clean.

The default build width is 1440. After the 1440 page is assembled, the run adds 1920, 810 and 390, and sets the page breakpoints to Desktop 1920, Laptop 1440, Tablet 810 and Phone 390. Ask for one width only if you want to skip the breakpoint phase. Name a width if you do not want 1440.

After those three answers the run is unattended until the report exists. The orchestrator does not build the page itself.

### What the run does

1. Collector, `.cursor/SKILLS/COLLECTOR.md`. Deletes the previous capture for that slug and width, then captures the page, writes tokens, then writes digests. It does not open Framer.
2. Section agent, `.cursor/SKILLS/SECTIONS.md`. Writes `sections-prompt.md` with one band per section and pixel bounds.
3. Builder setup, `.cursor/SKILLS/BUILDER/BUILDER.md`. Opens the project, creates or checks the Framer branch, creates colour and text styles, and writes one brief per section.
4. One organism worker per brief, `.cursor/SKILLS/BUILDER/ORGANISM.md`, all at once. Each worker builds one section as a Framer component.
5. Builder assemble. Places the sections on one page, checks the published branch preview, and writes `build-report.md`.
6. Breakpoint coordinator setup, `.cursor/SKILLS/BREAKPOINTS.md`. Captures the other widths and writes one program per section and width.
7. One breakpoint worker per section, `.cursor/SKILLS/BREAKPOINT-WORKER.md`. Builds 1920 when that row is not `same`, then 810, then 390.
8. Breakpoint coordinator close. Verifies built rows, puts the variants on the page, writes `findings.md`.

### Where the files land

Slug comes from the URL path unless `--slug` was passed.

| What | Path |
| --- | --- |
| Capture | `Database/digest/nesting/<slug>/<width>/default/` |
| Tokens | `Database/digest/tokens/<slug>/<width>/tokens.json` |
| Screenshot | `Database/Screenshots/<slug>/<width>/default/screenshot.png` |
| HTML snapshot | `Database/snapshots/<slug>/<width>/default/snapshot.html` |
| Section prompt | `Database/digest/nesting/<slug>/<width>/default/sections-prompt.md` |
| Build files | `Database/digest/nesting/<slug>/<width>/default/build/` |
| Desktop report | `Database/digest/nesting/<slug>/<width>/default/build-report.md` |
| Breakpoints | `Database/breakpoints/<slug>/` |
| Breakpoint findings | `Database/breakpoints/<slug>/findings.md` |

### Check the result

The orchestrator reports the project, the branch, the section prompt, the tokens, the page, `build-report.md`, `findings.md`, and the branch preview URL.

Read the scorecard in `build-report.md`. A row is `met` only when the evidence cites a file, a Framer node id, or the assemble check. Read `findings.md` for each section and width.

Open the compare images the scripts print, or their parts, each at most 1600 px tall. Live is on the left. Framer is on the right. To measure again:

```bash
node scripts/framer/preview.mjs --url <preview url> --path <page path> --width <W> --page --out <file.png>
```

Publish only with `scripts/framer/publish-preview.js`, or with a run program that publishes at its end. Never publish staging or production. Never edit Framer `main`.

### Run one step by hand

Use this when a full run stopped, or when you only need a capture.

Capture, tokens, digests, in that order, one after another:

```bash
npm run extract:generic -- <url> --widths 1440 --height 900 --components all
```

```bash
node --import tsx scripts/design-tokens/cli.ts \
  --structure Database/digest/nesting/<slug>/1440/default/structure.json \
  --computed Database/digest/nesting/<slug>/1440/default/computed.json
```

```bash
node --import tsx scripts/digest/cli.ts \
  --structure Database/digest/nesting/<slug>/1440/default/structure.json \
  --computed Database/digest/nesting/<slug>/1440/default/computed.json \
  --all \
  --tokens Database/digest/tokens/<slug>/1440/tokens.json \
  --screenshot Database/Screenshots/<slug>/1440/default/screenshot.png
```

Pass `--widths 1440`. If `--widths` is omitted, `scripts/generic-extractor/cli.ts` still captures 1200. The collector skill says 1440. The extractor default was not changed with that skill.

Then start the matching skill: sections, builder setup, organism workers, assemble, breakpoints.

### Rules that apply on every run

- One public page. Hover, focus and open menus are not captured. The page is captured as it first appears, after the cookie banner is dismissed.
- A cookie banner with no dismiss control fails the capture.
- Native Framer layers. Custom code only for one named case.
- No Framer program takes a screenshot. No Playwright or browser MCP picture.
- Workers share the session handle from setup. If a worker returns `own session`, start the rest at most 6 at a time.
- Layer names keep the plan id, for example `n-000582 Intro wrap`. The breakpoint phase finds layers by those names.

## known issues and risks

### The working tree and the documents disagree

Skills on disk say the build width is 1440 and the breakpoints are 1920, 1440, 810 and 390. Those skill and script edits are uncommitted on `clean-layers-optimization`. `scripts/generic-extractor/width.ts` still defaults to 1200. `changelog/poc-version-2.md` and `docs/architecture/c4-main.md` still describe 1200. If `--widths` is omitted, the extractor captures 1200 even when the collector skill says 1440.

`README.md` only covers install. It does not say how to start a run.

### Checks that can pass a wrong page

The builder scorecard is written by the assemble agent from worker result files and the assemble check. Earlier runs marked a gap check met while the script found 18 of 28. Height checks on zeppelin-cat passed while the text had been made smaller.

Breakpoint visual questions cover broken words, cut-off text, order, empty bands, equal card sizes, overlap and alignment. They do not, by themselves, fail a wrong font, missing icons, or a desktop menu that stays visible at 810 and 390. Those faults were found on the Towmotive sprint 4 page. Source: `docs/component-tests/2026-12-09-towmotive-sprint-4/report.md`.

`LAYOUT.md` places a fixed or sticky overlay on the viewport box and does not use CSS `position: fixed`. The page check does not measure that overlay.

### Capture gaps

The collector does not record text alignment, italics or rotations. Alignment is read from the screenshot crop when the layout plan asks for it. Source: case study, section 5 and section 6.

Hover, focus and open menus are not captured. The Towmotive sprint 4 report counted 91 hover rules on the live CSS and 0 hover variants in Framer.

A margin read at load can differ from a later read. The case study found the Towmotive page container margin at 0 pixels just after load and 30 pixels later. Builders should use positions. That margin value depends on when it is read.

The live site can change after the capture. Logos and cards on Towmotive have swapped between visits. Compare against the saved screenshot from that capture.

A covering cookie banner with no dismiss control stops the capture. A banner that stays after a failed dismiss can leave part of the page out.

### Framer limits

Framer MCP cannot upload a font. If the font is missing, setup writes one line in `run.md` and does not substitute another font. The page will not match until the font is in the project.

`link.href` cannot be set on a component instance. On the 21 December Towmotive run on branch `azure-quartz`, Photo Card instances kept `https://towmotive.com/producten/trekhaken` because the instance href could not be set. Source: `Database/digest/nesting/towmotive/1440/default/build/run.md` and the section result files.

A replica cannot add, remove or move a layer. When 810 or 390 needs a different structure, the row is `partial` or `needs-worker`.

Framer can move the first write on a run branch to a child branch. That is not an error. Assemble or breakpoint close must merge that child into the run branch. Never merge into main.

The account has an active-session limit. Workers share one session so that limit does not cap the worker count. The fallback where a worker opens its own session was not tested in Cursor. Source: `BUILDER.md`.

A Framer screenshot, or a picture with an extreme size, can end the chat with "Invalid Image". Start a new chat. Do not repeat that step.

Session handles expire. Open the project again on the same branch and repeat the last program.

`TOKENGEN.md` part B says links do not get variables, because a Framer link variable cannot hold a default. The Goal paragraph at the end of that file still says "link variables and hrefs". A worker that follows the Goal line can leave links empty.

### Scope the current pipeline does not cover

CMS import, SEO, animations, working forms, languages, and production release are outside a normal run. The capability report assigns CMS import to a Server API script and languages, fonts, merge and release to a designer. The active skills do not run that CMS path.

The atomic-reuse kit under `.cursor/SKILLS/ATOMIC/` is not started by `ORCHESTRATION.md`.

One page per run. Similar pages are not grouped into a CMS collection.

### Tests and speed

`COLLECTOR.md` still says `npm test` must pass. `package.json` still runs `playwright test`. The `tests/` folder was deleted in commit `6b98776` on 19 November 2026 and is not in this tree. `npm test` cannot be the collector's done check.

Recorded full builds took tens of minutes: Towmotive desktop 41 minutes on 8 December, zeppelin-cat 1200 about 78 minutes, Towmotive breakpoints about 98 minutes. The 15-minute generation target in the older test reports was not met. Source: `notes/impact.md`, `improvement-jobs/MEMORY.md`. Script steps such as the layout plan take about a second. The time sits in agent and Framer turns.

### Publish and project safety

`publish-preview.js` refuses to publish on main, and refuses a target other than the branch preview. A person, or a different script, can still publish from main through the Server API. Keep writes on the run branch.

Setup can write into the wrong project if the named project is skipped. `BUILDER.md` now stops when the named project is not reachable. Name the project in the start prompt.

### Current run left unfinished

On 21 December 2026 a Towmotive run at 1440 started on Framer project Enchanting Whoever, branch `azure-quartz` (`lz3omf18r`). `run.md` says status `sections done`. Assemble was not started. The preview page `/agent-preview` was not deleted. There is no `build-report.md` and no breakpoint folder for that run. Treat that branch as an unfinished desktop build.

## next steps

Left empty on request.

## Sources

- `README.md`
- `.cursor/SKILLS/ORCHESTRATION.md`, `COLLECTOR.md`, `SECTIONS.md`, `BUILDER/BUILDER.md`, `BUILDER/ORGANISM.md`, `BUILDER/GEOMETRY.md`, `BUILDER/LAYOUT.md`, `BUILDER/TOKENGEN.md`, `BREAKPOINTS.md`, `BREAKPOINT-WORKER.md`, `SCREENSHOTS.md`
- `scripts/generic-extractor/cli.ts`, `scripts/generic-extractor/width.ts`, `scripts/framer/publish-preview.js`
- `Concrete-to-Framer-sprint-report.md`
- `docs/builder-improvement-2026-12-14.md`
- `docs/skill-improvement-write-up.md`
- `docs/component-tests/2026-11-25-three-breakpoints/evidence/expert-interview.md`
- `docs/component-tests/2026-12-09-towmotive-sprint-4/report.md`
- `docs/atomic-reuse/handoff.md`, `docs/atomic-reuse/research/custom-fonts.md`
- `legacy/docs/framer-ai-capability-report/Framer AI capability report - assessor brief.md`
- `changelog/poc-version-2.md`, `docs/architecture/c4-main.md`
- `notes/impact.md`, `improvement-jobs/MEMORY.md`
- `Database/digest/nesting/towmotive/1440/default/build/run.md`
