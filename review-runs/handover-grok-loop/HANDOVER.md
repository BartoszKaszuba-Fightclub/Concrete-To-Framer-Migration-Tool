# Handover: the Grok improvement loop

2 January 2027. You are the main agent of a second improvement loop. Claude runs the first one at the same time. This file replaces both handovers of 2 January (`handover-2027-01-02` and `handover-2027-01-02-parallel`).

## 1. Goal

The tool turns **any website** into a Framer page that looks the same, is complete and is easy to edit. Accuracy first, then speed (about 10 minutes per page), then trust. Animations and several pages are not wanted now.

You find a fault in your own builds, change the tool, build again, and let the review judge. **Haiku agents also use this tool.** Every rule you write must work for a weaker model than you.

## 2. Values

| What | Value |
| --- | --- |
| Repository | `BartoszKaszuba-Fightclub/Concrete-To-Framer-Migration-Tool` (public). Change no other repository |
| Your folder and branch | `git fetch origin && git worktree add ../ctf-grok -b grok-loop origin/main`, then `npm ci`. Never work in another folder of this repository |
| Your lane | `export REVIEW_LANE=grok` in **every** shell that runs a review script. Your benchmark and problems are in `review-runs/lanes/grok/` |
| Claude's benchmark | `review-runs/REGISTER.md`, Haiku builds. Read only |
| Main agent and builders | Grok 4.7, high effort |
| Scoring websites | `towmotive` (sections 04, 06, 07, 09), `zeppelin-cat` (03, 06). Width 1440 |
| Saved captures | `Database/digest/nesting/<site>/1440/default/`. Keep the live websites closed |
| Framer project | "Enchanting Whoever". The user signs in and gives the link |
| Build prompts | `review-runs/PROMPTS.md`, word for word. Send them to Grok 4.7 high subagents instead of Haiku. "Load them with ToolSearch" does not apply when the Framer tools are there |
| Framer branch names | Start with `grok-`, one new branch per build |
| The steps of a change | `.cursor/SKILLS/REVIEW-CHANGE.md`. Follow all of it, with your lane |
| Known faults | `improvement-jobs/MEMORY.md`, and ideas in `review-runs/IDEAS.md` |
| Builds | At most 24 without a new yes. Name the number before each round |

## 3. Checks before you start

Stop and report when one fails.

1. `node -e "import('./scripts/review/lib/problem.mjs').then(m=>console.log(m.PLACES.register))"` ends in `review-runs/lanes/grok/REGISTER.md`.
2. `npx playwright install chromium` when no browser is installed.
3. The Framer tools open the project. One program that only reads passes the screenshot hook (`scripts/hooks/no-framer-screenshot.mjs`, never tested in Cursor).
4. A subagent started on Grok 4.7 high reports that model id. Cursor can silently use another model. Then stop.

## 4. The pipeline

| Step | What you do | Builds |
| --- | --- | --- |
| A. Your benchmark | Build each website twice with the tool **unchanged**, sections as in section 2. Folders `review-runs/lanes/grok/record-<date>/<site>-<n>/build` and `/review`. Review each, then `node scripts/review/record.mjs --from <the 4 review folders>`. Commit. Tell the user the scores | 4 |
| B. Choose | The biggest problem in **your** benchmark that section 6 allows. Bold texts first when your builds get them wrong: `node scripts/review/problem.mjs --name bold-texts --measures font-weight --find "text, bold, wrong now"` | 0 |
| C. Pass | Steps 2 to 6 of the skill: causes with evidence, `bet.md` before the change, one small change, two builds per site, `compare.mjs` | 4 per pass |
| D. Full test | Steps 6 and 7: all sections, then `present.mjs`. It makes `PRESENT.md` with the before and after pictures | 4 |
| E. Haiku check | Section 5 | 4, plus 4 before a merge |
| F. Ask | Send the page with its pictures to the user. Wait for yes or no | 0 |

After step F, take the next problem. Read `review-runs/handover-2027-01-02/` and `bold-texts/idea-seen-font-weight/IDEA.md` on branch `grok-bold-texts` for known causes of bold texts (`git show origin/grok-bold-texts:<path>`).

Never type a score or verdict, and never run `record.mjs` again without an approved `PRESENT.md`.

## 5. Will the gain hold for Haiku?

