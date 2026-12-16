# Runbook: build a captured page in Framer from Basis parts

This runbook is written for an AI agent with a small model (Haiku). Every judgement is in the scripts. The agent runs commands, pastes program files and reports.

## Input

- A site capture in `Database/digest/nesting/<site>/<width>/default/` at 1920, 1440, 810 and 390 px. 1440 is the base (Desktop variant), 810 Tablet, 390 Phone, 1920 the Wide variant.
- `layout.json` and `nav.json` next to each capture (from `layout-capture.mjs` and `nav-capture.mjs`, step 0). `nav.json` holds the main navigation, which the capture leaves out, and the page's `<head>` (title, description, og:image, language).
- `Database/atomic/<site>/framer-assets-1440.json` (from `framer-assets.mjs` on the 1440 capture, step 0).
- `Database/atomic/<site>/fonts.json` (from `font-capture.mjs`, step 0): the site's fonts per family and weight, real or synthetic (faked bold), and the files to upload. Optional `Database/atomic/<site>/kit-config.json` with `{ "syntheticBold": "regular" }` (or `"static-bold"`, `"fallback"`): what a text style uses where the site fakes a bold weight. Default `"regular"`.
- `Database/basis/catalog.json` (from the Basis catalogue programs; the Basis project is read-only).
- An empty Framer project, or a branch of one, with a page named Home. Its URL is the project id.

## Steps

0. Coordinator, once per capture (needs network; Playwright, no Framer). Reads the layout properties of every captured node on the live page and groups the repeated parts:

   ```bash
   node docs/atomic-reuse/scripts/layout-capture.mjs 1920,1440,810,390
   node docs/atomic-reuse/scripts/nav-capture.mjs 1920,1440,810,390
   node docs/atomic-reuse/scripts/font-capture.mjs 1920,1440,810,390
   node docs/atomic-reuse/scripts/framer-assets.mjs Database/digest/nesting/zeppelin-cat/1440/default \
     Database/digest/tokens/zeppelin-cat/1200/tokens.json Database/atomic/zeppelin-cat/framer-assets-1440.json
   ```

   `layout-capture.mjs` prints the matched node count per width; every node should match. `nav-capture.mjs` prints the nav item count per width and whether the list is inline (header row) or behind the toggler. Retake both whenever a capture is retaken. `font-capture.mjs` (font gate F0, `research/custom-fonts.md` section 3) prints one line per family and weight (real or synthetic, internal family, "upload"); it writes the font files to `$TMPDIR/font-capture/<site>` (env `FONT_DIR`), never into the repository, and `fonts.json` to `Database/atomic/<site>/`.

1. Run the three scripts from the repository root, in this order. Each prints one summary line.

   ```bash
   SITE=zeppelin-cat node docs/atomic-reuse/scripts/token-map.mjs
   SITE=zeppelin-cat node docs/atomic-reuse/scripts/map-components.mjs
   SITE=zeppelin-cat node docs/atomic-reuse/scripts/build-programs.mjs
   ```

   (`token-map.mjs` and `map-components.mjs` may be skipped when their output files already exist.)

   Optional offline check, no Framer: `node docs/atomic-reuse/scripts/spec-check.mjs` models the height of every block from its spec and compares it with the capture at 1920, 1440, 810 and 390 px. Add a block name part as third argument (after an empty programs-dir argument `""` and the widths) to list the layers that differ.

