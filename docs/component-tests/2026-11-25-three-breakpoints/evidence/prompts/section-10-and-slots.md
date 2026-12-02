# Cursor prompt: re-run with slot space and the section 10 fix (1 December)

Run the breakpoint skill (.cursor/SKILLS/BREAKPOINTS.md) again for slug zeppelin-cat, out Database/breakpoints/zeppelin-cat, on the Framer branch zeppelin-cat-nl-no-bp (za3pvxqso). Do all three phases:
1. Setup: run breakpoints.mjs (no --capture; the captures exist). It reopens the rows whose live height or run program changed. Start workers only for sections with an open row.
2. Workers: as the skill says.
3. Close: verify, then the page step with page-run.js and page-measure.js in separate execs, then findings.md and bp-state.mjs --close.
Do not edit scripts/, .cursor/SKILLS/, or any generated program. Report the page check output and the rows that are not built.
