# Review scripts: contract

For agents who build or change these scripts. To review a build, read `.cursor/SKILLS/REVIEW-BUILD.md` instead. The reasons behind the design are in `docs/review-framework.md`.

## The idea

1. The source website is saved once as a **frozen copy** that replays offline. It is the target.
2. `collect` lists everything a visitor can see on a page. The same code runs on the frozen copy and on the Framer page.
3. `match` pairs the source with the build by words, place and contents. Layer names are never needed.
4. `check` compares each pair and writes one check per fact.
5. `report` turns failed checks into a short list of problems.

## Rules for every script

- Node 24, ES modules (`.mjs`), Playwright. No new npm packages.
- Every number comes from a page or a picture. No script takes a measured number as an argument.
- A fact that cannot be measured is `ok: null` with a `note`. It is never counted as passed.
- For one site and one scope the list of checks always has the same ids, whatever the build looks like. A missing thing fails all its checks.
- Same input, same output, apart from time stamps. Sort everything that comes out of a Map, a Set or an object.
- No site name, class name, size or colour of one website in the code.
- Start each file with a short comment: what it does and how to run it, as in `scripts/framer/preview.mjs`.

## Files

| File | Exports or command |
| --- | --- |
| `lib/browser.mjs` | `launch()`, `openLive(browser, url, width)`, `settle(page)` |
| `lib/frozen.mjs` | `openFrozen(browser, dir)`, `recordFrozen({ ... })`, `readNodes(dir)`, `normalise`, `sniffImage`, `lazyPictures` |
| `lib/collect.mjs` | `collect(args = {})`, runs inside the page, async |
| `lib/match.mjs` | `match(source, build, scope)`, `scopeFilter`, `matchKey`, `jointShare`, `likeArea` |
| `lib/measures.mjs` | `MEASURES`, `GROUPS`, `measureOf` |
| `lib/checks.mjs` | `check(source, build, matched, scope, closeUps)` |
| `lib/pixels.mjs` | `closeUps(browser, sourcePng, buildPng, pairs, background)`, `coverIndexes(items, index)`, `pictureSheets`, `SAME_PICTURE`, `CLOSE_UP`, `SAME_FILL` |
| `lib/graphics.mjs` | `alonePictures(page, items, dir, tag)`, `aloneSamePictures(browser, pairs, source, build)` |
| `lib/profile.mjs` | `toSite(source, site)`, the text of `SITE.md` |
| `lib/report.mjs` | `findings({ source, build, matched, checks })`, `summary({ source, matched, checks, scope })`, `toMarkdown(review)` |
| `freeze.mjs` | makes the frozen copy of one site |
| `review.mjs` | reviews one build |
| `lib/problem.mjs` | the list, the tests and the next step of a problem: `PLACES`, `makeList`, `readProblem`, `openTest`, `beforeOf`, `neededSections`, `spotState`, `statesText`, `nextStep`, `writeBlock`, `saveResult`, `closeTest` and more |
| `lib/evidence.mjs` | `evidenceOf({ src, section, items, reviewDir })`, `evidenceText(e)`: what a builder's files say about a part |
| `lib/broken.mjs` | what broke in the new builds, and the text of `BROKEN.md` |
| `problem.mjs` | makes the list of a problem, starts its passes and full tests, and says the next step; `--self-test` |
| `compare.mjs` | `--test <folder> [--all]` judges the builds of one test of a problem; `--old <dirs> [--start <dirs>] --new <dirs> --target speed` judges the speed; `judgeTest(testDir, options)`; `--self-test` |
| `present.mjs` | `--test <folder>`, or the flags of `compare.mjs` for speed with `--run <folder>`: writes `PRESENT.md` and its pictures, for the person who approves; `readApproval(file, dirs, verdict)`; `--self-test` |
| `record.mjs` | `--test <folder> --approved <page>` moves the record to the builds of a full test, after KEEP and the yes of a person; `--from <dirs>` writes a first record, or the record after a faster tool; `--self-test` |
| `screenshot.mjs` | pictures of a page: the full page, and parts of at most 1600 px |
| `selftest.mjs` | breaks pages on purpose and proves the review notices; runs all parts at the same time |
| `selftest-judge.mjs` | how the self-test judges one planted mistake |
| `selftest-pages.mjs` | the mistakes in real pages and pictures |
| `selftest-verdict.mjs` | the self-tests of `judgeTest` and of `compare.mjs --test` |
| `selftest-builds.mjs` | invented builds in a temporary folder, for the self-tests of `problem`, `compare`, `present` and `record` |

## Problems and tests

`review-runs/README.md` names the files in the folder of a problem. The words:

- **Place**: one measure of one part (`placeKeyOf` in `compare.mjs`). The unit for luck and for losses.
- **Spot**: one part in one section of one website, with all its copies. The unit of the list. It is right in a build when all its checks in the measures of the problem are `ok: true`; a check that could not be measured is not right.
- **Test**: one folder of a problem, `pass-<n>` or `full-test-<n>`. A pass is compared with the newest pass that helped, a full test with the record.

