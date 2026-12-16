// Offline box check (work order item 10): the height each block's spec implies, against the capture.
// Reads the generated programs (DATA of 03-cards and 04 to 11, or of the part, header, section and footer
// programs in programs-basis/), so it checks exactly what Framer will receive.
// A small stack model: a vertical stack is padding + children + gaps, a horizontal stack padding + the tallest
// child, a grid rows of the tallest cell + row gaps; px heights are taken as set. Text, buttons and other leaves
// without a px height take their captured height at that width (text wrapping is assumed equal; the Barlow
// substitution for ZType is not modelled). Absolute and hidden layers take no space.
// Usage: node docs/atomic-reuse/scripts/spec-check.mjs [programs dir] [widths, default 1920,1440,810,390] [block name part]
// With a block name part, every layer of that block whose model height differs from its captured box by more
// than 4 px is listed (the captured box of a removed wrapper's child can differ by the wrapper's margins).
// Prints one row per block and width: capture height, spec height, difference; exit 0 always.
import fs from "node:fs"
import { loadCapture, OUT, CAPTURE_WIDTHS } from "./capture-lib.mjs"

const dir = process.argv[2] || `${OUT}/programs`
const widths = (process.argv[3] || CAPTURE_WIDTHS.join(",")).split(",").map(Number)
const detail = process.argv[4] || null
const detailRows = []
const caps = Object.fromEntries(widths.map(w => [w, loadCapture(w)]))
const dataOf = f => JSON.parse(fs.readFileSync(`${dir}/${f}`, "utf8").match(/\nconst DATA = (.*)\n/)[1])
const files = fs.readdirSync(dir).filter(f => /^\d\d-.*\.js$/.test(f)).sort()
// override key per page width: the Wide variant (r[1920]) where the spec has it, else Desktop
const rKey = w => (w >= 1440 ? (w > 1440 ? 1920 : null) : w)
const propsAt = (s, w) => { const k = rKey(w); return k && s.r?.[k] ? { ...s.p, ...s.r[k] } : { ...s.p } }
const pxv = v => (typeof v === "string" && /px$/.test(v) ? parseFloat(v) : null)
const pad4 = v => { const a = String(v || "0px").split(/\s+/).map(x => parseFloat(x) || 0); return a.length === 1 ? [a[0], a[0], a[0], a[0]] : a.length === 2 ? [a[0], a[1], a[0], a[1]] : a.length === 3 ? [a[0], a[1], a[2], a[1]] : a }
const gap2 = v => { const a = String(v || "0px").split(/\s+/).map(x => parseFloat(x) || 0); return [a[0], a.length > 1 ? a[1] : a[0]] }

let cards = {}
for (const f of files) if (/cards/.test(f)) for (const k of dataOf(f).cards) cards[k.name] = k.spec
// MODE=basis programs (programs-basis/): one NN-part-<name>.js per copied component (cards, icon button, form)
for (const f of files) if (/^\d\d-part-/.test(f)) { const k = dataOf(f); cards[k.name] = k.spec }
const capH = (w, id) => { const n = caps[w].N[id]; return n && n.render?.display !== "none" ? n.box.height : 0 }
const notes = []
function height(s, w, path) {
  const h = height0(s, w, path)
  if (detail && path.includes(detail) && h != null && s.d && s.t !== "X") { const c = capH(w, s.d); if (Math.abs(h - c) > 4) detailRows.push(`${w} ${path} [${s.d} ${s.t}] model ${Math.round(h)} capture ${Math.round(c)}`) }
  return h
}
function height0(s, w, path) {
  const p = propsAt(s, w)
  if (p.visible === false || p.position === "absolute") return null
  const fixed = pxv(p.height)
  if (fixed != null) return fixed
  if (s.t === "C") { const spec = cards[s.comp]; return spec ? height(spec, w, path + "/" + s.comp) : capH(w, s.d) }
  if (s.t === "T" || s.t === "B" || s.t === "S" || s.t === "I" || !s.c) { const h = capH(w, s.d); if (s.t === "F" && !s.leaf && !s.c) notes.push(`${path}: empty frame without height`); return h }
  const [pt, , pb] = pad4(p.padding)
  const kids = s.c.map(c => height(c, w, path + "/" + c.n)).filter(h => h != null)
  if (p.height === "fill" || p.height === "100%") notes.push(`${path} at ${w}: Fill height`)
  if (p.layout === "grid") {
    const n = Number(p.gridColumnCount) || 1, [rg] = gap2(p.gap), rows = []
    for (let i = 0; i < kids.length; i += n) rows.push(Math.max(...kids.slice(i, i + n)))
    return pt + pb + rows.reduce((a, b) => a + b, 0) + rg * Math.max(0, rows.length - 1)
  }
  const g = /^space-/.test(p.stackDistribution || "") ? 0 : gap2(p.gap)[0]
  if (p.stackDirection === "horizontal") {
    if (p.stackWrap) notes.push(`${path} at ${w}: wrap not modelled`)
    return pt + pb + (kids.length ? Math.max(...kids) : 0)
  }
  return pt + pb + kids.reduce((a, b) => a + b, 0) + g * Math.max(0, kids.length - 1)
}

const rows = []
for (const f of files) {
  const m = f.match(/^\d\d-(header|section-\d|footer)\.js$/)
  if (!m) continue
  const D = dataOf(f)
  for (const w of widths) {
    let id = D.spec.d, n = caps[w].N[id]
    while (n && n.box.height === 0 && n.children?.length === 1) n = caps[w].N[(id = n.children[0])]
    const live = n ? Math.round(n.box.height) : null
    const spec = Math.round(height(D.spec, w, D.name))
    rows.push({ block: D.name, w, live, spec, d: spec - live })
  }
}
for (const w of widths) {
  const r = rows.filter(x => x.w === w)
  console.log(`\n${w}px: ${r.filter(x => Math.abs(x.d) <= 4).length}/${r.length} blocks within 4 px (spec model vs capture)`)
  for (const x of r) console.log(`  ${x.block.padEnd(38)} capture ${String(x.live).padStart(5)}  spec ${String(x.spec).padStart(5)}  d ${x.d}`)
}
if (detailRows.length) console.log("\ndetail:\n  " + detailRows.join("\n  "))
if (notes.length) console.log("\nnotes:\n  " + [...new Set(notes)].slice(0, 40).join("\n  "))
