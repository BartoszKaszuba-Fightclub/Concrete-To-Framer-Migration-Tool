# Improvement pipeline

How an AI agent improves this tool without breaking it. Agreed on 26 December 2026. A line marked **Proposed** still needs a decision from Bartosz.

## Goal

Point an agent at the tool and let it improve three things, in this order:

1. **Accuracy.** Nothing is missing, then it looks the same, then a designer can edit it easily.
2. **Trust.** The tool never calls a bad result good. A reported miss is still a miss.
3. **Speed.** A faster build counts only when accuracy did not drop.

Components come first, whole pages later. Animations and multi-page sites are out of scope for now.

## The loop

> Find the biggest problem → a script lists every place on both websites that has it → find the causes, with evidence → one pass per cause: one small change, two builds per site, the review checks the whole list → when every place is right, one full test against the record → show the work to Bartosz → yes or no → keep or undo → write down why

## Roles

| Who | Does | Never does |
| --- | --- | --- |
| Main agent | Picks the problem, predicts the result, writes the brief, reviews the work | Writes the code itself, or gives the score |
| Builder agents (Grok 4.7, high effort) | Build what the brief asks for | Decide what stays |
| Review scripts | Measure and score | Accept a number that an agent typed |
| Bartosz | Sees each change in a fixed form and says yes or no. Approves every change to the goal or the review | |

The improving agent does not edit the review scripts, the frozen copies of the websites, or this goal. Otherwise it could raise its score without improving the tool. `compare.mjs` checks this. It refuses a branch that changes one of them, a build of the record, or the list of those builds in the register. It compares with `main` on GitHub.

## Two tracks, never mixed

Hard rule of Bartosz, 27 December 2026.

| Track | Question | Files |
| --- | --- | --- |
| Review | Does the judge see the truth? | `scripts/review/`, `Database/review/` |
| Tool | Does the tool build better websites? | The build skills and prompts, and all other scripts |

- One task, branch or commit belongs to one track. Say which one at the start of the work and of each report.
- The tool track uses the review, but does not change it.
- A fault of the review that shows up during tool work goes in "Faults in the review" in `improvement-jobs/MEMORY.md`. If it makes the verdict wrong, stop and ask Bartosz.
- After a change to the review, review the builds of the record again before the next comparison.

## Fixed fully, in small passes

Decided by Bartosz, 28 December 2026.

| Decision | Why |
| --- | --- |
| Work goes into `main` only when the problem is fixed fully: in every section of both websites where it occurs. When only one website has it, the other one must not get worse | Before this, one repaired place on one website was enough for KEEP |
| A script lists the spots before the work starts, not the agent | An agent with its own list can leave out what it did not repair |
| One pass takes away one suspected cause, with one small change. It is checked on the whole list | A large change overwhelms the agent, and nobody sees which part of it worked. A small check hides the rest of the problem |
| A pass that helps stays on the branch. A pass builds only the sections on the list. One full test comes before the merge | Passes stay fast, and nothing goes into `main` without the complete check |
| Three passes per cause. Then Bartosz sees what is left, and decides | Endless repairs end in rules for one website, as with Yellow Hive |
| The page gives the suspected cause of everything that broke, with evidence, or says "Not known" | A loss with a known cause can be repaired. A guess that looks like a fact sends the next agent the wrong way |
| Every problem has its own folder, `review-runs/problems/<name>/` | The next pass, also in a new chat, finds the list, the causes and what was tried |

The list holds **spots**. A spot is one part in one section of one website, with all its copies. The script counts the three passes per spot, so a cause with a new name does not get new passes.

**Limits.** A pass does not see damage in a section that is not on the list. Only the full test sees that. And "every spot in every new build" is hard for a long list: luck alone can make one of 60 spots wrong. So a broad problem needs a separate folder for each of its causes.

## Showing a change

Decided by Bartosz, 27 December 2026: a change is shown before it is kept. `scripts/review/present.mjs` makes the page `PRESENT.md` in the folder of the test, and the agent sends it in the chat. This happens after a full test with KEEP, and when the passes are used up with something left.

