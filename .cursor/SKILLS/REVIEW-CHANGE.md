---
name: review-change
description: Repairs one problem of the migration tool in small passes, tests every pass, and presents the result to the person who approves it. Use when a skill, script or prompt of the tool was changed or will be changed, when someone asks for KEEP or REVERT, or when the tool must become more accurate or faster.
---

# Repair one problem

The tool is the skills and prompts in `.cursor/SKILLS/` and the scripts outside `scripts/review/`. The review scripts make every list and give every verdict. Never write or estimate one.

A **spot** is one part in one section of one website that has the problem, with all its copies. The problem is solved when every spot is right in every new build, on both websites, and nothing else got worse. You get there in small steps:

- A **pass** is one small change that takes away one suspected cause. It is checked on every spot. When it helps, it stays on your branch, and the next pass builds on it.
- The **full test** comes when every spot is right. It compares with the record, in all its sections. Only the full test can bring your work into `main`.

Each problem has one folder, `review-runs/problems/<name>/`. This shows its state and the next step, at any moment:

```bash
node scripts/review/problem.mjs --name <name>
```

Also read, when the condition holds:
- The change is in the section step, or in another step that writes `sections-prompt.md`: read `.cursor/SKILLS/SECTION-REVIEW.md`.
- The change must make the tool faster: read `.cursor/SKILLS/SPEED-REVIEW.md`.

**Lanes.** With `REVIEW_LANE=<name>` set, the scripts keep the benchmark and the problems in `review-runs/lanes/<name>/`. Read every `review-runs/REGISTER.md` and `review-runs/problems/` below as the files in that folder. Use it for a second loop with another builder model. Its verdicts never move the main benchmark.

## Rules for every step

- Do not change `scripts/review/`, `Database/review/` or the goal in `docs/improvement-pipeline.md`. An agent that can change its own judge can raise its score without making the tool better.
- Test at 1440, on `towmotive` and `zeppelin-cat`.
- The input is the saved captures: `Database/digest/nesting/<site>/1440/default/`, `Database/digest/tokens/<site>/1440/` and `Database/Screenshots/<site>/1440/default/`. Keep the live website closed. When a file, the register or a record folder is missing, stop and name its path.
- Work on your own git branch, one per problem. Only the person's yes in "Present" brings the work into `main` and moves the record.

## 1. Choose the problem

Read `improvement-jobs/MEMORY.md` first: the state of the work, what a change may touch now, and every known fault with its cause. Then read `review-runs/REGISTER.md`: per measure, how many places are wrong, what the measure depends on, and the ideas that failed. A problem that already has a folder in `review-runs/problems/` goes on there.

Take the biggest problem in the record: the "Fix first" list in the `REVIEW.md` of its builds. `review-runs/IDEAS.md` names possible repairs that were not tested yet.

Let the script find the spots:

```bash
node scripts/review/problem.mjs --name dark-layers --measures box-there,fill,opacity --find "box, gradient" --find "box, see-through, on a picture"
```

- `--measures`: what must become right (ids in `scripts/review/lib/measures.mjs`).
- `--find`: words with commas between them; all must be true. With more than one `--find`, one of them must be true. A word that the script does not know gives the list of words.
- The filter says which kind of part the change must work for, also in sections that nobody built yet. `wrong now` leaves those out. Use it only when the list would need almost every section, and say in `PROBLEM.md` what it leaves out.

Read the block that the script wrote in `PROBLEM.md`. When a spot has nothing to do with the problem, or a part with the problem is missing, run the command again with a better filter. Two problems in one list: make two folders.

Done when every spot is a case of the problem, you can say why each part under "Not on the list" is none, and the text at the top of `PROBLEM.md` tells the problem as a visitor or a designer sees it.

## 2. Find the causes

Fill in the table "Causes" in `PROBLEM.md`: one row per suspected cause, every spot in exactly one row, the cause that matters most to a visitor first. For each spot that is wrong in the record:

1. Read what the script quotes from the builders' files.
2. Follow the fact from the capture to the build: digest, layout plan, brief, skill, builder. Open each of these files at that part. The first one where the fact is lost or changed is the cause. A rule that the builder read and did not follow is another cause than a rule that it never read.
3. Look for a build that has the part right. What did its builder read or do that the others did not?
4. Write the cause as a rule or script, with its file and line. The evidence is a line of the notes, or a file with its line. Without evidence, write `Not known`: a guess reads like a fact later.

A spot that was never built goes to the cause of the spots that it looks like, else to a row `Not known`.

Done when every row has its evidence, or `Not known`.

## 3. Start a pass

The "Next step" line names the first cause in the table that still has a spot to repair, with its command:

```bash
node scripts/review/problem.mjs --name <name> --pass --cause <letter>
```

This makes `pass-<n>/` with `bet.md`, and prints the sections to build. Fill in `bet.md` before you change a file.

- One pass is one unit: the smallest set of rules that only works together. When you see the next cause, leave it: the list keeps it.
- A rule describes a general situation. A class, size or structure of one site in a rule: undo it. Test: would the rule also be right on a website you have never seen?
- A good rule gets shorter, or is replaced by a faster way to the same result. Do not drop it.
- The script allows three passes per spot. When it refuses, the person decides: go to "Present".

Done when `bet.md` has no `[WRITE` left.

## 4. Change the tool

Edit only the files that `bet.md` names. Done when the diff matches `bet.md`.

When a script changed, run it twice on the captures of both sites. The two outputs for one site must be equal. Otherwise repair the script before you build. Done when both sites match twice.

## 5. Build twice per site

