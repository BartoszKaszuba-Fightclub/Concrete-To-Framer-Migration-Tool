# bold-texts

Some bold texts do not have the weight that a visitor sees on the website. On Towmotive the titles of the cards can be too heavy (900 instead of 700). On Zeppelin Cat the titles and the buttons are too thin (400 instead of 700 or 800).

<!-- list:start -->
_Written by the review scripts. Do not type in this block._

Find: `text, bold, wrong now`. Measures: Font weight.

7 spots. A spot is one part in one section, with all its copies.

| Spot | Section | Part | Copies | In the record |
| --- | --- | --- | --- | --- |
| towmotive-04-2 | 04 "Alle TowMotive producten" | Trekhaken | 6 | build 1: right; build 2: Font weight 900 (website 700) |
| towmotive-06-2 | 06 "Deze nieuwe modellen hebben nu een trekhaak beschikbaar" | Volkswagen T-Roc II | 4 | build 1: right; build 2: Font weight 900 (website 700) |
| zeppelin-cat-03-1 | 03 "Machines die het verschil maken" | MACHINES DIE HET VERSCHIL MAKEN | 1 | both builds: Font weight 400 (website 700) |
| zeppelin-cat-03-2 | 03 "Machines die het verschil maken" | Graafmachines | 3 | both builds: Font weight 400 (website 700) |
| zeppelin-cat-03-3 | 03 "Machines die het verschil maken" | Bekijk graafmachines | 3 | both builds: Font weight 400 (website 800) |
| zeppelin-cat-06-1 | 06 "Wat vraagt uw bouwplaats vandaag?" | WAT VRAAGT UW BOUWPLAATS VANDAAG? | 1 | both builds: Font weight 400 (website 700) |
| zeppelin-cat-06-2 | 06 "Wat vraagt uw bouwplaats vandaag?" | Officiële CAT dealer van Nederland | 4 | both builds: Font weight 400 (website 700) |

List changed on 2027-01-02: added none, removed towmotive-01-1, towmotive-01-2, towmotive-01-3, towmotive-02-1, towmotive-02-2, towmotive-02-3, towmotive-02-4, towmotive-02-5, towmotive-03-1, towmotive-03-2, towmotive-03-3, towmotive-03-4, towmotive-03-5, towmotive-03-6, towmotive-04-1, towmotive-05-1, towmotive-05-2, towmotive-06-1, towmotive-06-3, towmotive-07-1, towmotive-07-2, towmotive-07-3, towmotive-08-1, towmotive-08-2, towmotive-08-3, towmotive-08-4, towmotive-08-5, towmotive-08-6, towmotive-09-1, towmotive-09-2, towmotive-09-3, towmotive-10-1, towmotive-10-2, towmotive-10-3, towmotive-11-1, towmotive-11-2, towmotive-11-3, zeppelin-cat-01-1, zeppelin-cat-01-2, zeppelin-cat-02-1, zeppelin-cat-02-2, zeppelin-cat-04-1, zeppelin-cat-04-2, zeppelin-cat-04-3, zeppelin-cat-05-1, zeppelin-cat-05-2, zeppelin-cat-07-1, zeppelin-cat-07-2, zeppelin-cat-08-1, zeppelin-cat-08-2, zeppelin-cat-09-1, zeppelin-cat-09-2, zeppelin-cat-10-1, zeppelin-cat-10-2, zeppelin-cat-10-3, zeppelin-cat-10-4, zeppelin-cat-10-5.

