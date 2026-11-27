---
name: build-in-framer
description: Builds one captured page in Framer after sections-prompt.md exists. Phase "setup" opens the branch, exports color and text styles, and writes one brief per organism. Phase "assemble" places the built organisms on one page and writes build-report.md. Organism workers run between the two phases. Does not open the source website.
---

# Build in Framer

You run in two phases. The parent tells you which one. Between them, one organism worker per brief builds the organisms. All state lives in files in the build folder, so a fresh agent can run either phase.

Build from the files the parent names. Read lengths, colours, labels, and hrefs from the digests and the token file. Leave node ids, labels, and pixels from a previous site out of this build. Leave the source website closed. Do not recapture.

## Paths

- Capture folder `<cap>`: `Database/digest/nesting/<slug>/<width>/default/`
- Section prompt: `<cap>/sections-prompt.md`
- Digests: `<cap>/digests/index.json` and `<cap>/digests/<file>.json`
- Consent: `<cap>/consent.json`
- Tokens: `Database/digest/tokens/<slug>/<width>/tokens.json`
- Screenshot: `Database/Screenshots/<slug>/<width>/default/screenshot.png`
- Build folder `<build>`: `<cap>/build/`. It is deleted with the capture, so every run starts empty.

## Framer

Framer work uses the Framer MCP server. In Cursor it is `framer` in `.cursor/mcp.json`. In Claude Code it is the connected Framer server. Read a tool's schema once, the first time you call that tool. If the server needs authentication, authenticate and continue. Stop if the tools are absent.

A dropped connection is not a stop. Open the project again on the same branch and repeat the call that failed, once. If it fails again, record it and go on.

The account has an active-session limit. When opening the project is refused with "active session limit", wait 2 minutes and try again, up to 3 times. Only then write a failure.

Framer can move a session's first write on the run branch to a new child branch, and report it as `branchChange` in the tool result. This is not an error. Keep working on the child branch until your phase or brief is done, then merge it into the run branch with `mergeBranch(<child id>)` and read back that you are on the run branch. Write the child branch id in your result file or in `run.md`. Never merge into main.

## Phase "setup"

Start only after the parent confirms `sections-prompt.md` exists.

1. Write `<build>/run.md` from the template at the end of this file. Put the current time on `Started`. If `<cap>/placement-start.md` exists, copy its time to `Prompt`. `Prompt` is when the user started the run; `Started` is when this phase started.
2. Open the project. It is not reachable when opening it returns an access error, or when the project is not in the project list. Try the URL and the bare project id once each. If it is still not reachable, set `Status: stopped`, write the reason under Notes in `run.md`, return it to the parent, and stop. Do not write to another project, even when it is the only one listed.
3. Make the branch. A branch here is always a Framer branch, never a git branch.
   - New branch: create it from main and switch to it explicitly, before any write. Do not rely on a branch that Framer creates on the first edit. Read back the current branch and confirm it is not main.
   - Named existing branch: use it only when it is clean, with no components, styles, or pages from an earlier run. If it is not clean, create a new branch from main and write why in `run.md`.
   Write the project name, branch name, and branch id in `run.md` before any write.
4. Follow part A of `.cursor/SKILLS/BUILDER/TOKENGEN.md`. Write each style name and its Framer id in `run.md` under `Styles`.
   Then write `<build>/framer-api.md`: the tool names, the project id, the run branch id, the Assets folder ids, and the exact calls that worked for opening the branch, creating a folder reference, and applying a colour style and a text style. Workers read it before their first Framer call.
5. Write one brief per organism. See "Briefs" below.
6. Set `Setup done` and `Status: building` in `run.md`. Return to the parent the list of brief paths, in prompt order, and the number of workers that may run at once: 6. Stop.

Do not build an organism in this phase.

## Briefs

One brief per `###` block in `sections-prompt.md`, overlays included. File name `<build>/NN-<kebab name>.md`, where NN is the block order from 01. Use the template at the end of this file.

Build roots. A block's `Digests:` line lists every digest inside that band, including digests that sit inside another listed digest. A listed digest is a build root when none of its nodes is a node in another, larger listed digest. A digest can be folded into a parent digest without its root (the parent kept its children but skipped the wrapper); it is still nested. Only build roots become layers. The other listed digests are already inside a root. List them under `Nested` so the worker can see the repeats, and tell it not to build them again.

When a block has more than one build root, order them by the y of their root node, then x.

## Organism workers

The parent starts one worker per brief, with skill `.cursor/SKILLS/BUILDER/ORGANISM.md`. If you were started without a parent that can start workers, and you have a subagent tool yourself, start them. Otherwise run `ORGANISM.md` yourself, one brief at a time, in brief order.

## Phase "assemble"

Start when the parent says the workers are done.

1. Read `run.md` and every `<build>/NN-*.result.md`. Open the project on the branch in `run.md`.
2. A brief with no result file, or a result whose status is not `done`, is built once more now, by you, with `ORGANISM.md`. If it still fails, keep its status and go on. Do not stop the run for one organism.
3. Follow `.cursor/SKILLS/BUILDER/LAYOUT.md`. Place every organism that has a component. A missing organism leaves its band empty and is a report line.
4. Check the page. For each placed instance, read back its y and height from Framer (`getRect` works on placed instances) and compare them with the brief's Bounds. Then take one screenshot of the breakpoint and compare it with the source screenshot, band by band. A difference above 4px is fixed once, then recorded.
5. Set `Finished` and `Status: assembled` in `run.md`. Write `<cap>/build-report.md`. See "Report".
6. Return the report path to the parent. Do not publish.

