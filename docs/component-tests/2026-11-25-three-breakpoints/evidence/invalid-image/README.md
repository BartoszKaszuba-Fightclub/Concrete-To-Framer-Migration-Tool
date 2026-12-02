# Section 10 workers ended on "Invalid Image": no more Framer screenshots (1 December 2026)

## What happened

In the Cursor run on za3pvxqso, every worker for section 10 stopped with this message:

> Invalid Image. The model provider could not read an image in this conversation. Animated GIFs, corrupted files, and images with extreme dimensions are rejected.

Both rows were closed as `needs-worker`. The layout fix itself had worked: on za3pvxqso the 810 replica was 1019 px tall, against 1018.69 live (`10-810-za3pvxqso.jpg`).

## Cause

I tested this on my scratch branch, bp-slot-test (olvzzv98v).

- The Framer exec tool attaches every screenshot a program takes to the result as an image. It does this even when the program never returns the URL.
- Section 10's run program screenshots two `<hr>` lines, each 672 x 1 px. An image that thin has the "extreme dimensions" the model rejects.

## Fix: Playwright on the published branch preview

The user asked that every screenshot in the pipeline go through Playwright. They allowed publishing the branch preview, and only the branch preview (never staging or production).

**Scripts**
- **`scripts/framer/preview.mjs`** (new) is the one tool for looking at Framer work.
  - It opens the published preview at a given width and finds layers by name in the HTML (`data-framer-name` holds the plan id).
  - It measures boxes and text line counts, saves pictures to files, and writes compare images in parts of at most 1600 px.
- **`scripts/framer/publish-preview.js`** (new) is a Framer program that publishes the branch preview. It publishes nothing when on main, or when Framer's target is staging or production.
- **The run programs from `breakpoints.mjs`** take no screenshot. After patching, each one shows its replica on the page at its width and publishes the preview.
- **A changed program reopens only `needs-worker` rows.** A program whose text changed but whose patch data did not reopens a `needs-worker` row, not a `built` row.
- **`bp-check.mjs`** measures the section and its blocks in the preview. It refuses a result that holds a Framer screenshot.
- **The page step:**
  - `page-run.js` publishes the preview, and `page-measure.js` takes no screenshot.
  - `bp-check.mjs --page` measures every section on the published page and takes the page picture from it.

**Skills**
- `.cursor/SKILLS/SCREENSHOTS.md` (new) holds the rule.
- `BREAKPOINTS.md`, `BREAKPOINT-WORKER.md`, `BUILDER.md`, `ORGANISM.md`, `LAYOUT.md` and `ORCHESTRATION.md` point to it.
- The 1200 build gets a preview page at `/agent-preview`. Organism workers measure their component there, and assembly deletes the page.

**Enforcement**
- `scripts/hooks/no-framer-screenshot.mjs` blocks a Framer program that calls `screenshot(`. It also blocks a screenshot from a Playwright or browser MCP tool.
- Claude Code runs the hook through `.claude/settings.json` (`PreToolUse`), which also covers subagents. In this session it blocked a live test program.
- Cursor runs the hook through `.cursor/hooks.json` (`beforeMCPExecution`). Cursor's docs redirected off-host, so the input and output fields are not confirmed and Cursor has not run the hook yet.
- The always-on Cursor rule `.cursor/rules/framer-screenshots.mdc` states the rule for every agent.

My first fix skipped thin and tall screenshots instead. The Playwright approach replaced it. Only the compare parts (`scripts/digest/bp-parts.mjs`) are kept from it.

## Tests

All tests ran on the scratch branch. I published its preview, and Playwright opened it without a login (HTTP 200).

**Section 10 at 810, end to end.** I ran the regenerated program, saved as `10-810-run-preview.js`.
- The result had no image.
- The program set the page to the 810 replica and published the preview (`10-810-result.json`).
- `bp-check` passed: 1018.7 against 1018.69 live. Every block was within 0.01 px, including the two 1 px lines (`10-810-check.json`, `10-810-compare.png`).

**The page check on the published preview** (`page-check-preview.log`) failed on section 08 at 810, a real fault:
- The section is 537.5 px on the published page, against 486 live.
- The canvas measure said 487.
- On the real site its heading "MEER DAN MACHINES ALLEEN" wraps onto a second line, while the canvas cut it off. Cursor had also reported it cut at "ALLEE".
- See `page-810-08-compare.png`.
- These 51 px are also the whole difference between the page heights, 8481 against 8462 live, after section 10.

**Offline regeneration of a copy of the run**
- It reopened only 10-810 and 10-390.
- No generated program contains `screenshot(`.

**The hook**
- It gave the right answer for nine sample inputs: Claude and Cursor shapes, a destructured call, comment-only text, the Playwright MCP, a generated run program and `publish-preview.js`.
- It blocked a live screenshot program in Claude Code.

## Not tested

- A Cursor run with the new programs.
- The Cursor hook.
- The 1200 organism check on the preview page.
