# Improvement jobs

This directory holds short tests of the migration pipeline. The job is a builder that finishes a page, including components, tokens, and breakpoints, in about ten minutes, without a loss of quality.

A speed change follows `.cursor/SKILLS/SPEED-REVIEW.md`. A probe builds one representative organism at 1440. Building workers run as Grok 4.7 high. Breakpoints stay out of the check until that 1440 organism holds. Current clocks, closed mechanisms, and baseline run folders are in `SPEED.md`. Score a probe with `node scripts/speed/score.mjs`.

Older tests stay in `MEMORY.md` and in the `test-*` folders. A new agent reads `SPEED.md` before starting another speed bet.

Nothing here is a finished page build. A test that fails stays as a record. Do not turn a failed test into a site-specific script.
