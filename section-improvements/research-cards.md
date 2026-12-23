# Research: card identification

Date: 2026-12-23
Captures: `Database/digest/nesting/towmotive/1440/default`, `Database/digest/nesting/zeppelin-cat/1440/default`
Scope: read-only. No kit, skill, or Database edits. No recapture.

## Recommended rule

List a digest as a card when all of these hold, using files already on disk:

1. `digests/index.json` type is `molecule`.
2. The digest root width is under 1200 px.
3. The digest nodes include a title: a heading, or a paragraph that names the card.
4. The digest nodes include an `img` or an `svg`.

Drop the 80 px shorter-side floor. Do not use a site class or a minimum height. A real card that is 40 px tall still matches this rule.

The section agent already reads `index.json` and each digest (`.cursor/SKILLS/SECTIONS.md` lines 22 and 32). Molecule type is the on-disk stand-in for repeated siblings: `moleculeGroups` in `scripts/generic-extractor/components.ts` lines 37–53 keeps repeated siblings that share a tag and the same ordered child tags.

## Is the 80 px floor the real blocker for the waitlist?

Yes. Waitlist rows `cmp-074` through `cmp-083` already meet every other part of the current SECTIONS rule:

- type `molecule`
- root 283 × 72, so width is under 1200
- paragraph title (the model name)
- one `img` and one `svg`

The only failing clause is “at least 80 px on its shorter side” (72 < 80). The 23 Dec Towmotive baseline recorded that reason in `improvement-jobs/runs/2026-12-23-baseline-sections-towmotive-1/trace.md` line 59, and wrote `cards none` on the waitlist band (`improvement-jobs/runs/2026-12-23-baseline-sections-towmotive-1/sections-prompt.md` line 59).

On these two 1440 captures, the waitlist rows are the only digests that have title plus media and still fail the 80 px floor.

## How cards are identified today

### SECTIONS.md

`.cursor/SKILLS/SECTIONS.md` line 32:

> a card when the digest root is under 1200 px wide, at least 80 px on its shorter side, and its nodes include a title plus an image or svg. The title is a heading, or a paragraph that names the card.

The same line lists `button` from the index and `field` from the index as a form. Index type is not used as a card type. There is no `card` type in either 1440 index.

### BUILDER.md and TEMPLATE.md

`.cursor/SKILLS/BUILDER/BUILDER.md` line 60: the template `Components:` line names the card digests. Each card is its own Cards component, named from its title.

`.cursor/SKILLS/BUILDER/BUILDER.md` line 101: each card is its own component, named from its title.

`.cursor/SKILLS/BUILDER/TEMPLATE.md` line 7 and line 18: a card is a component; each card is its own component, with title, text, and image written on the layers.

The builder does not re-measure the 80 px floor. It trusts the section prompt `Components:` line. After the 23 Dec baseline, waitlist `cards none` would keep those rows out of Cards.

### layout-plan.mjs

`scripts/digest/layout-plan.mjs` lines 89–99: a button or a card is one component. The plan stops at its root. Digest nodes store no classes, so the stop uses role, tag, and repeated cards.

`isRepeatedCard` (lines 110–124) has no height floor. A node is a repeated card when:

- it has a parent in the digest
- at least two visible siblings
- its descendants include `h1`–`h6` or `p`, and `img` or `svg`
- at least two siblings have that same text-plus-media shape

`cardDigest` (lines 202–207) is a naming flag, not the instance stop. It requires a heading plus `img` or `svg`, width under 1200, and digest type other than `button`. It ignores paragraphs, so a waitlist digest planned alone is not named as a card.

Instance stop: lines 501–505. When `componentKind` returns `card`, the plan writes `kind: "instance"` and does not walk children.

A live run of the current planner on `cmp-041.json` marked all ten waitlist roots `n-000447` … `n-000510` as `instance` / `component: "card"` at 283 × 72. `isRepeatedCard` on `n-000447` inside `cmp-041` returns `same=10/10`.

The on-disk `build/plans/plan-cmp-041.json` still plans `n-000447` as a frame (lines 376–390). That file is older than the current `isRepeatedCard` stop.

Planning `cmp-074.json` alone does not instance-stop: the digest root is skipped as an unpainted component root (`layout-plan.mjs` lines 895–905), and `cardDigest` is false because the title is a paragraph.

### Digest index types

Both 1440 indexes use `button`, `molecule`, and `section`. Zeppelin also has one `field` (`cmp-019`). Molecules include cards, nav items, footer links, logo tiles, and some whole bands. Type `molecule` alone is not a card.

Molecule roots on these captures are repeated siblings (`components.ts` lines 37–53). A unique, non-repeated card would not get a molecule digest. None of the visual cards on these two pages is unique.

### Frozen 1440 `sections-prompt.md`

