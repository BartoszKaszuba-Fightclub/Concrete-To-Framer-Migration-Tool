# R3: Assigning semantic roles to measured colours

Research date: 2026-12-08. Status: web research, sources read on that date.

## Question

How should a measured colour be assigned a semantic role (the Basis colour style it fills) automatically and repeatably? Sub-questions: which signals decide the role (the CSS property the colour appears on, frequency, element type, contrast against its background, lightness rank); how a colour used in several roles is handled; how the pipeline behaves when there are more colours than slots, and for brand colours without a Basis role; whether primitive tokens (raw values) and semantic tokens (values named by purpose) should be kept as two tiers; and which naming conventions apply.

Target slots (Basis, 25 colour styles): Text/ (Primary, Secondary, Tertiary, Inverse), Surface/ (Primary, Secondary, Tertiary, Elevated), Border/ (Default, Strong), Neutral/ (a numbered scale such as 500), Accent/ (Focus, Info, Success, Warning, Error). Decisions already made: measured values overwrite the Basis styles' values, unused colours are deleted, and the result must match the source exactly.

## Answer in short

No source describes a validated algorithm that infers roles from a live site. Commercial extractors group colours by the CSS property they sit on and use instance counts as a proxy, and the one vendor that mentions role assignment relies on an AI step without published rules [8][9]. Established design systems all name colours by role and by property (text, background, border) rather than by hue, and they pair each surface with a text colour that meets contrast thresholds [4][5][6][7]. A deterministic rule set is therefore proposed: the CSS property decides the folder (text colour to Text/, background to Surface/, border to Border/), a rank within that folder decides the slot (frequency, then lightness or contrast), and saturated colours that fit no neutral slot go to Accent/ or, if they have no Basis role, to an added style in the nearest folder. Exactness is protected by a two-tier structure: every measured value is kept as a primitive (a raw, role-free value), and the role styles only point at it, so a colour used in several roles keeps one value and several names [1][2][3].

## Common trends [n]

1. Two or three tiers are standard. Raw values (global or primitive tokens) are separated from purposeful names (semantic, alias or decision tokens), and a third tier scopes a value to one component [2][3][4]. Aliasing (one token pointing at another) lets one value carry several names [1][3].
2. Names state purpose, not appearance. Value-based names such as a grey number are reserved for the raw tier [2][7]. Atlassian advises choosing tokens by meaning rather than by specific value [6].
3. The first split in a colour name is the property it paints: Primer uses fgColor, bgColor and borderColor [4]; Atlassian uses color.text, color.background and color.border [6]; Carbon groups by background, layer, field, border and text [5]. This matches the property-first rule proposed below.
4. Emphasis ladders are small and ordered. Primer uses default, muted and emphasis [4]; Carbon uses primary, secondary and placeholder for text, and subtle and strong for borders [5]; Material separates a visible outline from a lower-emphasis outline variant [7]. Basis follows the same pattern (Text Primary to Tertiary, Border Default and Strong).
5. Colour roles come in pairs with contrast guarantees. Material pairs a container with an on-container colour whose tones give accessible contrast [7]. WCAG (the W3C accessibility guidelines) sets 4.5:1 for normal text, 3:1 for large text [11], and 3:1 for the visual cues that identify controls, which covers borders when no other cue exists [10]. Carbon states the same 3:1 target for its strong border [5].
6. Surfaces are neutral and most numerous, accents are few. Material describes surface colours as neutral and as the majority of a UI's colour, with accents used sparingly [7]. Carbon stacks surfaces as numbered layers [5].
7. Variable names are the strongest role signal when they exist. Extractors surface CSS custom property names (such as a variable named for a primary text colour) because they reveal intended roles [8].
8. Frequency is used as a proxy for importance when no names exist, and the vendors state that this is inference, not confirmation [8].
9. Machine-readable token files use a nested structure with references. The W3C Design Tokens Community Group (DTCG) format uses `$type`, `$value` and curly-brace aliases [1]; Style Dictionary uses nested objects with `value` and a category/type/item hierarchy [12].

## Disagreements

