# Inventory

The Opus-versus-Grok inventory is `notes/timeline.md`, `notes/changes.md`, and `notes/impact.md`. The document is `notes/opus-vs-grok.md`.

This file is the November auto-improve loop. Its model is unknown: the pass commits have no `Co-Authored-By` trailer (`ede2690` checked). Do not read these passes as Grok 4.7.

Also in scope for the model question, and not repeated row-by-row here:

- Opus 5.5 trailers: `0e1a575`, `3309abf`, `1931967`, `a1e067d`, `7e52f75`, `67435d0`, `20d8159`, `0d627e5`, `01c91fd`, `1200f44`, `7fdb5be`, `a5c336e`, and the December report commits `25621f5` through `8cefe18`. `git log --grep Opus`.
- Sonnet 5.5 trailer: `11a3921` only.
- Cursor trailers with no model name: 65 commits. The trailer does not name a model. `git log` body search.
- Grok 4.7 named in `docs/component-tests/2026-11-25-three-breakpoints/test-log.md` and in `Database/breakpoints/home/findings.md`. No Grok git trailer exists.
- Sprint 4: `docs/component-tests/2026-12-09-towmotive-sprint-4/report.md`, `Database/digest/nesting/home/1200/default/build-report.md`, transcript `4ada031f`.
- Uncommitted working tree on `clean-layers`: builder skills and `layout-plan.mjs`. Transcript `c17d41ee`. No run.
- Pull requests: `gh pr list --state all` returned none.
- Session `2f6186a2` (20 November) is cited by the case study as not exported. Not found in this workspace.

Out of scope for the four questions: atomic reuse, C4 diagrams, assessment prose, untracked `.claude/skills` copies. They are present and unused as evidence.

Assumption: the subject of the table below is the November 2026 auto-improve loop. Page-build experiments that do not score the kit and commit changes are listed under Adjacent so they are not dropped silently.

Primary notes live on git branch `any-site`, commit `f6f5218` (18 November 2026, 15:32 +0100, message `hitory of the pipeline improvment`). They are not in the `clean-layers` working tree. Read them with `git show f6f5218:<path>`.

`gh pr list --state all` against `origin` (`https://github.com/BartoszKaszuba-Fightclub/Playwrght-demo.git`) returned no pull requests. There is no PR body to cite.

## In scope: scored auto-improve passes

| Id | Record | Commit that adds the record | Date of the run |
| --- | --- | --- | --- |
| UI1 | `docs/pipeline-runs/unattended-improvement-1.md` | `ede2690` | 10 November 2026, 16:41–19:00 +0100 |
| UI2 | `docs/pipeline-runs/unattended-improvement-2.md` | `621df7f` | 10 November 2026, 20:23–21:31 +0100 |
| UI3 | `docs/pipeline-runs/unattended-improvement-3.md` | `68cdf57` | 10 November 2026, 22:42–23:27 +0100 |
| UI4 | `docs/pipeline-runs/unattended-improvement-4.md` | `da49527` | 11 November 2026, 00:27–01:15 +0100 |
| UI4 map | `docs/pipeline-runs/unattended-improvement-4-map.md` | `0613761` | Written with the 18 November report, not a separate run |
| UI5 | `docs/pipeline-runs/unattended-improvement-5.md` | `348ea5c` | 11 November 2026, file stamps 02:43–03:39 +0100 |
| IP1–IP3 | `docs/pipeline-runs/improvement.md` | `658be3f` starts the file; `72ca441` appends pass 2; `40b8f78` appends pass 3 | 11 November 2026, from 19:08 +0100 |
| Next invocation, no pass | `docs/pipeline-runs/context.md` | text at `f6f5218` | Prepared for Towmotive on Framer branch `sunlit-glow`. No pass section was appended. |

## Loop design, committed after UI5

Added together in `658be3f` (11 November 2026, 19:08 +0100):

- `.cursor/SKILLS/unattended-pipeline-improvement/SKILL.md`
- `.cursor/SKILLS/ultra-improvement/SKILL.md`
- `.cursor/SKILLS/pipeline-test-run/SKILL.md`
- `.cursor/SKILLS/unattended/SKILL.md`
- `.cursor/SKILLS/pipeline-review/criteria.md` (this path is named in UI2–UI5, and the file is absent from the tree at `348ea5c`)

