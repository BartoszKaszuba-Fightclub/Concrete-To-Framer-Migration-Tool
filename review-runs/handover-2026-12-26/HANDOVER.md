> Newer state: read `continue/CONTINUE.md` after this file.

# Handover: finish the review framework

For the agent that takes over. Written on 26 December 2026, 20:22. You do not need the old conversation. The old session and its agents have stopped, so you are the only one who writes in this folder.

## The goal

The user, Bartosz, wants to point an agent at this tool and let it improve the tool without breaking it. For that, an agent must be able to see for itself how good a build is. Your job is to finish that review, for components and pages in Framer. The user's words: "bulletproof", "full clarity and ease of use".

Read first, in this order:

1. `docs/improvement-pipeline.md`: goal, roles, the six rules.
2. `docs/review-framework.md`: how the review works and why.
3. `scripts/review/CONTRACT.md`: data shapes and rules for the scripts.

## How the user wants you to work

- "Always build with haiku agents on high effort. You are the orchestrator, think about what should be implemented and how and let haikus build it, just review." (Agent tool, `model: haiku`, `effort: high`.) The agents of the old session cannot be reached. Start new ones.
- Check their work by running it, not by reading their report. Three claims in the last reports were wrong, see "Traps".
- "Be critical of my ideas and don't expect things I say to be true."
- Components first, pages later. Accuracy before speed. Nothing missing, then the look, then editable layers.
- Only Towmotive and Zeppelin Cat are test sites. No rule for one website.
- Answers to the user follow `.cursor/rules/Answer.mdc`.
- Commit and push only when the user asks. **Nothing is committed yet.** All of this work exists only as files in this folder, on branch `review-framework`. Switching the branch, a stash or a clean could lose it.
- Pictures: `.cursor/rules/framer-screenshots.mdc`. The review only reads published preview pages. It needs no access to a Framer project.

## Where it stands

| Part | State | Proof |
| --- | --- | --- |
| Frozen copies in `Database/review/` | done | Every review first compares the copy with itself: 0 differences |
| `lib/collect.mjs` | done | On 4 pages no word is missing or extra, except two "\|" signs on Zeppelin |
| `lib/match.mjs`, `lib/checks.mjs` | done | Every visible thing moved once 30 px up and once 12 px down: 804 cases, all noticed, 1.0 to 1.3 problems for each. 24 cards alone: 1,428 checks, the same result as on the whole page |
| `lib/graphics.mjs`, `lib/pixels.mjs` | done | Real pairs: right ones score 0.71 or more, wrong ones 0.55 or less. Limit `SAME_PICTURE` 0.66. One doubtful case: Zeppelin decoration 143 scores 0.64 and is called a wrong picture, but it is probably the same one, cropped differently |
| `review.mjs`, `lib/report.mjs` | done | Six real builds, all valid, 12 to 21 seconds each |
| `compare.mjs` | done | 53 of 53 own cases. On real reviews "nothing changed" gives NO PROOF, and the same build given twice is refused |
| `selftest.mjs` | **not done** | 57 lines pass, 54 fail. The failures looked at so far are faults of the test, not of the review |
| Skill `.cursor/SKILLS/REVIEW-BUILD.md` | **not started** | The brief is ready: `brief-skill.md` in this folder |

Results with the code of now:

| Build | Complete | Looks the same | Easy to edit | Problems |
| --- | --- | --- | --- | --- |
| A, newest Towmotive cards | 100 % | 95.67 % | 84.01 % | 9 |
| B, newest Zeppelin sections | 100 % | 82.07 % | 74.19 % | 13 |
| tow-1, older Towmotive page | 89.44 % | 86.12 % | 66.95 % | 51 |
| tow-2, older Towmotive page | 95.41 % | 96.13 % | 67.39 % | 43 |
| zep-1, older Zeppelin page | 81 % | 68.13 % | 50.4 % | 52 |
| zep-2, older Zeppelin page | 81.69 % | 70.77 % | 52.02 % | 51 |

## What to do

Steps 1, 2 and 3 touch different files, so three agents can work at the same time.

### 1. Repair the self-test (`scripts/review/selftest.mjs`)

The last run is in `self-test-last-run.txt`. For each red line: first find out if a visitor can see the planted mistake. If not, the test is wrong.

