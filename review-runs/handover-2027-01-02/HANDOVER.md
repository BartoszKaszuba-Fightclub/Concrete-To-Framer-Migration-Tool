# Handover to Grok: bold texts, trial of the improvement loop

2 January 2027. You repair one known problem of the migration tool. You build with **Grok 4.7 on high effort**. This is also a trial: can you improve the tool? An honest "stopped, because ..." is a good result. The user judges your work, with help from Claude.

## Where you work

| What | Value |
| --- | --- |
| Folder | `.claude/worktrees/grok-bold-texts/` in the repository. Run every command from here |
| Branch | `grok-bold-texts`, from `main` (`a721ef9`). It exists, and `node_modules` is linked |
| Problem, causes and spots | `review-runs/problems/bold-texts/PROBLEM.md` |
| Build prompts | `review-runs/PROMPTS.md` |
| Your results | `review-runs/grok-2027-01-02/` (new) |

**Never work in the main folder of the repository.** Another agent works on the phone and tablet layouts, there and in `.claude/worktrees/section-fix/`. Do not switch its branches, do not touch its Framer branches, and never run `git clean`, `git stash` or `git reset` there.

## You do not get a verdict from `compare.mjs`

The saved benchmark was built by Haiku. Your builds are by Grok. A difference between the two can come from the model and not from your change. The script does not see the model, so it would give a verdict that looks right and means nothing.

So: **do not run `compare.mjs`, `problem.mjs --pass`, `present.mjs` or `record.mjs`.** You compare your changed builds with your own builds of the unchanged tool. `.cursor/SKILLS/REVIEW-CHANGE.md` is background only; this file gives your steps. Its rule to build only with the record's model does not apply to you (decision of the user, 2 January 2027).

## Goal

Bold texts in a build have the weight that a visitor sees on the website. 7 spots on two websites:

| Cause | Spots | In this handover |
| --- | --- | --- |
| A: the tool copies weight 900 from the CSS, but the page loads the font only up to 700 | towmotive-04-2, 06-2 | Task 1 |
| B: in Framer each weight of `ZType-Cn` is its own family, and the tool finds only the regular one | zeppelin-cat-03-1, 03-3, 06-1 | Task 2 |
| C: `ZTypeVar` has one weight, and only `bold: true` makes it bold | zeppelin-cat-03-2, 06-2 | Not yours yet |

Sections to build, always: Towmotive `04,06`, Zeppelin Cat `03,06`.

## Step 0: check that you can do the work

When a check fails, write it in the report and stop.

1. `git branch --show-current` gives `grok-bold-texts`.
2. The Framer tools are connected and can open the project "Enchanting Whoever". The user signs in and gives you the link. The link and ids never go into a file that git tracks.
3. You can start a subagent on Grok 4.7 with high effort. Start one and let it report its model id. It must be the model you asked for, not a silent replacement.

## Step 1: control builds, with the unchanged tool

Do this **before you change any file**. Build each website twice (**4 builds**) and review each build. Folders: `review-runs/grok-2027-01-02/control/<site>-<n>/`, with `build/` and `review/` inside.

- Use the three prompts of `PROMPTS.md`, word for word, with these differences only: each prompt goes to a Grok 4.7 high subagent instead of a Haiku agent, and the "Load them with ToolSearch" line does not apply when the Framer tools are already there.
- Review each build:

  ```bash
  node scripts/review/review.mjs --site <site> --url "<branch preview>/agent-preview" --only <sections> --run <folder>/build/run.md --out <folder>/review
  ```

Then write in the report, for each of the 7 spots: right or wrong in each of the two builds, with the weight that the review names.

**A spot that is right in a control build cannot show a gain.** Grok may get a weight right by itself, where Haiku did not. When no spot of a cause is wrong in both control builds, skip that task and report it. That is a useful result.

## Task 1: cause A (the change is already written)

