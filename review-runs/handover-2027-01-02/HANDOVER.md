# Handover to Grok: bold texts, trial of the improvement loop

2 January 2027. You repair one known problem of the migration tool and prove it with the review. This is also a trial: can you run the loop alone? An honest "stopped, because ..." is a good result. Claude checks your work afterwards.

## Where you work

| What | Value |
| --- | --- |
| Folder | `.claude/worktrees/grok-bold-texts/` in the repository. Run every command from here |
| Branch | `grok-bold-texts`, from `main` (`a721ef9`). It exists, and `node_modules` is linked |
| Loop, the steps to follow | `.cursor/SKILLS/REVIEW-CHANGE.md` |
| Build prompts | `review-runs/PROMPTS.md`, word for word |
| Problem | `review-runs/problems/bold-texts/PROBLEM.md` |
| Your report | `review-runs/handover-2027-01-02/REPORT.md` |

**Never work in the main folder of the repository.** Another agent works on the phone and tablet layouts, there and in `.claude/worktrees/section-fix/`. Do not switch its branches, do not touch its Framer branches, and never run `git clean`, `git stash` or `git reset` there.

## Goal

Bold texts in a build have the weight that a visitor sees on the website. The list has 7 spots on two websites. It is already narrowed, so do not run the `--find` command again.

| Cause | Spots | In this handover |
| --- | --- | --- |
| A: the tool copies weight 900 from the CSS, but the page loads the font only up to 700 | towmotive-04-2, 06-2 | **Task 1** |
| B: in Framer each weight of `ZType-Cn` is its own family, and the tool finds only the regular one | zeppelin-cat-03-1, 03-3, 06-1 | **Task 2** |
| C: `ZTypeVar` has one weight, and only `bold: true` makes it bold | zeppelin-cat-03-2, 06-2 | Not yours yet. Stop before it |

## Step 0: check that you can do the work

Do this before you change a file. When check 1, 2 or 4 fails, write it in the report and stop.

1. `git branch --show-current` gives `grok-bold-texts`.
2. The Framer tools are connected and can open the project "Enchanting Whoever". The user signs in and gives you the link. The link and ids never go into a file that git tracks.
3. You can start a subagent on `claude-haiku-5-5` with high effort. Start one and let it report its model id. **When you cannot, do not build with another model:** the result cannot be compared with the record. Then do steps 1 to 4 below for task 1, commit, report and stop.
4. `node scripts/review/problem.mjs --name bold-texts` names `--pass --cause A` as the next step.

## Task 1: cause A

The change is already written. This task tests if you can run the loop.

1. `node scripts/review/problem.mjs --name bold-texts --pass --cause A`
2. Fill in `pass-1/bet.md`. Read `idea-seen-font-weight/IDEA.md` first.
3. Apply the patch and make the data again, with the commands in `IDEA.md`.
4. Check the change (below).
5. Build, review and compare, as steps 5 and 6 of the loop say. This takes **4 builds**: two per website.

**Files you may change:**
- `scripts/design-tokens/seen-weight.ts` (new), `scripts/design-tokens/cli.ts`, `scripts/digest/cli.ts`
- `Database/digest/tokens/towmotive/1440/tokens.json` and the 17 files in `Database/digest/nesting/towmotive/1440/default/digests/`, made by the scripts only, never by hand

**Check before you build:** `git status --short` shows the three scripts, the token file and 17 digests of Towmotive, and nothing of Zeppelin Cat. Claude saw exactly this on 2 January. Run the two commands a second time: the files stay the same.

**Your own check of the builds:** this change does nothing for Zeppelin Cat. So compare your two Zeppelin reviews with the two in `review-runs/record-2026-12-27/`. When your scores are far from both, your way of building differs from the record. Stop and report.

## Task 2: cause B

Start it only when task 1 gave HELPS, or when its only problem was speed (see "When to stop"). This is your own work. Start it with `--pass --cause B`.

**Probable solution, not tested:** step 7 of `.cursor/SKILLS/BUILDER/CONTENT-STYLES.md` tells a worker to take `fontName` from the website's family name. Add a general rule: when the project has no face at the weight of the run in that family, look for an uploaded family with the same name plus a weight word (`-Bold`, `-Black`), and check that it draws the same letters. The review compares the drawn letters, so another family name is no fault.

Check these before you trust the idea:
- Which family draws weight 800 (spot 03-3). Nobody checked it.
- Where the setup agent picks the text styles. It may need the same rule, otherwise the text loses its text style (`text-style` must not drop).
- The rule must be right for a website you have never seen. `ZType` may not be in the rule.

**Files you may change:** `.cursor/SKILLS/BUILDER/CONTENT-STYLES.md`. When the repair needs `BUILDER.md`, `TEMPLATE.md` or a script, stop and ask: the other agent has changes in `BUILDER.md`.

It takes **4 builds**.

## Do not change

| What | Why |
| --- | --- |
| `scripts/review/`, `Database/review/`, `review-runs/record-2026-12-27/`, `review-runs/REGISTER.md`, the goal | This is your judge. You improve the tool only |
| `scripts/digest/breakpoints.mjs`, `bp-*.mjs`, `responsive-patch.mjs`, `.cursor/SKILLS/BREAKPOINTS.md`, `BUILDER.md` | The other agent changes these |
| Other repositories | Read only |

The review scripts write inside `review-runs/problems/bold-texts/`. That is expected.

## Limits

- **One build at a time**, and each heavy command with a memory limit, because the other agent runs tests on the same computer: `systemd-run --user --scope --quiet --collect -p MemoryMax=3G -- <command>`.
- Every build gets a new Framer branch. Never write to Framer `main`. Publish branch previews only.
- No `npm run review:test` and no `selftest.mjs --part pages` without a yes of the user.
- Font files of Zeppelin never go into git: the repository is public.
- Take no screenshots with Framer tools. Open no picture taller than 1600 px.
- Commit on `grok-bold-texts` when a step is done. **Do not push, merge or move the record.**

## When to stop

| Situation | Do |
| --- | --- |
| HELPS | Commit, report, go on with the next task |
| REVERT or NO PROOF only because of speed | Known fault of the review (`scripts/review/compare.mjs`, about line 1823). Save the change as `change.patch` in the pass folder, keep it, report "speed only", go on |
| Other REVERT or NO PROOF | Follow the "Next step" line. At most one extra build per website. Then put the files back and report |
| You think the review is wrong | Do not repair it. Report it with the evidence |
| Task 2 is done | Stop. No full test: cause C is still open |

## Your report

Write `REPORT.md` after each task, and commit it with the test folder:

1. Verdict, copied from `compare.mjs`.
2. Each of the 7 spots: right or wrong, per build.
3. What got worse, with the suspected cause and its file and line, or `Not known`.
4. Number of builds, their minutes, and the model id that each one reports.
5. Everything you did differently from the loop or the prompts.