Rules for these scripts:

- The list comes from the frozen copies alone, so it is the same for every build. `compare.mjs` makes it again before each verdict, and refuses a list that was changed by hand.
- Which builds are "before" and which sections a test needs are computed each time. `test.json` is never trusted for it.
- `record.mjs` writes `closedAt` in the `test.json` of the full test whose builds became the record. The problem stays closed, also after the record moves again.
- Other data for a self-test goes in through the function argument `places` (and `guard`). There is no flag and no environment variable for it: an agent that can point the judge at other data can fool it.
- The word list of `--find` has no word for a section, a text, a class or an id. A filter describes a kind of part, not one website.

## Self-test

`npm run review:test` after every change in `scripts/review/`: about 90 seconds and 3 GB of memory. It plants mistakes in the frozen copies, in two saved builds (`fixtures/`) and in real pages, and checks that the review names each one, in the right measure, and stays silent when nothing is wrong.

- `ok`: each planted mistake is named, and nothing else is reported. `FAIL`: the review or the test is wrong. `limit`: the review does not notice this mistake, with the reason. `none`: this site has no place for this mistake.
- `npm run review:test -- --all`: each mistake in every place (more than 13,000), in about three minutes and 4 GB. Run it after a change in `collect`, `match` or `checks`.
- After a change in `collect`, make the three frozen copies again first (`freeze.mjs --again`), because `source.json` is the list it made.

Six published builds to try a change on. Review them before and after the change, and explain every problem that is new or gone. All addresses start with `https://enchanting-whoever-200188--`.

| Name | Rest of the address | Options |
| --- | --- | --- |
| A | `card-properties-towmotive--qt7u83tii.framer.app/agent-preview` | `--site towmotive --only 04,06,07,09` |
| B | `card-properties-zeppelin-c-sy7d4xl31.framer.app/agent-preview` | `--site zeppelin-cat --only 03,06` |
| tow-1 | `speed-baseline-towmotive-2-iy675o277.framer.app/` | `--site towmotive-2026-12-10 --allow-older-build` |
| tow-2 | `speed-page-verify-towmotiv-zuvksfzm8.framer.app/` | `--site towmotive-2026-12-10 --allow-older-build` |
| zep-1 | `speed-baseline-zeppelin-ca-gpnalbaq5.framer.app/` | `--site zeppelin-cat --allow-older-build` |
| zep-2 | `speed-page-verify-zeppelin-pl4tungw3.framer.app/` | `--site zeppelin-cat --allow-older-build` |

## Browser

`launch()` is `chromium.launch({ args: ["--font-render-hinting=none"] })`. Without that flag Linux rounds letter widths, text wraps elsewhere, and one page measured 926 px instead of 899 px.

`openLive(browser, url, width)`: viewport `width` x 900, scale 1. Throws with the HTTP status when it is 400 or higher. Then `settle`.

`settle(page)`: turns off smooth scrolling, makes lazy images eager, scrolls down in steps of 700 px and back up, waits for the fonts, loads every font that a visible text or its `::before` or `::after` uses (`document.fonts.load`, 5 s at most), waits for images (8 s at most) and for running animations (2 s at most), then until the page height and the sum of all element boxes are equal in two readings 150 ms apart (4 s at most). Returns `{ stable: boolean }`.

## Frozen copy

Folder `Database/review/<site>/<width>/`:

| File | Content |
| --- | --- |
| `page.html` | The saved DOM of the source page |
| `files.json`, `files/` | Every style sheet, font and image the page asks for, by URL |
| `source.json` | `{ meta, page, layers, items, frames }`, see below |
| `nodes.json` | `[[nodeId, selector], ...]`, the list that `collect` needs |
| `source.png` | Full-page picture at scale 1 |
| `SITE.md` | The same facts for a person |
| `frozen.json` | The address and width that `openFrozen` needs |

`openFrozen` answers every request from the folder. Scripts, frames and unknown URLs are aborted; nothing reaches the network.

A raster image is stored as an SVG file with the original's natural size, holding a WebP of at most the largest size it is shown at. A picture that the website's script fills in later (`data-src`) is filled in while recording.

The copy never needs the capture again: captures are deleted and renumbered.

`towmotive-2026-12-10` is the Towmotive page as it was on 10 December 2026. Only the two older test builds need it, because they were made from that content. Make it again with `node scripts/review/freeze.mjs --site towmotive --capture section-improvements/frozen-2026-12-23/towmotive/nesting-1440/default --snapshot section-improvements/frozen-2026-12-23/towmotive/snapshots-1440/default/snapshot.html --out Database/review/towmotive-2026-12-10/1440 --again`.

`meta`: `{ site, width, url, title, copyId, capturedAt, frozenAt, capture, boxesChecked, boxesSame, coverage, leftover }`. `copyId` is the first 8 hex digits of the SHA-256 of `page.html` plus `files.json`.