| Part of the page | Written by |
| --- | --- |
| 1. The problem, as a visitor or a designer sees it, and every spot: before and now | Agent, table by the script |
| 2. The change: the new rules in plain words, the passes with their suspected cause and result, and the changed files | Agent, tables by the script |
| 3. Before and after: every spot in pictures, next to the website, and the scores | Script |
| 4. What got worse: per section how much broke, how much luck alone can break, and the suspected cause. Then each important thing by name, with a picture, its suspected cause, and what the builder wrote about it | Script. The agent finds the causes |
| 5. Other websites: why the rules also work there, and where they can fail | Agent |
| 6. Advice, and the question | Agent, question by the script |

- **The numbers and pictures come from the script.** The large picture shows the best build from before and the weakest build from after, so luck cannot make a change look better than it is.
- **KEEP and yes:** the work goes into `main` on GitHub, and its builds become the record. The answer is kept on the page, and the register names it.
- **KEEP and no:** the changes are undone, the reason goes into the register, and the record stays.
- **Stopped:** the page shows which spots are still wrong, and asks if the work on this problem goes on. A yes gives new passes. It does not bring anything into `main`.
- **Limit:** the script checks that a yes is on the page. It cannot check who typed it. **Proposed:** before the loop runs without Bartosz watching, protect `main` on GitHub, so that only Bartosz can merge.

## The six rules

### 1. The benchmark has two parts

- **Target:** the frozen copy of the original website. It never changes.
- **Record:** the builds of the last change that Bartosz approved, and the very first two builds per site.

A single total score is not used. Better colours could hide a missing button.

`scripts/review/compare.mjs` compares the builds from before with the new ones, place by place. A **place** is one measure of one part, for example "the space above the title of the product card". All copies of that card are one place.

- **Lost:** right in both old builds, wrong in both new ones.
- **Won:** the other way around. For a thing that must be there, one missing copy already makes the place wrong. The place is won when no copy was lost and at least half of the missing copies are back.
- **Luck:** a place that differs inside one pair. The script counts these, so it knows how many places luck alone can lose.

A spot is stricter than a place: it is right only when all its copies are right, in every measure of the problem.

| Verdict | Test | When | What to do |
| --- | --- | --- | --- |
| HELPS | Pass | A spot that the pass names is right in every new build, luck alone cannot explain that, and nothing else is worse | Commit it on the branch. Go on with the next pass, or with the full test when every spot is right |
| KEEP | Full test | Every spot is right in every new build, on both websites, and nothing else is worse | Look at the places that are now wrong in some builds (rule 3), then show the work to Bartosz |
| NOT FIXED | Full test | A spot is not right in every new build | Repair its cause, then start the full test again |
| REVERT | Both | One measure, or all measures together, lost more than luck can explain. Or several things that must be there are gone. Or spots that were right are now wrong | Undo the change of this pass, or after a full test the pass that caused it. When something was repaired, first add a build (rule 3) |
| NO PROOF | Both | Everything else. Also when one thing that must be there is gone | Do not keep it yet. Look at the places that the script names. When something was repaired, add a build (rule 3) |

A change of the speed has no spots. It gets KEEP when the builds are clearly faster and nothing is worse.

All losses are also counted together. So small losses in many measures cannot hide behind one gain.

A pass is compared with the last pass that helped. A full test is compared with the last kept change, and also with the very first builds. Otherwise each change could lose a little, and ten small losses would go unnoticed. For the same reason the report also lists what was right in both first builds and is wrong in some of the new ones. When that list grows, the tool gets less steady.

**Why not simply "nothing may be worse"?** There are more than 30 measures, and two builds are never equal. In a simulation of 1000 comparisons in which nothing had changed, that rule said "undo" 989 times.

**Decided by Bartosz, 27 December 2026:** the record moves after every KEEP that Bartosz approves. The first idea was to move it only when every measure is beaten. That would freeze it, because a measure that is already perfect cannot be beaten.

### 2. Every measure is protected, and has its own register

One entry per measure:

| Field | Meaning |
| --- | --- |
| Record | Per site: how many places are right, wrong, or different between the builds. `scripts/review/record.mjs` writes these numbers, and it moves the record only after a KEEP that it checks itself and a yes of Bartosz on the page. No agent types them |
| Raised by | The units that improved it, with the gain |
| Must stay | The rules and scripts it depends on. Read this before you change one of them |
| Tried, did not work | Failed ideas, with the reason |

"Raised by" is a good guess, not proof. Two builds show that a unit helped. They do not show which rule inside it did the work.

