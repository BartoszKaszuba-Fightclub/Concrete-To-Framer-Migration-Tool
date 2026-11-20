# Layout

## Description

The builder uses this skill to read layout fields and place organisms, overlays, and the consent UI on one page.

## Input files

Read the digest the prompt names: `Database/digest/nesting/<slug>/<width>/default/digests/<file>.json`. `digests/index.json` in that folder maps the organism id to the file.

On each node (`nodes.<id>`), read:

- `layout.opacity`, `layout.display`, `layout.flexDirection`, `layout.flexWrap`
- `effects.clipping`

Read `source.viewport.width` for the breakpoint width.

Read `consent.json` for that side. The fields and stored values are `dialog`, `backgroundColor`, the stored box, the stored logo, and the panel's stored visible text.

Read the screenshot to check placement.

## Steps

1. Place the organisms, in prompt order, on one page. Set the breakpoint width to `source.viewport.width`. After placement, set the breakpoint height to the bottom of the last section. That bottom is the end y already in the prompt.
2. Place an organism with Role: overlay absolute inside the breakpoint, at its viewport box. The box y for fixed and sticky is the viewport y.
3. When that side of `consent.json` exists and `dialog` is null, place the button widget absolute on the breakpoint, at the stored box, with the stored logo.
4. When that side of `consent.json` exists and `dialog` is not null, place that dialog absolute on the breakpoint, at its stored box. Paint its stored `backgroundColor` and set the panel's stored visible text from the consent record.
5. Look at the screenshot to check placement.

## Constraints

### Page

Leave the capture viewport unused as the page height. A layer at opacity 0 stays on the list when it shares its box with a sibling whose opacity is 1.

### Overlays

The overlay has no stack slot and no code override. Leave CSS position fixed unused. It pins to the preview, and the page screenshot does not measure it. The overlay stays on the viewport box.

### Consent

Place a consent frame only when that side of `consent.json` exists. A null `dialog` places no dialog. The logo stays the stored SVG. The button and the dialog have no stack slot and no code override. Leave the banner in `structure.json` unread. Take no copy from the screenshot.

## Goal

Organisms are on one page in prompt order, the breakpoint width is `source.viewport.width`, and the breakpoint height is the end y of the last section. Overlays and any consent frame for a side in `consent.json` sit absolute on the breakpoint, and placement has been checked against the screenshot.
