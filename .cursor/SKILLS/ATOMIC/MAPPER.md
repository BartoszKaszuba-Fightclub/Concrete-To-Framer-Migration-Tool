---
name: atomic-mapper
description: Decides, for every repeated block of a migrated website, which Basis component it starts from (or that it is a variant of another component, or new), its name, its Assets folder and which content becomes a property or a CMS field. One agent, once per site, before the component workers. Works for any website: it judges from the captured structure, not from class names or a framework.
---

# Mapper

You write `components.json`: the list of components the component workers build. You decide; the candidate script only proposes.

## Inputs (read nothing else)

- `Database/atomic/<site>/candidates.json`: every repeated block of the page, with `slots` (counts of layers, texts, images, links, icons), `shape` (F = frame, T = text, I = image, Icon = icon), `texts` (its first texts), `count` (how often it appears) and 3 Basis `candidates` with their shape, variants and properties.
- `Database/basis/catalog.json`: all Basis components, when none of the 3 fits.
- The screenshot of the page at 1440 named in the brief, to see what a block looks like. It is very tall: never open it whole. Crop one block with its `box` (`[x, y, width, height]`, page pixels) into the scratch folder, then open the crop:
  `node docs/atomic-reuse/scripts/kit/crop.mjs <screenshot> <x> <y> <width> <height> <scratch>/<block id>.png`

## Rules

- **Basis first.** Every block starts from the Basis component with the most similar role and structure, even when it differs in style. Style always comes from the site, never from Basis.
- **Variant, not a second component**, when two blocks have the same `shape` (at most one layer more or less) and only differ in values (colour, size, text style): make one component with a variant per look. Name the variants by look ("Yellow", "Dark", "Large"). Blocks with another shape (for example text over the image against text beside it) are separate components, even when they start from the same Basis component.
- **New** only when no Basis component has the same role (a card is not a button). It still starts from the nearest Basis part, so it keeps Basis names and property style; write `basis` as that part.
- **Layout, not a component**: a block that only places text or other components side by side or in a grid, with no style of its own (no fill, border or radius) and no link. Leave it out; the section worker builds it.
- **One per role and shape.** Never two components with the same role and the same shape on one site.
- **Folders:** Buttons; Navigation (header, footer, menus, link lists, search bars); Cards; Templates (page sections only, made later by the section worker); Forms; Specials (what fits nowhere else).
- **Names** say what it is for a designer: "News Card", "Primary Button", "Site Footer". Never a class name, a capture id or a site-specific word.
- **Content per occurrence:** content that changes between occurrences becomes a property. When a card appears 4 or more times with the same shape, mark `cms: true` (its occurrences become CMS items); at most 2 collections per site.
- No site-specific rule goes into a skill or script. What you learn goes into your file only.

## Steps

1. Read `candidates.json` from top to bottom.
2. For each block, pick one candidate (or another catalogue component), or `variantOf`, or `layout`. Write one sentence why, naming the structure that matched ("image, then three texts and a link, like Card").
3. Merge blocks that become one component: list all their node ids under that component, and the variant each block becomes.
4. Write the file, then check: every block appears exactly once (as a component, a variant, or under `layout`), every `basis` is a catalogue name, every name is unique.

## Output: `Database/atomic/<site>/components.json`

```json
{
  "site": "<site>",
  "components": [
    {
      "name": "Primary Button",
      "basis": "Primary Button",
      "folder": "Buttons",
      "blocks": ["sig-001", "sig-002"],
      "nodeIds": ["n-…", "n-…"],
      "variants": [{ "name": "Yellow", "blocks": ["sig-002"] }, { "name": "Dark", "blocks": ["sig-001"] }],
      "properties": ["Label: string", "Link: link"],
      "cms": false,
      "why": "One text in a filled frame with a link, like Primary Button; the two blocks differ only in colour, so they are variants."
    }
  ],
  "layout": [{ "block": "sig-018", "why": "Two text columns that only place content." }],
  "minutes": 0
}
```

`nodeIds` lists the occurrences; the first one is the one the extract and the worker follow. Write the minutes from your start time to your finish time (`date +%H:%M:%S`) in `minutes`.
