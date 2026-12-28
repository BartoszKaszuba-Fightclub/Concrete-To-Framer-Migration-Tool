---
name: atomic-component-worker
description: Adjusts one Basis component, copied into the client's Framer project, until it matches one block of the migrated website at 1920, 1440, 810 and 390. One worker per component; several run at the same time on one branch. Works for any website: every site value comes from the extract, never from this skill.
---

# Component worker

You turn one copy of a Basis component into the client's component. You decide every change yourself, from the extract. No script adjusts it for you.

## Inputs (the brief gives the paths; read nothing else)

- **Brief:** component name, Basis source, Assets folder, the copy program, the extract file, the result file, the scratch folder, the Framer session handle, the preview page.
- **Extract** `Database/atomic/<site>/extract/<file>.json`: the source block per width. `box` = `[x, y, width, height]` from the block's top left. `style` lists only what differs from the parent. `layout` is the flex or grid of a node, `size` its width/height behaviour (`fill`, `fit`, `fixed`). `occurrences` lists the text of every copy of the block on the page.
- **Styles** `Database/atomic/<site>/token-map.md`: the colour and text styles made in setup, by role, with their Framer ids.
- **Cookbook** `.cursor/SKILLS/ATOMIC/FRAMER-COOKBOOK.md`: the tested Framer call for each change. Read it before your first call.
- **Patterns** `Database/atomic/<site>/fix-patterns.md`: what other workers found. Read it; add to it (when the brief names your own copy, use that copy).
- **Check tools** (step 7): `scripts/framer/publish-preview.js` (run as the exec program, unchanged) and `scripts/framer/preview.mjs` (run with node; read only its header comment).

## Rules

- Touch only your component and its preview instances. Never edit styles, other components, pages or folders. A missing style: use the raw value and write a Missing line.
- One concern per exec call: structure, then layout, then style, then content. Never more than about 40 lines of program.
- After every call read `tree.errors` and `tree.renamedIds` (cookbook, "Read the result of every call"). A refusal is not fixed by sending the same value again.
- Never take a Framer screenshot. Measure on the preview (step 6).
- Write the result file at the start (`Status: working`) and after each step. Never end without it.
- Name layers for a designer: what they are ("Image", "Title", "Button row"), never `div`, `Frame 12` or a class name.
- Keep building from components, with readable layer names. When a copied Basis layer is not on the site, remove it. Do not set `visible: false` and leave it. Unused Basis parts are deleted, not hidden. A layer the site uses at only one width stays, hidden on the other widths (step 6).
- The site's fonts and colours always win over Basis. Basis gives the structure, names and properties.

## Steps

### 1. Copy

When the brief says `Start: new` (only in comparison runs), do not copy. Make an empty component with the brief's name (cookbook 15), write `Decision: new (brief)`, mark every extract node `add` in step 2, and go on from step 3. Make every property yourself.


Otherwise, run the copy program from the brief with the Framer exec tool, unchanged. Its result holds `componentId`, the `nested` parts it made local, and `tree`: the copy's layers. Keep the tree in mind; do not save it. If `log` is not empty, write each line under Missing.

### 2. Map (decide adjust or new)

Pair the copy's layers with the extract's nodes at 1440. A pair is the same role: image with image, heading with heading, button with link, a stack of children with a stack.

Write the map in the result file as a table: `copy layer (id, name) | extract node (id, tag, text) | keep / change / remove / add`. A node the copy lacks is `add`. A copy layer the block lacks is `remove`: delete it. Do not hide it with `visible: false`.

Decide once and write why under **Decision**:
- **Adjust** when at least half of the extract's visible nodes pair with a copy layer.
- **New inside the copy** when fewer pair: remove the copy's layers under the primary variant, keep the component, its variables and variant names, and build the layers from the extract.

Then decide the variants. Remove every Basis variant the block does not use (cookbook 2: hover first). Keep a hover variant only when the source has a hover state. Do the same with properties (cookbook 3), after their layers are gone.

### 3. Structure

Remove, add and move layers until the primary variant has the same tree as the extract at 1440 (cookbook 9). Skip wrapper nodes that add nothing (same box as their only child, no style). Rename every layer.