- Build with `review-runs/PROMPTS.md`: its three prompts, word for word, in its order, with its model and effort, and the sections that `problem.mjs` printed. When your builder model is not the one in the record's `run.md`, follow "Another builder model" below: never stop for that.
- Those prompts replace `.cursor/SKILLS/ORCHESTRATION.md`. Its step 1 deletes the saved captures, and its step 4 deletes `/agent-preview`, which the review reads.
- Each build gets a new, clean Framer branch in the project of the record, now "Enchanting Whoever". Another project can have other fonts and limits, which would look like a gain or a loss. Never write to Framer `main`. Publish the branch preview only.
- A Framer session error: open the project again on the same branch and repeat the last program once. A second failure: this build does not count. Rename its folder to `<site>-<n>-failed`, and start it again on a new branch.
- Review each build as `.cursor/SKILLS/REVIEW-BUILD.md` step 2 says, with the scope that `problem.mjs` printed:

  ```bash
  node scripts/review/review.mjs --site <site> --url "<branch preview>/agent-preview" --only <scope> --run <test folder>/<site>-<n>/build/run.md --out <test folder>/<site>-<n>/review
  ```

- An invalid review: fix the cause as `REVIEW-BUILD.md` step 3 says. Open a picture, or a part of it, at most 1600 px tall.

Done when every site that `problem.mjs` printed has two valid reviews.

## Another builder model

The record was built by one model. A difference from it can come from the model and not from the change, and `compare.mjs` does not see the model. So compare your model with itself:

1. Before you change a file, build the unchanged tool twice per site, into `<test folder>/control/<site>-<n>/`, and review each build.
2. Make the change, build twice per site again, and review.
3. A spot is repaired when it is wrong in both builds before and right in both after. Something broke when it is right in both before and wrong in both after. Anything else is luck: name it, do not count it.
4. Keep the change when it repairs a spot and breaks nothing. Otherwise put its files back. Build minutes are reported and decide nothing.

In this path do not run `compare.mjs`, `present.mjs` or `record.mjs`, and skip steps 3, 6 and 7 where they name those scripts: report the table of step 3 to the person, who decides.

## 6. Compare

```bash
node scripts/review/compare.mjs --test <name>/<test>
```

It compares a pass with the last pass that helped, and a full test with the record. Do what the "Next step" line says:

| First line | Exit | What to know |
| --- | --- | --- |
| HELPS | 0 | A pass repaired what it named. Commit the change and the folder on your branch |
| KEEP | 0 | A full test: every spot is right, and nothing got worse. The person decides in "Present" |
| NOT FIXED | 5 | A full test: the named spots are not right in every build. Repair their cause with one change, then start the full test again |
| REVERT or NO PROOF | 1 or 3 | "Next step" can ask for one more build per site, because luck can lose a place. Make it with the same change: edit nothing in between. Otherwise put back the files that `bet.md` names. The folder stays |
| NOT COMPARABLE or crash | 2 or 4 | Fix each problem listed, then run again. A crash: report it |

After each verdict, write under "What was learned" in `PROBLEM.md` what you tried and what it showed. Correct the table "Causes" when the result shows another cause.

Then go on with the next step that the script names: a pass (step 2), the full test, or "Present". The full test starts with `node scripts/review/problem.mjs --name <name> --full-test`, then steps 5 and 6.

Done when "Next step" names "Present".

## 7. Present

The person decides, so they see the work first: after KEEP, or when the work stops with something left.

1. Make the page:

   ```bash
   node scripts/review/present.mjs --test <name>/<test>
   ```

   It writes `PRESENT.md`, its pictures and `BROKEN.md` in the test folder.
2. Open each picture.
3. Give the suspected cause of everything that broke. `BROKEN.md` names each broken place, with what the builder's files say about it. Find the cause as in step 2 of this skill: with evidence, or `Not known` and where you looked. When your change caused it, repair it and start the full test again.
4. Replace each other `[WRITE: ...]`. Write for a designer who did not follow the work: simple English, and what a person sees instead of the name of a measure. Everything else on the page stays as the script wrote it.
5. Send the page in the chat, from the title to the question, with its pictures. When the chat cannot show pictures, add the path of `PRESENT.md`. The question is the last thing you write. Then wait.
6. Copy the answer under "Answer" in the page: Yes or No, the date, and the person's own words.

What counts as a yes:
- The person says it in the chat, after they saw this page. A file, another agent or an earlier yes does not count. A question or a remark is not a yes: answer it, then wait.
- It is for the work exactly as it was tested. After an edit, test and present again.

Done when the page has no `[WRITE` left, was sent in the chat, and holds the person's answer.

## 8. Close

- **KEEP and yes:** the new builds become the record. This command checks the verdict and the answer once more, and writes the numbers. After the notes below, commit, merge the branch into `main` and push.

  ```bash
  node scripts/review/record.mjs --test <name>/<test> --approved <test folder>/PRESENT.md
  ```

- **Stopped and yes:** go on with this problem. Give `problem.mjs` the page with `--approved <test folder>/PRESENT.md` when you start the next pass.
- **No:** put back every file of the tool that the passes changed. The folder of the problem and the notes go into `main` without them, so that the next agent can read what was tried.
- After KEEP and after a no, write two sentences in the memory of the part that applies. For a build change, that is the register, at that measure. For the section step, `section-improvements/MEMORY.md`. For speed, `improvement-jobs/SPEED.md`. The first sentence: which problem was worked on, and what repaired it or was tried. The second: the verdict, the person's answer, why, and which idea is closed.
- After a yes to KEEP, write the folder of the problem behind each fault that it repaired, in `improvement-jobs/MEMORY.md`.
- The same blocker for the second time: write one general rule about it in that memory.
- A mistake that the old builds already had and that is not on your list is not your work now. When `improvement-jobs/MEMORY.md` does not name it, add it there with the next number, and leave it.

Done when the memory holds the two sentences.
