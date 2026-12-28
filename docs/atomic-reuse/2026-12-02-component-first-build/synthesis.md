# Component-first build: what plan v2 still uses

Date: 2026-12-09. Condensed from the research of 2026-12-02 (proposal v1, a feasibility note on design-system kits, a note with creative build options, and a strategy synthesis). Only what [plan.md](../plan.md) still relies on is kept. Parts that plan v2 replaced are listed at the end, with what replaced them.

All figures are for the zeppelin-cat.nl home page at 1200 px wide.

## 1. Baseline (27 November 2026)

The baseline for milestone 5 of the plan (build at one width).

| Fact | Value | Evidence |
| --- | --- | --- |
| Build time, prompt to finished | 78 minutes, one run | `Database/digest/nesting/zeppelin-cat/1200/default/build-report.md` |
| Bands placed | 10 of 10, each within 0 px of its slot | same file |
| Components | 10, one per band (a band is a full-width horizontal strip of the page) | `build/*.result.md` |
| Loose layers inside those components | 472 (15 + 63 + 31 + 51 + 20 + 51 + 14 + 11 + 17 + 199) | `Layers:` lines in the same files |
| Components placed inside another component | 0 | same files |

Only one baseline run exists, so a time comparison is indicative. Two more runs on the unchanged pipeline would make it fair.

**Cause of the flat build.** The capture already finds repeated blocks, but the builder never uses them. The builder skill builds "one layer per layout-plan entry" (`.cursor/SKILLS/BUILDER/BUILDER.md` line 93) and marks repeated blocks "Nested, do not build again" (lines 56 and 173). The pipeline also calls a band an "organism" (`.cursor/SKILLS/SECTIONS.md` line 8), which leaves no level between the band and the loose layer.

## 2. Experiment E1: repeated groups in the capture

Input for the plan's Collector step ("the repeated-group detection of experiment E1 (v2 script) as a normal output") and for milestone 3 (mapping test).

Script: [scripts/component-candidates-v2.mjs](scripts/component-candidates-v2.mjs), read-only. Run it with the capture folder as its only argument, for example `node scripts/component-candidates-v2.mjs Database/digest/nesting/zeppelin-cat/1200/default`. It reads `structure.json`, `computed.json` and `components.json` there. Output at 1200: [scripts/component-candidates-v2-1200.txt](scripts/component-candidates-v2-1200.txt).

For each group of repeated blocks, the script compares the whole subtree (the block and everything inside it) of every copy with the first copy, and gives one of three verdicts:

| Verdict | Meaning | Groups (of 29) | Example |
| --- | --- | --- | --- |
| content | Same structure and style; only text, image or link differ | 16 | Three product cards of section 03 (`sig-011`, 372 x 450 px), each holding the shared button `sig-002` |
| variant | Same structure, one style value differs | 2 | Five hero slides (`sig-009`, first heading heavier); three image cards of section 04 (`sig-012`, bottom padding differs) |
| distinct | Structure differs below the first level | 11 | Three whole sections grouped as one (`sig-007`) |

- 73 of the 100 copies are in a content or variant group, so they can be instances (linked copies) of one shared component.
- 15 of the 19 buttons share one style (`sig-002`). The button sits in 8 bands, so it must exist before any band is built.
- Matching across parents brings 29 groups down to 22: the six footer link columns hold the same link item (`sig-022` plus five more groups, 36 copies).
- 124 of the 461 visible nodes are wrappers: a node with one child and no fill, border, padding, image or link of its own. Example: each product card sits in a grid column (`n-000140`, a `col-lg-4`) before the real card (`n-000141`).
- At 810 and 390 the older v1 script found 21 groups (9 content, 12 distinct) and 81 wrappers in 377 visible nodes.

**Known faults of the capture's own grouping** (`scripts/generic-extractor/components.ts`), which the v2 script works around:

- It compares one level deep only, so different sections were grouped as one (`sig-007`).
- It compares siblings under one parent only, so equal footer link items became six groups.
- A heading level (h1 on the first slide, h2 on the others) or a list length (11 links against 4) made equal blocks look different.

## 3. Finding the card in the capture

The mapping step needs the root of each repeated block before it can match it to a Basis component. Two corrections on the repeated root give it:

