# Custom fonts: using the site's real fonts in the Framer rebuild

Research date: 2026-12-10. Status: live-site probe plus Framer documentation, sources read on that date. No Framer project was changed.

## Question

The Framer rebuild of https://www.zeppelin-cat.nl/nl must use the site's own fonts, ZTypeVar and ZType-Cn. The kit currently replaces them with Barlow and Barlow Condensed through `FONT_MAP` [17]. Sub-questions: which fonts the page loads and from where, with licence text; how a font file gets into a Framer project and how a text style (a `TextStylePresetNode`, the named, reusable typography setting) points at it; whether variable fonts work; and how a script or a small runner agent (Haiku) can add a missing font, with a fallback when it cannot.

## Answer in short

No documented Framer API uploads a font file. The `exec` API offers only `api.fonts.get`, `api.fonts.list` and `api.fonts.remove` [6]. The plugin and Server API say custom fonts are not available to plugins [15]. Upload happens only in the Framer interface: the font picker's Custom tab for one project, or Workspace (Team) Settings for every project in the workspace [10][12]. Once uploaded, a font appears in `<custom-fonts>` and in `api.fonts.list()`, and a text style uses it through the plain attributes `fontName`, `fontWeight` and `fontStyle` [6][7][16]. The kit change is therefore a font gate rather than an automatic upload. A Playwright step lists the fonts, a person uploads them once per workspace, a read-only `exec` program checks what Framer reports, and `token-map.mjs` uses the real family when Framer has it and Barlow otherwise, flagging every substitution in the report.

Two findings change what "the real font" means here. First, ZTypeVar is not a variable font. Its file has no `fvar` table (the OpenType table that defines variation axes), it is one static Regular face, and the browser draws every bold use of it as synthetic bold (a smeared regular, made by the browser) [2][3]. Second, each ZType-Cn weight is a separate file with its own family name inside the file (`ZType-Cn`, `ZType-CnBold`, `ZType-CnBlack`), so Framer may list them as three families rather than one family with three weights [3][14]. Licensing needs the author's attention. Every ZType file states that it is the property of Zeppelin GmbH and "may not copy or distribute" without a licence agreement [3].

## 1. Fonts on the live page

