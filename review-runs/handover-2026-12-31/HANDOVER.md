# Handover: continue the improvement loop in Cursor

31 December 2026. You are the main agent of the improvement loop. Your job: choose the next problem of the migration tool, repair it, and prove it with the review.

The steps are in `.cursor/SKILLS/REVIEW-CHANGE.md`. This file holds only what that skill does not know: the state, the advice, the differences in Cursor, and when to stop. `REPORT.md` beside this file gives the background.

## State

| What | Where |
| --- | --- |
| Start of your work | A new branch from `main` |
| Record, the benchmark | `review-runs/REGISTER.md`, builds in `review-runs/record-2026-12-27/` |
| Dark layers: parked by the user on 31 December 2026 | Branch `fix-dark-layers`. Leave the branch and its problem folder as they are |
| Full fault list, 1 to 40 | `git show fix-dark-layers:improvement-jobs/MEMORY.md` (add `origin/` before the branch name on another computer). The list in `main` stops at 31 |

A fault that you add gets number 41 or higher, because 32 to 40 are in use on that branch.

## Step 1: check that Cursor can do the work

Do this before you choose a problem. A failed check: stop, and tell the user which one.

1. **Files.** `git fetch origin && git rev-parse main origin/main` gives the same id twice. Then `npm ci`, and `npx playwright install chromium` when no browser is installed.
2. **Framer.** The `framer` server of `.cursor/mcp.json` is connected and can open the project "Enchanting Whoever". The user signs in; ask them for the project link.
3. **Builder model.** The builders of the record are `claude-haiku-5-5` on high effort. Start one subagent with that model and effort, and let it report the model id from its system prompt. Cursor takes the model in the form `<model id>[effort=high]`. It can silently use another model when the plan or a team setting does not allow this one. Another model makes every comparison with the record worthless.
4. **Screenshot hook.** `scripts/hooks/no-framer-screenshot.mjs` was never tested in Cursor. Run one harmless Framer program that only reads: it must pass. When it is blocked, report the message.
5. **One trial build.** Build `zeppelin-cat` once with the tool as it is in `main`, with `review-runs/PROMPTS.md` and the record's templates and scope, and review it. Compare `REVIEW.md` with the two Zeppelin reviews of the record. This shows if a build made through Cursor is like a build of the record. A score far outside those two: stop and report. Keep it in `review-runs/builds/`; it is no evidence for a change.

`PROMPTS.md` was written for Claude Code. "Agent tool" is a subagent in Cursor. "Load them with ToolSearch" does not apply when the Framer tools are already there. Leave the prompt text as it is.

## Step 2: choose the direction

Advice: **the bold texts**. Test the advice, do not just accept it.

| Candidate | Places wrong in the record | For | Against |
| --- | --- | --- | --- |
| Bold texts, `font-weight` | 7: Towmotive 04, 06; Zeppelin Cat 03, 06 | Both websites, a visitor sees it, causes known, wrong in every Zeppelin build so far | Three causes, so up to three passes |
| Layer names, `layer-name` | 23, in all 6 sections of the record | Wrong names come mostly from one place: `layerName` and `renamePlan` in `scripts/digest/layout-plan.mjs` | A visitor does not see it. Places with "missing" are missing layers, not bad names |
| Icons, `graphic-there` | 2: Towmotive 04, Zeppelin Cat 06 | A visitor sees it | The Zeppelin icon file is not in the capture. The Towmotive one is luck |
| Text styles, `text-style` | 6: Zeppelin Cat 03, 06 | Small | One website, partly luck, cause partly known |

A direction is a good choice when all of these are true:
- It is wrong in both builds of the record in at least one section, so it is not only luck.
- The cause has evidence: a file with its line.
- The repair is a general rule or script, right for a website you have never seen.
- It needs about 10 spots or fewer.

Tell the user in at most 10 lines: your choice, why it beats the others, the first change, and the number of builds. **Then wait for their yes.** Builds use their limit.