- **Tier count.** Spectrum treats alias as a token type layered between global and component values, with several alias layers allowed [3]. Curtis lists generic, purposeful, component-local and theme tiers, and says a component-local token can be promoted once three or more components need it [2]. Primer stops at foundational and pattern tokens [4]. Secondary guides found in search suggest small systems may collapse to two tiers (not read in full, so not cited as a source).
- **Layout of names.** Spectrum reads from broad meaning to specific context (accent, content, colour, state) [3]; Atlassian uses foundation, property, modifier [6]; Curtis uses namespace, object, base, modifier [2]; Primer puts the property first [4]. For a fixed kit such as Basis the folder structure already decides this.
- **Role by intent or by position.** Carbon names surfaces by nesting depth (layer 01, 02, 03) [5]; Material names them by container elevation and emphasis [7]; Basis names them Primary, Secondary, Tertiary, Elevated. Ranking by position is easy to automate; naming by intent is not.
- **Inference from names or values.** The DTCG specification says tools should not infer a token's purpose from its group, and must not guess a token's type from its value [1]. Extraction tools do the opposite out of necessity, inferring role from property and count [8]. For this pipeline the DTCG rule is read as applying to token files, while an extraction step may infer from measurements, as long as the inference is recorded as such.
- **Automatic against manual.** A vendor guide describes AI-generated role names without stated method [9]; others leave role assignment to the user (search result, not verified by reading). No source offers an evaluation of accuracy. Role inference is an open problem, so the rules below are a proposal to be tested, not an established method.
- **Static against rendered analysis.** Static analysers read stylesheets and report totals [13]; a rendered-DOM approach reads computed styles per element [9]. Only the rendered approach can report where a colour is used, which this pipeline needs.

## Proposed assignment rules for the pipeline

Terms: a "usage" is one measured occurrence of a colour on one element and one property. "Lightness" is relative luminance (the perceived brightness figure used in WCAG contrast formulas). "Chroma" is colourfulness; a colour with chroma near zero is neutral (a grey, a black or a white). Rules run in order; the first rule that fires decides, and every decision is written to the token map with the rule number.

**Step 0: normalise.**
0.1 Merge colours whose RGBA values are identical after the capture's rounding. Do not merge near-matches, because the result must match the source exactly. Near-duplicates are kept as separate primitives and only flagged in the report.
0.2 Keep alpha as part of the colour (rgba 0,0,0,0.65 and 0,0,0,1 are two colours).

**Step 1: tier.** Every measured colour becomes a primitive token named by value (existing pattern: `color/rgba-133-133-133-1`). Role styles are created as references to primitives. Where Framer styles cannot reference other styles, the role style holds the measured value and the token map records the primitive name, so the two-tier link stays checkable.

**Step 2: sort usages into folders by CSS property** (applied per usage, not per colour).
2.1 Text colour, and fill of SVG icons inside text containers: candidate for Text/.
2.2 Background colour of an element that contains content, and SVG fill of large shapes (area above a set threshold, for example 24 by 24 px): candidate for Surface/.
2.3 Border colour, outline colour, divider lines: candidate for Border/.
2.4 Box-shadow colour: no Basis folder. Shadow colours stay with the shadow style; they take a role only if the identical value is also used by rule 2.1 to 2.3.
2.5 A colour with several usages gets its folder from the largest share of usages. Remaining usages become secondary references (see tie-breaks).

**Step 3: accents before ranks.**
3.1 A colour with chroma above a threshold (for example above 0.04 in OKLCH, a perceptual colour model) is an accent candidate; a colour at or below it is a neutral candidate.
3.2 A neutral-or-accent colour on a text usage whose background is a saturated fill (button text on a brand colour) is a candidate for Text/Inverse.
3.3 Accent candidates map by hue to Accent/ when the colour appears on a state-bearing element or has a clear state hue: red to Error, green to Success, amber to Warning, blue to Info. Hue ranges are fixed in the script. Accent/Focus takes the colour of a measured focus outline or `:focus-visible` style when the capture has one; otherwise it is left unfilled.
3.4 A saturated colour that fits none of the state hues (a brand colour) is a brand accent. Brand accents follow the overflow rule 6.