`Database/digest/nesting/towmotive/1440/default/sections-prompt.md` is the older Organisms format. It has no `Components:` line. The waitlist band (lines 49–52) lists `cmp-074`–`cmp-083` and says “ten waitlist cards” in `Contains`.

`Database/digest/nesting/zeppelin-cat/1440/default/sections-prompt.md` is the same older format. Card-group bands name cards in `Contains` and `Role`, with no `Components:` line.

The 23 Dec baseline prompts are the ones that applied the 80 px rule:

- Towmotive waitlist: `cards none` (baseline prompt line 59).
- Zeppelin: cards listed on hero slides, machine cards, duurzaam cards, and USP slides (baseline prompt lines 17, 25, 33, 47). Inner containers `cmp-044` and `cmp-046` were also listed (`trace.md` line 60).

## Evidence table: card-like and short digests

Boxes are digest-root CSS pixels. Title H = heading tag. Title P = paragraph. 80 px = current SECTIONS rule. Builder = current `layout-plan.mjs` `isRepeatedCard` inside a parent digest that contains the root.

### Towmotive 1440

| id | type | root | box | title | img | svg | 80 px | builder stop |
|---|---|---|---|---|---|---|---|---|
| cmp-032 | molecule | n-000070 | 538 × 177 | P, no img/svg node | 0 | 0 | reject | no (media false; checks are `::before` assets) |
| cmp-033 | molecule | n-000076 | 538 × 265 | P, no img/svg node | 0 | 0 | reject | no (same `::before` checks) |
| cmp-034 | molecule | n-000090 | 538 × 177 | P | 0 | 1 | accept | yes (`same=2/6` in clip-02) |
| cmp-035 | molecule | n-000097 | 538 × 265 | P | 0 | 1 | accept | yes |
| cmp-043–048 | molecule | n-000136 … | 375 × 320 | H h5 | 1 | 1 | accept | yes (`same=6/6` in cmp-039) |
| cmp-052–059 | molecule | n-000229 … | 187 × 139 | none | 1 | 0 | reject | no (no title) |
| cmp-062–069 | molecule | n-000301 … | 349 × 320 | H h5 | 1 | 1 | accept | yes (`same=8/8` in cmp-040) |
| cmp-070, cmp-071 | molecule | n-000415, n-000424 | 12 × 12 | none | 0 | 1 | reject | no |
| **cmp-074** | molecule | **n-000447** | **283 × 72** | **P Mercedes C-Class EQ** | **1** | **1** | **reject** | **yes (`same=10/10`)** |
| **cmp-075** | molecule | **n-000454** | **283 × 72** | **P Alpine A390** | **1** | **1** | **reject** | **yes** |
| **cmp-076** | molecule | **n-000461** | **283 × 72** | **P Rivian R3** | **1** | **1** | **reject** | **yes** |
| **cmp-077** | molecule | **n-000468** | **283 × 72** | **P Volkswagen ID.3 NEO** | **1** | **1** | **reject** | **yes** |
| **cmp-078** | molecule | **n-000475** | **283 × 72** | **P Dongfeng 007** | **1** | **1** | **reject** | **yes** |
| **cmp-079** | molecule | **n-000482** | **283 × 72** | **P Nissan Micra EV** | **1** | **1** | **reject** | **yes** |
| **cmp-080** | molecule | **n-000489** | **283 × 72** | **P Zeekr 001** | **1** | **1** | **reject** | **yes** |
| **cmp-081** | molecule | **n-000496** | **283 × 72** | **P Voyah Courage** | **1** | **1** | **reject** | **yes** |
| **cmp-082** | molecule | **n-000503** | **283 × 72** | **P Lotus Eletre** | **1** | **1** | **reject** | **yes** |
| **cmp-083** | molecule | **n-000510** | **283 × 72** | **P DS N°7** | **1** | **1** | **reject** | **yes** |
| cmp-085 | molecule | n-000550 | 1108 × 83 | P | 0 | 4 | accept | no (`same=1/3`; this is the USP row wrapper) |
| cmp-087–090 | molecule | n-000552 … | 283 × 83 | P | 0 | 1 | accept | yes (`same=4/4`) |
| cmp-093 | molecule | n-000596 | 377 × 312 | P Brieltjenspolder 30 | 1 | 0 | accept | not a repeated text+media group of four |
| cmp-029–031 | molecule | nav items | ~46 tall | none | 0 | 0 | reject | no |
| cmp-097–120 | molecule | footer links | 26–51 tall | P on some | 0 | 0 | reject | no |

Waitlist structure box for `n-000447`: `Database/digest/nesting/towmotive/1440/default/structure.json` lines 14863–14867, 283 × 72. Parent `n-000446` holds ten siblings (`cmp-041.json` lines 4587–4600).

The 22 Dec builder brief still created one Waitlist Card from `cmp-074`–`cmp-083` (`build/07-deze-trekhaken-zijn-binnenkort-beschikbaar.md` line 8; result file line 8). That brief followed the older Organisms prompt, which called them cards in `Contains`. Current BUILDER follows the `Components:` line.