## Step 3: if you choose the bold texts

The folder `review-runs/problems/bold-texts/` exists. Its list has 64 spots in all 21 sections. That is too long: luck alone would make a full test fail. Make the short list:

```bash
node scripts/review/problem.mjs --name bold-texts --measures font-weight --find "text, bold, wrong now"
```

This gives 7 spots, with their old numbers. The script then says that the table "Causes" is not right: remove row D and every spot that is no longer on the list. The table below shows what stays. Also say in `PROBLEM.md` what the filter leaves out.

| Cause | Spots that stay | What is known |
| --- | --- | --- |
| B: each weight of `ZType-Cn` is a font family of its own in Framer, and the tool finds only the regular one | zeppelin-cat-03-1, 03-3, 06-1 | Fault 26. `ZType-CnBold` and `ZType-CnBlack` are in the project. The website shows weight 700 (03-1, 06-1) and 800 (03-3). Connect a font by the letters it draws, not by its name. Which family draws the 800 is not checked |
| C: `ZTypeVar` has only weight 400, and the browser makes the bold itself | zeppelin-cat-03-2, 06-2 | Fault 25. In Framer `bold: true` on the text gave the same letters on a trial page. No skill says so |
| A: the tool copies weight 900 from the CSS, but the page loads the font only up to 700 | towmotive-04-2, 06-2 | Fault 9. A finished change is in `idea-seen-font-weight/`. Read its `IDEA.md`; it also makes digests again. It does nothing for Zeppelin Cat |

One pass per cause: up to 12 builds, and 4 more for the full test.

Two things to watch:
- `text-style`: a text keeps its text style only when font and weight both match. A repair of the weight can lose the style.
- The review compares the drawn letters when the names of fonts differ, so another family name is no fault in itself.

## Rules that Cursor does not enforce

- **Change only this repository.** The hook for this, `only-this-repo.mjs`, checks a tool named `Bash`. It let the same command through under the name `Shell`, which is Cursor's name. So follow the rule yourself.
- **One track.** You improve the tool. `scripts/review/`, `Database/review/`, the goal and the record stay as they are.
- **Zeppelin fonts** (`*.woff2`) stay out of git: the repository is public. Framer links, project ids and session handles stay in `framer-api.md`, which git ignores.
- **Browser self-test:** `npm run review:test` and `selftest.mjs --part pages` need a yes of the user first.
- **Memory:** on a computer with 16 GB, run at most two builds and two heavy commands at once.
- **Stop after every test** and report: verdict, spots right, what broke, and the number of builds of the next step.
- Merging into `main`, pushing and moving the record need the user's yes, as in "Present" in the skill.

## Known faults of the judge

| Fault | What you do |
| --- | --- |
| A pass or full test gets REVERT when the builds of a site are about a minute slower (`compare.mjs`, line 1823) | When speed is the **only** reason: do not undo the change and do not call it HELPS. Save the change as `change.patch` in the pass folder, report, and wait |
| A pass is compared with the last helping pass only | For each lost place, also look at the older builds of the same section. Lost in every new build and right in every older one is no luck |
| A pass builds sections without the page around them, so a background outside the section can be missing (Zeppelin Cat 03: white text on white) | Name it in the report. It is a known fault, but check that your change did not make it worse |

## When to ask for Claude (Opus)

The user keeps Opus for the hard parts. Ask the user for it when:
1. You think a verdict is wrong, or the review itself has a fault.
2. A spot used two passes and is still wrong.
3. The cause is still "Not known" after you followed the fact from capture to build.
4. The repair needs a new script, or a change in more than two scripts at once.
5. A full test says KEEP: a second look before the merge.

Give the user one block to paste, at most 20 lines: the question, the branch and commit, the test folder, the evidence with file and line, what you tried, and your own best answer.

## Done

This handover is finished when a full test says KEEP and the user answered on its `PRESENT.md`, or when the user stops the work. In both cases "What was learned" in `PROBLEM.md` is filled in.
