# Improvement jobs

Read `MEMORY.md` first: the current state of the work on the tool, and every known fault with its cause.

This directory holds short tests of the migration pipeline. The job is a builder that finishes a page, including components, tokens, and breakpoints, in about ten minutes, without a loss of quality.

A speed change follows `.cursor/SKILLS/REVIEW-CHANGE.md` and its part `.cursor/SKILLS/SPEED-REVIEW.md`. A probe builds one representative organism at 1440. Building workers run as Haiku agents on high effort. Breakpoints stay out of the check until that 1440 organism holds. Current clocks, closed mechanisms, and baseline run folders are in `SPEED.md`. Score a probe with `node scripts/speed/score.mjs`.

Older tests stay in the `test-*` folders. A new agent reads `SPEED.md` before starting another speed bet.

Nothing here is a finished page build. A test that fails stays as a record. Do not turn a failed test into a site-specific script.