1. Write `task-1/bet.md`: the change, the files, and why it takes the cause away. Read `review-runs/problems/bold-texts/idea-seen-font-weight/IDEA.md`.
2. Apply the patch and make the data again, with the commands in `IDEA.md`.
3. Check: `git status --short` shows the three scripts, the token file and 17 digests of Towmotive, and nothing of Zeppelin Cat. Run the two commands a second time: the files stay the same.
4. Build Towmotive twice (**2 builds**) in `task-1/`. Zeppelin Cat needs none: its input did not change.

**Files you may change:** `scripts/design-tokens/seen-weight.ts` (new), `scripts/design-tokens/cli.ts`, `scripts/digest/cli.ts`, `Database/digest/tokens/towmotive/1440/tokens.json`, and the 17 files in `Database/digest/nesting/towmotive/1440/default/digests/` (made by the scripts only, never by hand).

## Task 2: cause B (your own work)

Write `task-2/bet.md` first, then change the tool, then build each website twice (**4 builds**) in `task-2/`.

**Probable solution, not tested:** step 7 of `.cursor/SKILLS/BUILDER/CONTENT-STYLES.md` tells a worker to take `fontName` from the website's family name. Add a general rule: when the project has no face at the weight of the run in that family, look for an uploaded family with the same name plus a weight word (`-Bold`, `-Black`), and check that it draws the same letters. The review compares the drawn letters, so another family name is no fault.

Check these before you trust the idea:
- Which family draws weight 800 (spot 03-3). Nobody checked it.
- Where the setup agent picks the text styles. It may need the same rule, otherwise the text loses its text style (`text-style` must not drop).
- The rule must be right for a website you have never seen. `ZType` may not be in the rule.

**Files you may change:** `.cursor/SKILLS/BUILDER/CONTENT-STYLES.md`. When the repair needs `BUILDER.md`, `TEMPLATE.md` or a script, stop and ask: the other agent has changes in `BUILDER.md`.

## When did a task help?

| Question | Yes means |
| --- | --- |
| Is a spot repaired? | Wrong in both control builds, right in both changed builds |
| Did something break? | Right in both control builds, wrong in both changed builds of the same website |
| Anything else | Differs between two builds of the same tool: luck, name it but do not count it |

Two builds against two is weak proof. Say so, and do not claim more. Keep a change when it repairs a spot and breaks nothing. Otherwise put its files back and keep the notes. Minutes: report them; they decide nothing.

## Do not change

| What | Why |
| --- | --- |
| `scripts/review/`, `Database/review/`, `review-runs/record-2026-12-27/`, `review-runs/REGISTER.md`, `review-runs/problems/`, `review-runs/PROMPTS.md`, the goal | Judge and benchmark. You improve the tool only |
| `scripts/digest/breakpoints.mjs`, `bp-*.mjs`, `responsive-patch.mjs`, `.cursor/SKILLS/BREAKPOINTS.md`, `BUILDER.md` | The other agent changes these |
| Other repositories | Read only |

## Limits

- 10 builds in total. Not more without the user's yes.
- **One build at a time**, and each heavy command with a memory limit, because the other agent runs tests on the same computer: `systemd-run --user --scope --quiet --collect -p MemoryMax=3G -- <command>`.
- Every build gets a new Framer branch. Never write to Framer `main`. Publish branch previews only.
- No `npm run review:test` and no `selftest.mjs --part pages` without a yes of the user.
- Font files of Zeppelin never go into git: the repository is public.
- Take no screenshots with Framer tools. Open no picture taller than 1600 px.
- Commit on `grok-bold-texts` after step 1 and after each task. Do not commit review pictures: put `**/review/**/*.png` in `review-runs/grok-2027-01-02/.gitignore`. **Do not push or merge.**

## Your report

`review-runs/grok-2027-01-02/REPORT.md`, updated after each step:

1. The 7 spots in a table: right or wrong in each control build and each changed build.
2. What broke, with the suspected cause and its file and line, or `Not known`.
3. Preview addresses, so the user can look at the builds.
4. Number of builds, their minutes, and the model id that each subagent reports.
5. Everything you did differently from this file or the prompts.
