---
name: build-in-framer
description: Exports Framer color and text styles from the token file, then, after the section prompt exists, builds organism components onto one page at the captured width. Use when a capture and a token file already exist. Does not open the source website.
---

# Build in Framer

Build from the files the parent names. Use the same steps for every capture. Read lengths, colours, labels, and hrefs from the digest and the token file. Leave node ids, labels, and pixels from a previous site out of this build.

Leave the source website closed. Do not recapture. Start only after the parent confirms `sections-prompt.md` exists. The parent names the project and the branch. Stop if the project is missing.

Framer work uses the Framer MCP server (`framer` in `.cursor/mcp.json`). Read a tool's schema once, the first time you call that tool. If the server needs authentication, authenticate and continue. Stop if the tools are absent.

Work on a clean branch: a new branch from that project's main, with no components, styles, or pages from an earlier run. Main stays unchanged. A named branch that already holds pipeline output is not clean. Create another branch from main.

## Inputs

The parent supplies the project, the branch choice, `sections-prompt.md`, `tokens.json`, `digests/index.json`, `consent.json`, the digest files the prompt lists, and the screenshot.

## Steps

1. Open the project. Create a clean branch from main. Confirm the project name and the branch name before any write.
2. Follow `.cursor/SKILLS/BUILDER/TOKENGEN.md`.
3. From "inputs" in this skill, write a markdown file an agent can build a section from. Include missing information and where to find it. End that file with the constraints for each agent. you can find them in this skill under "constraints".
4. Start one subagent per section, or ask the parent to start them. Each agent builds its section in this order:
   1. `.cursor/SKILLS/BUILDER/GEOMETRY.md`
   2. `.cursor/SKILLS/BUILDER/CONTENT-STYLES.md`, then `.cursor/SKILLS/BUILDER/SVG.md`
   3. After the templates are built, `.cursor/SKILLS/BUILDER/LAYOUT.md`

## Constraints

Use native Framer layers. A code component or override is allowed only for one named case. These are not that case: an uncertain or empty link, a tap between variants on a shared box, a fixed or sticky bar placed on the breakpoint, and the cookie dialog and the widget placed from `consent.json`. If none was used, the report includes the line "Custom code: none".

Build one layer per digest node, nested by `parentId` and ordered by hierarchy order.

A node whose `styles.fill.backgroundColor` has alpha above 0 is its own frame. Fill it with the colour style named by `tokens[styles.fill.ref].proposal.name` when that name is that colour, including alpha. A transparent fill leaves the frame fill unset. The visible colour is then the nearest ancestor in an open digest that has a non-transparent fill. A `backgroundImage` with status `value` sits on that colour. Paint a band with its own colour token.

The 1×1 text node with overflow hidden is not a layer.

`display: flex` with `layout.flexDirection` `column` is a vertical stack. `display: flex` with `layout.flexWrap` `nowrap` stays one line at the measured child widths. Leave those widths at the measured values. `display: flex` without those fields is a horizontal stack. A block parent stacks vertically. Set overflow from `effects.clipping`.

A text node whose effects are empty stays under its digest parent. Keep it out of a clipped image. Set the text layer's width from `geometry.width` on the node that holds the glyphs.

An inline link stays inside its text run. It is not its own layer. Box size does not decide this. A node that is `display: inline` and shares its parent text with other glyphs stays a text range. A `tel` or `mailto` control stays on the wrapping frame. A span that only carries the label stays the text run. A `li` that only wraps that anchor does not become a second frame.

When a digest asset alt or a link destination was edited in the file, use the edited value.

 Do not add a second breakpoint. Do not change routes.

## Done

Report the branch, the styles, the organisms, the page, and the breakpoint.

## Forbidden

`structure.json`, `computed.json`.
