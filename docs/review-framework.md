# Review framework

How an agent finds out how good a build is. Commands and steps are in `.cursor/SKILLS/REVIEW-BUILD.md`. Data shapes and rules for the scripts are in `scripts/review/CONTRACT.md`.

## The question it answers

> Compared with the original website: is anything missing, does it look the same, and is it easy to edit?

A script answers it. The agent reads the answer and finds the cause. An agent never types a measurement, because an agent that scores its own work slowly becomes satisfied with less.

## Why the 18 metrics were not enough

`docs/requirements.md` lists M1 to M18. They are a good start. A check on the builds of 22 and 23 December showed four gaps:

| Gap | What happened |
| --- | --- |
| They were mostly not measured | The report of 22 December said "not checked" for 15 of 18 |
| They do not ask if something is missing | Two images were gone, and the old score still passed |
| They compare settings, not what you see | 14 titles ask for weight 900. The website only has the font up to 700, so visitors see 700. Framer really shows 900. The settings are equal, the look is not |
| Margin (M9) and gap (M10) cannot be told apart | On screen both are empty space, and Framer has no margin |

So the framework keeps the 18, adds what was missing, and measures what a visitor sees.

## How it works

1. **Freeze.** The original page is saved once, with its fonts and pictures, so that it can be opened offline. This copy is the target. It never changes by itself, even when the live website does.
2. **List.** One script lists every visible text, picture, icon, box and form field, with place, size and style. It lists the frozen copy and the Framer page in the same way.
3. **Match.** Each thing on the website is paired with the same thing in the build, by its words, its place and its contents. Layer names are not used, so a renamed layer cannot break the review.
4. **Check.** Every pair gets a fixed list of checks. A part that the build has but a visitor cannot see (outside the page, covered, cut off, draws nothing, or the same colour as its background) counts as missing.
5. **Explain.** Failed checks with the same cause become one problem. A wrong font on 40 texts is one problem, not 40.

You can review the whole page, one section, one card, or all copies of a card. The measuring is always the same, so one card gets the same result alone as on the whole page.

"Is it the right picture?" is answered with separate pictures, in which only the pictures and icons are visible. So a text or a dark layer on top of a photo cannot disturb the answer.

## What is different for each website

The rules are the same everywhere. The expected values come from the website itself. `Database/review/<site>/1440/SITE.md` lists them:

- how many texts, pictures, icons, boxes and fields a perfect build has
- every text style: font, size, weight, line height, and how many texts use it
- every colour, and how many texts, fills and borders use it
- every repeated part, such as a card: how many copies, their size, colours and corners
- which things have the same size
- every section with its height and contents

A build is scored against exactly these numbers. That is what makes the review specific without writing one rule for one website.

## The measures

| Question | Measures |
| --- | --- |
| Is anything missing? | texts, words, pictures, the right picture, boxes, fields, links |
| Does it look the same? | font (M3), size (M4), weight (M5), line height (M6), letter spacing (M7), text colour (M11), text width, line breaks (M17), size, fill (M12), border (M13), corners, shadow and blur, opacity and brightness, padding (M8), space between (M9 and M10), section height, things that stick out (M14), are cut off (M15) or overlap (M16), order (M18), close-up picture |
| Is it easy to edit? | native parts (M2), one component for repeated parts, text styles, colour styles, heading levels, layer names |
| How long did it take? | minutes (M1), with `--run` |

The full table with limits is in `scripts/review/CONTRACT.md`.

## Why you can trust it

| Risk | Protection |
| --- | --- |
| The measuring itself is wrong | Every review first compares the website with itself. That must give no failed check. If not, the review says it is not valid |
| The page changes or loads slowly | The build is opened twice. Both must match: the same words, and no box moves more than 0.5 px |
| The original page is drawn wrong once, for example because an icon font loads too late | Its new picture must be exactly the stored one. If not, the page is opened again. Three different pictures make the review not valid |
| Framer gives an uploaded font another name and weight number | The review compares the letters that a font draws, not only its name and number |
| Something is not measured | It is shown as "not measured" and never counts as right |
| A missing thing makes the list shorter, and so the score higher | The list of checks comes from the website, not from the build. A missing thing fails all its checks |
| One mistake is counted many times | Checks that fail because of another one point to it. The report shows one problem for them, and the scores still count each check |
| The rules of the review change between two builds | Each review stores a code of its own rules and of the frozen copy. Different codes cannot be compared |
| The build was made from an older copy of the website | A build that was published before the copy was captured is refused |
| The review does not notice a mistake | A self-test (`npm run review:test`, about 90 seconds, 3 GB of memory) breaks pages on purpose and checks that each mistake is found, and that nothing is reported when nothing is wrong |

## Better or worse

One review says how good a build is. Three more scripts say if work on the tool made it better:

1. `scripts/review/problem.mjs` lists every part of both websites that has one problem. It finds them in the frozen copies, so also in sections that nobody built yet.
2. `scripts/review/compare.mjs` compares the builds from before with the new ones: on that list, and on everything else.
3. `scripts/review/present.mjs` makes the page that shows the result, with the suspected cause of what broke, to the person who approves it.

The rules are in `docs/improvement-pipeline.md`.

## What it cannot do

- It works at 1440 px wide. Other widths need a frozen copy at that width first.
- It does not check the order of the sections on the page. In three of the four builds of the record that order differs from the website, because each worker puts its section on the page when it is ready. This matters when whole pages are reviewed.
- Things that are in no section of the capture, such as the button of a cookie tool, are not reviewed. `SITE.md` names them.
- The same picture in another colour counts as the right picture. The close-up check reports the colour.
- The look of some words inside a sentence (bold, another colour, italic or an underline) has no check of its own. Only the close-up can show it. A link on some words is checked.
- The problems stand in the order of how many checks a repair solves, not of how much a visitor sees. On the two older Towmotive builds, the hard edge in the top section stands at place 20 and 22.
- Animations, hover and opened menus are not checked. Texts that only show after an action are looked up, but their place and style are not measured.
- It does not judge if a component has handy properties for a designer. It checks that repeated parts are one component, use styles, and have readable names.
- When a photo is cut or zoomed in another way, the review says it is another picture or another cut. It cannot tell which of the two.
- Two test websites do not prove that the tool works on every website.
