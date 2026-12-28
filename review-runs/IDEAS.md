# Ideas for later

Possible repairs that nobody has worked on yet. An idea is not a decision: take one only when the record shows its fault. The faults, with their causes, are in `improvement-jobs/MEMORY.md`. Move an idea to the register when its test is done.

## The tool

| Idea | Repairs fault | Where |
| --- | --- | --- |
| Let the layout plan also name the paint of each node: opacity, gradient, `::before` and `::after` layers, padding of an image. Every worker reads the plan. This can win 4 of the 12 places that a change can win on Towmotive | 1, 2, 3, 4, 5 | `scripts/digest/layout-plan.mjs`, `.cursor/SKILLS/BUILDER/GEOMETRY.md` |
| Give one reading script for a digest, so that workers do not write their own. That also saves time | the main cause | `scripts/digest/`, step 1 of `.cursor/SKILLS/BUILDER/TEMPLATE.md` |
| Let a script write the Framer program of one section from its digest. The agent then decides only on components and names, and checks the result. The test with one program (`improvement-jobs/SPEED.md`, "Parked") had 11 of 11 sections within 4 px of the real height at 1200, but it made no components | the main cause, 11, 12, 15 | new script |
| Before a worker may write `done`, a script compares the paint, the side of the text and the alt text with the digest. A line under "Missing" goes back to a builder | 16, 17, 18 | "Check" in `TEMPLATE.md`, "assemble" in `BUILDER.md`, `scripts/framer/preview.mjs` |
| Let a script write the facts of each brief: the look, the sources, and which parts are the same. The agent gives only the names | 2, 14, 19 | step 5 of the setup in `.cursor/SKILLS/BUILDER/BUILDER.md` |
| Take the name of a layer from its text or its role | 6 | `scripts/digest/layout-plan.mjs` |
| Save `text-align` in the capture | 10 | the capture, note in `scripts/digest/layout-plan.mjs` at `widthNote` |
| Give the width of the box around a text when the plan adds that box | 20 | `scripts/digest/layout-plan.mjs` |
| Say in one place where the style ids are | 21 | `.cursor/SKILLS/BUILDER/BUILDER.md` |
| Warn when a photo failed to load in the capture, and load it again | 22 | `settle` in `scripts/generic-extractor/browser.js` |
| Say in the skill that `fill` takes a gradient, with one example of a linear and one of a radial gradient. Framer accepted both on the trial page | 3, 27 | `.cursor/SKILLS/BUILDER/CONTENT-STYLES.md` |
| Save the file that a `<use>` icon points to | 28 | the capture |
| Remove the white fill that Framer gives a new component | 29 | `.cursor/SKILLS/BUILDER/` |
| Accept every font weight, not only the round ones | 23 | `numericWeight` in `scripts/design-tokens/collect.ts` |
| Save which fonts the page really loaded. Ask the browser, do not read the style sheet: the one of Zeppelin lists nine weights for `ZTypeVar`, and the browser ignores them | 24, and 9 on a website with its own font files | the capture, `document.fonts` |
| Set the bold mark on a text when its font has no file for that weight. Tried on the trial page: Framer then publishes the same letters as the website | 25 | step 7 of `.cursor/SKILLS/BUILDER/CONTENT-STYLES.md`, step 2 of `TOKENGEN.md` |
| Before the build, connect each font file of the website with a font in Framer, by the letters it draws and not by its name. Write the result in one table for all workers. A file that Framer does not have goes to a person before the build starts, not into the notes after it | 26 | the setup in `.cursor/SKILLS/BUILDER/BUILDER.md`, step 3 of `TOKENGEN.md` |

## The review

Only a person changes the review, so these wait for Bartosz.

| Idea | Why |
| --- | --- |
| An alarm when the tool slowly gets less steady | The report lists such places, but an agent must look at the list. Against the first builds, an alarm sees 5 damaged parts in 24 to 86 of 100 cases, and 10 parts in 62 to 100. It is of no use for one change (3 to 5 of 100) |
| Compare the alt text of a photo | Fault 16. Build 1 lost the alt text of 14 photos and build 2 of ten logos, and no measure saw it |
| Measure if a text is left, centred or right | Fault 10. The report says "2 texts do not look the same". The picture shows the cause, the title does not |
| Say what a missing box is: "a black layer (40 %) over the photo" | Fault 1. The report says "the background is missing", also when the box lies over a photo |
| Ask for one more build when one new build loses many places at once | A place counts as lost only when every new build has it wrong. In a test with invented damage, one of the two new Zeppelin builds missed a complete section: 115 places broke, and luck breaks up to about 25. The verdict was still KEEP. The page for the person shows it in part 4 |
| Allow a few wrong copies in a long list | "Every spot is right in every new build" is a hard rule for a long list. There are 64 bold texts in all 21 sections: when each one goes wrong by luck in 1 of 100 builds, a tool that does it right still fails in 7 of 10 full tests. Until then: make a separate problem for each cause |
| Check the order of the sections on the page | Needed when whole pages are reviewed. In three of the four builds of the record the order differs from the website, and no measure saw it |
| Judge the colour of a text as a visitor sees it | One text had a grey (#6c757d) instead of #212529 at 60 %. It looks nearly the same and counts as two mistakes |