**Step 4: rank neutrals within the folder.**
4.1 Text/. Compute contrast of each text colour against the surface it is drawn on. Order candidates by usage count weighted by text area (characters times font size). The highest weight is Text/Primary. Of the remaining, the lower the contrast, the lower the slot: Secondary, then Tertiary. Text/Inverse is filled by rule 3.2, or else by the text colour with the lowest lightness-contrast against the page surface that sits on a dark surface.
4.2 Surface/. Weight by painted area (element width times height, summed). The largest-area colour is Surface/Primary. Next by area: Secondary, then Tertiary. Elevated is the surface colour on elements that also carry a shadow (rule 2.4) or are positioned as overlays; if none exist, it stays unfilled and is deleted.
4.3 Border/. The most frequent border colour is Border/Default. A border colour with at least 3:1 contrast against its adjacent surface and a lower frequency than Default is Border/Strong [10]. If only one border colour exists, Default is filled and Strong is deleted.
4.4 Neutral/. Neutrals that were not placed by 4.1 to 4.3 (greys used on icons, disabled states, one-off fills) go to Neutral/ and are numbered by lightness rank on the existing scale, from light to dark (for example 100 to 900). The slot number is the nearest existing Basis step by lightness; when two colours compete for one step, the next free step is used.

**Step 5: tie-breaks, in order.**
5.1 More usages wins.
5.2 Equal usages: larger painted or text area wins.
5.3 Equal area: higher contrast against the adjacent surface wins for Text/ and Border/; lower lightness wins for Surface/.
5.4 Still equal: lower hex value (sorted as a string) wins, so repeated runs give the same result.
5.5 A colour that qualifies for two folders (a grey used as text and as a border) is assigned to the folder with the larger usage share and keeps a second reference to the other. It is not duplicated as a second primitive.

**Step 6: overflow and brand colours.**
6.1 If candidates in a folder exceed the Basis slots, extra colours are added as new styles in the same folder with the next ordinal name (for example Text/Quaternary, Surface/Quaternary, Border/Subtle), so folder structure is preserved and nothing is merged away.
6.2 Brand accents with no Basis role are added to Accent/ with a name from the rank by usage (Accent/Brand, Accent/Brand 2) and are never folded into Info or similar, because that changes meaning.
6.3 Colours used once or twice on one element and not covered above stay as primitives with no role style, unless they are visible in the page content (then they get a Neutral/ or Accent/ style so a designer can apply them). This keeps the source exact while avoiding folder bloat.
6.4 Slots with no candidate are deleted, matching the decision that unused colours are removed.

**Step 7: naming.**
7.1 Role styles keep Basis names unchanged, because the plan keeps role names and overwrites values.
7.2 New styles follow the folder/word pattern of Basis (Title Case folder, Title Case item), with no hue words and no hex values [2][4][7].
7.3 Primitives keep the value-based `color/rgba-r-g-b-a` names.
7.4 If a DTCG export is added later, `$type: color` and curly-brace aliases from role to primitive map straight onto this structure [1].

**Checks after assignment.**
C1 Every measured colour is either a role style or a primitive in the token map.
C2 Every text role has at least 4.5:1 (or 3:1 for large text) against its recorded background, or the source value is kept and the shortfall is reported, since the source is the authority [11].
C3 Re-running on the same capture produces an identical map.

## What the capture must record to apply them

Compared with `Database/digest/tokens/zeppelin-cat/1200/tokens.json` (keys: schemaVersion, source, colours, textStyles, spacing, borders, radii, shadows):

| Needed by | Needed fact | Present in tokens.json today |
|---|---|---|
| Rules 2.x | Per colour, usages by property (text, background, border, outline, shadow, SVG fill) with counts | No. `colours` holds only name and light value. Partial indirect evidence: `textStyles[].colorStyle` (text), `borders[].sides[].colorStyle` (border). Background and SVG fill are not recorded; `shadows` stores the colour only inside a CSS string. |
| 4.1, 4.2 | Area weights: characters times font size for text, element width times height for backgrounds | No |
| 4.1, C2 | The background colour each text colour sits on (effective background after layering) | No |
| 3.2 | Whether the background behind text is a saturated fill | No (derivable once the pair above exists) |
| 3.3 | Element type or state (link, button, input, alert, focus) and the pseudo-class when measured (hover, focus-visible) | No |
| 4.3 | Adjacent surface for each border | No |
| 4.2 Elevated | Whether the element carries a shadow or overlay positioning | Shadows exist as a list but are not linked to colours or elements |
| 2.2 | Element size for SVG fills | No |
| Step 0 | Alpha and the composited colour on its background | Alpha is in the name; compositing not recorded |
| Naming signal | CSS custom property names (such as a variable with "primary" in its name) feeding each colour, when the source defines them [8] | No |
| Step 6.3 | Visibility (in viewport, hidden, one-off) | No |
| Repeatability | Rule-version and the rule number that decided each role, written to `token-map.md` | No (not part of capture; produced by TOKENGEN) |

