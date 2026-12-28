---
name: define-sections
description: Defines the templates for one captured page and writes a builder prompt with pixel bounds from the top and left of the page. Use after a capture exists and before Framer building. The collector agent continues here after it writes the capture. A parent may also start this skill alone when the capture is already on disk. Does not recapture and does not edit Framer.
---

# Define sections

## Description

Write `sections-prompt.md` for one capture. A template is one visual band. The page is the list that places those templates in order. You do not build them.

If the capture folder is missing, stop.

## Input files

The parent, or this same agent after collect, gives the slug, the width, the capture folder, `digests/index.json`, and the screenshot path.

Read `Database/digest/nesting/<slug>/<width>/default/structure.json`: `url`, `title`, `viewport`, and `sectionCandidates`. Each candidate has `id`, `rootIds`, `memberIds`, and `evidence` boxes. A box is `{x, y, width, height}` in CSS pixels from the top-left of the page. When `evidence.position` is `fixed` or `sticky`, `box.y` is the viewport y and does not include scrollY. Other nodes keep document y. Open `nodes` for a candidate you are splitting, and for a fixed or sticky overlay check, and read `tag`, `box`, `children`, and `render.position` on those nodes.

Read `Database/Screenshots/<slug>/<width>/default/screenshot.png` for band edges only.

Read `digests/index.json` for which digest files exist. Then open a digest for its visible text, assets, and inline SVG.

## Steps

1. Read `structure.json`, the screenshot, and `digests/index.json` as Input files says. Done when you have every candidate, the digest index, and the band edges on the screenshot.

2. Keep one template per candidate. A coarse `main` may split where the screenshot shows a new band and a node box sits on that band. Put y edges on those boxes. Done when every candidate is one or more templates, and each split edge is a node box.

3. Name a template from visible text in its digest. Name the page from the page title or the primary heading. If neither is stored, write `Name: missing`. Done when every template and the page have a name.

4. Order flow bands by increasing y, then increasing x. A candidate whose evidence position is fixed or sticky has Role: overlay, including when the tag is header. It is not a flow band and is not sorted by document y. A fixed or sticky descendant of a flow landmark is its own overlay. Assign a digest to a template when its root id is inside that template’s `memberIds`. A digest that fits nowhere is listed under `Unlisted`. After a coarse candidate is split, a digest whose root sits in no single split stays under `Unlisted`. When no listed digest root covers the band, write `Build root: <structure node id>` for the node whose box matches the template bounds, and name the clip digest that holds that node. On each template, list the nested digests the builder places as components: `button` from the index, `field` from the index as a form, and a card when the digest root is under 1200 px wide and its nodes include a title plus a picture. A picture is an `img` node, an `svg` node, or a digest asset. A control is a node with role `control`, or a `button` tag. A titled tile under 1200 px with a control is also a card when a sibling tile is a card. A digest that holds two or more of those card tiles is a group, and it stays off the cards line. The title is a heading, or a paragraph that names the card. Done when every digest id from the index is on one template or under `Unlisted`, each template names those components, and each template has a digest root or a `Build root`.

5. Write only `Database/digest/nesting/<slug>/<width>/default/sections-prompt.md`, from this template. Round to whole pixels. A missing box edge is the word `missing`. `Contains` names the parts the builder must draw. Page y starts at the smallest flow-band y and ends at the largest. The overlay does not move that range.

```markdown
# Section prompt
Page: <url>
Capture: Database/digest/nesting/<slug>/<width>/default
Viewport: <width> x <height>
Origin: left edge of the page, top of the page. x grows right. y grows down. Unit: CSS pixels.

## Page
Name: <name from the page>
Place the templates below in this order. y <start> to <end>. x 0 to <viewport width>.

## Templates
### <name from visible text>
Role: <header, hero, card group, footer, overlay, or another distinct section>
Bounds: x <start> to <end>, y <start> to <end>
Digests: <ids from the index>
Build root: <structure node id, only when no digest root covers the band>
Components: buttons <button digest ids>, cards <card digest ids>, forms <form digest ids>, or none
Contains: <headings by tag, cards, logos, images, from the digests>

## Unlisted
<digest ids that fit no template, or "none">
```

Done when that file is on disk and matches the template.

6. Tell the parent the prompt path, the page name, and each template’s name and bounds. When this agent also collected, include the collect return facts from `.cursor/SKILLS/COLLECTOR.md`. Done when every candidate root is inside a template or named under `Unlisted`.

## Constraints

### Read

Read the files and fields in Input files. Take colour, type, and copy from the digests. The screenshot is for band edges.

Each template block is written from the digest files whose roots sit inside that one candidate. While writing that block, read that candidate's digests only, and leave the screenshot closed. Do not spawn a subagent. A nested agent has no Task tool, which is why this step stopped.

### Overlays

The screenshot does not move an overlay into the flow. An overlay is not a flow band.

### Write

Write only `sections-prompt.md`. Leave `computed.json`, `tokens.json`, `snapshot.html`, recapture, and Framer unused.

## Goal

`sections-prompt.md` is on disk with one block per template, pixel bounds, digest lists, a `Components` line, and `Unlisted`. Every candidate root is inside a template or named under `Unlisted`. The parent has the prompt path, the page name, and each template’s name and bounds.
