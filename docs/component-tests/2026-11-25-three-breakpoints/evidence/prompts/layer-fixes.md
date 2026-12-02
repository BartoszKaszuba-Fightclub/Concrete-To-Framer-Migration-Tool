# Prompt: layer fixes (1 December)

My words, given to Claude Code:

> I want you to pass a couple of fixes to breakpoint skill and releted scripts you can read report.md for context and see how agent before you tackeled the problem, you can see how they repeated themselfs and mistakes that they made, ideas that they came up with, focus on implementing these two fixes be ambitious test if the fixes worked:
>
> A replica cannot add or move a layer. Sections that need extra layers at 810 or 390 cannot be built as replicas: section 02 of Towmotive, and sections 01 and 02 of zeppelin-cat (research [22]; full run, finding 2). | Build layers that only 810 or 390 needs into the 1200 version, hidden. | Those sections pass at 810 and 390 without a worker.
>
> One structure difference marks a whole section needs-worker. On zeppelin-cat that was every section, although workers built 4 of them within 4 px (full run, finding 1 [25]). | Let a structure difference block only the layers it touches, and apply the rest of the edit list. | At least one zeppelin-cat row is patchable. Fewer hand fixes per built row.

The test agents (three Sonnet subagents) got one instruction each: run the generated program of each row unchanged, with an empty FIX, save the result, run `bp-check.mjs`, answer the seven visual questions, and make no hand fixes.

## Test agent instruction (rounds 2 and 3)

Round 1 ran all 20 rows. Round 2 ran rows 03, 06, 07, 08, 09-390 and 10 from the second version of the scripts. Round 3 ran rows 03 to 10 from the third version. Every agent got the text below, with its own rows and run folder (`after2` or `after4`).

> You run generated Framer programs and a measuring script. You do NOT edit any program, script or skill, and you make NO hand fixes. This is a test of what a script produces on its own.
>
> For each row:
> 1. Read the whole file OUT/W/NN-W-run.js and pass its complete text, unchanged, as the `program` parameter of exec. Paste it exactly; do not retype or reassemble it from parts. The FIX object stays empty.
> 2. If the result contains "created": true, run the same text once more.
> 3. Save the JSON value of output.result to OUT/W/NN-W-result.json with the Write tool.
> 4. Run from the repo folder: node scripts/digest/bp-check.mjs --slug zeppelin-cat --width W --section NN --out OUT
> 5. Open OUT/W/NN-W-compare.png with Read (live left, Framer right) and answer yes/no for the Framer side: 1 every word on one line without being broken inside the word; 2 all text fully visible; 3 blocks in the same order; 4 no empty or dark band the live side lacks; 5 same-role blocks the same size; 6 no unintended overlap; 7 text aligned the same way. Ignore images empty on the live side. The site font is not in the project, so a wider heading font is expected; say when a failure comes from that.
>
> Return one block per row: row; matched; applied; refused and missing; swept; extra built/missing/refused; the bp-check root line, PASS/FAIL and any FIX FIRST blocks; the seven answers; a short note on what differs and whether the font explains it. Factual only.

The full prompt also named the Framer project and test branch (`bp-layer-fixes-test`, made from `zeppelin-cat-nl`), and said never to switch or merge branches.
