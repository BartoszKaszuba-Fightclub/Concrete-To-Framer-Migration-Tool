# Test 07 — build packets for the organism workers

Hypothesis: one script can do the build steps that are the same on every site, and hand each organism worker a short packet plus one Framer program. The worker still decides the screenshot crops in `look`, and assemble still checks the picture. Plan ids stay on the layers. The packet is at most a quarter of the build-root digest bytes.

Repeat: `node scripts/digest/build-packet.mjs --slug home --width 1200 --out /tmp/build-packet-home --check` and the same command with `--slug zeppelin-cat`. Run each twice. Results: `result-home-1.json`, `result-home-2.json`, `result-zeppelin-cat-1.json`, `result-zeppelin-cat-2.json`.

Tested `build-packet.mjs` on home and zeppelin-cat at 1200, each twice. The success measure was identical proofs, every plan id present, build roots in the same order as the briefs, packet bytes at or under a quarter of the build-root digest, and programs with no publish and no screenshot. It was achieved. Home was 161 ms then 117 ms, packet 48,348 of 4,184,901 bytes, 525 plan ids, 0 missing, 115 text styles and 207 of 207 colours bound. Zeppelin-cat was 163 ms then 124 ms, packet 49,261 of 3,142,065 bytes, 408 plan ids, 0 missing, 95 text styles and 148 of 148 colours bound. The proofs matched. Framer was not run, so the 31 minute and 60 minute building clocks are not a new stopwatch.