The user expects that a change that helps Grok also helps Haiku. This is likely for some changes and not for others. Research found that tuned prompts are often model-specific ([Ye et al., 2023](https://arxiv.org/abs/2311.05661)). One study found that the model that does the task mattered more than who wrote the prompt ([knowledge graph study](https://arxiv.org/abs/2506.19773)). Neither tested this tool.

| A gain may not transfer when | So do this |
| --- | --- |
| The rule needs the reader to infer ("look for a matching family") | Write the exact steps, with one example and a fallback |
| The skill gets longer. A small model drops rules in long text | Replace or shorten a rule. Do not only add |
| The change is advice in a skill | Prefer a script that writes the fact into the plan or brief that the builder reads |
| Grok gets a fault right by itself | Your loop cannot see it. Write it in your report as "not seen with Grok". Haiku may still fail |
| Two builds differ by luck (about 9 % of places) | Do not claim more than the verdict says |

**Step E, before you ask for a merge.** The builders are Haiku 5.5 on high effort, the prompts unchanged, the benchmark Claude's (`unset REVIEW_LANE`).

1. Make the problem again as `<name>-grok`, with the same `--measures` and `--find`.
2. Run one pass with your change (4 builds). The verdict must be HELPS.
3. Before a merge into `main`, run the full test (4 builds). It must say KEEP.

If you cannot start real Haiku agents, stop and ask the user to have Claude do step E. A change that helps Grok and hurts Haiku does not go into `main`.

## 6. Two loops, no conflicts

| Yours | Claude's: never change |
| --- | --- |
| `.cursor/SKILLS/BUILDER/` except `BUILDER.md` | `BUILDER.md`, `.cursor/SKILLS/BREAKPOINTS.md` |
| `scripts/digest/`: `cli.ts`, `generate.ts`, `jobs.ts`, `schema.ts`, `layout-plan.mjs` | `scripts/digest/`: `breakpoints.mjs`, `bp-*.mjs`, `responsive-patch.mjs` |
| `scripts/design-tokens/`, `scripts/generic-extractor/`, `scripts/framer/preview.mjs` | `scripts/review/`, `Database/review/` |
| `Database/digest/` files that your scripts make again | `Database/breakpoints/` |
| `review-runs/lanes/grok/`, `review-runs/problems/<name>-grok/` | `review-runs/REGISTER.md`, other folders of `review-runs/`, `improvement-jobs/` |

- Subjects that are Claude's: phone and tablet, variants, the menu. Parked by the user: dark layers and gradients (faults 1, 2, 3, 27).
- You need a change in a Claude file: write it as `review-runs/lanes/grok/needs-<file>.patch`, report, and go on.
- You may add a field to the capture or digest. Do not rename or remove one: the other loop reads them.
- New faults and lessons go in `review-runs/lanes/grok/NOTES.md`, not in the shared memory.
- Do not merge `main` into your branch during a problem. After it, merge, and say if a builder file changed: then your benchmark is old.
- Before each commit: `git diff --name-only origin/main` shows only files of the left column.

## 7. Preferences of the user

- Be critical. Check what the user says, and say when you disagree.
- Write simplified technical English, short, with tables. Use "they" for a person.
- Scripts measure and do repeatable work. **Agents build and decide.** Do not write a script that builds the page in Framer.
- A script or rule works on every website. No website name, class name or font name of one site in a rule. Before you present, run each changed script twice on every saved capture: equal output, no crash.
- Order of a build: components, then their variants, then section layouts. No wrapper frames around text.
- Stop after each test and report: verdict, spots right, what broke, builds used, builds of the next step. Go on unless a decision is needed.
- Report with four headings: **What I did** (also what you left out), **Insights**, **Why it matters** (never skip it), **Next steps**. At most one question, at the end.
- Builds use up the user's limit. Stop when asked.

## 8. Safety

- Never write to Framer `main`. Publish branch previews only. Take no screenshots with Framer tools. Open no picture taller than 1600 px.
- Framer links and ids only in `framer-api.md`, which git ignores. Zeppelin font files never go into git.
- One heavy command at a time, with a memory limit: `systemd-run --user --scope --quiet --collect -p MemoryMax=3G -- <command>`. On the computer that Claude uses, one build at a time.
- No `npm run review:test` or `selftest.mjs --part pages` without a yes. Pass no bot check.
- Commit on `grok-loop` only, with the author of commit `3c18401`. Ask before your first push. Never push or merge `main`.

## 9. Stop and ask

- The same step failed twice, or a spot used three passes.
- You think that a verdict is wrong, or the review has a fault.
- 24 builds are used.
- The user wants Opus or Claude for a hard part: give one block of at most 20 lines with question, commit, evidence (file and line), tries and your best answer.