Method: Playwright (a scripted Chromium browser) opened the page at 1440 x 900, dismissed the consent banner with `dismissConsentInPage` from `page-lib.mjs`, scrolled with `settleInPage`, then read every `@font-face` rule (the CSS rule that declares a downloadable font) from `document.styleSheets`, the loaded faces from `document.fonts`, the computed font of every element with own text, and every font file response [3]. The name and OS/2 tables (the font's built-in naming and licensing metadata) of the downloaded WOFF2 files were read with fontTools (a Python font library) [3]. Font files were kept in a temporary folder outside the repository. The probe scripts are in `.scratch/fonts/probe/`.

### 1.1 Faces the page uses

| Source family | Used weights (elements) | Face that renders it | File (woff2, self-hosted) | Real or synthetic |
|---|---|---|---|---|
| ZTypeVar | 400 (671), 700 (22), 758 (12), 900 (9), 600 (8) | ZTypeVar Regular, the only upright face | `ZTypeVar-DjbwO2w_.woff2` | 400 real; 600 to 900 synthetic bold [3] |
| ZTypeVar italic | loaded, no visible element found | ZTypeVar Italic | `ZTypeVar-Italic-C5HKhYSW.woff2` | real [3] |
| ZType-Cn | 758 (72), 700 (17), 400 (7), 668 (5) | 400: Cn; 668 and 700: CnBold; 758: CnBlack | `ZType-Cn-C-usESYe.woff2`, `ZType-CnBold-u7D74nuG.woff2`, `ZType-CnBlack-BHOjU192.woff2` | real static faces [3] |
| Univers Condensed | 700 (4, finance calculator result values) | Univers Condensed Bold | `universcondensed_bold-Ew1vv2A2.ttf` (TrueType only) | real [3] |

Counts are elements with own text at 1440 px. Weight 668 and 758 are computed values that CSS font matching (the browser rule that picks the nearest declared weight) rounds up to the next declared face, 700 and 800. The network log confirms that exactly these three ZType-Cn files and the two ZTypeVar files were fetched [3]. The kit's token map holds the same pairs: ZTypeVar 400, 600, 700 and 758, and ZType-Cn 400, 668, 700 and 758 [17].

The ZTypeVar rule in `default.css` declares `font-weight:100 200 300 400 500 600 700 800 900` [1]. The descriptor accepts one or two values, so Chromium drops the invalid list and treats the face as weight 400 only (the CSSOM read-back shows no weight) [3]. A canvas ink test confirms the result. At 40 px, ZTypeVar drew the same 5,574 ink units at 400 and with `font-synthesis: none` at every weight, and 6,058 units (+8.7 %) at 600 to 900 with synthesis on. ZType-Cn grew in steps (4,662 at 400, 6,678 at 700, 8,649 at 900) with or without synthesis, because real files exist [3].

### 1.2 Declared but not used on this page

| Family | Source | Notes |
|---|---|---|
| ZType (static, 300 to 900, normal and italic) | self-hosted, `default.css` [1] | A real Bold exists (`ZType-Bold-CzBMzfsI.woff2`) but a different file and family from ZTypeVar [3] |
| ZType-Cn 300, 600, 900 and italics | self-hosted [1] | not requested by the page [3] |
| Oxygen 300/400/700, Univers Condensed 500 | self-hosted, TrueType only [1] | not used [3] |
| Anton 400 | third-party, Google Fonts (`fonts.googleapis.com/css2?family=Anton`) [4] | declared, not used [3] |
| Font Awesome 6 Pro, Sharp, Brands | third-party kit (`kit.fontawesome.com`, files on `ka-p.fontawesome.com`) [5] | icon font; the kit already turns icons into vectors |
| Roboto | third-party, `fonts.gstatic.com` | fetched by an embedded widget, not by page text [3] |
| swiper-icons | `data:` URI inside the Swiper stylesheet | slider arrows |
| sans-serif (generic) | system | the Cookiebot banner (the consent dialog) only [3] |

### 1.3 Variable axes and licence metadata

None of the ZType files has an `fvar` or `STAT` table, so none has variation axes [3]. All are static TrueType-outline WOFF2 files, version 1.00, vendor ID `MONO` [3].

| Field (name ID) | ZTypeVar, ZType-Cn, CnBold, CnBlack, ZType-Bold |
|---|---|
| 0 Copyright | "Copyright © 2025 Zeppelin GmbH. All rights reserved." |
| 1 Family | `ZTypeVar`, `ZType-Cn`, `ZType-CnBold`, `ZType-CnBlack`, `ZType-Bold` (a different family per file) |
| 2 Subfamily | Regular, Regular, Bold, Regular (CnBlack is labelled Regular with weight class 900) |
| 7 Trademark | "The font name ZType is a trademark of the customer Zeppelin GmbH." |
| 8 and 9 Maker | Monotype Imaging Inc., Monotype Design Studio |
| 13 Licence | property of Zeppelin GmbH, use covered by a licence agreement, "You may not copy or distribute this software" |
| 14 Licence URL | https://www.zeppelin.com/de/en/ |
| 16 Typographic family | absent |
| OS/2 fsType | 0 (installable embedding, the least restrictive value [19]) |

Name ID 16 (the typographic family that groups weights under one name) is absent, so the family name in each file differs per weight [3][19]. Univers Condensed Bold reads "Copyright (c) 1992-95 ElseWare", trademark of Haas, and fsType 14. That value sets bits 1 to 3 together, which the current specification forbids. Older tables let applications assume the least restrictive of the set bits, and bit 1 alone means restricted-licence embedding [3][19]. No licence comment was found in `default.css` (searched for licen, copyright and the font names) [1].

## 2. Framer side

### 2.1 What the APIs offer

| Surface | Font calls | Upload |
|---|---|---|
| MCP `exec` program (`api`) | `api.fonts.get(name)` returns `FontDefinition \| null`: `name`, `weights`, `styles`, `category`, `variationAxes[] {tag, minValue, maxValue, defaultValue, name}`, `openTypeFeatures`. `api.fonts.list()` returns all loaded definitions. `api.fonts.remove(name)` deletes a workspace font [6] | none documented [6] |
| MCP `create_upload_url` | PUT a local file, then pass the returned `url` to `api.tree.assetReference` [9]. `assetReference` makes an asset reference for images and data URLs [8] | the result is an asset, not a font; no font attribute accepts an asset reference [7][8] |
| Plugin and Server API (`framer-api` 5.1.0) | `framer.getFont(family, {weight, style})`, `framer.getFonts()`, `framer.createTextStyle({ font })`, class `Font {selector, family, weight, style, url}` | "Custom fonts are not available to plugins." `uploadFile` and `uploadFiles` create file assets only [15] |
| Framer agent prompt (CLI skill) | context tags `<project-fonts>` and `<custom-fonts>`, query `{"type":"font-search","name":"<font>"}` searching "Google Fonts, Fontshare, open-source fonts, and user-uploaded custom project fonts" [16] | none |
| Framer interface | font picker, Custom tab, Upload Fonts [10][11]; Workspace (Team) Settings, then refresh open projects [12] | yes, by hand |

The `api.fonts.remove` description states that `<custom-fonts>` and `list()` include both workspace fonts and fonts uploaded to one project only [6]. An earlier kit test found no upload method in the docs and read `api.fonts.get("Inter")` back with weights 100 to 900 [18]. An open project lists its uploaded fonts in `<custom-fonts>`, for example `["Nohemi", "MNKY Maurice", …]` in another project of the same account [16].

### 2.2 How a text style references a font

A `TextStylePresetNode` takes `fontName` (string, the family name as Framer lists it), `fontWeight` (number), `fontStyle` (string), `fontVariationAxes` (`{ [tag]: number }`) and `openTypeFontFeatures`, plus `fontSize`, `lineHeight`, `letterSpacing`, `textTransform`, `tag` and the responsive `breakpoint` slots [7]. The kit already writes `fontName: s.font, fontWeight: s.weight` in `01-styles` [17]. A custom font therefore needs no new attribute, only the right family name and a weight Framer lists for it. Framer's agent rules say: "Pair `fontName` with valid `fontWeight`/`fontStyle` values"; use `wght` in `fontVariationAxes` when the font has that axis; and "If the font does not support the requested weight … then do nothing" [16]. The documentation does not say whether Framer draws synthetic bold for a missing weight. The Framer agent rules point to a plain 400 instead of the browser's faux bold.

### 2.3 Variable fonts and formats

Framer supports variable fonts since 6 November 2024. Its font picker has a Variable filter covering "all web and custom fonts with Variable Font support", and the axes show in the property panel [13]. The November 2025 update groups custom fonts "by family, instead of font file" and mentions "better variable property support" [14]. Framer accepts WOFF and WOFF2 and advises WOFF2 [10][12]. The licence article advises against OTF and TTF for the web [12]. Framer asks for a webfont licence, not a desktop licence, and tells users to check their licence before upload [10][12]. None of the sources states how the family grouping is derived (file name, name ID 1 or name ID 16). This matters for ZType-Cn, whose files carry different name ID 1 values and no ID 16 [3].

## 3. Proposed kit change

### 3.1 Steps

| Step | Who | Where it plugs in | What it does |
|---|---|---|---|
| F0 `font-capture.mjs` | coordinator, Playwright, no Framer | step 0, beside `nav-capture.mjs` | Reads `@font-face` rules, `document.fonts` and computed fonts as in the probe [3]; downloads only the used WOFF2 files to a gitignored folder; reads name IDs 0, 1, 2, 4, 6, 7, 13, 14, 16, OS/2 weight class and fsType, and `fvar` axes with a font parser (fontkit in Node, or fontTools); writes `Database/atomic/<site>/fonts.json` with, per source family and weight: file URL, self-hosted or third-party, real or synthetic, internal family and full name, axes, licence fields, and `needsUpload` for every self-hosted family that `api.fonts.get` will not find by name |
| F1 upload | a person, once per workspace | before the runner starts | Uploads the WOFF2 files in `needsUpload` in Workspace Settings (shared by every project) or in the project's font picker, Custom tab [10][12]; confirms the licence first |
| F2 `00-fonts.js` | Haiku runner, `exec`, read-only | first program, before `01-styles` | `const L = await api.fonts.list(); return want.map(w => ({ source: w, hits: L.filter(f => re(w).test(f.name)).map(f => ({ name: f.name, weights: f.weights, styles: f.styles, axes: f.variationAxes })) }))`, with `want` and the name patterns taken from `fonts.json` (for example `/^ZType[- ]?Cn/i` for all three Cn files); the runner saves the result to `Database/atomic/<site>/framer-fonts.json` with `extract-exec-result.mjs` |
| F3 resolver | `token-map.mjs` | where `mapFont` and `mapWeight` are called | For each source family and weight, pick the Framer family whose listed weights include the rendered face's weight class (CnBlack is weight 900 in its file, even though CSS calls it 800); status `real` when found, `fallback` (today's `FONT_MAP`) when not; `fonts` block in `token-map.json` records source, Framer family, weight, status and reason |
| F4 `01-styles` | unchanged | — | Already writes `fontName` and `fontWeight` from the token map [17] |
| F5 check | `17-verify` and the run report | end of run | Reads every `TextStylePresetNode`'s `fontName` and `fontWeight` and compares with `token-map.json`; lists substitutions |

