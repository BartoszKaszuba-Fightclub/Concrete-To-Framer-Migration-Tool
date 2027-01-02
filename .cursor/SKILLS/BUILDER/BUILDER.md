---
name: build-in-framer
description: Builds one captured page in Framer after sections-prompt.md exists. Phase "setup" opens the branch, exports color and text styles, and writes one brief per template. Phase "assemble" places the built templates on one page and writes build-report.md. Template workers run between the two phases. Does not open the source website.
---

# Build in Framer

You run in two phases. The parent tells you which one. Between them, one template worker per brief builds the templates. All state lives in files in the build folder, so a fresh agent can run either phase.

Build from the files the parent names. Read lengths, colours, labels, and hrefs from the digests. Style ids are in `framer-api.md`. Open the token file only for a style id that file does not name. Leave node ids, labels, and pixels from a previous site out of this build. Leave the source website closed. Do not recapture.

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

One session for all workers. The phase that starts workers opens the project once on the run branch and passes the session handle on. A worker gives that handle to every Framer call and does not open the project itself. Framer runs one program at a time per session and queues the rest, so workers do not overwrite each other, and the session limit does not cap the number of workers (shared session test, 1 December). Only when a call with the handle is refused because the session is unknown or closed does a worker open its own session, with the rules above, and write `own session` in its result. That fallback was not tested in Cursor.

Framer can move a session's first write on the run branch to a new child branch, and report it as `branchChange` in the tool result. This is not an error. Keep working on the child branch until your phase or brief is done, then merge it into the run branch with `mergeBranch(<child id>)` and read back that you are on the run branch. Write the child branch id in your result file or in `run.md`. Never merge into main. A worker on the shared session does not merge: the other workers still write on that child branch. It writes the child branch id in its result, and the phase after the workers (assemble, or the breakpoint close) merges it once.

## Phase "setup"

Start only after the parent confirms `sections-prompt.md` exists.

1. Write `<build>/run.md` from the template at the end of this file. Put the current time on `Started`. If `<cap>/placement-start.md` exists, copy its time to `Prompt`. `Prompt` is when the user started the run; `Started` is when this phase started.
2. Open the project. It is not reachable when opening it returns an access error, or when the project is not in the project list. Try the URL and the bare project id once each. If it is still not reachable, set `Status: stopped`, write the reason under Notes in `run.md`, return it to the parent, and stop. Do not write to another project, even when it is the only one listed.
3. Make the branch. A branch here is always a Framer branch, never a git branch.
   - New branch: create it from main and switch to it explicitly, before any write. Do not rely on a branch that Framer creates on the first edit. Read back the current branch and confirm it is not main.
   - Named existing branch: use it only when it is clean, with no components, styles, or pages from an earlier run. If it is not clean, create a new branch from main and write why in `run.md`.
   Write the project name, branch name, and branch id in `run.md` before any write.
4. Follow part A of `.cursor/SKILLS/BUILDER/TOKENGEN.md`. Write each style name and its Framer id in `run.md` under `Styles`.
   Then make the preview page (see "Preview page") and write its id and path in `run.md`.
   Then write `<build>/framer-api.md`: the tool names, the project id, the run branch id, the preview page id and path, the Assets folder ids, and the exact calls that worked for opening the branch, creating a folder reference, and applying a colour style and a text style. Write the session handle of this phase in it too. Workers read it before their first Framer call and use that handle.
5. Write one brief per template. See "Briefs" below.
6. Set `Setup done` and `Status: building` in `run.md`. Return to the parent the list of brief paths, in prompt order, and the session handle. Stop.

Do not build a template in this phase.

## Briefs

One brief per `###` block under Templates, or under Organisms when the prompt still uses that heading, overlays included. File name `<build>/NN-<kebab name>.md`, where NN is the block order from 01. Use the template at the end of this file.

Build roots. A block's `Digests:` line lists every digest inside that band, including digests that sit inside another listed digest. A listed digest is a build root when none of its nodes is a node in another, larger listed digest. A digest can be folded into a parent digest without its root (the parent kept its children but skipped the wrapper); it is still nested. Only build roots become layers. The other listed digests are already inside a root. List them under `Nested` so the worker can see the repeats, and tell it not to build them again. When the block has `Build root:`, that structure node is the build root, and the worker plans the clip digest that holds it.