A copy at another width (390, 810 or 1920) is made from a capture at that width. Such a capture has no `sections-prompt.md`: `sectionsAt` in `freeze.mjs` takes the sections of the 1440 capture and finds each one again by the elements it holds there. `meta.sectionsFrom` then names that capture. The self-test and the problem scripts use only the 1440 copies.

## Page data

`collect({ ids })` returns `{ page, layers, items }`. `ids` is `[[nodeId, selector], ...]` on the source and `null` on a build.

```js
page:  { url, title, width, height, scrollWidth, publishedAt, isFramer,
         fonts: [{ family, weight, style, status }], brokenPictures: [url],
         letters: [{ family, weight, italic, widths: [62 numbers], ink }],
         codeParts: [layer name], notRendered: count }
layer: { i, parent, name, node, scope, variant, tag, box }
item:  { i, kind, sub, box, shown, fixed, layer, href, opacity, approx, ...by kind }
```

`letters` holds the 62 letters a-z, A-Z and 0-9 of each font that a text uses and whose file loaded, with all 62 letters
from that font. `source.json` has none: the review measures them again in the frozen copy, so the same browser measures both.

- `box` is `[x, y, width, height]` in page pixels: the part a visitor sees. An ancestor that cuts it off makes it smaller. Then `fullBox` holds the complete size.
- `kind` is `text`, `graphic`, `box` or `field`.
- `shown` is the share, 0 to 1, of the box a visitor sees at rest. Clipping, opacity and the page edge count.
- `fixed` is true when the item or an ancestor is position fixed or sticky. `layer` is the index of the nearest layer, or -1.
- `opacity` is the item's and its ancestors' opacity together. `approx` is true when the box is an estimate.
- Covers: a painted-over item has `shown` 0. Only a box covers: its fill alpha times its opacity is 0.98 or more, it is painted after the thing, and it paints its whole rectangle (no turn, skew, blend or mask). Round corners count. A box in the colour of what is behind it also covers. A text or picture counts as covered when at most 5 % of it is left, a box only when nothing is left. A box with a shadow counts 8 px larger on every side, other boxes half a pixel smaller. In doubt a thing is visible.
- Painting order is the browser's: stacking contexts from the outside in, then `z-index`, then the normal flow, then positioned elements. A fixed thing and a scrolling thing never cover each other.

`collect({ ids, mark: true })` also marks what it listed: `data-rv-text`, `data-rv-graphic`, `data-rv-box`, `data-rv-field`, `data-rv-before`, `data-rv-after`, and `data-rv-same` for a painted element left out because it has the colour behind it. The value is the item index, or empty for `data-rv-same`.

`radius` is the corner radius a visitor sees, per corner in px, also when a parent cuts the corners away. At most half the shorter side.

| Kind | Extra fields |
| --- | --- |
| `text` | `text`, `lines: [string]`, `wordsWidth` (all words once, without spaces), `cut`, `heading` (0 to 6), `style`, `textStyle`, `colourStyle`, `links` (only when not empty) |
| `graphic` | `name`, `natural: [w, h]`, `fit`, `radius: [4]`, `broken` (the picture could not be drawn) |
| `box` | `fill: [r,g,b,a]` or null, `gradient`, `border: { top, right, bottom, left }` each `{ w, style, colour }`, `radius: [4]`, `shadow`, `line`, `colourStyle` |
| `field` | `label`, `fieldType`, `style`, `fill`, `border`, `radius` |

`style`: `{ family, loaded, size, weight, weightSeen, fakeBold, italic, underline, lineHeight, letterSpacing, colour: [r,g,b,a] }`. `weightSeen` is the weight a visitor sees: a page can ask for 900 while the font has 700. `fakeBold` is true when the browser makes a font thicker.

`bright` is the brightness of the item and its parents, 0 to 1, left out when 1. `covered` is the share, 0 to 1, that something else covers, left out below 0.05; `coveredBy` is the index of the item that covers most of it. `blur` is a box's blur radius in px, left out when 0.

`links` is a list of `{ words, href }`, one per address that holds some characters of the text but not its `holder`: a link on some of the words of a sentence. `words` has the `text-transform` of `text`, single spaces and no spaces at the ends, in reading order. `href` is the address `hrefOf` gives (`#` and `javascript:` are no link). The item's own `href` is the address of its holder only.
`cut` is true when the page shortens a text with `...`. `text` is then still the full text, `lines` holds what a visitor reads, and `box` is the visible part.

## Frames

Only on the source. A frame is a section or a component.

```js
{ id: "04", type: "section", name, role, overlay, box }
{ id: "cmp-043", type: "component", what: "button"|"card"|"field"|"group", family: "sig-012", name, node, box, section, parent }
```

Each source item also gets `section`, `components` (ids, outer to inner), `slot` (its place inside the innermost component, equal for every copy of the same part) and `outside`. An item is `outside` when the capture puts it in no section, such as the button of a cookie tool. It is not matched and not checked.