Suggested shape: add a `usages` array to each `colours` item, for example `{property, count, area, onBackground, elementType, state, bpMin}`, plus `cssVariables: []`. Colours inside `borders` and `shadows` should carry `colorStyle` references the same way `textStyles` do.

## Sources

Accessed 2026-12-08 for all entries. "No date shown" means the fetched page displayed no publication or update date.

1. Design Tokens Community Group (W3C Community Group), "Design Tokens Format Module 2025.10", W3C, 28 October 2025. https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/ . Supports: alias references, `$type` color, groups, extensions, and the rule that tools should not infer purpose from groups or type from values. Only the first 100,000 characters of the page were read.
2. Nathan Curtis, "Naming Tokens in Design Systems", EightShapes (Substack), 15 October 2020. https://nathanacurtis.substack.com/p/naming-tokens-in-design-systems-9e86c7444676 . Supports: generic, purposeful and component-local tiers; naming by purpose; promotion threshold; name levels.
3. Adobe, "Design tokens", Spectrum design system, Adobe. No date shown. https://spectrum.adobe.com/page/design-tokens . Supports: global, alias and component tokens; example chain from a blue value to an accent content colour.
4. GitHub, "Color", Primer Primitives, GitHub. No date shown. https://primer.style/product/primitives/color . Supports: property-first names (fgColor, bgColor, borderColor), default/muted/emphasis ladder, foundational versus pattern tokens.
5. IBM, "Color tokens", Carbon Design System, IBM. No date shown. https://carbondesignsystem.com/elements/color/tokens/ . Supports: role grouping by UI element, layer stacking, border subtle and strong, 3:1 target for strong border.
6. Atlassian, "Design tokens", Atlassian Design System, Atlassian. No date shown. https://atlassian.design/foundations/tokens/design-tokens . Supports: foundation/property/modifier naming and meaning-based token choice.
7. Google, "Android color for mobile design", Android Developers, Google. No date shown. https://developer.android.com/design/ui/mobile/guides/styles/color . Supports: Material 3 roles (accent, semantic, surface), five key colours, container and on-container contrast pairing, roles named by use not hue, limits on adding semantic colours. Material outline and outline-variant roles come from a search summary and were not read on the page.
8. CSS Peeper, "How to Extract a Color Palette from Any Website", CSS Peeper, 30 March 2026. https://csspeeper.com/blog/extract-color-palette-from-website . Supports: grouping by typography, background, border, shadow and foreground; instance counts and variable names as role signals; vendor page, claims unverified.
9. Pluck Team, "How to Extract Design Tokens (Colors, Fonts, Spacing) from Any Website", Pluck, 11 May 2026. https://www.pluck.so/blog/extract-design-tokens-from-website . Supports: rendered-DOM computed-style capture, AI-generated role names without stated method; vendor page.
10. W3C WAI, "Understanding SC 1.4.11: Non-text Contrast", WCAG 2.2 Understanding documents, W3C, updated 16 November 2026. https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html . Supports: 3:1 for control-identifying cues, borders and focus indicators.
11. W3C WAI, "Understanding SC 1.4.3: Contrast (Minimum)", WCAG 2.2 Understanding documents, W3C, updated 16 November 2026. https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html . Supports: 4.5:1 normal text, 3:1 large text.
12. Amazon Style Dictionary maintainers, "Tokens", Style Dictionary documentation. No date shown. https://styledictionary.com/info/tokens/ . Supports: nested token files, category/type/item hierarchy, curly-brace references. Publisher attribution is taken from the project name and was not stated on the fetched text.
13. Project Wallace, home page, Project Wallace. No date shown. https://www.projectwallace.com/ . Supports: extracts and groups every colour, font size, shadow and spacing value; the page does not say whether colours are classified by property.

Not read and therefore not cited as evidence: the Material 3 roles page (m3.material.io returned only a title), the Material Color Utilities README (no role-to-tone detail), and secondary search summaries of tier counts.