When a block has more than one build root, order them by the y of their root node, then x.

Components first. The template block's `Components:` line names the button, card, and form digests. A button look is one Buttons component. Cards with the same look are one Cards component. Look is the fill, the text colour, the border, the radius, and the font. A different look is a second component. The outer box of a card does not show its look, so run `node scripts/digest/card-looks.mjs <cap>`, which compares what is painted inside the cards. Each line it prints gets a component of its own, with its own name. Name a component from its role, such as Waitlist Card or Photo Card. Content that changes between instances is a property: logo, image, title, text, and link. A form is one Forms component. List each one under `Create` on the earliest brief that contains it, with the source digest ids and the properties, and under `Wait` on every later brief that uses the same button look, the same card component, or the same form. The brief's own template stays in Templates and is assembled from those components.

## Preview page

Pictures and sizes of Framer work come from the published branch preview, never from a Framer screenshot. See `.cursor/SKILLS/SCREENSHOTS.md`. The preview shows only pages, so setup makes one page for the template checks:

- It is a web page named `agent preview`, at the path `/agent-preview`.
- Its Desktop breakpoint is 1440 px wide, with layout stack, vertical, height auto.
- A template worker places one instance of its own component on it, named `preview NN`, publishes the branch preview, and measures that instance with `scripts/framer/preview.mjs --path /agent-preview --layer "preview NN"`.
- Phase "assemble" deletes the page after its check, so it never reaches main.

This page is the one exception to "Do not change routes".

## Template workers

The parent starts one worker per brief, with skill `.cursor/SKILLS/BUILDER/TEMPLATE.md`. If you were started without a parent that can start workers, and you have a subagent tool yourself, start them. Otherwise run `TEMPLATE.md` yourself, one brief at a time, in brief order.

## Phase "assemble"

Start when the parent says the workers are done.

1. Read `run.md` and every `<build>/NN-*.result.md`. Open the project on the branch in `run.md`. If a result names a child branch, merge it into the run branch now, as "Framer" says.
2. A brief with no result file, or a result whose status is not `done`, is built once more now, by you, with `TEMPLATE.md`. If it still fails, keep its status and go on. Do not stop the run for one template.
3. Follow `.cursor/SKILLS/BUILDER/LAYOUT.md`. Place every template that has a component. A missing template leaves its band empty and is a report line. Run `scripts/framer/place-canvas.js` with the Framer exec tool, as the whole `program`, and read back that no two variants overlap.
4. Check the page in the published branch preview, as `.cursor/SKILLS/SCREENSHOTS.md` says. Run `scripts/framer/publish-preview.js`, then `node scripts/framer/preview.mjs --url <preview url> --path <page path> --width <width> --page --boxes <build>/page-boxes.json --out <build>/page-framer.png --live <the Screenshot path> --live-top 0`. Compare each instance's y and height in the boxes file with the brief's Bounds. Open the compare parts it prints, top to bottom, and compare them with the source band by band. A difference above 4px is fixed once, then recorded. Do not take a Framer screenshot.
   Then delete the preview page `/agent-preview` and the instances on it, and read back that the page is gone.
5. Set `Finished` and `Status: assembled` in `run.md`. Write `<cap>/build-report.md`. See "Report".
6. Return the report path to the parent. Do not publish beyond the branch preview that `publish-preview.js` updates; never staging or production.

## Constraints

These apply to every phase and to every worker.

Use native Framer layers. A code component or override is allowed only for one named case. These are not that case: an uncertain or empty link, a tap between variants on a shared box, a fixed or sticky bar placed on the breakpoint, and the cookie dialog and the widget placed from `consent.json`. If none was used, the report includes the line "Custom code: none".

### Components

Build the components first. A component is one visible part. Put each one in exactly one Assets folder from part A of `TOKENGEN.md`: Buttons, Navigation, Cards, Templates, Forms, or Specials. A page template is assembled from those components and lives in Templates. Do not build a template as loose frames.

A layer the site shows at one or more widths, or on hover, stays in its component. Hide it at the widths where the site does not show it. Delete a layer the site never shows. A spacer that only holds a gap is deleted. The gap goes on the parent.

The brief says which buttons and cards share a component. Text, image, and logo that change between instances are properties. The label of a button is a property.