The F2 to F3 order means the token map is computed after the Framer read. `token-map.mjs` therefore runs again after `00-fonts.js`. Alternatively, `01-styles` can carry both names and choose at run time with `api.fonts.get`. The second option keeps one program run but moves logic into the Framer program, which the runbook keeps fixed ("Do not edit a program") [17].

### 3.2 Fallback and how the report flags it

When F2 finds no match, the style keeps its name, takes the `FONT_MAP` fallback (Barlow for ZTypeVar, Barlow Condensed for ZType-Cn) and is written as today. The run report and `token-map.md` gain a "Font substitutions" table with these columns: source family and weight, Framer family used, status (`fallback: not uploaded`, `fallback: weight missing`, `source synthetic bold`), affected text styles and node count. The exactness check then marks text widths and line breaks for those styles as not comparable, instead of counting them as layout errors, because a different font changes text width.

ZTypeVar at 600 to 900 needs its own status even after upload. The site draws these as synthetic bold from a 400 file: 51 elements at 1440 px [3], 26 nodes in the token map's styles [17]. Framer, per its agent rules, keeps 400 when a weight is missing [16]. Three options are open to the author: accept regular weight (exact file, lighter look); map those styles to the static ZType family, which has real 600 to 900 files (heavier and different glyph shapes than the site shows) [1][3]; or keep Barlow for those styles only. The report should name the option taken.

