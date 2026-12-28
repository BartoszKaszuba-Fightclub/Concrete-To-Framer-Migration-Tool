#!/usr/bin/env node
// Proposes 3 Basis candidates for every repeated block of the captured page, from structure only, for the
// mapper agent (.cursor/SKILLS/ATOMIC/MAPPER.md). It decides nothing: the agent picks, names and files.
// Structure only means: counts of visible layers, texts, images, links and icons, and a short shape string
// in the same notation as the Basis catalogue (F = frame, T = text, I = image, Icon = icon). No class names,
// no framework rules, no site values.
//
// Input:  Database/digest/nesting/<site>/1440/default/structure.json (generic extractor)
//         Database/atomic/<site>/framer-assets-1440.json (framer-assets.mjs: the repeated groups)
//         Database/basis/catalog.json
// Output: Database/atomic/<site>/candidates.json
// Usage:  SITE=<site> node docs/atomic-reuse/scripts/kit/candidates.mjs
import fs from "node:fs"
import path from "node:path"

const SITE = process.env.SITE
if (!SITE) { console.error("Set SITE to the site folder name under Database/atomic/"); process.exit(2) }
const OUT = path.join("Database/atomic", SITE)
const S = JSON.parse(fs.readFileSync(path.join("Database/digest/nesting", SITE, "1440/default/structure.json"), "utf8"))
const assets = JSON.parse(fs.readFileSync(path.join(OUT, "framer-assets-1440.json"), "utf8"))
const catalog = JSON.parse(fs.readFileSync("Database/basis/catalog.json", "utf8"))
const N = S.nodes

const SKIP = new Set(["source", "script", "style", "noscript", "meta", "link", "br"])
const vis = id => { const n = N[id]; return n && !SKIP.has(n.tag) && n.render?.display !== "none" && n.render?.visibility !== "hidden" && ((n.box?.width || 0) * (n.box?.height || 0) > 0 || (n.children || []).length > 0) }   // a zero-height wrapper can hold visible children
const kids = id => (N[id]?.children || []).filter(vis)
const isText = n => n.content?.length && n.content.join("").trim()
const isImg = n => n.tag === "img" || n.tag === "picture" || n.tag === "video" || n.media?.length
const isIcon = n => n.tag === "svg" || n.tag === "i"

// shape in catalogue notation; a frame with a single child collapses into that child
function shape(id, depth = 0) {
  const n = N[id]
  if (isIcon(n)) return "Icon"
  if (isImg(n)) return "I"
  const k = kids(id)
  if (!k.length) return isText(n) ? "T" : "F"
  if (k.length === 1 && !isText(n)) return shape(k[0], depth)
  if (depth > 6) return "F(…)"
  return "F(" + k.map(c => shape(c, depth + 1)).join(",") + ")"
}
function slots(id) {
  const s = { layers: 0, text: 0, image: 0, link: 0, icon: 0 }
  const walk = x => { if (!vis(x)) return; const n = N[x]; s.layers++; if (isText(n)) s.text++; if (isImg(n)) { s.image++; return } if (isIcon(n)) { s.icon++; return } if (n.tag === "a" && n.href) s.link++; (n.children || []).forEach(walk) }
  walk(id)
  return s
}
const firstText = id => { const out = []; const walk = x => { if (!vis(x) || out.length >= 3) return; const n = N[x]; if (isText(n)) out.push(n.content.join(" ").trim().slice(0, 60)); (n.children || []).forEach(walk) }; walk(id); return out }
const dist = (a, b) => Math.abs(a.text - (b.text || 0)) + 2 * Math.abs(a.image - (b.image || 0)) + Math.abs(Math.min(a.link, 1) - Math.min(b.link || 0, 1)) + Math.abs(Math.min(a.icon, 1) - Math.min(b.icon || 0, 1)) + Math.abs(a.layers - (b.layers || 0)) / 10
// a Basis component named after the block's kind (Navigation, Footer, Form) is always a candidate:
// its catalogue counts can be empty when its parts are nested components
const cand = (s, folder, kind) => catalog.components
  .map(c => ({ name: c.name, folder: c.folder, distance: +dist(s, { ...c.slots, layers: c.layers }).toFixed(1), shape: c.structure, layers: c.layers, variants: c.variants, properties: (c.variables || []).map(v => v.name + ":" + v.type) }))
  .sort((a, b) => (b.name.toLowerCase() === kind) - (a.name.toLowerCase() === kind) || (a.folder === folder ? 0 : 1) - (b.folder === folder ? 0 : 1) || a.distance - b.distance)
  .slice(0, 3)

const blocks = []
const add = (kind, folder, g, ids) => {
  ids = (ids || []).filter(id => N[id])
  if (!ids.length) return
  const s = slots(ids[0])
  const shapes = [...new Set(ids.map(id => shape(id)))]
  blocks.push({ id: g.id, kind, suggestedFolder: folder, count: ids.length, nodeIds: ids, size: g.size, box: ['x', 'y', 'width', 'height'].map(k => Math.round(N[ids[0]].box?.[k] || 0)), slots: s, shape: shapes[0], sameShape: shapes.length === 1, texts: firstText(ids[0]), candidates: cand(s, folder, kind) })
}
const C = assets.components
for (const g of C.buttons || []) add("button", "Buttons", g, g.nodeIds)
for (const g of C.cards || []) add("card", "Cards", g, g.nodeIds)
for (const g of C.navigation || []) add(N[g.id]?.tag === "footer" ? "footer" : "navigation", N[g.id]?.tag === "footer" ? "Templates" : "Navigation", g, [g.id])
for (const g of C.forms || []) add("form", "Forms", g, [g.id])
for (const g of C.specials || []) add("special", "Specials", g, g.nodeIds)
// page sections are not mapped here: the section worker builds them from the finished components
const sections = (C.templates || []).map(t => ({ id: t.id, size: t.size, heading: t.heading }))

fs.writeFileSync(path.join(OUT, "candidates.json"), JSON.stringify({ site: SITE, generated: new Date().toISOString(), note: "Structure-only proposals. The mapper agent decides.", blocks, sections }, null, 1) + "\n")
console.log(`${blocks.length} blocks, ${sections.length} sections -> ${path.join(OUT, "candidates.json")}`)
