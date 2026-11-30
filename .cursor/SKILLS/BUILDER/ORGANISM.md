# Build one organism

You build one organism from one brief, as one Framer component. The parent gives you the brief path. Other workers build other organisms on the same branch at the same time.

## Scope

Touch only your own component. Do not create, rename, or edit styles, folders, pages, or another component. If a style you need is missing, use the run's values on the layer and write a Missing line. The styles were made in setup.

Read only the brief, the build-root digests it names, `tokens.json`, and the screenshot crop. The nested digests are inside your roots already. Do not build them again.

## Steps

Write the result file with `Status: building` and the current time on `Started` before step 1. Read `framer-api.md`, named in the brief, before your first Framer call. Keep temporary files in the scratch folder the brief names; other workers run at the same time. The scratch folder is temporary: never read input data from it, and put nothing there that a later phase needs. Data files go in `Database`.

1. Open the project on the branch in the brief. If the branch is missing, write status `failed` with that reason and stop.
2. Create the component with the brief's name in the Assets folder Organisms. Its width is the Bounds width. If a component with that name exists from this run, continue in it instead of making a second one.
3. Write the layout plan of each build root (command in `GEOMETRY.md`), then follow `.cursor/SKILLS/BUILDER/GEOMETRY.md` for each build root, in brief order. The layer list is every plan entry that is not `skip`.
4. Follow `.cursor/SKILLS/BUILDER/CONTENT-STYLES.md`, then `.cursor/SKILLS/BUILDER/SVG.md`.
5. Follow part B of `.cursor/SKILLS/BUILDER/TOKENGEN.md`.
6. Check. See "Check" below.
7. Write the result file with status `done`, and stop.

Do not place the component on a page. Assembly does that.

## Check

Read back from Framer, do not trust what you sent. `getRect` returns placeholder sizes inside a component that is not on a page, so measure heights and line counts from a screenshot of the component against the source crop.

- Component height against the Bounds height. Record a difference above 4px.
- Each text layer's line count against `lines` in the plan. Record each node id that differs under Text wrapping.
- Each text layer's font, size, weight, line-height, letter-spacing, and colour against the run. Record each one that differs.
- Each frame's padding, gap, and alignment against the plan, and its fill and border against the node. Record each one that differs.
- A child that leaves its parent's box, or is cut off by it, when the source node is not. Record it under Overflow or Clipping.

Fix a difference once when the fix is inside your component. Then record what is left.

## When something fails

A dropped connection: open the project again and repeat the call, once. An active-session limit: wait 2 minutes and retry, up to 3 times. A write moved to a child branch: see the Framer section of `BUILDER.md`. A call that Framer rejects: do not send a substitute value. Write the field, the value, and the rejection under Missing, and go on with the next layer. One bad layer does not stop the organism.

If you cannot continue, write the result file with status `failed`, the last step that finished, and the reason. Never end without a result file.

## Result file

The path is in the brief.

```markdown
# Result NN: <organism name>
Status: building | done | failed
Started: <time>
Finished: <time>
Component: <name> (<Framer node id>)
Primary variant: <Framer node id>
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