## Constraints

These apply to every phase and to every worker.

Use native Framer layers. A code component or override is allowed only for one named case. These are not that case: an uncertain or empty link, a tap between variants on a shared box, a fixed or sticky bar placed on the breakpoint, and the cookie dialog and the widget placed from `consent.json`. If none was used, the report includes the line "Custom code: none".

Build one layer per layout-plan entry that is not `skip`, nested as in the digest and ordered as the plan's `order`. Spacers and text wrappers from the plan are extra layers; that is expected.

A node whose `styles.fill.backgroundColor` has alpha above 0 is its own frame. Fill it with the colour style named by `tokens[styles.fill.ref].proposal.name` when that name is that colour, including alpha. A transparent fill leaves the frame fill unset. The visible colour is then the nearest ancestor in an open digest that has a non-transparent fill. A `backgroundImage` with status `value` sits on that colour. Paint a band with its own colour token.

The 1×1 text node with overflow hidden is not a layer.

Stack direction, padding, gap, alignment, and sizes come from the layout plan in `GEOMETRY.md`, which is computed from measured boxes. Do not derive them from `display`, `flexDirection`, margins, or CSS gap. Set overflow from `effects.clipping`.

A text node whose effects are empty stays under its digest parent. Keep it out of a clipped image.

An inline link stays inside its text run. It is not its own layer. Box size does not decide this. A node that is `display: inline` and shares its parent text with other glyphs stays a text range. A `tel` or `mailto` control stays on the wrapping frame. A span that only carries the label stays the text run. A `li` that only wraps that anchor does not become a second frame.

When a digest asset alt or a link destination was edited in the file, use the edited value.

Name every layer with its plan id (for example `n-000582 Intro wrap`; a spacer is `n-000582 spacer`; the text label inside a button or link frame is `n-000582-text`). The breakpoint phase finds layers by these names, so a layer without its plan id cannot get a breakpoint patch. Keep the names when you fix a layer later.

Do not add the 810 or 390 breakpoint in this skill. The breakpoint phase (`.cursor/SKILLS/BREAKPOINTS.md`) adds them after assembly, on the same branch. Do not change routes. Do not edit main.

## Report

`<cap>/build-report.md` holds:

```markdown
# Build report
Project: <name>
Branch: <name> (<id>)
Page: <name>
Breakpoint: <width> x <height>
Custom code: none | <the one named case>
Organisms: <placed> of <briefs>
Missing:
- <one line per item from the result files and from assembly>
Scorecard:
| Metric | Status | Evidence |
| --- | --- | --- |
| M1 Total generation time | <minutes from Prompt, else Started, to Finished> | run.md |
| M2 Native component percentage | ... | ... |
...one row each for M3 to M18...
```

Metrics: M1 total generation time, M2 native component percentage, M3 font family, M4 font size, M5 font weight, M6 line-height, M7 letter-spacing, M8 padding, M9 margin, M10 gap, M11 text colour, M12 fill colour, M13 border colour, M14 unintended overflow, M15 unintended clipping, M16 unintended overlap, M17 text wrapping, M18 stacking.

Status is `met`, `not met`, or `not checked`. A row is `met` only when its evidence cites a file, a Framer node id, or the check in assemble step 4. M2 is native layers divided by all layers on the page. Take M3 to M13 from the worker result files. Take M14 to M18 from assemble step 4 and the worker text checks. Do not write `met` for a row nobody checked.

## Templates

`<build>/run.md`:

```markdown
# Run
Status: setup | building | assembled | stopped
Prompt: <time or missing>
Started: <time>
Setup done: <time>
Finished: <time>
Project: <name>
Branch: <name> (<id>)
Slug: <slug>
Width: <width>
Styles:
- <style name>
Briefs:
- <path>
Notes:
- <branch reason, reconnects, retries>
```

`<build>/NN-<kebab name>.md`:

```markdown
# Brief NN: <organism name>
Project: <name>
Branch: <name> (<id>)
Role: <role from the prompt>
Bounds: x <start> to <end>, y <start> to <end>
Component: <organism name>, in the Assets folder Organisms
Build roots, in order: <digest id> (<file>), ...
Nested, do not build again: <digest ids, or none>
Contains: <copied from the prompt>
Tokens: Database/digest/tokens/<slug>/<width>/tokens.json
Digests: <cap>/digests/
Screenshot: <path>, crop y <start> to <end>
Missing in the capture: <warnings from the build-root digests and the nested digests, or none>
Result file: <build>/NN-<kebab name>.result.md
Skill: .cursor/SKILLS/BUILDER/ORGANISM.md
Constraints: the Constraints section of .cursor/SKILLS/BUILDER/BUILDER.md
Framer notes: <build>/framer-api.md
Scratch folder: <scratchpad>/wNN/
```

## Forbidden

`structure.json`, `computed.json`, `snapshot.html`, the source website, publishing.