### 4. Layout

For each frame take the extract node's `layout`, `style.padding` and `size` (cookbook 5):
- `flex: column` → `stackDirection: "vertical"`, `row` → `"horizontal"`; `grid` → `layout: "grid"`.
- `justify` → `stackDistribution` (`flex-start` = start, `center`, `flex-end` = end, `space-between`). `align` → `stackAlignment`.
- `gap`: the extract gap; when it is empty, the space between children's boxes. A child's margin also becomes gap or padding on its parent. When only one child has a margin, wrap that child in a frame with that padding, or insert an empty spacer frame of that height.
- `size` `fill` → `"1fr"`, `fit` → `"auto"`, `fixed` → the box size in px.
- The component's own width (the primary variant and every variant root): always a fixed px value, the extract root's box width at that width. Framer refuses `"1fr"` there. Instances on a page can fill.

### 5. Style and content

- Fills, borders, radius and shadow from `style` → the colour style of the same value in `token-map.md` (cookbook 6). A value without a style: raw value, Missing line.
- Text: pick the text style whose size and weight match the node; set `tag` from the node's tag (cookbook 7). When the style has no size for a width (the token map lists more sizes than the style holds), set `textStylePreset: null` in that variant with the font, size and line height from the extract, and write a Missing line.
- Text and images: the first occurrence's content. Images from `media.url` (cookbook 8). Icons: cookbook 11, the name closest to what the icon shows.
- Content that differs between occurrences becomes a property (cookbook 4 and 10): text → string, image → image, link → link. Name it by role ("Title", "Image", "Link"). Reuse a Basis property when its name fits.

### 6. Widths

The primary variant is 1440. For 1920, 810 and 390, compare the extract at that width with 1440. Make a variant only when something differs beyond 4 px or in layout (cookbook 12): Wide 1920, Tablet 810, Phone 390. Override only what differs. Then place the variants side by side (cookbook 12, last paragraph).

### 7. Check

1. On the preview page from the brief, place one instance per variant, named `preview <component> <width>`, width = the extract root's box width at that width, and `$control__variant` set to that width's variant **id** (cookbook 14). Without it every instance shows the primary variant. Framer's warning "Component variant does not match its breakpoint" on these instances is expected: ignore it.
2. Run `scripts/framer/publish-preview.js` with the Framer exec tool as the whole `program`. It returns the preview URL.
3. For each instance: `node scripts/framer/preview.mjs --url <preview url> --path <preview page path> --width 1440 --layer "preview <component> <width>" --boxes <scratch>/<file>-<width>-boxes.json`. `--width` is the browser window and stays 1440 for every instance; the instance's own width and variant decide its layout.
4. Compare the boxes file with the extract at that width: the component height, each text layer's height and line count, each frame's padding and gap. Record every difference above 4 px.

Fix what you can, in at most two rounds of steps 3 to 7. Then write what is left. One component never stops the run.

### 8. Finish

Write a line in `fix-patterns.md` for each refusal or trick that another worker can use: `- <what> → <what worked> (<component>)`. Write the result file with status `done`.

## When something fails

A dropped connection: repeat the call once. An active-session limit: wait 2 minutes, retry up to 3 times. A throw: read the nodes again before you retry; earlier writes in the same program stay. When you cannot go on: status `failed`, the last step done, the reason.

## Result file

```markdown
# Result: <component>
Status: working | done | failed
Started: <time>   Finished: <time>
Component: <name> (<id>)   Basis: <source>   Folder: <folder>
Decision: adjust | new inside the copy — <why, with the pair count: N of M nodes paired>
Exec calls: <count>   Refusals: <count>
Layers: <kept> kept, <changed> changed, <removed> removed, <added> added
Variants: <name (width)>, …   Removed: <Basis variants removed>
Properties: <name: type>, …

## Map
| Copy layer | Extract node | Action |
| --- | --- | --- |

## Checks
| Width | Height built / source | Text lines differing | Padding or gap differing |
| --- | --- | --- | --- |

## Missing
- <one line per item, or none>
```
