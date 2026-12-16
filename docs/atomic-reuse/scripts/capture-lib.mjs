// Shared helpers for the atomic-reuse scripts: load captures, colours, text treatments.
import fs from "node:fs"

export const SITE = process.env.SITE || "zeppelin-cat"
// Capture and check widths (plan, Decisions: Breakpoints). BASE is the Desktop variant (1440 capture),
// WIDTHS the variant widths Desktop, Tablet and Phone, WIDE the 1920 capture for a Wide variant where it differs.
export const CAPTURE_WIDTHS = [1920, 1440, 810, 390]
export const BASE = 1440
export const WIDE = 1920
export const WIDTHS = [1440, 810, 390]
export const OUT = `Database/atomic/${SITE}`

export function loadCapture(w) {
  const B = `Database/digest/nesting/${SITE}/${w}/default/`
  const s = JSON.parse(fs.readFileSync(B + "structure.json"))
  const c = JSON.parse(fs.readFileSync(B + "computed.json")).nodes
  let assets = []
  try { assets = JSON.parse(fs.readFileSync(B + "assets.json")) } catch {}
  // layout.json from layout-capture.mjs: display, flex and grid properties and sizing per node (may be absent)
  let L = {}
  try { L = JSON.parse(fs.readFileSync(B + "layout.json")).nodes } catch {}
  return { w, s, N: s.nodes, C: c, L, assets }
}

export const rgba = str => {
  if (!str) return null
  const m = str.match(/rgba?\(([^)]+)\)/)
  if (!m) return null
  const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number)
  return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }
}
export const isClear = str => { const c = rgba(str); return !c || c.a === 0 }
export const key = c => `rgba(${c.r}, ${c.g}, ${c.b}, ${+c.a.toFixed(3)})`
export const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b) }
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
export const chroma = c => (Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b)) / 255
export const hue = c => { const r = c.r / 255, g = c.g / 255, b = c.b / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return 0; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360 }

export function visibleFn(N) {
  const memo = {}
  const vis = id => {
    if (id in memo) return memo[id]
    const n = N[id]
    if (!n) return (memo[id] = true)
    const r = n.render || {}
    if (r.display === "none" || r.visibility === "hidden" || r.opacity === "0") return (memo[id] = false)
    return (memo[id] = n.parentId ? vis(n.parentId) : true)
  }
  return vis
}

// Text of an element: its strings plus inline children, in order.
export function textOf(N, id) {
  const n = N[id]
  if (!n) return ""
  let out = ""
  for (const x of n.content || []) out += typeof x === "string" ? x : textOf(N, x.id)
  return out
}

// Text of a node including wrappers without own content (a button: a > span > span "label").
export function deepText(N, id) {
  const n = N[id]
  if (!n) return ""
  if (!n.content) return (n.children || []).map(c => deepText(N, c)).join(" ").replace(/\s+/g, " ")
  return textOf(N, id)
}
export const hasOwnText = n => (n.content || []).some(x => typeof x === "string" && x.trim())

export const FONT_MAP = { "ZType-Cn": "Barlow Condensed", "ZTypeVar": "Barlow" }
export const mapFont = f => { const fam = (f || "").split(",")[0].replace(/["']/g, "").trim(); return FONT_MAP[fam] || fam }
export const mapWeight = w => Math.min(900, Math.max(100, Math.round(Number(w) / 100) * 100))
export const px = v => Math.round(parseFloat(v) * 100) / 100
export const treatmentKey = k => [k.fontFamily.split(",")[0].replace(/["']/g, ""), k.fontSize, k.fontWeight, k.lineHeight, k.letterSpacing, k.textTransform].join("|")

export function writeOut(name, data) {
  fs.mkdirSync(OUT, { recursive: true })
  fs.writeFileSync(`${OUT}/${name}`, typeof data === "string" ? data : JSON.stringify(data, null, 1))
}
