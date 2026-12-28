# Run 2026-12-10, default mode (zeppelin-cat)

Session 8S9OJ6 (scratch project, branch n1w3ai945). The 17 programs in `programs/` were run in name order with `exec`, each as the full text of its file. The programs were not published.

## Timing

| Item | Value |
|---|---|
| Start (wall clock) | 11:16:21 |
| End (wall clock) | 11:25:10 |
| Elapsed | 8 min 49 s (529 s) |
| Sum of `result.ms` (final run of each program) | 45 149 ms (45.1 s) |

## Results

| program | ms | check | expected | match | error |
|---|---|---|---|---|---|
| 01-styles | 606 | ff5c1989 | ff5c1989 | match | none |
| 02-button | 5912 | 606a813a | 606a813a | match | none |
| 03-cards | 2934 | 47c11400 | e58b12da | mismatch | none (see note 1) |
| 04-header | 2562 | b84cfeb2 | b84cfeb2 | match | none |
| 05-section-1 | 5152 | 82e7fa7b | 82e7fa7b | match | none |
| 06-section-2 | 2156 | 7fa358de | 7fa358de | match | none |
| 07-section-3 | 1488 | f912511f | f912511f | match | none |
| 08-section-4 | 1245 | 642728ca | 642728ca | match | none |
| 09-section-5 | 1171 | 4438331a | 4438331a | match | none |
| 10-section-6 | 869 | 3303bd86 | 3303bd86 | match | none |
| 11-footer | 1483 | 4dd0807a | 4dd0807a | match | none |
| 12-page | 1258 | eb94249d | eb94249d | match | none at top level; `tree.errors` holds one entry (see note 3) |
| 13-template | 940 | c5396cbf | c5396cbf | match | none |
| 14-cms | 495 | a4f50c4c | a4f50c4c | match | none |
| 15-cleanup | 15884 | 9febf380 | 9febf380 | match | none |
| 16-folders | 426 | cbb68757 | cbb68757 | match | none |
| 17-verify | 568 | c8768262 | c8768262 | match | none |

Fifteen of the 17 checks match `programs/index.json`. Program 03 does not (see note 1). No program returned a top-level `error`, so no program was retried for an error.

## Notes

1. **03-cards: check mismatch.** The program ran twice, following the runbook (re-read the file, run once more). Both runs returned check `47c11400` (first run 2370 ms, second run 2934 ms). The check is an FNV-1a hash of the parsed `DATA` object. A local hash of the file on disk (parsing its `DATA` line with Node, no Framer) gives `e58b12da`, the expected value. The text pasted as the `program` parameter therefore differed from the file in at least one character. Both runs produced the same hash, so the same difference was repeated. The position of the difference was not identified. The Card 009, Card 011, Card 012 and Card 016 components in the Framer project were built from the pasted text, not from the file on disk, so they may differ from the intended spec. The coordinator should rerun 03 from a verbatim copy before relying on those components.

2. **14-cms log line.** `Cards 016: instances in 2 parents, kept static`. The Cards 016 collection holds 4 items, but no Collection List replaces the static Card 016 instances in Section 4 (`replaced: 0`). The Cards 009 collection replaced 5 instances.

3. **12-page `tree.errors`.** The Desktop (1920) breakpoint of the page (node `WQLkyLRf1`) reports: layout-template-controlled properties (`layout`, `stack*`, `gap`, `padding*`, and others) cannot be applied to a page breakpoint that uses a layout template. The program still returned check `eb94249d` and completed. The breakpoint's stack properties were not applied.

4. **17-verify: template not assigned.** The verify output reports `template.assigned: false`. Program 13 returned `template: "YbwbS4pBJ"` and `page: "augiA20Il"`, and reported the assignment in its own run. The verify compares the page's `layoutTemplate` with the template id and that comparison returned false. The Framer state was not changed to correct this. The coordinator should check whether program 13's assignment was overwritten after it ran.

5. **15-cleanup.** Removed the external module `Primary Button` (with one Assets reference) and the modules `Arrow Left` and `Arrow Right`. No stale components were removed. `Circle Small` remains, as the runbook intends.

6. **Scope.** Only `exec` was used. No captures, generators, screenshots, or publishes were run. No files other than this report were written.

## 17-verify result (verbatim, parsed from the `exec` output)

```json
{
  "ms": 568,
  "check": "c8768262",
  "log": [],
  "components": {
    "Primary Button": { "variants": "M/M/L/L/Dark", "variables": 7, "layers": 26, "instances": 10 },
    "Card 009": { "variants": "Desktop/Tablet/Phone/Wide", "variables": 5, "layers": 33, "instances": 4 },
    "Card 011": { "variants": "Desktop/Tablet/Phone", "variables": 5, "layers": 25, "instances": 3 },
    "Card 012": { "variants": "Desktop/Tablet/Phone/Wide", "variables": 5, "layers": 41, "instances": 4 },
    "Card 016": { "variants": "Desktop/Tablet/Phone", "variables": 2, "layers": 22, "instances": 0 },
    "Header": { "variants": "Desktop/Tablet/Phone/Wide", "variables": 0, "layers": 205, "instances": 4 },
    "Section 1 Voorraadactie": { "variants": "Desktop/Tablet/Phone/Wide", "variables": 0, "layers": 113, "instances": 16 },
    "Section 2 Duurzame oplossingen voor": { "variants": "Desktop/Tablet/Phone/Wide", "variables": 0, "layers": 65, "instances": 12 },
    "Section 3 Meer inzicht meer": { "variants": "Desktop/Tablet/Phone/Wide", "variables": 0, "layers": 81, "instances": 4 },
    "Section 4 Wat vraagt uw": { "variants": "Desktop/Tablet/Phone/Wide", "variables": 0, "layers": 77, "instances": 16 },
    "Section 5 Samen vooruit Kom": { "variants": "Desktop/Tablet/Phone/Wide", "variables": 0, "layers": 109, "instances": 4 },
    "Section 6 Uw Bouwplaats onze": { "variants": "Desktop/Tablet/Phone/Wide", "variables": 0, "layers": 53, "instances": 4 },
    "Footer": { "variants": "Desktop/Tablet/Phone/Wide", "variables": 0, "layers": 981, "instances": 4 }
  },
  "colourStyles": "16/16",
  "textStyles": "19/19",
  "externalModules": ["Circle Small"],
  "template": {
    "assigned": false,
    "breakpoints": [
      "Desktop 1920px (n-000004 Header, slot, n-000346 Footer)",
      "Laptop 1440px (n-000004 Header, slot, n-000346 Footer)",
      "Tablet 810px (n-000004 Header, slot, n-000346 Footer)",
      "Phone 390px (n-000004 Header, slot, n-000346 Footer)"
    ]
  },
  "metadata": {
    "title": "Zeppelin Cat | De officiële Caterpillar dealer van Nederland",
    "description": "Zeppelin Cat is de Nederlandse dealer va"
  },
  "baseLocale": { "code": "nl", "title": "Dutch" },
  "breakpoints": [
    "Desktop 1920px (6 instances)",
    "Laptop 1440px (6 instances)",
    "Tablet 810px (6 instances)",
    "Phone 390px (6 instances)"
  ],
  "collections": { "Cards 009": 5, "Cards 016": 4 },
  "folders": ["Till Janek", "Buttons", "Cards", "Navigation", "Templates", "Accent", "Text", "Surface", "Border", "Headings", "Body", "Labels"]
}
```

Note: the `template.assigned` value of `false` is reported as returned. See note 4.