What the builders' files say about the spots that are not right in the record:
- towmotive-04-2, build 2: the notes do not name this layer; no layout plan names it.
- towmotive-06-2, build 2: the notes do not name this layer; no layout plan names it.
- zeppelin-cat-03-1, build 1: the notes say "Title n-000398 (h2): source ZType-Cn 64px weight 700, uppercase. Stored weight 400 only. ZType-CnBold (700) exists as a separate family and is not used (setup decision). Rendered lighter than the source." and "Typography: n-000398, n-000409 and the Yellow Button label (weight only; see Missing)."; the layout plan names this layer.
- zeppelin-cat-03-1, build 2: the notes say "Typography: Title n-000398 (2 lines, matches plan), Text n-000400 (3 lines, matches). Button label weight 758 -> 400 (see Missing). h2 and card title weight 700 -> 400 from setup styles (see Missing)." and "Text wrapping: Description line counts match the source per card: Graafmachines 2, Wielladers 3, Bulldozers 2. Title 1 line each. Title n-000398 2 lines. Text n-000400 3 lines."; the layout plan names this layer.
- zeppelin-cat-03-2, build 1: the notes say "Machine Card title n-000409: source ZTypeVar 32px weight 700. ZTypeVar is stored at weight 400 only. Rendered 400." and "Typography: n-000398, n-000409 and the Yellow Button label (weight only; see Missing)."; the layout plan names this layer.
- zeppelin-cat-03-2, build 2: the notes say "n-000409 Title (width 231px) -> auto, because the title is a property that changes per card."; the layout plan names this layer.
- zeppelin-cat-03-3, build 1: the notes do not name this layer; they name its component: "Template band fill: section n-000294 paints rgb(11, 11, 11), which is color/rgba-11-11-11-1 (VamceNPLA). It is set on the template root. The linter still reports low contrast in the light canvas theme; the published pre…"; the layout plan names this layer.
- zeppelin-cat-03-3, build 2: the notes do not name this layer; they name its component: "Machine Card: the digest has no link on the card itself (n-000402, n-000403, n-000408). The brief's "card link" property is not made. Only the button link varies."; the layout plan names this layer.
- zeppelin-cat-06-1, build 1: the notes say "Title n-000517: source weight 668 (ZType-Cn 64px). Framer stores ZType-Cn at 400 only. No text style matches, so the preset is unset. Set font ZType-Cn 64px, lh 64px, letter-spacing 0em, uppercase, colour TWO85U31g. Wei…" and "Typography: n-000517 weight 668 vs 400; card titles weight 700 vs 400 (see Missing)"; the layout plan names this layer.
- zeppelin-cat-06-1, build 2: the notes say "Title n-000517: run weight 668. Framer ZType-Cn stored 400 (fontWeight 668 snapped to 400). Preset KRVf9lxaa cannot be combined with an override, so the preset was removed and fields set from the run." and "Typography: n-000517 weight 668 vs 400 (see Missing); n-000530, n-000538, n-000546, n-000554 weight 700 vs 400 (preset pnGf3CkPU); none else"; the layout plan names this layer.
- zeppelin-cat-06-2, build 1: the notes do not name this layer; they name its component: "Feature Card look: the brief's values do not match cmp-058. The visible card is n-000526 (fill rgb(11,11,11), colour style VamceNPLA), not the transparent n-000525 wrapper. Title and text are yellow (D0Pm1ev96), not rgb…"; the layout plan names this layer.
- zeppelin-cat-06-2, build 2: the notes say "Typography: n-000517 weight 668 vs 400 (see Missing); n-000530, n-000538, n-000546, n-000554 weight 700 vs 400 (preset pnGf3CkPU); none else"; no layout plan names it.
<!-- list:end -->

## Causes

| Cause | Spots | Suspected cause | Evidence |
| --- | --- | --- | --- |
| A | towmotive-04-2, towmotive-06-2 | The tool copies the weight from the CSS, also when the page does not load that weight. The browser then shows the nearest weight that is loaded. | `scripts/design-tokens/collect.ts:110` and `scripts/digest/generate.ts:558` read `fontWeight` as it stands in the CSS. In towmotive 04 and 06 the CSS asks for Poppins 900, the page loads Poppins only up to 700, and Framer has 900. |
| B | zeppelin-cat-03-1, zeppelin-cat-03-3, zeppelin-cat-06-1 | In Framer, each weight of the font `ZType-Cn` is a font family of its own. The tool asks for the name of the website, so it finds only the family with weight 400. | `review-runs/record-2026-12-27/zeppelin-cat-1/build/run.md:48`: "ZType-CnBold (700) and ZType-CnBlack (900) exist as separate families and are not mapped here." Fault 26 in `improvement-jobs/MEMORY.md`. |
| C | zeppelin-cat-03-2, zeppelin-cat-06-2 | The font `ZTypeVar` has only the weight 400. On the website the browser makes the bold itself. In Framer only a bold mark on the text does that (`bold: true`), and no skill names it. | Fault 25 in `improvement-jobs/MEMORY.md`, found with a font test on a Framer page. Notes of zeppelin-cat build 1, section 03: "ZTypeVar is stored at weight 400 only. Rendered 400." |

## What was learned

Found on 28 December 2026, before the first pass:

- The list is long: 64 spots, in all 21 sections. One spot that is wrong in one build stops the merge, and luck alone breaks a few places in each build. So first look for a filter that finds fewer spots, or split the problem.
- Of the 39 spots on Towmotive, only towmotive-04-2 and towmotive-06-2 have another weight on the screen than in the CSS. `idea-seen-font-weight/` holds a finished change for them. It does nothing for causes B and C.
- The faults 9, 25 and 26 in `improvement-jobs/MEMORY.md` are this problem.

Narrowed on 2 January 2027: the list holds only the bold texts that were wrong in the record (`wrong now`). It leaves out 57 bold texts that were right there or were never built. Row D (cause not known) had only such texts and is removed.
