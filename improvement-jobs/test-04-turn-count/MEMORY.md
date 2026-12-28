# Test 04 — turn count from the saved logs

Hypothesis: the saved run files and breakpoint state name the agent turns and Framer execs, so the largest line of the eighty-minute clock can be picked without a new build.

Tested `count-turns.mjs` twice. The two outputs matched. Home 1200 is 41 minutes (11 sections). Home breakpoints are 57 minutes (22 rows, 46 cycles). Zeppelin-cat 1200 is 78 minutes (10 sections). Zeppelin-cat breakpoints are 35 minutes (20 rows, 38 cycles). The success measure was both sites, the same count twice, and the largest line named. That part was achieved: the largest line is the zeppelin-cat 1200 build, 78 minutes. `agentTurns` and `framerExecs` are null in every file, because those logs do not store them. Counting turns from these logs is closed.

Repeat: `node improvement-jobs/test-04-turn-count/count-turns.mjs`. Results: `result-1.json`, `result-2.json`.
