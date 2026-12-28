# Edit shapes

Shapes for step 6. They are not domain instructions. Copy the shape, keep the skill's own words.

## Fuzzy done → a threshold and a file

Before:

```markdown
Check visually and fix what differs.
```

After:

```markdown
Compare each placed piece's y and height with the bounds in the brief. Fix a difference above 4px once. Then write every remaining difference, or `none`, under Checks in the result file.
```

Done when: the result file exists and its Checks section names every piece or `none`.

## Bare prohibition → the action, ban in the same paragraph

Before:

```markdown
## Forbidden
Screenshots in the tool.
```

After:

```markdown
Write sizes and pictures with the preview command, to the paths in the brief. A program does not take a screenshot; the tool would attach that image to the chat.
```

## Phase bleed → one contract, one untouched thing

Before:

```markdown
## Setup
Write a brief per section. Build any section that looks small enough to finish here.
```

After:

```markdown
## Setup
Write one brief per section. Return the brief paths. Building a section is the worker's skill. This phase does not build one.
```

## Copied rule that already contradicts

File A: "Take the picture with the tool's screenshot call."

File B: "Pictures come from the preview command. A program does not take a screenshot."

Edit the owner (the file both runs are told to read for pictures). Point file A at that heading. Delete the opposite order from A.

## Chat state → a template on disk

Before:

```markdown
Remember the session handle and the ids you created.
```

After:

```markdown
Before the first write, add the handle and each id to `run.md` under `Ids`. A later agent reads `run.md` and continues from those lines.
```

## Options menu → one default, one named case

Before:

```markdown
You can spawn one worker per item, or do them yourself, or batch them in threes.
```

After:

```markdown
Spawn one worker per item and wait until each has returned its result file. When you have no spawn tool, run the worker skill yourself, one item at a time, in list order.
```
