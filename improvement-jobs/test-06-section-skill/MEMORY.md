# Test 06 — section skill against the prompt on disk

Hypothesis: the assignment rule and the split rule in `.cursor/SKILLS/SECTIONS.md` name the same organisms as `sections-prompt.md` for `home` and `zeppelin-cat` at 1200. No organism is missing. No bounds, digest list, or unlisted line is malformed.

The facts file comes from `scripts/digest/section-facts.mjs`. The comparison is the one in `improvement-jobs/test-05-section-facts/check-facts.mjs`, plus a pass that follows the split rule. Write the generated prompt in this directory. Do not replace the prompt in the capture folder.

Repeat: both sites, twice. Results stay in this directory.

Tested the assignment rule and the split rule from the section skill on the saved home and zeppelin-cat captures at 1200, with the screenshot left unopened and the golden prompt's y edges used as the band edges, success being every golden organism's y range present within 1 px and no bounds, digest list, or unlisted line malformed. It was achieved on both sites, home with 11 organisms and zeppelin-cat with 10, none missing and none malformed, the zeppelin-cat call to action at y 6957 to 7614 within 1 px of the golden y 6956 to 7614, check-facts reporting 0 mismatches, and the two runs matching on each site.
