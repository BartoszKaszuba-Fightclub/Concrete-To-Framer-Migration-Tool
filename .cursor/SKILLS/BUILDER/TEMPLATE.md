# Build one template

You build one template from one brief, as one Framer component. The parent gives you the brief path. Other workers build other templates on the same branch at the same time.

## Scope

Build the components under `Create` first, then the template in Templates, then its one `preview NN` instance. A button or a card look is a component. The template places instances of those components and sets each instance's properties from that occurrence's digest. Do not edit a component another brief owns. When the brief lists a component under `Wait`, read the owner's result file and place the id it records once `Status` is `done`. When that status is `failed`, write a Missing line and assemble the rest. Do not create or rename styles, folders, or pages. If a style you need is missing, use the run's values on the layer and write a Missing line. The styles and folders were made in setup.

Read the brief, `framer-api.md`, `.cursor/SKILLS/SCREENSHOTS.md`, and `.cursor/SKILLS/BUILDER/GEOMETRY.md`. Build each component the brief lists under `Create`. Every other nested digest is already inside a root. Do not build those again as layers.

From each build-root digest and each `Create` digest, read the nodes the layout plan keeps: text, fill, typography, link, image asset, and svg markup. Layout comes from the plan. Open `tokens.json` only for a style id `framer-api.md` does not already name. Open the screenshot crop only when a plan `widthNote` asks for text alignment, or when the compare check shows a miss. Read `.cursor/SKILLS/BUILDER/SVG.md` when the brief `Contains` names an svg, icon, or logo.

## Steps

Write the result file with `Status: building` and the current time on `Started` before step 1. Read `framer-api.md`, named in the brief, before your first Framer call. Keep temporary files in the scratch folder the brief names; other workers run at the same time. The scratch folder is temporary: never read input data from it, and put nothing there that a later phase needs. Data files go in `Database`.

1. Use the session handle in `framer-api.md` for every Framer call. Do not open the project. Open your own session only as `BUILDER.md` "Framer" says. If the branch is missing, write status `failed` with that reason and stop.
2. Build each component under `Create` first, in the folder the brief names. Same look is one component. Build it from the first source digest. For buttons and cards alike, write that digest's layout plan first (command in `GEOMETRY.md`) and build every entry that is not `skip`, as in step 3. Then bind the properties the brief names, and write the first occurrence's values as the defaults. A button of one look is one component. Write its name, folder, Framer id, and property ids into the result file before you place it. Then create the template with the brief's name in Templates and assemble it from instances. Set each instance's properties from that occurrence's digest. Its width is the Bounds width. For a component under `Wait`, read the owner's result file until `Status` is `done`, then place that id. Do not poll the Assets panel. When that status is `failed`, write a Missing line and assemble the rest. If a component with that name exists from this run, continue in it instead of making a second one.
3. Write the layout plan of each build root (command in `GEOMETRY.md`), then follow `.cursor/SKILLS/BUILDER/GEOMETRY.md` for each build root, in brief order. The layer list is every plan entry that is not `skip`. Name each layer with the plan `name`.
4. Follow `.cursor/SKILLS/BUILDER/CONTENT-STYLES.md`. Follow `.cursor/SKILLS/BUILDER/SVG.md` when the brief `Contains` names an svg, icon, or logo.
5. Follow part B of `.cursor/SKILLS/BUILDER/TOKENGEN.md`. Then run `scripts/framer/place-canvas.js` with the Framer exec tool, as the whole `program`. Each variant then sits below the pages, beside the others.
6. Check. See "Check" below.
7. Write the result file with status `done`, and stop.

Do not place the component on a page. Assembly does that. The one exception is the single `preview NN` instance on the preview page that "Check" places.

## Check

Read back from the published page, do not trust what you sent. `getRect` returns placeholder sizes inside a component that is not on a page, and no Framer program may take a screenshot (`.cursor/SKILLS/SCREENSHOTS.md`). So measure on the preview page:

1. Place one instance of your component on the preview page named in `framer-api.md` (path `/agent-preview`), named `preview NN`, width 1440. When it exists from an earlier check, keep it.
2. Run `scripts/framer/publish-preview.js` with the Framer exec tool, as the whole `program`. Its result gives the preview URL.
3. Run `node scripts/framer/preview.mjs --url <preview url> --path /agent-preview --width 1440 --layer "preview NN" --boxes <scratch>/NN-boxes.json --out <scratch>/NN-framer.png --live <Screenshot path> --live-top <crop y start> --live-height <crop height>`.
4. Read the sizes and line counts in the boxes file. Each layer is listed by its name. The capture id sits at the end of that name. Open only the compare image it prints, or its parts top to bottom.

- Component height (the target height the tool prints) against the Bounds height. Record a difference above 4px.
- Each text layer's line count (`lines` in the boxes file) against `lines` in the plan. Record each node id that differs under Text wrapping.
- Each text layer's font, size, weight, line-height, letter-spacing, and colour against the run. Record each one that differs.
- Each frame's padding, gap, and alignment against the plan, and its fill and border against the node. Record each one that differs.
- A child that leaves its parent's box, or is cut off by it, when the source node is not. Record it under Overflow or Clipping.

Fix a difference once when the fix is inside your component. Then record what is left.

## When something fails

A dropped connection: repeat the call once with the same handle. If the handle is refused, open your own session as `BUILDER.md` "Framer" says. An active-session limit: wait 2 minutes and retry, up to 3 times. A write moved to a child branch: see the Framer section of `BUILDER.md`. A call that Framer rejects: do not send a substitute value. Write the field, the value, and the rejection under Missing, and go on with the next layer. One bad layer does not stop the template.

If you cannot continue, write the result file with status `failed`, the last step that finished, and the reason. Never end without a result file.

## Result file

The path is in the brief.

```markdown
# Result NN: <template name>
Status: building | done | failed
Started: <time>
Finished: <time>
Component: <name> (<Framer node id>)
Primary variant: <Framer node id>
Components:
- <name> (<Framer node id>) folder <folder>. Properties: <name: type (id), or none>
Last step: <1 to 7>
Layers: <native count> native, <code count> code
Missing:
- <one line per item>
Checks:
- Height: <component height> vs <bounds height>
- Typography: <node ids that differ, field, built vs source, or none>
- Spacing: <node ids that differ, field, built vs source, or none>
- Colour: <node ids that differ, field, built vs source, or none>
- Text wrapping: <node ids, or none>
- Overflow: <node ids, or none>
- Clipping: <node ids, or none>
```
