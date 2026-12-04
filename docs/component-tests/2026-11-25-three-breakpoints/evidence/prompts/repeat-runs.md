Prompts for tests 28 and 29: two repeats of test 26 on zeppelin-cat.nl, each from a new branch of the 1200 build of 27 November. Run them one after the other in Cursor, with the same model as test 26 (grok-4.7). Both runs write to `Database/breakpoints/zeppelin-cat/`, so the second run starts only after the first is closed and its files are copied to `evidence/bp3-run/`.

The prompt is the test 26 prompt with two changes:
- The branch name is fixed.
- One line limits the clean-up. In test 26 the agent's own clean-up tried to remove the Desktop breakpoint (test 26, finding 6).

## Test 28 (branch `zeppelin-cat-nl-bp3`)

```
delete: Database/breakpoints/zeppelin-cat/

Start a new sub branch from zeppelin branch, named zeppelin-cat-nl-bp3
delete existing breakpoints other than 1200 and then start building breakpoints according to the breakpoint skill
When deleting, remove only replica variants whose width is exactly 810 or 390. Never remove the Desktop (1200) breakpoint or any 1200 layer.
```

After the close, in the same chat:

```
Write your report of the breakpoint run on zeppelin-cat (branch zeppelin-cat-nl-bp3). Write Database/breakpoints/zeppelin-cat/run.md; keep findings.md as it is. Do not edit scripts/, .cursor/SKILLS/ or any Framer layer. Reading Framer is allowed, but take no screenshot.
Cover: prompt and skills, times per phase (setup, workers, verify, page step, close, in UTC), rows with status and hand fix, verify, page check and hook, deviations from the skill.
```

## Test 29 (branch `zeppelin-cat-nl-bp4`)

The same two prompts, with `bp4` in place of `bp3`.