A component keeps the 1440 layout. It gets a Wide, Tablet or Phone variant only when its own parts move at that width. Do not make these in the 1440 build: the breakpoint phase makes them first ("Width variants" below).

Place every component on the canvas with `scripts/framer/place-canvas.js`, below the pages, so each variant sits beside the others.

## Who builds a component

Setup decides this before any worker starts. A component belongs to the earliest brief, in prompt order, that contains it. That brief lists it under `Create`, with its folder. A later brief that uses the same component lists it under `Wait`, with the owner's brief number and the owner's result file. The section in the brief is always that brief's own, and it is assembled in Templates.

The orchestrator still starts every brief at once. A worker builds the components under its own `Create` first, and writes each Framer id and folder into its result file. It waits only when it is about to place a component from `Wait`, and it waits by reading the owner's result file until `Status` is `done`. It does not look in the Assets panel to see if the other agent has finished. When that status is `failed`, it writes a Missing line and builds the rest of the section.

Build one layer per layout-plan entry that is not `skip`. Nest each kept layer under the nearest kept ancestor, in the plan's `order`. A text shell the plan skips is not a layer: the text sits in the parent. A spacer whose only job is a gap is not a layer.

A node whose `styles.fill.backgroundColor` has alpha above 0 is its own frame. Fill it with the colour style named by `tokens[styles.fill.ref].proposal.name` when that name is that colour, including alpha. A transparent fill leaves the frame fill unset. The visible colour is then the nearest ancestor in an open digest that has a non-transparent fill. A `backgroundImage` with status `value` sits on that colour. Paint a band with its own colour token.

The 1×1 text node with overflow hidden is not a layer.

Stack direction, padding, gap, alignment, and sizes come from the layout plan in `GEOMETRY.md`, which is computed from measured boxes. Do not derive them from `display`, `flexDirection`, margins, or CSS gap. Set overflow from `effects.clipping`.

A text node whose effects are empty stays under its digest parent. Keep it out of a clipped image.

An inline link stays inside its text run. It is not its own layer. Box size does not decide this. A node that is `display: inline` and shares its parent text with other glyphs stays a text range. A `tel` or `mailto` control stays on the wrapping frame. A span that only carries the label stays the text run. A `li` that only wraps that anchor does not become a second frame.

When a digest asset alt or a link destination was edited in the file, use the edited value.

Name every layer with the plan `name` (for example `Card title n-000268`, `Logo n-000267`, `Cards n-000300`). The capture id stays at the end of the name so a later check can find the layer. Keep the names when you fix a layer later.

No Framer program takes a screenshot (`tree.screenshot`, `api.screenshot`), and no agent uses a Playwright or browser MCP tool for a picture. Pictures and sizes come only from `scripts/framer/preview.mjs` on the published branch preview: `.cursor/SKILLS/SCREENSHOTS.md`. The exec tool puts every Framer screenshot into the agent's context, and an image with extreme dimensions ends the chat.

Do not add the 1920, 810 or 390 breakpoint in this skill. The breakpoint phase (`.cursor/SKILLS/BREAKPOINTS.md`) adds them after assembly, on the same branch. It may also add layers that only 1920, 810 or 390 needs to a template's primary, with `visible: false` and named after their capture id. Leave such layers in place. Do not change routes. Do not edit main.

## Width variants

The breakpoint phase asks one worker for these, before any section layout. Input: slug, project, branch, session handle, `<out>`.

1. Run `node scripts/digest/card-facts.mjs --slug <slug> --summary`. One row per component look on the live site. A cell that ends in `variant` needs a variant at that width. No other cell does.
2. List the components on the branch with this program (read-only exec):

   ```js
   const { tree } = api
   const id = k => typeof k === "string" ? k : k.id
   const uses = tree.getNodesOfTypes("ComponentInstanceNode")
   return tree.getNodesOfTypes("ComponentNode").map(c => {
     const vs = (c.children || []).map(k => tree.get(id(k))).filter(Boolean)
     const p = vs.find(v => v.$isPrimary) || vs[0]
     const mine = uses.filter(i => i.component === c.id)
     const texts = mine.slice(0, 2).map(i => Object.entries(tree.get(i.id)).filter(([k, v]) => k.startsWith("$control__") && k !== "$control__variant" && typeof v === "string" && !/^(http|data:)/.test(v)).map(([, v]) => v.slice(0, 40)).slice(0, 2).join(" / "))
     return { component: c.id, name: c.name, primary: p.id, size: p.width + " x " + p.height, copies: mine.length, texts }
   })
   ```