Already present during UI1–UI5:

- `.cursor/SKILLS/pipeline-review/SKILL.md` (present at `348ea5c`)
- `docs/agent-rules.md` (added in `8382ef1`, 10 November 2026, 08:01 +0100). Holds the 7 Must and 6 Should lines and the pass shape: one subagent per unmet requirement, then a new reviewer.

## Summaries on the current branch

- `docs/test-report-improvement pipeline.md` (also `docs/pipeline-runs/test-report.md` at `f6f5218`). Draft 0.10, 18 November 2026. Author states it does not re-run the tests.
- `docs/met-by-run.md`. Reconstructs met rows. Where a source lists only failures, the met rows are the scored rows that list leaves out. The file says so.
- `docs/skill-improvement-write-up.md`. Case study of the 20–23 November builder rewrite. It uses the test report as its "before".

## Kit commits cited by the run notes

UI1 kept and reverted commits are listed in that file (`6a829e7` kept, `b51f521` reverted by `068cdbc`, and the others named there). UI4's kept set includes `b25c383`, which the same file says a fresh review wanted reverted. The two-site strip of Yellow Hive node ids is `658be3f`. The reversal that sends letter-spacing `normal` as `0em` is `72ca441`.

`BUILDER.md` at `348ea5c` is 85 lines and still names Yellow Hive nodes (`n-000066` appears 3 times). At `658be3f` those ids are gone and the file says to read the digest and not carry a node id from a previous site.

## Checks that stayed green

`package.json` at `f6f5218`:

`node --import tsx --test tests/extractor/*.ts tests/digest/digest.test.ts tests/design-tokens/*.ts`

Every pass that records `npm test` says 29 passed, 0 failed. That script does not open Framer.

## Precursors (attended or not titled unattended)

Recorded under `docs/pipeline-runs/` at `f6f5218`, and summarised in the test report:

- Fixture passes 1–4, 9–10 November, local `tests/extractor/fixtures/requirements.html`, Framer project Requirement fixture POC for passes 2–4.
- Test pass, 5 November, Yellow Hive, Framer branch `test 3` (`csad5nwqj`).
- Metrics pass 3, 10 November, same Framer branch, page `/metrics-pass-3`.
- Test 4, 10 November, Framer branch `test 4` (`cbe7itpwl`). Agent log: `docs/pipeline-runs/test-4-agent-log.md`. Rating: `docs/pipeline-runs/test-4-rating.md`.
- 15-minute generation target: `docs/poc-v2/implementation-spec.txt` at `f6f5218`, item A12. The criteria file committed in `658be3f` does not contain the number 15. Test 4's rating does.

## Adjacent, not scored passes of this loop

- Xelion build report, Framer branch `hazy-halo`, in `Database/digest/nesting/nl/1200/default/build-report.md` at `b2f2619` (18 November 2026, 15:23 +0100) and still under `legacy/` on this branch. No pass note in `docs/pipeline-runs`. The page text is Xelion (KiKa, customer logos), not Yellow Hive.
- Builder-flow rounds, 20 and 23 November, case study `docs/skill-improvement-write-up.md`. Framer branches `builder-flow-test-1`, `builder-flow-test-2`, `plush-ridge`. A person made the access and merge decisions on 20 November. The case study says an unattended start was not tested. Round 3 files: `legacy/Database/digest/nesting/home/1200/default/build/run.md`.
- Breakpoint campaign, `docs/component-tests/2026-11-25-three-breakpoints/`. Short tests, one change at a time. The report does not describe the unattended kit loop.
- Atomic reuse, `docs/atomic-reuse/`. Matching without a person approving each match. That is unattended execution of one stage, not the kit-improvement loop.

## Not found

- Raw session transcript for UI1–UI5 or IP1–IP3.
- A finished pass for `sunlit-glow`.
- Pass notes for Framer branch names that appear only in a later chat's project listing (`sheer-grain`, `crisp-halo`, `plush-shore`). Not treated as runs.
- Pipeline-run files on `clean-layers`. `git log clean-layers -- docs/pipeline-runs` is empty.
