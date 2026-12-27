---
name: review-build
description: Review a Framer build against its frozen source. Use when components or a page were just built on a branch preview, when someone asks what is wrong or missing in a build, or when a skill or script of the migration tool was changed.
---

The script measures; you explain. The three scores come only from `scripts/review/review.mjs`. Never type or estimate a score.

## 1. Find the three inputs

- `<site>`: a folder name in `Database/review/`, for example `towmotive` or `zeppelin-cat`.
- `<address>`: the address of the build on the branch preview. Not published yet: publish it as `.cursor/rules/framer-screenshots.mdc` says.
- `<scope>`: what you built, as the value of `--only`:

| You built | `<scope>` |
| --- | --- |
| the whole page | leave `--only` out |
| some sections | section ids, comma-separated, for example `04,06` |
| one component | its id, for example `cmp-045` |
| all copies of one card or button | its family id, for example `sig-012` |

The ids are in `Database/review/<site>/1440/SITE.md` (tables "Sections", "Repeated parts" and "Other repeated blocks"). Done when: all three are written down and `Database/review/<site>/1440/source.json` exists.

## 2. Run the review

    node scripts/review/review.mjs --site <site> --url "<address>" --only <scope> --out <out>

- `<out>`: a new folder outside the repo; the script makes it. Without `--out` the review goes to `review-runs/` in the repo. Whole page: leave out `--only`.
- Takes 20 to 30 seconds. Exit 0 with `Valid review of <site>.`: go to step 4. Exit 2 with `Not a valid review:`: go to step 3.
- Exit 1, a syntax error or a strange crash: another agent may be editing `scripts/review/`. Wait one minute, run again. Still failing: report the error.
- Done when: `<out>/REVIEW.md` exists. What the script prints is only the start of it.

## 3. Not valid

An invalid review has no score. Fix the cause, then run step 2 again. A message not in this table: report it.

| The message says | What to do |
| --- | --- |
| "pictures are not right on this computer" or "measuring is not right" | Not the build. Run again. If it repeats, tell the user: another computer is needed. |
| "The page cannot be opened" | Check `<address>` and that the branch preview is published. |
| "never came to rest", or "not the same on two loads" | Something keeps moving (animation, timer, slider). Stop it in the build, or wait. Publish, run again. |
| "published ... before the source page was captured", or "publish time ... not known" | Publish the branch preview again. Only a person may ask for `--allow-older-build`. |
| "does not hold these parts" or "no visible text in this scope" | `<address>` is not the preview of this page, or the `--only` ids are not on it. |

## 4. Read REVIEW.md

Read all of it: scores, notices, then the problems under "Fix first" (at most 15). Words:
- **Check**: one fact of one thing, compared with the source, for example the width of one icon. The scores count checks: **Complete** (is everything there?), **Looks the same**, **Easy to edit** (components, styles, layer names).
- **box**: every visible fill, gradient, border, line or shadow, not only a card.
- **Where:** names up to five places. "and N more": all of them are in DETAILS.md under "All places". For a program: problem N is `findings[N-1]` in `<out>/review.json`; its `allPlaces` has `s` (index in `items` of `source.json`), `b` (index in the build; null when there is no partner on that side), `expected` and `actual`.
- **Problems 16 and up** are in DETAILS.md "Other problems". Read them when you repair the build yourself, or when you need a named measure or part.
- **N other checks go away with it**: they fail from the same cause and already count in the scores. Repair the problem, review again, then look at the rest.
- **in the build, but ...**: the part is in Framer, but a visitor does not see it: outside the page, fully see-through, cut off, covered by a thing that is named, draws nothing, its picture file does not load, or it has the same colour as its background. Repair it. Do not build it again.
- **Because of it N things cannot be seen**: one wrong thing hides others. Repair that one thing. The hidden things are not missing.
- **Measure** (or Measures, for a missing part): the id, for example `font-weight`. You need it for `--target` when you compare builds.
- **Look in:** the files where this kind of problem usually comes from. **Picture:** open the picture that each of the first five problems names (`<out>/pictures/NN.png`: source left, build right). A link has none, and a layer name or a style cannot be seen in it.
- **Needs a person**: tell the user. Do not fix it.
- A missing part plus "on the build but not on the source" in the same section: open the picture. It may be one thing built another way, or a pairing miss. Say which.
- Done when: every problem is read and the pictures of the first five are open.

## 5. Find the cause of the first five problems

For each of the first five problems:
1. In a title with "A instead of B", A is the build and B is the source.
2. Search the "Look in" files for the rule or script that decides this (the font, the size, the name). When none of them does, the missing rule is the cause: write which rule is missing.
3. Write one sentence: which rule or script led to it, and would it happen on another website? A cause that names only this website is not a cause yet. Not proven: say that it is a guess.

Done when: each problem has such a sentence. Then report to the user: the three scores, these problems with their causes, what could not be measured (DETAILS.md "What could not be measured", and the notices), and what needs a person.

## When you changed the tool

1. Before the build, write down the one measure you expect to gain (for example `font-weight`, ids in `scripts/review/lib/measures.mjs`) and its `--in` id (a section, component or family id). Put it in your report.
2. Build twice per site (publish each, see step 1), with the same scope as the old builds. Review each build as in step 2, with its own `--out`. The old builds are the record: two review folders per site. No record exists yet: if you have none, stop and tell the user.
3. Compare:

    node scripts/review/compare.mjs --old <old-a>,<old-b> --new <new-a>,<new-b> --target <measure> --in <in-id> --start <first-a>,<first-b> --out <file.md>

   `--start` (the first builds) is optional. Every site needs two reviews in each group.
4. Read the first line of the output and its "Next step":

| First line | Exit | What to do |
| --- | --- | --- |
| KEEP | 0 | Keep the change. |
| REVERT | 1 | Undo the change that the first reason names. Review again. |
| NO PROOF | 3 | Look at the lost places first: right in the old builds, wrong in the new. If your change caused one, undo or repair it. If not, build once more and compare with three new builds. |
| NOT COMPARABLE or crash | 2 or 4 | Fix each problem listed, then run again. A crash: report it. |

5. Put the verdict and the lost places in your report. There is no register file yet.

## When a number looks wrong

1. Open the picture of that problem, and its checks in `review.json`.
2. If the picture shows the number is right, the build is wrong: fix the build. If the picture is right and the number is wrong, the script is wrong: write the case in your report (the problem title, the check id, the picture path, one sentence why). Do not change `scripts/review/`, `Database/review/` or the goal in `docs/improvement-pipeline.md`.