3. Match each component to a summary row by those texts and its 1440 size. Skip sections, templates, and a component with no row or no `variant` cell.
4. Per matched component, run `node scripts/digest/card-facts.mjs --slug <slug> --signature <sig>`. Each cell is a part's place inside the card, `x,y width×height`, then text size/line height. `hidden` means the part is not shown.
5. For each `variant` cell, make one variant named `Wide` (1920), `Tablet` (810) or `Phone` (390): `tree.createVariant(primaryId, "<component id>-<width>", { gesture: null, name: "Phone", left: "<past the last variant>px", width: "<card width>px" })`. Framer gives the variant its own id: read it from the result. A layer of a variant has the id `variantId + primaryLayerId`. Instances that show another variant of the component (another icon or colour) need a width variant of that one too: create it from that variant, named `<its name> <Wide|Tablet|Phone>`, for example `Key Phone`.
6. Make the variant look like that width's column of the table: card size, padding, gap, stack direction, size and place of each part, text size and line height. A part that stretches with the card gets `1fr`, not a px width; this includes every layer of the primary with a fixed px width where the table shows that part get wider. A part placed absolute gets px `width`, `height`, `left` and `top` instead (Framer refuses `1fr` there). The table shows one card's words, and other cards have longer ones: a title or paragraph gets the room it has (`1fr`, or for an absolute layer the card width minus its left and right space), never the width of those words. Only a one-line button label gets `auto`. In a stack, also set `stackDistribution: "start"` and the `gap` that puts each part where the table has it, so the parts do not spread over the extra room. A part the table shows as `hidden` gets `visible: false`. Add no wrapper frame. Never change the primary.
7. Read every value back, and `tree.errors` after each patch: Framer drops an invalid layout value and reports it only there. Compare each part with the table and fix what differs by more than 2 px.

Write `<out>/variants.md`: per component, the variants made and each part that still differs. Return its path.

## Report

`<cap>/build-report.md` holds:

```markdown
# Build report
Project: <name>
Branch: <name> (<id>)
Page: <name>
Breakpoint: <width> x <height>
Custom code: none | <the one named case>
Templates: <placed> of <briefs>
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
Preview page: <id>, /agent-preview (deleted in assemble: yes | no)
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
# Brief NN: <template name>
Project: <name>
Branch: <name> (<id>)
Role: <role from the prompt>
Bounds: x <start> to <end>, y <start> to <end>
Component: <template name>, in Templates, assembled from the components built first into the folders in TOKENGEN part A
Create:
- <component name>, folder <Buttons | Navigation | Cards | Templates | Forms | Specials>, look: <fill, text colour, border, radius, font>. Sources <digest ids>. <properties that change, or none>
Wait:
- <component name>, owner brief <NN>, result <path to that brief's result file>
- none, when this brief creates every component it places
Build roots, in order: <digest id> (<file>), or `n-NNNNNN in <clip id>` for a prompt `Build root` node in its clip digest
Nested, do not build again: <digest ids, or none>
Components: <copied from the prompt>
Contains: <copied from the prompt>
Tokens: style ids in framer-api.md. Open tokens.json only for a style id that file does not name.
Digests: <cap>/digests/
Screenshot: <path>, crop y <start> to <end>
Missing in the capture: <warnings from the build-root digests and the nested digests, or none>
Result file: <build>/NN-<kebab name>.result.md
Skill: .cursor/SKILLS/BUILDER/TEMPLATE.md
Constraints: the Constraints section of .cursor/SKILLS/BUILDER/BUILDER.md
Framer notes: <build>/framer-api.md
Scratch folder: <scratchpad>/wNN/
```

## Forbidden

`structure.json`, `computed.json`, `snapshot.html`, the source website, publishing (except the branch preview, through `scripts/framer/publish-preview.js` or a run program), Framer screenshots (`tree.screenshot`, `api.screenshot`), and pictures from a Playwright or browser MCP tool.
