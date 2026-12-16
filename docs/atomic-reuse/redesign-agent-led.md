# Atomic reuse, redesign: agents adjust Basis copies

Date: 10 December 2026. Status: proposal, not built.

## Why

The user set two hard rules on 10 December:

1. The kit works for any website and any site architecture. It holds no site-specific code: no site names, domains, font names, class names, selectors, capture ids or signature ids.
2. The kit copies the Basis components into the client's project. The agent adjusts them. It reads the extracts the kit gives it and decides how to rebuild each copy so it matches the site.

The current atomic-reuse build breaks both rules.

- `dom-to-spec.mjs` and `build-programs.mjs` turn one site's DOM into finished Framer programs. A Haiku runner only pastes them, so a script decides every layer.
- That scripted adjustment holds rules for one framework (Bootstrap rows, columns and gutters) and some for one site:
  - `FONT_MAP`, which maps ZType to Barlow;
  - the `zeppelin-cat.nl` domain;
  - the `.navigation-offcanvas` selector;
  - button variants matched by signature id.
- The scripted Basis-first run (programs 00–15, 10 December) worked only in part. Framer refused 6 kinds of change:
  - removing the leftover Basis variants (4 components);
  - one setting on each card (5–6 writes);
  - the icon button's link reset and icon colour;
  - spacing on frames without a stack;
  - the carousel arrow icons.

  A script that guesses ahead cannot react to a refusal. An agent that reads the result can.

## Model: main's pipeline, applied to Basis copies

Main already splits the work this way. Scripts do the fixed steps: capture, digests, `layout-plan.mjs`, `breakpoints.mjs`, `bp-check.mjs`. Agents do the judgement:

- organism workers in `BUILDER/ORGANISM.md`;
- breakpoint workers, which write a `FIX` block and re-check, in `BREAKPOINT-WORKER.md`.

Agents share what worked through `fix-patterns.md`. The redesign keeps this split. It changes one thing: a worker starts from a Basis copy instead of an empty frame.

```
Collector (script)  ->  Mapper (agent, from script candidates)  ->  Setup (script: styles, copies)
   -> Component workers (agent, one per component, in parallel)  ->  Section workers (agent)
   -> Breakpoint workers (main's, unchanged)  ->  Close (script checks + agent report)
```

## Steps

