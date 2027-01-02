# Report: where the improvement pipeline stands

31 December 2026. For the person who decides. The instructions for the next agent are in `HANDOVER.md`.

## In short

- **The review works.** It compares a Framer build with a frozen copy of the real website, and it found real faults and real side effects.
- **The first problem, the dark layers, is almost solved.** In test 5 all five places were right in all four builds. It is not in `main`, because two other things broke.
- **The pipeline is not fully proven.** No change has gone through it into `main` yet, and the last verdict had a wrong reason.
- **Next:** the dark layers are parked. Advice for the next problem: the bold texts.

## What was built

| Part | What it does | State |
| --- | --- | --- |
| Review | Measures if anything is missing, looks different or is hard to edit | In `main` |
| Record | Four builds of the tool before any improvement. New work is compared with these | In `main` |
| Loop | Find all places of a problem, make one small change, build twice per website, compare, show it to a person | In `main`, used for five tests |
| Fault list | 40 known faults of the tool, most with their cause | Faults 1 to 31 in `main`, the full list on the branch `fix-dark-layers` |

## What happened with the dark layers

The website puts dark layers over photos and backgrounds. Framer builds missed them, so white text was hard to read.

| Test | What changed | Places right in every build | Verdict of the script |
| --- | --- | --- | --- |
| 1 | The layout plan names the layers that the website draws with `::before` and `::after` | 1 of 5 | HELPS |
| 2 | The plan gives each gradient in a form that Framer draws right | 2 of 5 | HELPS |
| 3 | Cards that look different get their own component | 4 of 5 | HELPS |
| 4 | The plan names brightness and opacity | 3 of 5 | REVERT |
| 5 | The plan is a text file that builders read in full | **5 of 5** | REVERT |

The branch holds the state of test 3, plus a repair for other screen widths. The change of test 5 is saved in `review-runs/problems/dark-layers/pass-5/change.patch`.

Two things broke in both builds of test 5:

- Towmotive 09: the title is no longer centred. It was centred in all 7 builds of tests 1 to 3, and in none of the 4 builds of tests 4 and 5. The cause is not known.
- Zeppelin Cat 03: a white paragraph stands on white. The dark colour behind it lies outside the part that the builder gets. This also happened in 2 of the 9 earlier builds.

**What parking means:** `main` still builds without these repairs. Under the rule "fixed fully before the merge", they stay on the branch until someone finishes the work.

## What we learned

1. **A builder builds what it sees.** Most faults start before the builder: a fact is not in the layout plan, or the builder's own script leaves it out. Better facts helped more than more rules.
2. **Small steps work.** Each test showed which change did what.
3. **Luck is large.** Two builds with the same tool can differ by 8 points in the score. A total score alone proves nothing.

## What does not work yet

| Weak point | Effect | What to do until it is repaired |
| --- | --- | --- |
| A test of a problem is refused when the builds are a little slower (`scripts/review/compare.mjs`, line 1823) | About 1 in 5 good tests would be refused by luck (calculated from the build times of tests 1 to 3) | When speed is the only reason, the agent stops and asks you |
| A test is compared with only the last good test | The lost title was called possible luck, although 11 builds show that it is not | The agent also looks at the older builds |
| One browser test of the review has never run | A small part of the review is unchecked | Known, open |

The first two are faults in the judge. The agent that improves the tool must not repair them.

## Next problem: which one is the best chance of a win

Counted with the pipeline's own script, in the builds of the record.

| Problem | Places wrong now | Websites | Cause known? | Seen by a visitor? | Chance of a win |
| --- | --- | --- | --- | --- | --- |
| **Bold texts have the wrong weight** | 7, in 4 sections | Both | Yes, 3 causes with evidence. One repair is ready, the second was tried in Framer | Yes | **Best** |
| Layers have names that say nothing ("Text n-000130") | 23 | Both | Mostly: the plan writes these names | No, only by a designer | Good, but some of the 23 are missing layers, so another problem |
| Icons are missing | 2 | Both | Zeppelin: yes, the capture does not save the icon file. Towmotive: luck | Yes | Fair. The capture must change |
| Texts have no text style | 6 | Zeppelin Cat | Partly | No | Fair |

**Advice: the bold texts.** On Zeppelin Cat 11 of the 17 texts that we tested were too thin in every build of tests 3 and 5. On Towmotive, card titles are sometimes too heavy. The problem stands apart from the shadow work, so it can start from a clean `main`.

The risk: there are three causes, so it can take three tests and one full test. That is 16 builds of about 12 to 16 minutes, two at a time.

The next agent checks this advice first and may choose another problem, with evidence.

## Who does what now

| Who | Does |
| --- | --- |
| Cursor agent | Checks the direction, runs the loop, reports after each test |
| Haiku | Builds in Framer |
| Claude (Opus) | Only when the Cursor agent names a reason from the list in `HANDOVER.md` |
| You | Decide about the direction, each round of builds and each merge |
