// Milestone 5/6 check: height of every section instance in the published branch preview against the
// live section at the same width. Uses Playwright through scripts/framer/preview.mjs (no Framer screenshot).
// Usage: node docs/atomic-reuse/scripts/measure-page.mjs <preview url> [widths, default 1920,1440,810,390]
// Live height: the capture box of the block's root in the capture of the same width (plan, Decisions:
// Breakpoints: 1920, 1440, 810 and 390 are each captured). A width without its own capture uses the nearest
// captured width below it, and the row says which capture was used.
import fs from "node:fs"
import { chromium } from "playwright"
import { openPreview } from "../../../scripts/framer/preview.mjs"
import { loadCapture, OUT, CAPTURE_WIDTHS } from "./capture-lib.mjs"

const url = process.argv[2]
const widths = (process.argv[3] || CAPTURE_WIDTHS.join(",")).split(",").map(Number)
const prog = fs.readFileSync(`${OUT}/programs/12-page.js`, "utf8")
const blocks = JSON.parse(prog.match(/const DATA = (.*)\n/)[1]).blocks
const caps = Object.fromEntries(CAPTURE_WIDTHS.map(w => [w, loadCapture(w)]))
const capOf = w => caps[w] ? w : [...CAPTURE_WIDTHS].sort((a, b) => b - a).find(c => c <= w) ?? Math.min(...CAPTURE_WIDTHS)
const liveH = (w, id) => {
  const c = caps[capOf(w)]
  let n = c.N[id]
  while (n && n.box.height === 0 && n.children?.length === 1) n = c.N[n.children[0]]
  return n ? n.box.height : null
}
const browser = await chromium.launch()
const rows = []
for (const w of widths) {
  const page = await openPreview(browser, url, w)
  const got = await page.evaluate(names => names.map(n => {
    const e = [...document.querySelectorAll("[data-framer-name]")].find(x => x.getAttribute("data-framer-name") === n && x.getBoundingClientRect().height > 0)
    return e ? Math.round(e.getBoundingClientRect().height) : null
  }), blocks.map(([name, cap]) => cap + " " + name))
  const docH = await page.evaluate(() => document.documentElement.scrollHeight)
  blocks.forEach(([name, cap], i) => {
    const live = liveH(w, cap)
    rows.push({ w, capture: capOf(w), block: name, live, framer: got[i], dH: got[i] == null || live == null ? null : got[i] - live })
  })
  // live page height: the body box (the capture has no separate page height)
  const body = Object.values(caps[capOf(w)].N).find(n => n.tag === "body")
  rows.push({ w, capture: capOf(w), block: "(page)", live: body ? Math.round(body.box.height) : null, framer: docH })
  await page.close()
}
await browser.close()
const out = `${OUT}/measure-${new Date().toISOString().slice(0, 10)}.json`
fs.writeFileSync(out, JSON.stringify({ url, rows }, null, 1))
for (const w of widths) {
  const r = rows.filter(x => x.w === w && x.block !== "(page)")
  const ok = r.filter(x => x.dH != null && Math.abs(x.dH) <= 4).length
  console.log(`\n${w}px (capture ${capOf(w)}): ${ok}/${r.length} within 4 px`)
  for (const x of r) console.log(`  ${x.block.padEnd(38)} live ${String(x.live).padStart(5)}  framer ${String(x.framer).padStart(5)}  dH ${x.dH}`)
}
console.log("\n" + out)
