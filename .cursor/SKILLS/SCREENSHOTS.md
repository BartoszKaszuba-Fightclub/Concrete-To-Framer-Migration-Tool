---
name: screenshots
description: The one way any agent in this repo looks at or measures Framer work. Read it before the first picture or size check of a Framer layer, component, section or page. Every skill that checks Framer work follows it.
---

# Screenshots of Framer work

## The rule

No Framer program takes a screenshot. Never call `tree.screenshot` or `api.screenshot` in a program, and never ask the Framer agent for a picture. Do not take screenshots with a Playwright or browser MCP tool either.

Every picture and every size of Framer work comes from `scripts/framer/preview.mjs`. It uses Playwright to open the published branch preview, measures layers in the page's HTML, and saves pictures to files.

A hook blocks Framer programs that screenshot (`scripts/hooks/no-framer-screenshot.mjs`, wired in `.cursor/hooks.json` and `.claude/settings.json`). The rule holds where the hook does not run.

## Why

- The Framer exec tool attaches every screenshot a program takes to the agent's context as an image. It does this even when the program does not return the URL.
- A model rejects an image with extreme dimensions ("Invalid Image"), and the chat cannot go on. On zeppelin-cat, two 672 × 1 px lines in section 10 ended every worker of that section (1 December 2026).
- Tall pictures also cost a lot of context.
- The published page is the real site. On zeppelin-cat, section 08 at 810 is 51 px taller on the published page than on the canvas, because its heading wraps once more. The canvas cut it off instead.

## How

1. **Put the work on a page.** The preview shows only pages.
   - A breakpoint replica is shown on the page by its run program.
   - A 1200 organism goes on the preview page (`BUILDER.md`, "Preview page").
2. **Publish the branch preview.** Run `scripts/framer/publish-preview.js` with the Framer exec tool, passing the whole file as `program`. A run program and `page-run.js` publish at their end. Either way:
   - Only the branch preview is updated. On main, or with staging or production as the target, nothing is published and the program stops.
   - The result gives the preview URL.
   - Never call `api.publishing.publish()` yourself, and never deploy.
3. **Measure and picture it:**

   ```bash
   node scripts/framer/preview.mjs --url <preview url> [--path /page] --width <W> \
     (--layer "<exact layer name>" | --cap <capture id> | --page) \
     --out <file.png> --boxes <file.json> [--live <live screenshot> --live-top <y> --live-height <h>]
   ```

   - The tool prints the target's size.
   - `--boxes` writes every named layer inside the target, with its box, and the line count of each text layer.
   - With `--live`, it writes a compare image: live on the left, Framer on the right.
4. **Look only at the compare image, or its parts.** A compare taller than 1600 px is also written as `-part1.png`, `-part2.png` and so on, and the tool prints their names. Open those parts top to bottom. Never open a picture taller than 1600 px.

The breakpoint scripts (`bp-check.mjs` and `bp-check.mjs --page`) call this tool themselves.

## When it fails

- **"not found":** the preview is older than your last program, or the layer name is wrong. Publish again, then check the name in the `--boxes` file.
- **The preview answers 401 or 404:** the branch has no preview yet. Run `publish-preview.js` once.
- **A Framer tool returns 401 or "session expired":** the Framer session ended. Open the project again on the same branch, then repeat the last program. Every program here is safe to repeat.
- **A chat ended on "Invalid Image":** some image reached the model. Start a new chat. Report where the image came from, and never repeat that step in the new chat.
