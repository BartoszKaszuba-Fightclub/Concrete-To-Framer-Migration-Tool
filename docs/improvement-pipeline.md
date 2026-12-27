# Improvement pipeline

How an AI agent improves this tool without breaking it. Agreed on 26 December 2026. A line marked **Proposed** still needs a decision from Bartosz.

## Goal

Point an agent at the tool and let it improve three things, in this order:

1. **Accuracy.** Nothing is missing, then it looks the same, then a designer can edit it easily.
2. **Trust.** The tool never calls a bad result good. A reported miss is still a miss.
3. **Speed.** A faster build counts only when accuracy did not drop.

Components come first, whole pages later. Animations and multi-page sites are out of scope for now.

## The loop

> Find the biggest problem → predict a fix → change one unit → build twice on both sites → the review scores it → keep or undo → write down why

## Roles

| Who | Does | Never does |
| --- | --- | --- |
| Main agent | Picks the problem, predicts the result, writes the brief, reviews the work | Writes the code itself, or gives the score |
| Haiku agents, high effort | Build what the brief asks for | Decide what stays |
| Review scripts | Measure and score | Accept a number that an agent typed |
| Bartosz | Approves each merge, and every change to the goal or the review | |

The improving agent does not edit the review scripts, the frozen copies of the websites, or this goal. Otherwise it could raise its score without improving the tool.

## The six rules

### 1. The benchmark has two parts

- **Target:** the frozen copy of the original website. It never changes.
- **Record:** the two builds per site of the last change that was kept, and the very first two builds.

A single total score is not used. Better colours could hide a missing button.

`scripts/review/compare.mjs` compares two old builds with two new ones, place by place. A **place** is one measure of one part, for example "the space above the title of the product card". All copies of that card are one place.

- **Lost:** right in both old builds, wrong in both new ones.
- **Won:** the other way around.
- **Luck:** a place that differs inside one pair. The script counts these, so it knows how many places luck alone can lose.

| Verdict | When | What to do |
| --- | --- | --- |
| KEEP | The predicted measure is clearly better at the predicted part, and nothing is worse | Keep the change |
| REVERT | One measure, or all measures together, lost more than luck can explain. Or several things that must be there are gone | Undo the change |
| NO PROOF | Everything else. Also when one thing that must be there is gone | Do not keep it. Look at the places that the script names |

All losses are also counted together. So small losses in many measures cannot hide behind one gain.

The comparison is made with the last kept change, and with `--start` also with the very first builds. Otherwise each change could lose a little, and ten small losses would go unnoticed.

**Why not simply "nothing may be worse"?** There are more than 30 measures, and two builds are never equal. In a simulation of 1000 comparisons in which nothing had changed, that rule said "undo" 989 times.

**Proposed:** the record moves at every KEEP. The first idea was to move it only when every measure is beaten. That would freeze it, because a measure that is already perfect cannot be beaten.

### 2. Every measure is protected, and has its own register

One entry per measure:

| Field | Meaning |
| --- | --- |
| Record | Best result per site, and the two builds that reached it |
| Raised by | The units that improved it, with the gain |
| Must stay | The rules and scripts it depends on. Read this before you change one of them |
| Tried, did not work | Failed ideas, with the reason |

"Raised by" is a good guess, not proof. Two builds show that a unit helped. They do not show which rule inside it did the work.

### 3. Two builds per site

The same skills give a slightly different page each time. On two pairs of almost equal builds, 2.4 % of the places differed on Towmotive and 1.3 % on Zeppelin. Those pairs were not made with exactly the same skills, so the real luck is probably lower.

Two builds are enough to show a clear gain at a part that was named before building, and a clear loss.

What they cannot show, from a simulation:

- With nothing changed, the verdict is still "undo" in about 5 to 7 of 100 comparisons.
- Three small losses in three different measures still get KEEP in about half of the cases. The script lists every lost place, so look at them. A third build gives the answer.

### 4. One unit at a time

- A unit is the smallest set of rules that only works together.
- Every rule in the unit must be needed for the prediction.
- Each unit starts with a prediction that names one measure. Example: "`font-weight` on cards goes from 0 of 14 to 14 of 14."
- Units are tested on components first.

### 5. Fix the cause, not the site

- A rule describes a general situation. It never names a site, a class or a size from one site.
- Good rules are not removed. They are made shorter, or replaced by a faster way to the same result.
- A shorter version is a unit like any other. It stays only when the review shows the same result.
- Yellow Hive is not used for scoring. Its site-specific fixes made the builder skill too long.

Two test sites cannot prove that a rule works on every website. Treat the scores as proof for these two.

**Open:** how long a skill may be before an agent starts to miss rules. This needs its own research.

### 6. Failures are remembered

Each rejected unit is written in the register with the reason, so the next agent does not repeat it.

## What must exist first

1. The review: `docs/review-framework.md`. Ready since 27 December 2026.
2. A first record: two fresh builds of both sites with today's kit.
3. The register, filled from that record.
4. The loop above, as a skill.

## Older loops

`improvement-jobs/`, `section-improvements/` and `review-runs/` were earlier versions of this loop. They stay as a record. Which of their skill files to merge or delete is still open.