23 Dec baseline accepted cmp-033 as a card even though its digest nodes have no `img` or `svg`. The check marks live as `content::before` assets (`cmp-033.json` lines 3–15). The recommended rule, like the current node-tag rule, leaves cmp-032 and cmp-033 out unless the skill later counts those assets.

### Zeppelin-cat 1440

| id | type | root | box | title | img | svg | 80 px | builder stop |
|---|---|---|---|---|---|---|---|---|
| cmp-030–034 | molecule | n-000041 … | 991 × 600 | H h1/h2 | 1 | 0 | accept | yes (`same=5/5`) |
| cmp-035, cmp-036 | molecule | n-000126, n-000129 | 40 × 40 | none | 0 | 1 | reject | no |
| cmp-037–039 | molecule | n-000140 … | 372 × 450 | P (Graafmachines, …) | 1 | 0 | accept | yes (`same=3/3`) |
| cmp-040–042 | molecule | n-000186 … | 930 × 360–429 | P | 1 | 0 | accept | yes (`same=3/4`) |
| cmp-044 | molecule | n-000228 | 1140 × 784 | H h2 | 1 | 0 | accept | no (`same=1/2`; whole media band) |
| cmp-046 | molecule | n-000249 | 1140 × 1142 | H h2 | 0 | 4 | accept | no (whole USP band) |
| cmp-049 | molecule | n-000259 | 1116 × 550 | H h2 | 0 | 4 | accept | wrapper around the slides |
| cmp-050–053 | molecule | n-000263 … | 324 × 316, last 1068 × 210 | H h2 | 0 | 1 | accept | yes (`same=4/4`) |
| cmp-054 | molecule | n-000300 | 1116 × 624 | H h2 | 1 | 0 | accept | media row |
| cmp-021–023 | molecule | header nav | 24 tall | none | 0 | 0 | reject | no |
| cmp-067–120 | molecule | footer links / form bits | 28–44 tall | P on form labels | 0 | 0 | reject | no |

Zeppelin has no title-plus-media digest under 80 px. The 80 px floor does not change the zeppelin card list.

## What the 80 px rule accepts or rejects

Accepts on Towmotive: cmp-034, cmp-035, cmp-043–048, cmp-062–069, cmp-085, cmp-087–090, cmp-093.

Rejects on Towmotive that otherwise look like cards: cmp-074–083 only.

Accepts on Zeppelin: cmp-030–034, cmp-037–042, cmp-044, cmp-046, cmp-049–054.

The builder later treats waitlist rows as cards: current `isRepeatedCard` stops at each 72 px row when planning `cmp-041`. The 23 Dec section prompt does not list them, so a builder that follows `Components:` would not create Waitlist Card.

## Reliable rule if a real card were 40 px tall

Use structure, not size:

- repeated siblings → index type `molecule`
- title plus media on the digest nodes
- width under 1200 so a full-bleed band stays a band
- layout-plan already stops at `isRepeatedCard` with no height floor

A 40 px waitlist-style row would pass. A 40 px carousel arrow with only an svg would fail, because it has no title.

### False positives on these two sites

These already pass the current 80 px rule. Dropping 80 px does not add them.

- Zeppelin `cmp-044` (1140 × 784 media band), `cmp-046` (1140 × 1142 USP container), `cmp-049` (1116 × 550 wrapper), `cmp-054` (1116 × 624 media row). Width 1200 lets 1140 px containers through.
- Towmotive `cmp-085` (1108 × 83 USP row wrapper) sits beside the real tiles `cmp-087`–`cmp-090`.
- Towmotive `cmp-093` footer contact column has a paragraph and a logo. It is a molecule, under 1200, title plus image.

Requiring type `molecule` does not remove those, because they are molecules.

### False negatives on these two sites

- Current 80 px rule: waitlist `cmp-074`–`cmp-083`.
- Node-tag media rule, current and recommended: Towmotive hero offers `cmp-032` and `cmp-033`, whose checks are `::before` assets, not `img`/`svg` nodes.
- Requiring `molecule` would miss a unique non-repeated card. None of the visual cards on these two 1440 pages is unique.
- `cardDigest` in layout-plan misses paragraph-titled cards (`cmp-037`–`cmp-042`, waitlist, USP tiles). That flag only names layers. The instance stop still uses `isRepeatedCard`.

## Rule the section agent can apply from files on disk

Read `digests/index.json` and the digest JSON. List the digest as a card when type is `molecule`, root width is under 1200, and the nodes include a heading or a naming paragraph plus an `img` or `svg`. Do not test the 80 px floor.

That rule uses the same files SECTIONS already opens. It accepts the waitlist. It still rejects logo tiles without titles, 12 px and 40 px arrows, nav items, and footer links. It still needs a later width or nesting guard if inner 1140 px containers should stop counting as cards.
