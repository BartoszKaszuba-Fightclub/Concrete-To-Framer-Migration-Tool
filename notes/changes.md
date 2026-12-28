# What changed

Themes below are the Opus-trailer commits on `builder-flow` and the breakpoint commits. The November 10–11 kit commits are listed as the prior kit. Their model is unknown, so they are not called Opus changes.

## Theme 1. Split the build so one failure does not end the page

Commit `3309abf` (20 Nov, Opus 5.5 trailer).

Before: one builder exported styles and then placed every organism. The commit message says the builder was told to spawn subagents it could not spawn, variables were bound before layers existed, nested digests were built twice, and nothing placed the first band below a fixed header.

After: setup writes `run.md` and one brief per organism. One worker builds one component and writes a result file. Assembly places the components and writes the M1–M18 scorecard. At most the later skill text limits concurrency (the case study says 6).

Stated reason, from the commit message: state survives between agents, and the old flow had those four bugs.

Files: `.cursor/SKILLS/BUILDER/BUILDER.md`, `ORGANISM.md`, `TOKENGEN.md`, `GEOMETRY.md`, `LAYOUT.md`, `ORCHESTRATION.md`.

Related the same day, same trailer: `1931967` (stop if the project cannot be opened, create the Framer branch in setup, skip 0px text styles), `a1e067d` (run status, separate Prompt from Started), `7e52f75` (fixes after the first Towmotive run).

## Theme 2. A script turns measured boxes into a Framer stack

Commit `67435d0` (20 Nov, Opus 5.5 trailer). Adds `scripts/digest/layout-plan.mjs` (361 lines in that commit).

Before: workers read CSS (margins, collapse, negative margins, `box-sizing`, `gap` with `justify-content`) and translated it themselves. The case study, section 6, says each worker improvised that translation.

After: the script reads one digest and, per container, writes direction, padding, gap, spacers, alignment, distribution, and width and height modes from the measured border boxes. `GEOMETRY.md` tells the worker to build those values. A screenshot check may override a plan value once, and the override is written back as a `Plan:` line. The file header states the reason: CSS spacing does not map one to one onto Framer stacks; measured border boxes do.

The same commit names fields the workers had skipped unless the skill listed them: `styles.shadow`, `layout.opacity`, and where a run's colour style lives (`CONTENT-STYLES.md`). Links use the literal href. The commit message says Framer link variables cannot hold a default. That claim is marked unverified in the case study (section 5, "R2: Framer link variables cannot hold a default address", status "Not done yet").

Two script errors are described in the case study and were not rebuilt: a 23px link box holding a 40px icon (section 04, about 17px per button column), and uneven gaps where a spacer was added on top of a gap (section 06). The current script comment at the uneven-gap branch says the gap is set to `0px` and one spacer holds the measured space, "so the agent adds nothing up (a spacer inside a gapped stack adds a gap)." That comment is the fix as it stands in the file. The case study says sections 04 and 06 were not rebuilt after it.

## Theme 3. Breakpoint driver. First commit is Sonnet, follow-ups are Opus.

`11a3921` (26 Nov) is `Co-Authored-By: Claude Sonnet 5.5`, not Opus. It adds `breakpoints.mjs`, `responsive-patch.mjs`, `BREAKPOINTS.md`, and a narrow-width fill rule in `layout-plan.mjs`.

Opus trailers after that: `01c91fd` (measured check, one program per section and width, generic patch), `7fdb5be` (coordinator and section workers, `bp-state.mjs`), `a5c336e` (page step for 810 and 390, delete old captures at the start of a run).

The breakpoint report's own limit line (line 392) says the method and the models changed between tests, so those tests are not runs of one tool.

## Theme 4. What Opus did not change

- The collector and the digest schema (October–9 November) have Cursor trailers and no Opus trailer.
- Unattended improvements 1–5 have no model trailer.
- The uncommitted 10 December edits (stop the plan at a `btn` or `card` and emit `kind: "instance"`; do not build a spacer layer; six Assets folders) are in the working tree and in transcript `c17d41ee`. They are not an Opus commit. No pipeline run uses them.

## Prior kit, model unknown, so the scores have a before

Kept or reverted inside the unattended loop, as the test report states them: rich-text tag from the digest, one image per hero slide, cookie control from `consent.json`, stale capture deleted, paragraph text in source order. Reverted: stop after the first organism, native buttons drawn a second time, empty href filled in. `72ca441` reversed the letter-spacing rule from "keep the keyword normal" to "send `0em`". Detail and commit hashes are in `notes/runs.md` and `notes/inventory.md`.
