# Test 05 — section facts instead of the digest files

Hypothesis: one facts file under half the digest JSON can place every current digest on the same organism, or under `Unlisted`, as the prompt on disk.

Tested `section-facts.mjs` through `check-facts.mjs` on home and zeppelin-cat, each command twice. The two outputs matched on each site. Home facts are 60,317 bytes against 12,110,179 of digest JSON. Zeppelin-cat facts are 63,321 bytes against 9,993,058. The success measure is identical facts on both runs, facts under half the digest bytes, and the assignment rule placing every digest on the same organism, or under `Unlisted`, as the current `sections-prompt.md`. Re-checked after the rule change: home 124 digests and zeppelin-cat 122, 0 mismatches, both commands twice, outputs matched.

Repeat: `node improvement-jobs/test-05-section-facts/check-facts.mjs home` and the same command with `zeppelin-cat`. Results: `result-home-1.json`, `result-home-2.json`, `result-zeppelin-cat-1.json`, `result-zeppelin-cat-2.json`.
