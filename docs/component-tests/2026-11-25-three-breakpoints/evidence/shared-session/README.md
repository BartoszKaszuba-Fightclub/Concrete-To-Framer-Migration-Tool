# Shared Framer session test (1 December)

Question (my words): "you say account allows 6 sessions at once, is there a way to bypass it?", then "test if that would work". The idea: workers share one session handle instead of opening their own, so the 6-session limit no longer caps the number of workers.

Branch: `bp-layer-fixes-test` (b5c65ol4d). Session handle `vwUsj1`, opened earlier by a round 2 subagent with `open_project`. Every call below used that handle. None of the test agents called `open_project`. Test layers sat on a new design page "session-share-test", removed after the test.

Each program inserts its own frame, renames it 30 or 40 times and reads it back after each write. It also does read, wait, write on one shared counter layer ("count:N"). If two programs ran at the same time, the counter would lose updates and the times would overlap.

## Run 1: six calls from one agent (Claude), sent in one message ([program](sequential-a1.js))

| Call | Start (ms) | Took | Read-back errors | Counter after |
| --- | --- | --- | --- | --- |
| a1 | 1796120873332 | 432 ms | 0 | 10 |
| a2 | 1796120874362 | 409 ms | 0 | 20 |
| a3 | 1796120875390 | 420 ms | 0 | 30 |
| a4 | 1796120876396 | 463 ms | 0 | 40 |
| a5 | 1796120877347 | 403 ms | 0 | 50 |
| a6 | 1796120878549 | 425 ms | 0 | 60 |

The client sent them one after another, so this run shows reuse, not overlap.

## Run 2: four Haiku subagents at once, same handle ([program](parallel-b1.js))

Each program waited until one shared start time (1796121041699), then did 40 steps of read counter, wait 250 ms, write counter, rename own frame, read back.

| Agent | Waited | Start (ms) | End (ms) | Counts seen | Read-back errors |
| --- | --- | --- | --- | --- | --- |
| b1 | 123682 ms | 1796121041703 | 1796121051943 | 60 to 99 | 0 |
| b4 | 0 ms | 1796121052055 | 1796121062275 | 100 to 139 | 0 |
| b3 | 0 ms | 1796121062367 | 1796121072559 | 140 to 179 | 0 |
| b2 | 0 ms | 1796121072676 | 1796121082900 | 180 to 219 | 0 |

Final counter: 220 (60 + 4 × 40). No update lost.

## Result

- One session handle works from several agents. None of them opened the project.
- The session runs one program at a time. Calls that arrive while a program runs wait, then run in full. b2, b3 and b4 were sent during b1's wait. Each began about 0.1 s after the previous one ended, so their own wait was 0.
- Nothing was lost or mixed: 0 read-back errors, counter exact.
- Not tested: whether Cursor subagents share the MCP connection the same way (this was Claude Code), how long a handle stays valid (vwUsj1 worked for over an hour), and the 6-session limit itself.