2. Open the Framer project with `open_project`. Keep the session handle.

   Font gate (once per workspace; the client's real fonts win over the Barlow fallback):
   1. Run `00-fonts.js` with `exec` (read-only). Save its result: `node docs/atomic-reuse/scripts/extract-exec-result.mjs <transcript.jsonl> "00-fonts.js" Database/atomic/<site>/framer-fonts.json`.
   2. `SITE=<site> node docs/atomic-reuse/scripts/token-map.mjs`. Open `token-map.md`, section "Font substitutions". When a row says `fallback` with "upload …", or the section ends with an "Upload in Workspace Settings → Fonts" line that Framer does not list yet: **human step**, upload these WOFF2 files in Framer, Workspace Settings → Fonts (the files are in `$TMPDIR/font-capture/<site>`, listed in `fonts.json` `upload`; only after the client confirms the licence covers web hosting), then refresh the project and repeat 2.1 and 2.2.
   3. When the rows are `real` (or the fallback is accepted), run `build-programs.mjs` again (both modes in use) so `01-styles` carries the real family names, and use the new `index.json`.

3. Run every file in `Database/atomic/<site>/programs/` in name order (`00-fonts.js` to `17-verify.js`) with `exec`. Read each file with the Read tool and pass its full content unchanged as `program`. Do not edit a program.

4. After each `exec`, write down: the file, the time in `result.ms`, the value of `result.check`, the `result.log` lines, and the keys of `tree.errors`.
   - Compare `result.check` with the `check` of the same file in `Database/atomic/<site>/programs/index.json`. When they differ, the program that ran was not the file on disk (a stale or spliced copy). Read the file again and run it once more. Write down every mismatch.
   - When the output has a top-level `error`, run the same file once more. When it fails again, write the error down and go on with the next file.
   - Programs are independent: they find earlier work by name and replace what they built before, so a program can be run again.

5. Report the result of `17-verify.js` verbatim, then the table of step 4, with a column for the check (match or mismatch).

6. Measure (coordinator, optional; needs a branch, never main). Publish the branch preview with `scripts/framer/publish-preview.js` through `exec`, then run:

   ```bash
   node docs/atomic-reuse/scripts/measure-page.mjs <preview url>
   ```

   It compares the height of each block instance on the preview with the live capture of the same width, at 1920, 1440, 810 and 390 px, and writes `Database/atomic/<site>/measure-<date>.json`.

## What the programs do

| Program | Does |
|---|---|
| 00-fonts | Read-only: lists the fonts Framer has (`api.fonts.list`) whose name matches a source family from `fonts.json`, the fallback families (`api.fonts.get`), and `missing`: text-style fonts of the current token map that Framer does not have. Its result is `framer-fonts.json` (step 2). |
| 01-styles | Colour styles named by role (Brand, Text Primary, Surface Secondary…) and text styles in the site's real font where Framer lists it (ZTypeVar, ZType Cn), else Barlow, with a desktop, tablet and phone size per style (text-style breakpoints at 1440 and 810 px). |
| 02-button | Copies the Basis Primary Button into the project, makes it local, links it to the site's colours and text styles and adds a Dark variant. |
| 03-cards | Card components with Desktop, Tablet and Phone variants (plus Wide where 1920 differs) and variables named after the Basis Card variables, plus Button Label and Button Link for a card with a button. |
| 04 to 11 | Header, the six page sections and the footer, each a component with Desktop, Tablet and Phone variants, plus a Wide variant where the 1920 capture differs from 1440 (for example the 1600 px container). The Header has the main navigation from `nav.json`: shown at 1920 and 1440, hidden at 810 and 390 where the toggler shows. |
| 12-page | The Home page with breakpoints 1920, 1440, 810 and 390 px and one instance of each section per breakpoint (Header and Footer come from the template); the 1920 instances use the Wide variant where it exists. Sets the page title and description from the live `<head>` and the site language (`baseLocale`) when it is not set or differs. |
| 13-template | Layout template "Main Template": Header instance, content slot, Footer instance, with its own breakpoints 1920, 1440, 810 and 390 px and the matching variant per instance. Holds the page background. Assigns the template to the Home page. |
| 14-cms | Collections for the card groups the plan marks for the CMS, and a Collection List in their section. |
| 15-cleanup | Removes the external modules Primary Button, Arrow Left and Arrow Right and stale pipeline components (such as "Section 1 Gouden Lease Deals"), each only when nothing uses it, and their Assets references. Circle Small stays. |
| 16-folders | Folders Buttons, Cards, Navigation, Templates and the colour and text folders. Then the canvas layout (author's directive 2026-12-10): Framer refuses left/top on a ComponentNode or LayoutTemplateNode, so each variant frame (primary and replicas) and each template breakpoint is moved. Variants of a component sit left to right (Wide, Desktop, Tablet, Phone; Basis copies in their own order) 100 px apart; one row per folder (Buttons, Navigation, Cards, Forms, Specials, Templates), 200 px between components and rows; the template's four breakpoints form the last row, 200 px apart. Record `canvas` from the result: `placed` and `verified` (read back) should be equal, `refused` lists every refused patch or wrong read-back, `rows` gives components and height per row. A `canvas: no size` line means a variant's size was not readable and 1440 x 1000 was used. Framer reports 200 px for an auto-height frame (no `$rect`; canvas run 2026-12-10), so each variant's height is the larger of the read height and the captured height of the component at that variant's width (`DATA.canvas.sizes`: Wide 1920, Desktop 1440, Tablet 810, Phone 390; a card from its first instance, the button from its own box, the template from the page). 17-verify reports `canvas.overlaps` (overlapping variant frames on the canvas, with the same heights), which should be 0. |
| 17-verify | Read-back: components, variants, variables, styles, breakpoints, template, page metadata, site language, external modules, collections, folders, canvas, and `fonts`: the `fontName` and `fontWeight` of every text style against the token map (`mismatches` should be 0; `fallback` counts styles not in the real font). |

Layer names (author directive 2026-12-10): every layer has a name a designer can read, at most 40 characters: text by role and first words ("Heading – Voorraadactie", "Body – Direct beschikbare…"), images "Image – <alt or file name>", icons, buttons, and frames by role (Section, Container, Content, Card grid, Button row, Row, Column, List, Carousel, Slide, Text group, Group). Capture ids are not in the names. `build-programs.mjs` writes `Database/atomic/<site>/layer-names.json`: per component, `[layer name, capture id]` in layer order, the lookup for pairing a layer with its capture node. Block instances on the page keep the name "<capture id> <component>", which `check-page.mjs` and `measure-page.mjs` pair by.

## Basis-first mode (`MODE=basis`)

Plan, Decisions "Basis first", work order item 18. Every component except a section starts from its nearest Basis component: it is copied (R7b) and adjusted to the source. A section is assembled from instances of those components plus layout frames (Section > Container > Content). The default run above stays the baseline of the time comparison; this mode writes to other files and leaves `programs/` and `components-plan.json` unchanged.

1. Generate, no Framer:

   ```bash
   SITE=zeppelin-cat MODE=basis node docs/atomic-reuse/scripts/map-components.mjs
   SITE=zeppelin-cat MODE=basis node docs/atomic-reuse/scripts/build-programs.mjs
   ```

   Output: `Database/atomic/<site>/components-plan-basis.json` (per block: Basis source, score, layer difference, rule) and `Database/atomic/<site>/programs-basis/` (`00-fonts.js` and 22 programs, and `index.json`). `index.json` also holds `estimates` (layers reused, added and removed per copied component, estimated from the Basis structure in `catalog.json`) and `sectionChecks` (per section: instances, layout frames, own text and image layers, and `inlineRepeated`, which must be empty).

   Optional: `node docs/atomic-reuse/scripts/spec-check.mjs Database/atomic/<site>/programs-basis` (same height model as above).

2. Run the files of `programs-basis/` in name order with `exec`, as in steps 2 to 5 above, and compare `result.check` with `programs-basis/index.json`. Use a project or branch that does not hold a default-mode run, so the two runs do not share components.

3. Write down per program, besides `ms` and `check`: for the copy programs (`part-*`, `header`, `footer`) `copyMs` (R7b copy), `ms.copyRead`, `ms.adjust` and `ms.variants`, and the counts `reused`, `added`, `removed`, `variantsRemoved`, `varsReused`, `varsAdded`, `varsRemoved`, `nestedRemoved`, `rejected` (attribute names Framer refused, with a count) and `unknownStyleIds` (Basis style ids left in the component; should be 0).

| Program | Does |
|---|---|
| 01-styles, 02-button | As in the default run. |
| 03 to 08 `part-*` | One program per component: Icon Button (from Social Button), Card 009, 011 and 012 (from Card), Card 016 (from Feature Card), Newsletter Form (from Form). Copies the Basis component (lookup, install, insert, make local with `replaceAll`, nested instances too), renames it, keeps the first plain variant as Desktop and removes the other Basis variants, reuses Basis layers (frames in order per level; text, image and icon slots in walk order), patches them to the spec, adds the missing layers, removes the surplus layers and the nested Basis components left without instances, reuses Basis variables of the same name and type, and builds the Tablet, Phone and Wide variants. The first one installs the Lucide icon set. |
| 09-header, 16-footer | The same copy and adjust, from the Basis Navigation and the Basis Footer. The footer holds an instance of Newsletter Form. |
| 10 to 15 | The six sections: only instances of the components above and of Primary Button, inside layout frames, with the section's own headings, paragraphs and images. |
| 17 to 22 | Page, template, CMS, clean-up, folders and verify as in the default run. The clean-up also removes the Basis modules the copies installed and nested Basis components without instances; the folders add Icon Button to Buttons and a Forms folder, and 21-folders places the components on the canvas as 16-folders does. |
