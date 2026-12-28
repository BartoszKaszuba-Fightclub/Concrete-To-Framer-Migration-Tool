#!/usr/bin/env node
// Writes the target extract for each component in components.json: the source block as a compact layer tree,
// at every captured width, for the component worker to read. One file per component, no site-specific rules:
// it only copies what the capture measured (box, text, media, link, the styles that differ from the default,
// and the flex or grid layout). The worker decides what to do with it.
//
// Input:  Database/atomic/<site>/components.json (mapper), Database/digest/nesting/<site>/<width>/default/
//         {structure,computed,layout,assets}.json from the generic extractor and layout capture
// Output: Database/atomic/<site>/extract/<file>.json
// Usage:  SITE=<site> node docs/atomic-reuse/scripts/kit/extract.mjs [--widths 1920,1440,810,390]
import fs from "node:fs"
import path from "node:path"

const SITE = process.env.SITE
if (!SITE) { console.error("Set SITE to the site folder name under Database/atomic/"); process.exit(2) }
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d }
const WIDTHS = arg("--widths", "1920,1440,810,390").split(",").map(Number)
const OUT = path.join("Database/atomic", SITE)
const CAP = path.join("Database/digest/nesting", SITE)
// PLAN and OUTDIR override the defaults (used for comparison runs that keep their own plan)
const plan = JSON.parse(fs.readFileSync(process.env.PLAN || path.join(OUT, "components.json"), "utf8"))
const OUTDIR = process.env.OUTDIR || OUT
const file = s => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40)
const read = (w, f) => { try { return JSON.parse(fs.readFileSync(path.join(CAP, String(w), "default", f), "utf8")) } catch { return null } }

const caps = {}
for (const w of WIDTHS) {
  const s = read(w, "structure.json")
  if (!s) { console.warn(`no capture at ${w}`); continue }
  const assets = read(w, "assets.json") || []
  caps[w] = { s, c: read(w, "computed.json")?.nodes || {}, l: read(w, "layout.json")?.nodes || {}, a: Object.fromEntries((Array.isArray(assets) ? assets : Object.values(assets)).map(x => [x.nodeId, x])) }
}

// style keys worth showing, and the value that means "nothing set"
const STYLE = { fontFamily: null, fontSize: null, fontWeight: null, lineHeight: null, letterSpacing: "normal", textTransform: "none", color: null, backgroundColor: "rgba(0, 0, 0, 0)", backgroundImage: "none", opacity: "1", borderTopLeftRadius: "0px", boxShadow: "none" }
const SIDES = ["Top", "Right", "Bottom", "Left"]
const four = (c, p) => { const v = SIDES.map(s => c[p + s] || "0px"); return v.every(x => x === "0px") ? null : v.join(" ") }
const r = n => Math.round(n)

function node(cap, id, origin, inherited) {
  const n = cap.s.nodes[id]; if (!n) return null
  const vis = n.render?.display !== "none" && n.render?.visibility !== "hidden"
  if (!vis || ["source", "script", "style", "noscript", "meta", "link"].includes(n.tag)) return null
  const c = cap.c[id] || {}, l = cap.l[id] || {}, b = n.box || {}
  const o = { id, tag: n.tag }
  if (n.classes?.length) o.class = n.classes.slice(0, 3).join(" ")
  o.box = [r(b.x - origin.x), r(b.y - origin.y), r(b.width), r(b.height)]
  if (n.content?.length) o.text = n.content.join(" ").replace(/\s+/g, " ").trim().slice(0, 2000)
  if (n.href) o.href = n.href
  const media = n.media?.[0] || cap.a[id]
  if (media) o.media = { kind: media.kind || "img", url: media.originalUrl || media.url, file: cap.a[id]?.usablePath }
  // a node with its own text always lists its font, even when inherited
  const st = {}
  for (const [k, none] of Object.entries(STYLE)) { const v = c[k]; if (v == null || v === none) continue; if (!n.content?.length && inherited[k] === v && ["fontFamily", "fontSize", "fontWeight", "lineHeight", "letterSpacing", "textTransform", "color"].includes(k)) continue; st[k] = v }
  const pad = four(c, "padding"), mar = four(c, "margin"), bw = four(c, "border") && SIDES.some(s => (c[`border${s}Style`] || "none") !== "none") ? SIDES.map(s => c[`border${s}Width`]).join(" ") : null
  if (pad) st.padding = pad
  if (mar) st.margin = mar
  if (bw) st.border = bw + " " + (c.borderTopColor || "")
  if (Object.keys(st).length) o.style = st
  if (l.display === "flex" || l.display === "inline-flex") o.layout = { flex: l.flexDirection, justify: l.justifyContent, align: l.alignItems, gap: [l.rowGap, l.columnGap].filter(g => g && g !== "normal").join(" ") || undefined, wrap: l.flexWrap !== "nowrap" ? l.flexWrap : undefined }
  else if (l.display === "grid") o.layout = { grid: l.gridTemplateColumns, gap: [l.rowGap, l.columnGap].filter(g => g && g !== "normal").join(" ") || undefined }
  if (l.wSize || l.hSize) o.size = [l.wSize, l.hSize].join("/")
  if (l.maxWidth && l.maxWidth !== "none") o.maxWidth = l.maxWidth
  if (n.render?.position && !["static", "relative"].includes(n.render.position)) o.position = n.render.position
  const kids = (n.children || []).map(k => node(cap, k, origin, { ...inherited, ...c })).filter(Boolean)
  if (kids.length) o.children = kids
  return o
}

// the text of each occurrence, so the worker can see which parts change between copies (CMS fields or properties)
function texts(cap, id, acc = []) { const n = cap.s.nodes[id]; if (!n) return acc; if (n.content?.length) acc.push(n.content.join(" ").trim().slice(0, 2000)); if (n.href) acc.push("link: " + n.href); (n.children || []).forEach(k => texts(cap, k, acc)); return acc }

const dir = path.join(OUTDIR, "extract"); fs.mkdirSync(dir, { recursive: true })
let count = 0
for (const comp of plan.components || []) {
  const ids = comp.nodeIds || []
  if (!ids.length) continue
  const out = { name: comp.name, basis: comp.basis || null, nodeIds: ids, note: "box = [x, y, width, height] in px from the top left of the first occurrence. Styles show only what differs from the parent or the default.", widths: {} }
  for (const [w, cap] of Object.entries(caps)) {
    const root = cap.s.nodes[ids[0]]
    if (!root) { out.widths[w] = null; continue }
    out.widths[w] = node(cap, ids[0], root.box || { x: 0, y: 0 }, {})
  }
  const w0 = caps[1440] ? 1440 : Object.keys(caps)[0]
  if (ids.length > 1 && caps[w0]) out.occurrences = ids.map(id => ({ id, content: texts(caps[w0], id) }))
  fs.writeFileSync(path.join(dir, file(comp.name) + ".json"), JSON.stringify(out, null, 1) + "\n")
  count++
}
console.log(`${count} extracts in ${dir}`)