Proven faults of the test:

- **It reads the page too early.** `partTwo()` lists the page directly after a change, while a CSS transition is still running (link 245: 0.2 s, box 44: 0.15 s). `checks/transition-proof.mjs` shows it. Wait until `document.getAnimations()` is finished after each change and each restore, or switch transitions off after `openFrozen`. The review itself already waits.
- **Two mistakes cannot be seen.** `border-radius: 30px` on box 44, which is already a full pill. Weight 800 on text 47, while the heaviest font file is 700. Make the corner half as round, and choose a weight that has a loaded file (`page.fonts`).

Faults found by reading the code, not yet repaired:

- `applyPictureChange()` looks for a picture before it handles `overlay`. Overlays have no picture index, so nothing is planted. This is the cause of all "opaque box" and "dark layer" lines.
- `sitePictures()` plants all mistakes of a group in one page and judges each one against every new failure on the page. So the other mistakes count as false alarms (20 to 42). Leave out the failures of the other planted targets.
- The note "no change applied" is printed for every mistake that is not named, also when the change was applied. Print the picture address before and after.
- "Named" is too strict on the Framer fixtures. A text that already has the wrong font gets a new width, and that width correctly points to the font. Count it as named when the check fails and its cause had already failed before.
- Part 3.5 compares `expected` and `actual`. `one-part` counts copies on the whole page, so its `actual` differs for a single card. Compare `ok` only.
- After a swap, direct neighbours also fail `order`. That is accepted: up to 2.4 problems for a text swap and 3.1 for a picture swap.
- `pictureRun()` returns a `before` that is made from the changed page. Nobody uses it. Remove it.

Not looked at yet:

- False alarms in `one-part`, `overlap` and `box-there` when a text or picture is gone
- "30 px up": 5 of 100 not noticed
- "Sticks 10 px out of its box": 1 of 85 not noticed
- "Extra picture": 2 of 88 not in the list
- Box 110 has no element
- "Photo replaced" is not noticed on Zeppelin. A guess: a `<source>` tag wins over the changed address

**Done when** `node scripts/review/selftest.mjs` ends with OK in at most 90 seconds on a quiet computer, and each mistake is noticed, or stands in the output as a named limit with the reason.

### 2. An icon that draws nothing is missing (`lib/checks.mjs`, `lib/report.mjs`, `CONTRACT.md`)

On zep-1 and zep-2 the icons 119, 123, 127 and 131 are in the build, but their file does not load, so a visitor sees nothing. Today `graphic-there` passes, `graphic-right` says "could not be checked", and only the close-up fails. The user's first rule is "nothing is missing", so `graphic-there` must fail with "in the build, but it draws nothing". Do this only when the close-up fails too, so that one bad picture cannot create a false alarm.

**Done when** both builds list these icons as missing, and A, B, tow-1 and tow-2 give the same problems as before.

### 3. Write the skill

Give `brief-skill.md` to a Haiku agent. Then follow the skill yourself, word by word, on page A.

**Done when** you can review page A with only the skill, without guessing anything.

### 4. Check everything yourself

After the last change in `lib/`:

- `node review-runs/handover-2026-12-26/checks/verify-collect.mjs <folder>`: words on the page against words in the list
- `.../checks/move.mjs towmotive -30` and `zeppelin-cat 12`: "nothing said" must be 0
- `.../checks/swap.mjs towmotive`: only swaps of pictures with the same size may be unnoticed, those need the picture check
- `.../checks/onecard.mjs <build.json of page A>`: the list at the end must be empty
- `.../checks/luck.mjs <folder>`: reviews the four older pages in about 30 seconds, and counts how much two builds differ. Last result: 3.0 % on Towmotive, 1.6 % on Zeppelin. When it changes, correct rule 3 in `docs/improvement-pipeline.md`
- Read the `REVIEW.md` of all six builds as someone who sees it for the first time

**Done when** all of these pass on the same version of the code.

### 5. Finish

Change "Being built now" in `docs/improvement-pipeline.md`. Report to the user with the answers and open decisions below. Ask if this handover folder can go.

## Settled. Do not reopen without a new fact

