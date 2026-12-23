# Layout

## Description

The builder uses this in the assemble phase to place the template components, the overlays, and the consent UI on one page. The templates are already built. Do not edit inside a component here.

## Input files

Read `<build>/run.md` for the project and branch, each brief for Role and Bounds, and each result file for the component node id.

Read `capture.viewport.width` in any digest of this capture for the breakpoint width.

Read `<cap>/consent.json` for that side. The fields and stored values are `dialog`, `backgroundColor`, the stored box, the stored logo, and the panel's stored visible text.

The placement check is step 4 of the assemble phase in `BUILDER.md`.

## Steps

1. Place one instance of each flow template component, in brief order, as a vertical stack on one page with gap 0. Set the stack's top padding to the Page start y in the prompt, or the Template start y when the prompt still uses that heading, so the first band starts at its Bounds y. Set the breakpoint width to `capture.viewport.width`. After placement, set the breakpoint height to the Page end y, or the Template end y, as a fixed pixel height. Do not leave it on auto.
   A band whose source colour is not on its component (the colour sits on an ancestor outside its digests, for example a digest listed under Unlisted) gets that colour on the page. A component instance cannot take a fill, so wrap the instance in a frame of the same width with that fill. Take the colour from the ancestor's digest, not from the screenshot.
2. Place an instance of a template with Role: overlay absolute inside the breakpoint, at its viewport box. The box y for fixed and sticky is the viewport y.
3. When that side of `consent.json` exists and `dialog` is null, place the button widget absolute on the breakpoint, at the stored box, with the stored logo.
4. When that side of `consent.json` exists and `dialog` is not null, place that dialog absolute on the breakpoint, at its stored box. Paint its stored `backgroundColor` and set the panel's stored visible text from the consent record.
5. A brief whose result has no component leaves its band out of the stack. Add a fixed-height empty frame at its Bounds height in that slot, so the bands below keep their y, and write one Missing line.
6. Run `scripts/framer/place-canvas.js` with the Framer exec tool, as the whole `program`. Each component variant then has its own place on the canvas, below the pages.

## Constraints

### Page

Leave the capture viewport unused as the page height. A layer at opacity 0 stays on the list when it shares its box with a sibling whose opacity is 1.

### Overlays

The overlay has no stack slot and no code override. Leave CSS position fixed unused. It pins to the preview, and the page check (`scripts/framer/preview.mjs --page`) does not measure it. The overlay stays on the viewport box.

### Consent

Place a consent frame only when that side of `consent.json` exists. A null `dialog` places no dialog. The logo stays the stored SVG. The button and the dialog have no stack slot and no code override. Leave the banner in `structure.json` unread. Take no copy from the screenshot.

## Goal

Template instances are on one page in brief order, each starting at its Bounds y, the breakpoint width is `capture.viewport.width`, and the breakpoint height is the end y of the last section. Overlays and any consent frame for a side in `consent.json` sit absolute on the breakpoint, and placement has been checked by assemble step 4. Every component variant has its own place on the canvas, below the pages.