### 3. Two builds per site

The same skills give a slightly different page each time. In the record of 27 December 2026, the two builds of a site differ in 8.9 % of the places on Towmotive (56 of 631) and 8.4 % on Zeppelin (25 of 298).

Two builds are enough to show a clear loss, and in most cases a clear gain at a part that was named before building. But luck can lose a place somewhere else, and that blocks a good change.

**Proposed:** when something was repaired and something else was lost, one new build per site is added, at most twice. The script says when.

How often the verdict is right, in a simulation of 28 December 2026. It mixes the four builds of the record, and uses the five spots of the problem `dark-layers`. A pass repairs two of them. 200 rounds per number, with two builds per site, and with up to four:

| What the change does | Pass gets HELPS | Full test gets KEEP |
| --- | --- | --- |
| Repairs nothing | 0 % → 0 % | 0 % → 0 % |
| Repairs each spot in every build | 82 % → 97 % | 86 % → 99 % |
| Repairs each spot in 97 of 100 builds | 86 % → 97 % | 61 % → 70 % |
| Repairs each spot in 90 of 100 builds | 84 % → 94 % | 30 % → 31 % |

So a change that does nothing did not get through, and a change that works is seen. A repair that fails in 1 of 10 builds helps, but it is not "fixed fully", and the full test says so. A test in which nothing was changed gets REVERT in 4 to 5 of 100 cases with two builds, and in 1 with up to four.

What a few builds cannot show (these numbers are from older builds with less luck, so they are probably too good):

- Three small losses in three different measures still get KEEP in about half of the cases. The script lists every lost place, so look at them. A third build gives the answer.
- Damage in only some of the builds. A change that loses 8 texts in half of its builds got KEEP in about 50 of 100 cases with two new builds, and in 78 to 85 with up to four. A number cannot decide this. An alarm on such places saw one damaged part in only 3 to 5 of 100 cases, because luck does the same. So the report lists each thing that must be there, was right in every old build, and is wrong in some of the new builds. With nothing changed and two new builds, the list has one or two places, and 5 or fewer in 9 of 10 cases. Look at each place before you keep a change.
- One spot that was right in one old build and wrong in the other. Luck alone makes it right in both new builds in about 1 of 4 cases, so that is no proof. With four new builds it is. Two or more such spots can be proven with two builds.

### 4. One unit at a time

- A unit is the smallest set of rules that only works together.
- Every rule in the unit must be needed for the prediction.
- Each pass is one unit. It starts with a prediction: the spots that it repairs, and the cause that it takes away.
- Units are tested on components first.

### 5. Fix the cause, not the site

- A rule describes a general situation. It never names a site, a class or a size from one site.
- Good rules are not removed. They are made shorter, or replaced by a faster way to the same result.
- A shorter version is a unit like any other. It stays only when the review shows the same result.
- Yellow Hive is not used for scoring. Its site-specific fixes made the builder skill too long.

Two test sites cannot prove that a rule works on every website. Treat the scores as proof for these two.

**Open:** how long a skill may be before an agent starts to miss rules. This needs its own research.

### 6. Failures are remembered

Each rejected unit is written in the register, `review-runs/REGISTER.md`, with the reason, so the next agent does not repeat it.

## What must exist first

The state of each point, and every known fault of the tool with its cause: `improvement-jobs/MEMORY.md`.

1. The review: `docs/review-framework.md`. Ready since 27 December 2026.
2. A first record: two builds of both sites. Made on 27 December 2026: `review-runs/record-2026-12-27/`.
3. The register, `review-runs/REGISTER.md`. `scripts/review/record.mjs` makes it from that record.
4. The loop above, as a skill: `.cursor/SKILLS/REVIEW-CHANGE.md`. Written on 27 December 2026, with passes and the full test since 28 December. Not yet used on a real change.

## Older loops

`improvement-jobs/`, `section-improvements/` and `review-runs/` were earlier versions of this loop. Their skill files were merged into `.cursor/SKILLS/REVIEW-CHANGE.md` on 27 December 2026. `review-runs/` is also the place for new runs of that skill. `improvement-jobs/MEMORY.md` now holds the current state and the faults. The rest of `improvement-jobs/`, and `section-improvements/`, stay as a record. Their `runs/` folders take new speed probes and section runs.