A component's `section` is the section that holds most of its items (on a tie, the earlier one). A component without items uses its own box.

## Scope

`scope` is `null` for the whole page, or a list of frame ids: section ids (`04`), component ids (`cmp-043`), family ids (`sig-012`). An item is in scope when its section, one of its components, or one of their families is listed.

The scope only filters. `match` and `check` always see the whole page, so every check has the same result in every scope that holds it. So `follows` or `because` can name a check outside the scope, which is not in the list. The report then shows the failed check as a problem of its own. For a build that holds only the part in scope, `match` finds its place by votes.

## Match result

```js
{ pairs: [{ s, b, how, bs }], missing: [s], extra: [b], joined: { "<build box>": [build boxes] },
  hiddenText: { "<s>": true|false },
  frames: { "<frame id>": { offset: [dx, dy], matched, of, layer, box } } }
```

`s` and `b` are item indexes. `how` is one of `words`, `joined`, `changed`, `replaced`, `place`, `contents`, `label`, `moved` or `outside`. `bs` is only there when one source text became several build texts. In `frames`, `layer` and `box` belong to the component root in the build, or are null.

- Words are paired without regard to capitals, quote or dash forms and special spaces. The check `words` still compares the exact text.
- `outside`: a text of an `outside` item is paired by its words.
- `replaced`: other words at the same place, with nearly the same size and weight, both a heading or both not, both a link or both not. Otherwise the source text is missing and the build text is extra.
- Rows of equal boxes (`stepRows`, such as the dots of a slider): three or more source boxes without text or picture, in one section, with the same size and look, in one row (centres within 2 px) or column. When the build has a row or column of the same number of equal boxes within 60 px of the expected place, they are paired in order (`how: place`).
- `joined`: one source box in two build boxes, for groups of more than one part. Two build boxes join when they share a side, have the same look (`sameFillLook`) and their union is about the size of the source box (`joinBoxes`). A check of a joined box says that it is split (`SPLIT`).
- A box is paired by its place and contents together. A box that moved is paired and has moved; it is not missing.
- `words` also pairs a moved text: the same words left over on both sides in one section, the nearest first, with its centre inside the section's place in the build (`stepMovedWords`).
- `moved`: left over on both sides in the same section, with the centre inside the section's place in the build. Boxes with the same size and look, and pictures at the same place or with the same size, are the same thing, moved or resized. A box at an expected place with the same look or drawn colour and another size is paired when the two share at least half of their joint area (`jointShare`).
- The expected places of an item (`expectedPlaces`): the item moved by the offset of each of its components (innermost first) and of its section, plus its expected box. A picture or icon may also be expected beside its nearest paired text (`besideOffset`); the nearer place counts.
- Pairs by place (`placeRound`) and by overlap need a build item of 0.25 to 4 times the area (`likeArea`). A small icon is never paired with a large decoration behind it.
- With a scope the result can also hold `whole`, the pairs of the whole page. `check` builds every check from `whole`; the scope only chooses which checks are reported.

## Close-ups

`closeUps(browser, sourcePng, buildPng, pairs)` returns `{ "<s>": { samePicture, closeUp, fill, meanDiff, note, why, alone, drawn } }`. The first three are scores up to 1, or null when they could not be measured. A check passes at its limit (`SAME_PICTURE`, `CLOSE_UP`, `SAME_FILL`, in `lib/pixels.mjs`) or above. `fill` is only there when one box has a gradient: two gradients can be written differently and look the same, so the picture decides. `why` gives the reason in a few words, for example `the drawing is 19 % larger`.

`alone` is the close-up of a picture or icon drawn on its own: `{ closeUp, why, whyKind, whyValue }`. `whyKind` is one of `size`, `moved`, `squeezed`, `lines`, `colours`, `details`, `other`. When `alone` reaches `CLOSE_UP` but `closeUp` does not, the picture is right and something on top or behind it is not (`around: true`). `drawn` is the box of the drawing in the source (`s`) and in the build (`b`), used when the picture's box is not the drawing.

- `samePicture` asks "is it the right picture?". It uses separate pictures in which only the pictures and icons are visible, on one flat colour (`lib/graphics.mjs`). A drawing that is larger or smaller is still the right picture. It is null with the note `DRAWS_NOTHING` when the source draws something and the build draws nothing alone.
- `closeUp` and `fill` ask "does a visitor see the same?". They use the normal pictures.
- Both pictures are made in one run on one computer. The source picture is a new picture of the frozen copy, not the stored `source.png`. It must be the same as the stored one, byte for byte; when it is not, the copy is opened once more (`frozenTask` in `review.mjs`). The second opening counts when its picture is the stored one or the same as the first. When all three differ, the review is not valid.
- What lies on top of an item on the source is left out, and so is its partner in the build. Something on top only in the build is not left out: it hides the item from the visitor.
- `coverIndexes(items, index)` lists what covers an item: visible texts, pictures, fields and boxes that overlap it and come later in the list, or are fixed. A fixed item is covered only by later fixed items. A box that holds the item covers nothing.