- **The scope only filters.** The whole page is always matched, so one card gets the same result alone as on the page.
- **No total score.** Better colours could hide a missing button.
- **"Nothing may be worse" does not work as a rule.** In 1000 simulated comparisons in which nothing had changed, it said "undo" 989 times. So only places count that are right in all old builds and wrong in all new ones, or the other way around.
- **One lost thing that must be there blocks KEEP**, but is not yet REVERT. With REVERT, luck alone gave "undo" in 69 to 100 % of the simulations.
- **A known limit:** three small losses in three measures still get KEEP in about half of the cases when the change also has a clear gain. The script lists the lost places.
- `Database/review/towmotive-2026-12-10` is only for tow-1 and tow-2, which were built from older website content. Make it again with: `node scripts/review/freeze.mjs --site towmotive --capture section-improvements/frozen-2026-12-23/towmotive/nesting-1440/default --snapshot section-improvements/frozen-2026-12-23/towmotive/snapshots-1440/default/snapshot.html --out Database/review/towmotive-2026-12-10/1440 --again`

## For the final report

Critical answers the user should get:

- Moving the record only when every measure is beaten would freeze it: a perfect measure cannot be beaten. Proposed: it moves at every KEEP.
- A register per measure is a good idea. But two builds show that a unit helped, not which rule in it.
- Two builds are enough for a clear effect at a part that was named before building. For small effects they are not.
- The 18 metrics missed the most important question: is something missing? The old report of 22 December said "not checked" for 15 of 18, and passed a page on which five cards were invisible.
- Margin and gap (M9, M10) cannot be told apart on a page.

Decisions that only the user can take:

1. `.cursor/SKILLS/REVIEW.md`, `SECTION-REVIEW.md` and `SPEED-REVIEW.md` have other keep-or-undo rules, and point to the Framer project Enchanting Whoever instead of Drab Concept. Merge or delete them?
2. Does the record move at every KEEP?
3. "Card title n-000143" passes as a readable layer name. Must the codes go?
4. The branch starts from `clean-layers-optimization`, because `main` is 9 commits behind and has no captures. Where should it be merged?
5. The frozen copies hold fonts and texts of the clients. Are they allowed in this repository?

Good next work, to propose and not to start: two fresh builds of each site as the first record, with the register. The builder's report step calls the review instead of typing the M-table. Research on how long a skill may be. A person uploads the fonts ZTypeVar and ZType-Cn to Framer.

## Traps

- **Reports of agents.** The last ones said that 5 cases of `compare.mjs --self-test` fail (all 53 pass), that the review sees hidden text (the test read too early), and that stretched ticks are called wrong pictures (they already appear as one size problem).
- **Changing `lib/` changes the `ruler`.** Old and new reviews then cannot be compared. Review the builds again.
- **Changing `collect.mjs` makes the frozen copies invalid.** Every review then says "not valid" until you run `freeze.mjs --again` for all three.
- **A busy computer makes the times wrong.** Measure time when nothing else runs. 16 cores, 14 GB.
- **`tow-1`, `tow-2`, `zep-1` and `zep-2` are older than the copies.** They need `--allow-older-build`.

## Test pages

All start with `https://enchanting-whoever-200188--`.

| Name | Rest of the address | Options |
| --- | --- | --- |
| A | `card-properties-towmotive--qt7u83tii.framer.app/agent-preview` | `--site towmotive --only 04,06,07,09` |
| B | `card-properties-zeppelin-c-sy7d4xl31.framer.app/agent-preview` | `--site zeppelin-cat --only 03,06` |
| tow-1 | `speed-baseline-towmotive-2-iy675o277.framer.app/` | `--site towmotive-2026-12-10 --allow-older-build` |
| tow-2 | `speed-page-verify-towmotiv-zuvksfzm8.framer.app/` | `--site towmotive-2026-12-10 --allow-older-build` |
| zep-1 | `speed-baseline-zeppelin-ca-gpnalbaq5.framer.app/` | `--site zeppelin-cat --allow-older-build` |
| zep-2 | `speed-page-verify-zeppelin-pl4tungw3.framer.app/` | `--site zeppelin-cat --allow-older-build` |

One card: `--site towmotive --only cmp-045` with page A. Put test reviews outside the repo with `--out <folder>`.
