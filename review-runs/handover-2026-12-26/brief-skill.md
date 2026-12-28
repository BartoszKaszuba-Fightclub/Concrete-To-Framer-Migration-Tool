# Brief: the review skill

Write `.cursor/SKILLS/REVIEW-BUILD.md` in `/home/bartosz/Concrete-To-Framer-Migration-Tool`.

Read first: `.claude/skills/writing-for-agents/SKILL.md` and `SKILL-MECHANICS.md` (how skills are written here), `docs/review-framework.md`, `docs/improvement-pipeline.md` (rules 1 and 3), `scripts/review/CONTRACT.md`, `.cursor/rules/framer-screenshots.mdc`, and `review-runs/handover-2026-12-26/compare-examples.txt`. Then run one review yourself, and read its `REVIEW.md` and `DETAILS.md`.

**Reader.** An AI agent that never saw this review before. It has just published components or a page on a Framer branch preview, or it changed a skill or script of this tool. After reading, it can review its work without asking anything.

**Size.** At most 90 lines. Every line must change what the agent does. Leave out what the scripts print themselves.

**Front matter.** `name: review-build`. The description starts with the word Review and holds one trigger per case: components or a page were just built, someone asks what is wrong or missing in a build, a skill or script of the tool was changed.

**Content, in this order:**

1. One sentence: the script measures, you explain. The scores come only from the script.
2. Steps, each ending in a condition that can be checked:
   - Find the three inputs: site, address of the published branch preview, and scope. A small table: what was built (whole page, some sections, one component, all copies of a card) and what to give `--only`. The ids are in `Database/review/<site>/1440/SITE.md`.
   - Run the review. The command. A review takes 10 to 20 seconds.
   - Not valid: a table with each reason and what to do. The reasons are in `whyNotValid()` in `scripts/review/review.mjs`. An invalid review is not a score.
   - Read `REVIEW.md` completely, and open the pictures of the first five problems.
   - Find the cause of the first problems: compare expected and actual, open the named files, and answer "which rule or script led to this, and would it happen on another website?". One sentence per problem. A cause that names only this website is not a cause yet.
   - Report to the user: the three scores, the biggest problems with cause, what could not be measured, and what needs a person.
3. A part "When you changed the tool":
   - Before building, write down the one measure you expect to gain, and the part of the page (`--in`).
   - Two builds per site, the same scope as the old builds.
   - The `compare.mjs` command with `--old`, `--new`, `--target`, `--in` and `--start`.
   - KEEP, REVERT and NO PROOF: what each means and what to do. Look at the lost places first. When your change did not cause a lost place, build once more and compare with three new builds.
   - Where to write it down.
4. A part "When a number looks wrong": first look at the picture and at the item in `review.json`. When the script is wrong, write the case down for the user. The agent that builds does not change `scripts/review/`, `Database/review/` or the goal.

**Style.** Short sentences, plain English, tables only for facts that you look up. Say what to do instead of what not to do, except for the one hard rule in 4. Use the same words as the scripts: source, build, problem, check, measure, scope, place.

**Then test it.** Follow the finished file yourself, word by word, for this case: "I built sections 04, 06, 07 and 09 of towmotive, published at https://enchanting-whoever-200188--card-properties-towmotive--qt7u83tii.framer.app/agent-preview". Put the review in your own scratch folder with `--out`. Fix every place where you had to guess.

**House rules.** Touch only this one file. No git commands that change anything, no commits, no Framer project access.

**Report back** in at most 15 lines: where you had to guess, what is missing in the scripts or their output for a new agent, and the number of lines.