## Checks

```js
{ id: "<prefix>|<measure>|<part>", measure, part, s, b, section, component, family, slot,
  expected, actual, diff, ok: true|false|null, note, follows: "<check id>"|null,
  with, because, unseen: { b, box, why }, cover, around, textPair, drawnEdge, fewer }
```

- `prefix` is the source item index; for a whole frame it is `frame:<frame id>`; the whole page has the prefix `page`.
- `expected` is the source value and `actual` the build value, as text. For numbers, `diff` is `actual` minus `expected`.
- Close-up checks also have `pixelScore`, `why`, `whyKind`, `whyValue` and `whyNote`.
- For `one-part`, `expected` is the number of copies and `actual` the number of different components. Copies with nothing in the build are not counted in `actual`.
- `with` is on a distance check (`gap`, `padding`, `overlap`, `overflow`, `order`): the index of the source item on the other side, or null.
- `because` is on a missing thing (a `-there` check) only: the id of the failed check that explains why it cannot be seen, or null. It is never `follows`; a missing thing always counts. A part under a cover has the first failed check of the cover's source partner (order: overflow, gap above, gap left, padding top, left, right, bottom, size w, size h). A part outside the page has the failed `overflow` of the smallest source box that holds it, when that box's build partner sticks out on the same side and its own overflow fails. A picture in the colour of its background has the failed `fill` of the smallest box behind it. In `findings()` such a root check joins its problem, which gets the line "Because of it N things cannot be seen: X outside the page, Y covered, Z cut off.".
- `textPair`: an overlap of two texts. Their causes are a wrap of one of them, never the font. `fewer`: a wrap check whose text has fewer lines in a box at least 1.2 times wider. `drawnEdge`: a padding check at the bottom of a picture.
- `cover`: a close-up that a cover explains, `{ pct, by, name, why }`, `by` being the covering build item. Without such a check, the cover is a problem of its own. `around`: see `alone`.
- `unseen`: on a failed `-there` check when the thing is in the build but a visitor cannot see it. `why` is one of:
  - `outside the page on the left`, `outside the page on the right`, `outside the page at the top`, `fully see-through`;
  - `covered`, when the build item has `coveredBy`. The name is the source partner of the cover, or `covered by a background that is not on the source`. A hidden build item with no measured cover (`shown` 0) takes the opaque, visible, later build item painted on its whole box;
  - `cut off`, the default when none of these holds;
  - `it has the same colour as its background`, for a picture that draws one flat colour (`flat`);
  - `it draws nothing` (the build's picture draws nothing alone, `DRAWS_NOTHING`) or `its picture file does not load` (`emptyGraphic`).

How a missing thing is found among the unseen things (`findUnseen`): the build things with `shown` below 0.02 that are not paired are the candidates. A missing text is found by its key, nearest in size and order. Any other missing thing must be of the same kind and have 0.25 to 4 times its area (`likeArea`). It is looked for where its neighbours say it must be: at the offset of a found text of the same component, or of its component or section. A candidate counts when it shares at least half of the joint area with that place, or has the same size and lies within 1.5 times its longest side (6 to 40 px). The best share wins; each build thing is claimed once.

A text that a visitor sees only after an action, such as opening a menu, gets one check, `text-there`. It is `ok: null` when the build does not show it at rest either.

`order` has `actual: "somewhere else on the page"` when two neighbours are no longer near each other.

A blurred thing is never a container (`containerOf`): the things inside it are measured from the box around it.

A line is one check `border|line` (a box with `line: true` and no gradient). Its value is the widest border side, or the short side of the box in its fill colour, for example `1 px solid #3b3b3b`, or `none`. A box has one check `shadow|blur`: `none`, or the blur in px. It passes when both are none, or when the two blurs are within 2 px or 20 % of the larger.

### The list of checks

The list of checks and its ids come from `source.json` alone, for every build of one site. Which items are containers, neighbours or partners, and which checks exist, never depends on a build or on a drawing. `lib/checks.mjs` decides the list first and fills in the values from the build second. The self-test checks this rule (line "list of checks is the same in every build").

A drawing (`drawn`, when both drawings are the same size within 3 %) changes only the numbers of its picture's own size, padding and gap checks, and the gap or padding another item measures to that picture (2 % of the drawing is allowed). A picture whose source box ends within 2 px of its container's bottom has a `padding|bottom` check in every build.

### Causes

`follows` names the one check that caused a failed check. The report shows only the cause. A check that follows still fails: it counts in the score, but it is not a problem of its own. There are no circles: a cause is always a failed check, and the chain is followed to its root.

The rows are grouped by what failed: missing things, text, distances and sizes, overlaps, pictures, then colours. The rules in this table are tried first. Where no rule applies, the listed causes are tried in order, and the first one that failed is the cause.

| What failed | It follows |
| --- | --- |
| Any check of a thing that is not on the page | The `-there` check of that thing |
| `one-part` of a copy that is completely missing | The `-there` checks of its parts |
| `graphic-right` of a picture that is missing or draws nothing | `graphic-there` |
| `graphic-right` of a squeezed picture (shape changed by more than 10 %, score 0.4 or more) | The first failed `size` w or h of that picture |
| `line-height`, `letter-spacing` that changed by the same factor as the font size (within 2 %) | `font-size` |
| `wrap` | The first failed of `font`, `font-size`, `font-weight`, `letter-spacing`, `words`; else the `size` w of the container, when no text in it explains that width. With fewer lines in a box at least 1.2 times wider: `words` first, then the container width |
| `text-width` | The first failed of `words`, `wrap`, `font`, `font-size`, `font-weight`, `letter-spacing`. With fewer lines in a wider box: its `wrap` first |
| `gap` above, or `padding` top, of a text whose number of lines differs from the source | The `wrap` of that text (`gap` above: of either text) |
| `overflow` of a text whose number of lines differs from the source | Its `wrap` |
| `gap`, `padding` of a text whose `font`, `font-size` or `line-height` failed, when the difference is at most 0.4 times the source font size | That font check |
| `gap`, `padding`, `overflow` by the same amount as a size that changed on the same axis (within 1 px; for the item and its neighbour, half of the change also counts). The size is of the item, its container or a sibling. A text uses its `text-width` and `wrap` (width), or `wrap`, `line-height`, `font-size` and `font` (height); on the height the item's `wrap` comes first, when its lines explain the change | That size check |
| `gap`, `padding` on one axis that share an item and have the same difference (at least 2 px, within 1 px) | One root: `gap`, then `padding` top or left, then `padding` bottom or right, then the smallest index |
| `gap` of an item counted twice (same neighbour, side, source value and difference, within 1 px) | The item with the smallest index keeps the failure; the others follow it |
| `gap`, `padding`, `overlap`, `overflow`, `clipping` around two things in another order | `order` of those two, when nothing above explains it, and not for two overlapping texts |
| `order` | The first failed `wrap` or `text-width` of either item |
| `size` h of an item as tall as its container on the source (top and bottom within 2 px) | The container's failed `size` h, when the item's height changed by the same amount (within 2 px); a container without a box: its failed `section-height`. The container never follows such an item |
| `size` h of a box | A text whose lines push the box, when its `wrap` failed; else the largest failed vertical check inside: `wrap` of texts, `size` h of pictures and boxes, `gap` above and `padding` top of the items inside. An item as tall as its box (within 2 px) explains no height, so then a text whose lines push the same way counts. The box's own `padding` is never a cause |
| `size` w of a box | The failed `text-width` of a text inside it, when the words or the text box changed by the same amount (within 4 px) |
| `size` of a picture whose drawing on the source is 10 % smaller than its box | Its failed `clipping`, since drawings cannot be compared |
| `size`, `padding` of a picture with a box at the same place and size on the source (within 2 px) | The same check of that box, when both changed by the same amount (within 1 px) |
| `padding` left of an item in a box | `size` w of the box, when the change is half of (box growth minus item growth), within 2 px |
| `padding` right of a box | `size` w of the box, when the change is the box growth minus the child's growth (within 1 px). Also when the left padding of a thing inside the box failed by the same amount (within 2 px) and follows that width |
| `gap` left of an item in a box | `size` w of the box, when the change is the box growth minus the left neighbour's growth (within 1 px) |
| `padding` at the bottom of a picture that ends at the bottom of its container | `size` h of the container, when it is a box; else none (its own problem) |
| `section-height`, `padding` bottom of a section | A text whose lines push the section, when its `wrap` failed; else the largest failed vertical check inside the section (not as tall as the section), when at least half of the section's difference |
| `overflow` as large as its container (within 3 px) | The container's failed `size` h, or the section's `section-height` |
| `overflow` of a text | Its own failed `text-width`, when its box grew by at least the overflow (2 px less is fine) |
| `clipping` of an item | Its failed `overflow`, or the failed `overflow` of the box that holds it |
| `clipping` of a thing that the page edge cuts off | The failed `overflow` of the box that holds it on that side |
| `overlap` of a thing in a box that sticks out of the page | The failed `overflow` of that box |
| `overlap` of two texts | The `wrap` of one of them, if no font check of that text failed. Never a font check |
| `overlap` of other things | The first failed `wrap` or `text-width` of the item |
| `overlap`, `close-up` of a picture whose bottom `padding` fails | That `padding` bottom |
| `radius` of a thing with a blur | Its failed `shadow` blur check |
| `close-up` of a text | Its failed `clipping`; or its failed `padding` left or `gap` left, when the text box got narrower by the same amount (within 4 px). Otherwise the first failed of: the boxes that cover it (`box-there`, `fill`, `opacity`, `radius`), the pictures whose box holds its centre (`graphic-there`, `graphic-right`, `close-up`), its font checks and `words`, `wrap`, `text-colour`, `opacity` |
| `close-up` of a picture drawn wrong (`alone` below `CLOSE_UP`) | Its own first failed of `graphic-there`, `graphic-right`, `size` w and h, `radius`, `opacity` |
| `close-up` of a picture drawn right | Its `graphic-there`, then the first failed of the boxes that cover it and the pictures whose box holds its centre, then `graphic-right`, `size` w and h, `radius`, `opacity` |
| `close-up` with a cover | The first failed check of the cover's source partner |
| `text-colour`, `fill`, `border`, `shadow`, `close-up` of an item whose brightness differs from the source | Its own failed `opacity` |
| `opacity` of a thing in a see-through box, when it changed by the same share as the box (within 0.02) | `opacity` of that box |

Notes for the table:

- `because` is not a cause and is not in this table.
- `clipping` never follows a font check of the same text.
- A replaced text (`how` is `replaced`): only its `words` check may follow its `text-there` check.
- A check with an amount follows another only when that one explains at least half of it. A font check (`font`, `font-size`, `font-weight`, `letter-spacing`, `line-height`) explains all of it.
- Pictures with a background of the same box do not follow the gap above: that made a cycle.
- An overflow limit is the larger of 2 px and 10 % of the amount that sticks out on the source. A padding check is left out for a side where the content sticks out of its box on the source by more than 2 px: the overflow check covers it.

## Measures

`lib/measures.mjs` is the only list of measures. Each entry: `{ id, group, m, name, question, unit, tolerance, fixIn: [paths] }`. `m` is the number in `docs/requirements.md`, or null for a new one.

| id | Group | M | A check passes when | Tolerance |
| --- | --- | --- | --- | --- |
| `text-there` | missing | | the text is on the page | |
| `words` | missing | | the words are the same | |
| `graphic-there` | missing | | the picture or icon is there and draws something | |
| `graphic-right` | missing | | it is the right picture | `SAME_PICTURE` (0.66, `lib/pixels.mjs`) |
| `box-there` | missing | | the visible box, line or background is there | |
| `field-there` | missing | | the form field is there | |
| `link` | missing | | the link goes to the same address; also a link on some words of a sentence (check id `<s>\|link\|words`, one check for all its links, `ok` when every source link has a build link on the same words, or a part of them, to the same address) | |
| `font` | look | M3 | the family has the same name or the same letters, and its file loaded | letters: 0.5 px at 100 px, 2 % ink |
| `font-size` | look | M4 | the size is the same | 0.25 px |
| `font-weight` | look | M5 | the weight a visitor sees has the same number or the same letters. The letters decide when the same family has another name, or when the browser makes only one of the two bold | letters: 0.5 px at 100 px, 2 % ink |
| `line-height` | look | M6 | the line height is the same | 0.5 px |
| `letter-spacing` | look | M7 | the letter spacing is the same | 0.1 px |
| `text-colour` | look | M11 | every channel, and the alpha times the opacity | 2, 0.02 |
| `text-width` | look | | the words take the same room | 1 px or 0.5 % |
| `wrap` | look | M17 | the lines break at the same words | |
| `size` | look | | width and height, one check each | 2 px |
| `fill` | look | M12 | every channel, and the alpha times the opacity; a gradient by its picture | 2, 0.02 |
| `border` | look | M13 | width, style and colour of every side | 0.5 px, 2 |
| `radius` | look | | the corners are the same; two fully round ends are the same at any size | 1 px |
| `shadow` (name "Shadow and blur") | look | | the shadow and the blur of a box are the same | length 1 px; colour 2, 0.02; blur 2 px or 20 % |
| `opacity` (name "Opacity and brightness") | look | | the opacity and the brightness are the same | 0.02; brightness 0.05 |
| `padding` | look | M8 | the space between a box edge and its content | 2 px |
| `gap` | look | M9, M10 | the space to the neighbour above or left | 2 px |
| `section-height` | look | | the section has the same height | 4 px |
| `overflow` | look | M14 | nothing sticks out that did not on the source (limit: the larger of 2 px and 10 % of the source amount) | 2 px |
| `clipping` | look | M15 | nothing is cut off that was not on the source | 0.05 |
| `overlap` | look | M16 | nothing overlaps that did not on the source; a build item in the place of a missing item of the same kind is no new overlap | 2 px |
| `order` | look | M18 | neighbours keep their order | |
| `close-up` | look | | the cut-out picture looks the same | `CLOSE_UP` (0.9, `lib/pixels.mjs`) |
| `native` | edit | M2 | no part is a code component | |
| `one-part` | edit | | copies of a button, card or field are one component. A copy that is completely missing fails with `missing` and is not counted | |
| `text-style` | edit | | the text uses a Framer text style | |
| `colour-style` | edit | | the colour comes from a Framer colour style | |
| `heading` | edit | | the heading level is the same | |
| `layer-name` | edit | | the layer has a name a person can read | |

Margin (M9) and gap (M10) are one measure: on the screen they are the same empty space, and Framer has no margin. The group `edit` is `null` when the build is not a Framer page.

## Review result

`review.json`: `{ meta, totals, checks, findings, extra, couldNotCheck, summary }`. `summary` holds the numbers and tables of the two files (`summary()` in `lib/report.mjs`); it is `null` when the review is not valid.

- `meta`: `{ site, width, scope, url, copyId, frozenAt, ruler, publishedAt, reviewedAt, valid, reason, minutes, note, notices }`. `ruler` is the first 8 hex digits of the SHA-256 of the files that decide a check: `browser`, `frozen`, `collect`, `match`, `measures`, `checks`, `graphics` and `pixels` in `lib/`. The report's wording does not change it. Two reviews with a different `ruler` or `copyId` cannot be compared.
- `totals`: `{ <measure>: { passed, failed, notMeasured, of } }`.
- `extra`: visible things in the build that the source does not have: `{ b, kind, section, sample, box }`.
- `findings`: one problem each, ranked by group, then by size; `rank` is 1 for the first. Fields: `id`, `key`, `group`, `measure`, `measures`, `title`, `titleFull`, `expected`, `actual`, `count`, `alsoFixes`, `places`, `morePlaces`, `placeCount`, `allPlaces`, `fixIn`, `needsPerson`, `needsWhat`, `examples`, `picture`. `titleFull` names the one place and is the title when there is one place. `places` holds at most five places; `allPlaces` every place: `{ section, sectionName, sample, plain, s, b, expected, actual }`, where `plain` says that `sample` is a name a person knows. `measures` lists the measure ids of the failed checks (`extra` for extra things), for `compare.mjs --target`.
- A component whose every visible thing is missing, or unseen for one reason, is one problem (`copy`), also when it exists once. The outermost such component counts. A section missing as a whole is one problem (`section`).
- A percentage is rounded down to two decimals, so 100 % always means that nothing is wrong.
- With a scope, the three tables of `DETAILS.md` (repeated parts, text styles, colours) count only the copies, texts and colours that have a check in the list; one sentence above them says "Only what is inside the scope is counted.". Each row adds up: a copy, text or colour counts once.
- A background that is one colour where the source has a gradient (or the reverse) gets a second line with the gradient's values, for example `On the source: linear 0°: #000000 10 % to #000000 (0 % opacity) 100 %.`.
- `review.mjs --keep` also saves the pictures in which each graphic stands alone, in `graphics/`.

### Titles of a problem

This table lists the titles with a second line or a special rule. `lib/report.mjs` writes all titles (`TITLE`, `titleFor`). `X` and `Y` are names or values, `N` is a count.

| Kind of mistake | Title as the report writes it |
| --- | --- |
| Background is one colour where the source has a gradient | `The background is one colour (X) instead of a gradient`. Second line: `On the source: …` |
| Link on some words of a text | `The words "X" have no link. On the source they go to Y`, or `The words "X" go to Y instead of Z`. Several texts: `N texts have no link on some of their words in 10 "Footer"` (or `… a link on some of their words that goes to another address`, or `… that is missing or goes to another address`) |
| Background is a gradient where the source has one colour | `The background is a gradient instead of one colour (X)`. Second line: `In the build: …` |
| Two gradients differ | `The background gradient is not the same as on the source`. Second line: `On the source: … In the build: …`, with kind, angle, places and colours. A radial or conic gradient is written with its shape, for example `radial, circle farthest-side at 0% 0%: #212935 20 % to #000000 (0 % opacity) 100 %` |
| Fewer lines in a box at least 1.2 times wider | `"X" is on 1 line instead of 4`. Several: `N texts are on fewer lines than on the source`, second line `sample: 4 instead of 5` for each text |
| Overlaps of several items | `N items overlap pictures or texts they do not overlap on the source`. Second line: up to three pairs, `"A" overlaps "B".` |
| Box sticks out of the page | `The box of the group "X" sticks out of the page on the left by 720 px, on the source by 0 px` |
| Space below a picture | `The space below the picture "X" is 64 px instead of 0 px`. A box keeps `The space at the bottom inside the box of X` |
| Picture is another one | `The picture is another one, or the same one at another size or cut`. Several: `N pictures are another one, or the same ones at another size or cut` |
| Copies whose pictures have their background colour | `N of N copies of the group "X" have the icons in the build, but they have the same colour as their background`. One copy: `… it has the same colour as its background` |
| Picture in the colour of its background | Line under the title: `Because of it 2 things cannot be seen: they have the same colour as their background.` |
| Corner radius | `The corner radius is A instead of B`. It follows a wrong blur of the same thing. A corner whose blur is right passes with the note `the soft edge hides the corner` |
