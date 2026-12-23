---
name: collect-page
description: Captures one public page at one width, writes the capture files, then writes schema 2.0.0 digests and the design-token file in this repo. Use when asked to collect, capture, digest, or write design tokens for a public page. When the parent also asks for a build, the same agent then writes the section prompt. Does not open Framer.
---

# Collect a page

Capture once. Derive tokens, digests, and the facts packet from the files just written. Leave Framer closed. When the parent asked for a build, stay in this session and write the section prompt with `.cursor/SKILLS/SECTIONS.md`. When the parent asked only to collect, stop after `section-facts.json`.

## Inputs

The parent gives you a URL and one width. Default width is 1440. Height is 900. State is `default`.

## Commands

Run the capture first. After it returns, run the token command, then the digest command with `--tokens` pointing at the token file. Do not run them at the same time.

```bash
npm run extract:generic -- <url> --widths <width> --height 900 --components all
```

`<slug>` comes from the URL path unless you passed `--slug`. Capture folder: `Database/digest/nesting/<slug>/<width>/default/`.

```bash
node --import tsx scripts/design-tokens/cli.ts \
  --structure Database/digest/nesting/<slug>/<width>/default/structure.json \
  --computed Database/digest/nesting/<slug>/<width>/default/computed.json
```

```bash
node --import tsx scripts/digest/cli.ts \
  --structure Database/digest/nesting/<slug>/<width>/default/structure.json \
  --computed Database/digest/nesting/<slug>/<width>/default/computed.json \
  --all \
  --tokens Database/digest/tokens/<slug>/<width>/tokens.json \
  --screenshot Database/Screenshots/<slug>/<width>/default/screenshot.png
```

`--all` writes every button, field, and section digest, plus `digests/index.json`, in one process. Do not start one process per digest.

```bash
node scripts/digest/section-facts.mjs --slug <slug> --width <width>
```

That command writes `section-facts.json` in the capture folder. The section step reads that file.

The capture dismisses a cookie banner before it reads CSS. A banner with no dismiss control fails the run. Do not capture a second width. `--sections` is ignored.

## Files

The capture writes, inside the capture folder: `structure.json`, `computed.json`, `components.json`, `assets.json`, and `assets/`. It also writes `Database/Screenshots/<slug>/<width>/default/screenshot.png` and `Database/snapshots/<slug>/<width>/default/snapshot.html`.

Then the two commands write `Database/digest/tokens/<slug>/<width>/tokens.json` and `Database/digest/nesting/<slug>/<width>/default/digests/index.json`. The facts command writes `section-facts.json` in that same capture folder.

`index.json` lists each digest id, type, file name, and root ids. The section step starts at `section-facts.json`.

Breakpoint notes on `structure.json` are media queries plus any stylesheet that could not be read. They do not add widths.

## Subagents

Run the token command first, then digest `--all` with `--tokens` pointing at the token file, then the facts command. Do not run them at the same time. Do not spawn a subagent to run them. If validation fails, fix the generator and run the command again. Do not hand-edit JSON.

## Done

`npm test` passes, or you report the failing test name.

When the parent asked only to collect, report the URL, slug, width, token path, digest index path, screenshot path, digest count, colour count, and text-style count.

When the parent asked for a build, follow `.cursor/SKILLS/SECTIONS.md` next, in this same session, with the slug, width, capture folder, `digests/index.json`, and screenshot path you just wrote. Done when `sections-prompt.md` is on disk and you have returned those collect facts plus the section-prompt path, the page name, and each template’s name and bounds.

## Forbidden

Framer, a second capture, and reading `scripts/generic-extractor/cli.ts` or `scripts/digest/cli.ts` unless a flag in this card fails. Write `sections-prompt.md` only by following `.cursor/SKILLS/SECTIONS.md`, and only when the parent asked for a build.