### 3.3 Other routes considered

- Upload through `create_upload_url` and `assetReference`: makes an asset, and no font attribute accepts one [7][8][9]. Not tested, because no Framer write was allowed.
- A code component or custom code with its own `@font-face`: possible in principle, but text styles take only a family from the font catalogue [7]. Hosting the files through a code path also copies the licensed files to another host without the gate's licence check.
- Driving the Framer interface with a computer-use agent: the upload is a file dialog in the font picker or Workspace Settings [10][12]. This works only with the user present, so it is not suitable for an unattended Haiku runner.

### 3.4 Points for the author

- Licence. The ZType files are the property of Zeppelin GmbH and forbid copying or distribution without a licence agreement [3]. Framer asks for a webfont licence [12]. Files taken from the live site should be uploaded only after the client confirms that its Monotype or Zeppelin licence covers hosting on Framer. The cleaner path is for the client to supply the WOFF2 files. The user's rule "real fonts always win" decides the target. The licence decides whether the files may be uploaded at all.
- Univers Condensed (finance calculator values) is a third commercial family with a contradictory fsType value [3][19]. It is not in the current token map [17].
- `.scratch/` is not in `.gitignore` (checked with `git check-ignore`), so F0 should download fonts to an ignored path, or `.scratch/` should be added to `.gitignore` before any font file lands there.
- Framer's family name for ZType-Cn after upload is unknown until one upload is done. F2 matches by pattern so the resolver does not depend on it.

## Sources

Accessed 2026-12-10 for all entries.