| Step | Who | Does | Writes |
| --- | --- | --- | --- |
| 1 Collector | script | Runs main's generic extractor at 1920, 1440, 810 and 390, then layout capture and font capture. | Digests, tokens, screenshots and the layout per width, plus `fonts.json`. |
| 2 Tokens | script, agent checks | Writes the site's colours and type into Basis's role-named styles (60-30-10 colours plus background). The site's own values always win. A missing font goes on an upload list for a person. | `token-map.md` and `token-map.json`. |
| 3 Mapper | agent | For each block, reads 3 Basis candidates that a script proposes from structure only (layer count, text, image, button). Picks one, or "variant of X", or "new from nearest Basis part". Names it and gives it a folder. | `components-plan.json`: one entry per component, with its reason. |
| 4 Setup | script | Opens the branch, exports the styles, and copies each chosen Basis component (external instance → `makeExternalComponentLocal` on the page's primary breakpoint). Saves a tree dump of every copy. | `copies/<name>.tree.json`: layers, names, attributes and variants. |
| 5 Component worker | agent | Adjusts one copied component until it matches the site. Details below. | `NN.result.md`, plus a pattern line in `fix-patterns.md`. |
| 6 Section worker | agent | Builds a section from instances of the finished components in Section › Container › Content. | Section component and result. |
| 7 Template and page | script | Header and footer go into the layout template; the page holds the sections. | — |
| 8 Breakpoints | main's skill | `BREAKPOINTS.md` and `BREAKPOINT-WORKER.md`, with 1920 and 1440 added to the width list. | Main's state files. |
| 9 Close | script, agent reports | Cleanup of unused Basis parts, canvas layout and folders, verify, `measure-page`, `check-page`. | Run report. |

## Component worker (the new skill)

Input, and nothing more:

- **Brief:** the component name, the Basis source, the folder, the target nodes in the capture, and the size at each width.
- **Target extract:**
  - the digest of the block;
  - the layout plan (`layout-plan.mjs`, generic, measured boxes);
  - the token names used;
  - a screenshot crop at 1440, 810 and 390.
- **The copy:** `copies/<name>.tree.json`, the Basis copy as it now is.
- **Cookbook:** `framer-cookbook.md`. Short, tested exec snippets for one action each: read a layer tree; set stack, padding and gap; bind a colour or text token; set text; swap an image; add, remove or move a layer; rename; remove a variant; set an icon; link a CMS field. The snippets are generic, and each notes the Framer refusals found so far.
- **`fix-patterns.md`:** what other workers found.

Loop:

1. **Map.** Pair the copy's layers with the target nodes. Mark each layer keep, change, remove or add. Write the pairing in the result file. It is also the readable layer naming.
2. **Change.** Send the changes in small exec calls of one concern each (structure, then layout, then style, then content). After each call, read the result and Framer's `tree.errors`. On a refusal, change the approach and note it in `fix-patterns.md`.
3. **Check.** Place a preview instance, publish the branch preview, and run main's `preview.mjs` / `measure-page`. Compare the height, the text line counts and the colours with the live block, within 4 px.
4. **Fix** at most twice, then record what is left. One component never stops the run.

The adjust-or-build choice is the worker's to make, once, and it writes down why. It keeps the copy when most layers pair up (proposal: at least half). Otherwise it builds new inside the copy's component, which keeps the variants and property names. Each choice is logged, so the comparison below can be measured.

## What is reused from today's work

| Part | Keep | Change |
| --- | --- | --- |
| Generic extractor, `layout-plan.mjs`, breakpoint scripts and skills, `preview.mjs`, `publish-preview.js` (main) | as is | Widths 1920/1440/810/390. |
| `layout-capture.mjs` (flex/grid, max-width, Fill or fixed) | yes | It becomes an extract file; nothing applies it as a spec. |
| `font-capture.mjs`, `font-lib.mjs`, `00-fonts` (font gate) | yes | Drop `FONT_MAP`. The fallback is chosen per site by the agent in step 2 and written into `kit-config.json`. |
| `token-map.mjs` (roles, 60-30-10) | yes | Remove the hard-coded site name. |
| `framer-assets.mjs`, `basis-catalog.mjs`, `Database/basis/catalog.json` | yes | — |
| `map-components.mjs` | candidates only | Remove `btnVariant` and the site's explanation text. The agent decides. |
| Copy recipe, template recipe, canvas layout, folders, cleanup, `verify` (from `build-programs.mjs`) | yes, as small setup and close programs | Split out of the generator. Each stays under 30 KB. |
| Framer facts found (placeholder order, `$layoutTemplateId`, `makeLocal` host, `left`/`top` on variant frames, 200 px auto height, variant and `variable` refusals) | yes | They go into `framer-cookbook.md`. |
| `measure-page.mjs`, `check-page.mjs` | yes | The domain comes from the URL. |
| `nav-capture.mjs` | no | Its selector fits one site. A menu hidden behind a toggle becomes a generic capture step: open every toggle, then capture again. |
| `dom-to-spec.mjs`, adjust programs 02–16, `adjustBasis` | no, reference only | Replaced by the component worker. Their rules (gutter as gap, spacer from the previous visible sibling, opacity-0 layers keep their space) become notes in the cookbook, not code. |
| `spec-check.mjs` (offline height model) | no | It checks the script's spec, which no longer exists. |

## Measuring adjust against new

The user asked whether adjusting a copy takes less work than building new. Plan:

- **Same site, same components, two arms.** A: the component worker adjusts a Basis copy. B: main's organism worker builds the component new. Each arm runs 3 times. The model is fixed (Haiku first, then the Cursor default).
- **Per component:**
  - minutes, exec calls and agent tokens;
  - layers kept, changed, added and removed (A) against layers created (B);
  - Framer refusals and fix cycles;
  - height within 4 px at 4 widths;
  - colour and text-style matches;
  - readable layer names, scored by a person.
- **Second site** with a different architecture (not Bootstrap) before calling anything general (plan milestone 8).

## Kit rules for weaker agents

- One skill per role, each under 150 lines, with input paths given and nothing to search.
- One concern per exec call. No program over 30 KB. Every result is written to a file as soon as it arrives.
- Each cookbook snippet was run in Framer before it went in, with its date.
- Every site-specific value comes from the extracts or `kit-config.json`. A grep check in close fails the run when a skill or script names a site.

## Risks

- **Weaker models and judgement.** Haiku may pair layers badly. Mitigation: the structured result file, the measured check loop and `fix-patterns.md`. Arm B gives the baseline.
- **Time.** Agents in parallel are faster in wall-clock time than one runner, but cost more tokens. Both are measured.
- **Basis variant removal is still refused.** The cookbook needs a tested way first. Until then, the worker hides unused variants and lists them for cleanup.
