#!/usr/bin/env node
// Crops one rectangle out of a tall page screenshot, so an agent opens a small picture instead of the whole page.
// Usage: node docs/atomic-reuse/scripts/kit/crop.mjs <in.png> <x> <y> <width> <height> <out.png>
// The height is capped at 1600 px (taller pictures cost a lot of context).
import { chromium } from "playwright"
import fs from "node:fs"
const [inp, x, y, w, h, out] = process.argv.slice(2)
if (!out) { console.error("usage: crop.mjs <in.png> <x> <y> <width> <height> <out.png>"); process.exit(2) }
const H = Math.min(Number(h), 1600), W = Math.max(1, Number(w))
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: W, height: H } })
const data = fs.readFileSync(inp).toString("base64")
await p.setContent(`<body style="margin:0;overflow:hidden"><img src="data:image/png;base64,${data}" style="position:absolute;left:${-Number(x)}px;top:${-Number(y)}px"></body>`)
await p.waitForFunction(() => document.images[0].complete)
await p.screenshot({ path: out, clip: { x: 0, y: 0, width: W, height: H } })
await b.close()
console.log(`${out} ${W}x${H}`)