1. Zeppelin Cat, theme stylesheet `default.css`. https://www.zeppelin-cat.nl/packages/enorm_blackbox/themes/enorm/css/skins/default.css . Supports: every self-hosted `@font-face` rule, file names, the invalid ZTypeVar weight list, absence of licence comments.
2. Zeppelin Cat, font files under https://www.zeppelin-cat.nl/packages/enorm_blackbox/themes/enorm/dist/fonts/ (`ZTypeVar-DjbwO2w_.woff2`, `ZTypeVar-Italic-C5HKhYSW.woff2`, `ZType-Cn-C-usESYe.woff2`, `ZType-CnBold-u7D74nuG.woff2`, `ZType-CnBlack-BHOjU192.woff2`, `ZType-Bold-CzBMzfsI.woff2`, `universcondensed_bold-Ew1vv2A2.ttf`). Supports: file formats and sizes (about 30 to 34 kB each).
3. Probe run on https://www.zeppelin-cat.nl/nl, 2026-12-10, scripts and raw output in `.scratch/fonts/probe/` (`fonts.mjs`: faces, loaded fonts, computed fonts, network log, output `fonts-2026-12-10.json`; `synth.mjs`: canvas ink test; `where.mjs`: Univers and italic elements; `names.py`: name, OS/2 and fvar tables via fontTools). Supports: all of section 1.
4. Google Fonts, Anton stylesheet. https://fonts.googleapis.com/css2?family=Anton&display=swap . Supports: third-party Anton faces.
5. Font Awesome kit stylesheet. https://kit.fontawesome.com/408ef41c75.css . Supports: third-party icon font origin.
6. Framer MCP docs, `references/script/project-apis/part-1.md` (interfaces `Fonts`, `FontDefinition`), read with `read_docs` in scratch project sckmTWLLB030NfY4ViYR. Supports: `api.fonts.get`, `list`, `remove`, workspace versus project fonts, no upload call.
7. Framer MCP docs, `references/script/node-properties/part-1.md`. Supports: `fontName`, `fontWeight`, `fontStyle`, `fontVariationAxes`, `openTypeFontFeatures`, `textStylePreset`, `breakpoint` slots.
8. Framer MCP docs, `references/script/tree-api/part-1.md`. Supports: `tree.assetReference(url)` for asset URLs and image data URLs.
9. Framer MCP tool description of `create_upload_url`. Supports: PUT upload, result passed to `api.tree.assetReference`, 20 MB limit.
10. Framer, "Adding custom fonts", Framer Help. https://www.framer.com/help/articles/how-to-add-custom-fonts/ . Supports: Custom tab, Upload Fonts, WOFF2 advice, licence check.
11. Framer, "Adding custom fonts", Framer Learn. https://www.framer.com/learn/custom-fonts/ . Supports: same flow; no variable-font detail.
12. Framer, "How to choose the right font license for Framer", Framer Help. https://www.framer.com/help/articles/how-to-choose-the-right-font-license-for-framer/ . Supports: webfont licence, WOFF and WOFF2, Workspace or Team Settings upload, refresh open projects.
13. Framer, "Variable Fonts", Framer Updates, 6 November 2024. https://www.framer.com/updates/variable-fonts . Supports: variable font support for web and custom fonts, axes in the property panel.
14. Framer, "November Update 2025", Framer Updates. https://www.framer.com/updates/november-update-2025 . Supports: custom fonts grouped by family, variable property support.
15. Framer, "Working with Fonts", Framer Developers. https://www.framer.com/developers/fonts ; and `framer-api` 5.1.0 type definitions, `node_modules/framer-api/dist/index.d.ts` (`getFont`, `getFonts`, `Font`, `createTextStyle`, `uploadFile`). Supports: "Custom fonts are not available to plugins", plugin font and text-style calls.
16. Framer agent prompt generated by `@framer/agent`, `~/.claude/skills/framer/projects/B64kxxljgwceYGrBUPBt/prompt/how-projects-work.md` and `tools.md`, and `project-inventory.md` in the same folder. Supports: `<custom-fonts>`, `font-search`, weight and axis rules, example custom-font list.
17. This repository: `docs/atomic-reuse/scripts/capture-lib.mjs` line 70 (`FONT_MAP`, `mapFont`), `token-map.mjs` lines 100 and 112 (`font`, `fonts` note), `build-programs.mjs` line 400 (`fontName`, `fontWeight`), `Database/atomic/zeppelin-cat/token-map.json` (source weights), `docs/atomic-reuse/runbook.md` line 40.
18. Earlier kit test, `docs/component-tests/2026-12-01-framer-agent-capabilities/evidence/assets-inspection/findings.md` lines 30 to 32. Supports: `api.fonts.get("Inter")` result, no upload method found.
19. Microsoft, "OS/2 — OS/2 and Windows metrics table", OpenType 1.9.1 specification. https://learn.microsoft.com/en-us/typography/opentype/spec/os2#fstype . Supports: fsType values 0, 2, 4, 8, mutual exclusivity, least-restrictive reading for old tables. Name ID meanings follow the same specification's `name` table chapter (https://learn.microsoft.com/en-us/typography/opentype/spec/name), not fetched in this session.