1. **Go down past wrappers.** When the root has one child and no style of its own, the child is the card (`n-000140` is skipped, `n-000141` is kept).
2. **Go up while the parent still repeats with the same shape.** The largest repeated block is the card; smaller repeats inside it are its parts (the card contains the button).

The screenshot only confirms: copies of a card sit side by side with equal sizes. This follows the published methods for finding repeated records, which compare sibling subtrees under one parent (Liu, Grossman and Zhai, "Mining Data Records in Web Pages", KDD 2003, http://www.cs.uic.edu/~liub/publications/kdd2003-dataRecord.pdf) and treat subtrees as equal when child type, size and position match while content differs (Nguyen and Csallner, "REMAUI", ASE 2015, https://c.csallner.org/papers/nguyen15reverse.pdf).

**Signature for matching (input for R2).** A block's signature is the ordered roles of its parts after wrappers are skipped (for example `img > h3 > p > button`), plus repeat count, layout direction and aspect ratio. The same comparison E1 runs between sibling copies can run against the Basis catalogue.

**Estimated match per band** (from the build briefs and E1; not measured). Useful as the expected answer for milestone 3.

| Band | Content | Expected match |
| --- | --- | --- |
| 01 Contact (top bar) | 3 links and a button | Partial: navigation with link items (`sig-006`) and a button |
| 02 Gouden Lease Deals | 5-slide hero slider (`sig-009`) with arrow buttons (`sig-010`) | Bespoke: slider, heavier first heading |
| 03 Graafmachines | 3 cards with image, title, text, button (`sig-011`) | Good: card grid |
| 04 Duurzame oplossingen | h2 and 3 large image cards (`sig-012`) | Partial: feature cards, own size |
| 05 Meer inzicht | Photo, text, button, background decoration | Partial: media and text; decoration bespoke |
| 06 Wat vraagt uw bouwplaats | h2 and 4 icon cards (`sig-016`), decoration | Good for the cards; decoration bespoke |
| 07 Samen vooruit | Photo, h2, button | Good: media and text call to action |
| 08 Meer dan machines | h2 and two text columns | Good: text section |
| 09 Uw Bouwplaats | h2, button, decoration | Partial: call-to-action banner |
| 10 Footer | 6 link columns (36 link items), contact, newsletter iframe, social icons, legal links | Bespoke layout from generic parts |

At part level the fit is better: button, link item, nav link, social icon link, card and icon card cover most of the 73 repeated copies. Likely bespoke: the hero slider, the footer arrangement, the decorations of bands 05, 06 and 09, and anything shaped by the site's variable font `ZTypeVar`.

## 4. Checks (input for R6)

R6 (which metrics pass or fail) is postponed in the plan. These are the candidate checks. "API" means the check reads the Framer project through the Server API. "Preview" means Playwright (browser automation) measures the published branch preview with `scripts/framer/preview.mjs`; no Framer screenshot is taken. Thresholds marked "guess" need calibration on a real build first.

**Component checks**

| Check | Threshold | How |
| --- | --- | --- |
| No wrapper-only frames | 0 | API |
| No empty frames (no children, fill, image or border) | 0 | API |
| No ghost layers (hidden or zero size in every variant and at every width) | 0 | API plus preview at 1920, 1440, 810, 390 |
| Repeats are instances, not loose layers | 0 loose repeats | API plus E1 groups |
| Fill or Fit inside stacks (Framer's auto-layout frames) | 0 fixed sizes, except icons, fixed-ratio images and one max-width container per section | API |
| Text uses text styles | 100 %, except text with inline link runs (`TOKENGEN.md` line 32) | API |
| Colours use colour styles | 100 % (shadows excepted: R7b found they cannot link to a colour style) | API |
| Each content difference between copies is a component variable | All | API plus E1 |
| Nesting depth below the component root | 4 to 7 (guess; measure the baseline first) | API |
| Edit propagation: one change on the main component shows on every instance | All instances (card title colour on the three cards of section 03) | API change, preview confirm |
| Content stress: long text, one word, missing image on a test page | No overflow, no clipped text, equal card heights | Preview |

**Page checks**

| Check | Threshold | How |
| --- | --- | --- |
| Copies built as instances | At least 80 of 88 (73 repeated copies plus 15 `sig-002` buttons; about 90 %, arbitrary) | API plus E1 |
| Section height against its live slot | Within 4 px (existing `bp-page-check.mjs`) | Preview |
| Section order against the capture | Identical | API |
| No detached copies of an existing component | 0 | API plus run log |
| Total layers, instance contents counted once | Below 472, reported | API |
| Time, prompt to finished | Reported against 78 minutes | Run log |
| Breakpoints on the page | Exactly 1920, 1440, 810, 390 | API |
| No dark edge: section backgrounds span the full width at 1920 | No gap | Preview |

Two limits apply to every preview check. Live captures exist only at 1200, 810 and 390 (`Database/digest/nesting/zeppelin-cat/`), so 1440 and 1920 can be checked for overflow and the dark edge, not against the live page, until those widths are captured. And each check needs a publish of the branch preview, so checks are batched per publish.

## 5. Clean-build rules for the builder

1. **No layer without a job.** A frame stays only if it has its own fill, border, padding, link, layout, or at least two children at some width. Otherwise its child takes its place (124 of 461 nodes are wrappers). The builder keeps "spacers and text wrappers from the plan" today (`BUILDER.md` line 93).
2. **Nothing hidden at every width.** The builder skill turns links with an omitted anchor into hidden frames (`TOKENGEN.md` lines 42 and 66). These are never shown and should go.
3. **Layout first, variant second, hidden layer last** for differences between widths. Framer test 2 of the plan confirms that a hidden layer in the primary variant works where it is needed.
4. **Fill and Fit by default** inside stacks; fixed sizes only for icons, fixed-ratio images and one max-width container per section (the expert's first point).
5. **Values only from styles.** A value that fits no style is reported, not invented. The capture holds 26 text styles, 16 colours and 53 spacing values (`Database/digest/tokens/zeppelin-cat/1200/tokens.json`).
6. **Inside out.** Build the smallest component first, check it, then place it as an instance in its parent. Shared parts such as the button exist before band workers start.
7. **Never a loose copy of an existing component.** A repeat is an instance. Detaching is allowed only to start a new, named component.
8. **Expose, do not override.** What differs per copy is a component variable; what a parent needs from an inner component (button label, link) is passed up as the parent's variable (Framer "event variables", https://www.framer.com/help/articles/using-event-variables/).
9. **Role names on layers, capture ids in a map file.** Untested: the breakpoint scripts find layers by the id in the name today, so they need a change first.
10. **Gate each level.** A component is used in a parent only after its own checks pass.

## 6. Open risks

- **Links per instance.** A Framer link variable cannot hold a default, so the builder sets literal links (`TOKENGEN.md` line 36). Per-instance links on copied Basis components are not tested yet. R7b found that links to Basis pages are dropped on copy.
- **One site.** E1 and the rules come from one capture. Milestone 8 (second site) tests whether they hold.
- **API version.** Alpha calls (`addVariant`, `addVariables`, `addBreakpoint`; "alpha" means an early API that may change) can break between runs. Record the `framer-api` version in every result file.
- **Fidelity of matched parts.** A Basis part carries Basis spacing and a different font, so line breaks and heights shift. The plan's rule "accuracy always wins" means each part is adjusted until the 4 px check passes.

## 7. Later ideas still open

These came from the creative options note and are not in the plan yet.

- **Component test bench.** One test page per component with real, long, short and missing content, measured at every width. Finds faults on one card instead of on the page.
- **Sections shared across pages.** Header and footer (15 and 199 layers at baseline) built once for all pages. Needs a multi-page capture; the plan has one page per site for now.
- **Pattern bank across clients.** Components already built for earlier Concrete sites become the matching source next to Basis. Needs a second site.

## Replaced by plan v2

| 2026-12-02 content | Replaced by |
| --- | --- |
| Design-system kits (Tailwind, shadcn/ui, Flowbite) and an own master library | Basis as the only starting kit (Decisions) |
| Rules R1 to R4 of proposal v1 (what a component is, variant or new component, organism or section) | Research files r1 and r4-r8 in [../research/](../research/) |
| Library install, linked or local copies, spikes K1 to K4 | R7 and R7b copy tests |
| Width variants, CMS-first and nested-instance spikes | Framer tests 1 to 7 of the plan |
| Test order L1 to L4 (Fill, wrappers, breakpoints, CMS) | Milestones 5 to 7 |
| Designer approval of the component list | Decision "Human approval: none" |
