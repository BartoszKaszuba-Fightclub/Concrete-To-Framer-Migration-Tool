# Handoff: atomic-reuse implementation (paused 2026-12-09)

Request: "implement the plan be ambitious, make it work, test with haiku report limitations and improvements". Branch `atomic-reuse`, nothing committed yet.

## Done

- `scripts/capture-lib.mjs`: shared capture helpers.
- `scripts/token-map.mjs` (milestone 4): 16 colour roles, 18 text styles. Output is in `Database/atomic/zeppelin-cat/token-map.json`.
- `scripts/map-components.mjs` (milestone 3): 3 copy-adjust, 13 new and 2 inline. sig-015 (layout columns) and sig-017 (uneven slots) are now built inline instead of as cards.
- `scripts/dom-to-spec.mjs`: the converter from the capture to a layer spec. It uses one tree for all widths and keeps per-width overrides for 810 and 390. It handles:
  - visual order, including CSS `order`;
  - carousels as clipping frames;
  - absolute pins;
  - mixed text next to icons;
  - space-between;
  - containers with maxWidth, centred;
  - spacers for uneven gaps;
  - grids or line frames for wraps.
- `scripts/build-programs.mjs`: writes 15 self-contained Framer programs to `Database/atomic/zeppelin-cat/programs/`, plus `index.json`. The order is:
  - styles, button (the R7b copy of the Basis Primary Button), cards, header;
  - sections 1 to 6, footer;
  - page (breakpoints 1920, 1440, 810 and 390), CMS, folders, verify.
- `runbook.md`: steps for the Haiku run.
- Framer API facts confirmed in scratch project IgsjoecQY9pkIl25Xjea, branch n1w3ai945:
  - text-style breakpoint slots use labels default, large, medium, small and extraSmall;
  - `$control__variant` sets an instance variant;
  - `createVariant(desktopBreakpoint, id, {gesture:null, name, width})` adds a page breakpoint;
  - `fill` on an SVGNode sets its colour; `textColor` is rejected there;
  - `width: "fill"` is invalid, so `100%` or `1fr` is used;
  - `borderWidth`, `borderStyle` and `borderColor` with a token work;
  - `link: {href, openInNewTab}` works on a frame.

## Not yet verified

- No program has run to the end in Framer. The first runner (Haiku) was stopped mid-run on programs 01 to 03, so the scratch branch may hold a partial colour and text-style set. That is harmless, because the programs replace by name.
- Untested API guesses in the programs:
  - `getNodesOfTypes` lookups (one probe returned 0 nodes);
  - `borderWidth` with four values for bottom-only borders;
  - `fillImageResize`;
  - a `link` variable bound through `tree.ref`;
  - `tree.move`, and `collectionList` on a plain frame;
  - `VirtualFolderNode` creation under `assetsEntityRoot`.

## Next steps

1. Run 01 to 15 on the scratch branch (a Haiku runner via the Agent tool, reading each file and calling `exec` unchanged). Fix the generator after each error.
2. Run the official Haiku test on a fresh project using `runbook.md`. Measure the time, the completion and the 15-verify read-back. Optionally, check a published preview with Playwright.
3. Update `report.md` (section 3 milestones, sections 4 and 5) and `test-log.md` (new tests, including the text-style breakpoint finding). Use a neutral voice and grep for I, my, we and our.

## Limitations to report

- Computed styles have no width or max-width, so the layout is inferred from geometry.
- The 1200 capture serves both 1920 and 1440.
- ZType is replaced by Barlow.
- Bold runs inside a paragraph are lost.
- A visual order that differs between widths cannot be expressed in one tree.
- Spacers stand in for uneven gaps.
- Forms are visual only.
- The header loses its fixed position.
- The Icon Button is built inline and is not a component.
- The header and footer are rebuilt from the DOM rather than from the Basis Navigation and Footer.
