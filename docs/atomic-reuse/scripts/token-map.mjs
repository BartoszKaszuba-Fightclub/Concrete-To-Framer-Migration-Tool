// Milestone 4: map measured colours and text treatments onto Basis role names.
// Usage: node docs/atomic-reuse/scripts/token-map.mjs   (SITE env, default zeppelin-cat)
// Output: Database/atomic/<site>/token-map.json and token-map.md
// Fonts (font gate F3, research/custom-fonts.md section 3): reads fonts.json (font-capture.mjs), framer-fonts.json
// (00-fonts result) and kit-config.json { "syntheticBold": "regular" | "static-bold" | "fallback" } from the same
// folder; each missing file means the FONT_MAP fallback with the reason in the "Font substitutions" table.
import fs from "node:fs"
import { loadCapture, rgba, isClear, key, lum, contrast, chroma, hue, visibleFn, hasOwnText, textOf, mapFont, mapWeight, px, treatmentKey, writeOut, WIDTHS, BASE, OUT, FONT_MAP } from "./capture-lib.mjs"
import { resolveFont, SYNTHETIC_BOLD } from "./font-lib.mjs"

const t0 = Date.now()
const caps = Object.fromEntries(WIDTHS.map(w => [w, loadCapture(w)]))
// Desktop values come from the 1440 capture (plan, Decisions: Breakpoints); tablet 810, phone 390
const { N, C } = caps[BASE]
const vis = visibleFn(N)
const catalog = JSON.parse(fs.readFileSync("Database/basis/catalog.json"))
const readOpt = f => fs.existsSync(`${OUT}/${f}`) ? JSON.parse(fs.readFileSync(`${OUT}/${f}`)) : null
const fontsJson = readOpt("fonts.json"), framerFonts = readOpt("framer-fonts.json"), config = readOpt("kit-config.json") || {}
// default "regular" until the author chooses (directive 2026-12-10)
const syntheticBold = config.syntheticBold || "regular"
if (!SYNTHETIC_BOLD.includes(syntheticBold)) throw new Error(`kit-config.json syntheticBold must be one of ${SYNTHETIC_BOLD.join(", ")}`)
const fontFor = k => {
  const family = k.fontFamily.split(",")[0].replace(/["']/g, "").trim(), weight = Number(k.fontWeight)
  return resolveFont({ family, weight, style: k.fontStyle || "normal" }, fontsJson, framerFonts, syntheticBold, { font: mapFont(k.fontFamily), weight: mapWeight(k.fontWeight) })
}

// ---------- colours (R3 rules, simplified and recorded) ----------
const use = {} // key -> {c, text, textW, bg, area, border, onAccent, bgs:{}}
const U = c => (use[key(c)] ||= { c, text: 0, textW: 0, bg: 0, area: 0, border: 0, onAccent: 0, bgs: {} })
const bgOf = id => { let n = N[id]; while (n) { const k = C[n === N[id] ? id : null]; n = N[n.parentId] } return null }
const ownBg = {}
for (const [id, n] of Object.entries(N)) if (C[id] && !isClear(C[id].backgroundColor)) ownBg[id] = rgba(C[id].backgroundColor)
const behind = id => { let p = id; while (p) { if (ownBg[p]) return ownBg[p]; p = N[p]?.parentId } return { r: 255, g: 255, b: 255, a: 1 } }
for (const [id, n] of Object.entries(N)) {
  if (!vis(id) || !C[id]) continue
  const k = C[id], b = n.box || {}
  if (ownBg[id]) { const u = U(ownBg[id]); u.bg++; u.area += (b.width || 0) * (b.height || 0) }
  if (hasOwnText(n)) {
    const c = rgba(k.color); if (c) { const u = U(c); const len = textOf(N, id).trim().length; u.text++; u.textW += len * parseFloat(k.fontSize); const bg = behind(id); u.bgs[key(bg)] = (u.bgs[key(bg)] || 0) + 1; if (chroma(bg) > 0.3) u.onAccent++ }
  }
  if (k.borderTopWidth && k.borderTopWidth !== "0px" && k.borderTopStyle !== "none") { const c = rgba(k.borderTopColor); if (c) U(c).border++ }
}
const all = Object.values(use)
const accent = u => chroma(u.c) > 0.15
const roles = []
const assign = (u, folder, name, rule) => { roles.push({ folder, name, value: key(u.c), rule, usage: { text: u.text, background: u.bg, border: u.border, area: Math.round(u.area) } }); u.done = true }
// 3.4/3.3 accents first
const stateHue = h => h < 20 || h > 340 ? "Error" : h < 70 ? "Warning" : h < 170 ? "Success" : h < 260 ? "Info" : null
const accents = all.filter(accent).sort((a, b) => (b.area + b.textW) - (a.area + a.textW))
let brand = 0
for (const u of accents) {
  if (u.area > 0 || u.textW > 2000) assign(u, "Accent", brand++ ? `Brand ${brand}` : "Brand", "3.4 saturated colour on fills or much text: brand accent")
  else { const s = stateHue(hue(u.c)); assign(u, "Accent", s || "Brand " + ++brand, s ? `3.3 state hue (${Math.round(hue(u.c))} deg)` : "3.4 brand accent") }
}
// 3.2 text on accent fills -> Text Inverse
const inv = all.filter(u => !u.done && u.onAccent > 0 && u.onAccent >= u.text / 3).sort((a, b) => b.onAccent - a.onAccent)[0]
// Text ladder
const textC = all.filter(u => !u.done && u.text > 0).sort((a, b) => b.textW - a.textW)
const ladder = ["Text Primary", "Text Secondary", "Text Tertiary", "Text Quaternary", "Text Quinary"]
let ti = 0
const prim = textC[0]
for (const u of textC) {
  if (u === inv) { assign(u, "Text", "Text Inverse", "3.2 text drawn on an accent fill"); continue }
  if (u.text < u.bg && u.area > 0) continue // mainly a surface; placed below with a second reference
  assign(u, "Text", ladder[ti++], ti === 1 ? "4.1 largest text weight" : "4.1 next by text weight")
}
// Surfaces by painted area
const surf = ["Surface Primary", "Surface Secondary", "Surface Tertiary", "Surface Elevated", "Surface Quaternary", "Surface Quinary"]
let si = 0
for (const u of all.filter(u => u.bg > 0 && !accent(u)).sort((a, b) => b.area - a.area)) {
  roles.push({ folder: "Surface", name: surf[si++], value: key(u.c), rule: si === 1 ? "4.2 largest painted area" : "4.2 next by painted area", usage: { background: u.bg, area: Math.round(u.area) }, alsoText: u.done || undefined })
  u.done = true
}
// Borders
const bord = all.filter(u => u.border > 0).sort((a, b) => b.border - a.border)
bord.forEach((u, i) => roles.push({ folder: "Border", name: ["Border Default", "Border Strong", "Border Subtle"][i] || `Border ${i + 1}`, value: key(u.c), rule: i ? "4.3 next border colour" : "4.3 most frequent border colour", usage: { border: u.border } }))
// Gradients stay primitives
const gradients = [...new Set(Object.entries(C).filter(([id, k]) => vis(id) && /gradient/.test(k.backgroundImage || "")).map(([, k]) => k.backgroundImage))]

// ---------- text styles ----------
const basisText = catalog.textStyles
const cat = name => /^H\d/.test(name) ? "Headings" : /^Lead/.test(name) ? "Lead" : /^(Body|Caption)/.test(name) ? "Body" : /^Label/.test(name) ? "Labels" : /^Button/.test(name) ? "Buttons" : "Other"
const inBtn = id => { let p = N[id]; while (p) { if ((p.classes || []).includes("btn")) return true; p = N[p.parentId] } return false }
const treatments = {}
for (const [id, n] of Object.entries(N)) {
  if (!hasOwnText(n) || !C[id] || !textOf(N, id).trim()) continue
  const anyVis = WIDTHS.some(w => visibleFn(caps[w].N)(id))
  if (!anyVis) continue
  // The responsive sizes are part of the treatment: a text with the same desktop look but another tablet or
  // phone size gets its own style, because a style holds one size per width slot (Framer test 5) and a
  // per-layer font size next to a text style is not kept (a 14 px phone text came out at the style's 16 px).
  const resp = [810, 390].map(w => { const kk = caps[w].C[id]; return kk ? kk.fontSize + "/" + kk.lineHeight : "-" }).join("|")
  const k = C[id], tk = treatmentKey(k) + "|" + resp
  const t = treatments[tk] ||= { key: tk, k, count: 0, tags: {}, btn: 0, nodes: [], sizes: { 810: {}, 390: {} }, colors: {} }
  t.count++; t.tags[n.tag] = (t.tags[n.tag] || 0) + 1; if (inBtn(id)) t.btn++; t.nodes.push(id)
  t.colors[key(rgba(k.color))] = (t.colors[key(rgba(k.color))] || 0) + 1
  for (const w of [810, 390]) { const kk = caps[w].C[id]; if (kk) { const s = kk.fontSize + "/" + kk.lineHeight; t.sizes[w][s] = (t.sizes[w][s] || 0) + 1 } }
}
const used = new Set()
const textMap = []
const top = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0]?.[0]
for (const t of Object.values(treatments).sort((a, b) => parseFloat(b.k.fontSize) - parseFloat(a.k.fontSize) || b.count - a.count)) {
  const size = parseFloat(t.k.fontSize), wgt = Number(t.k.fontWeight), tag = top(t.tags)
  const category = t.btn > t.count / 2 ? "Buttons" : /^h[1-6]$/.test(tag) || (wgt >= 600 && size >= 24) ? "Headings" : tag === "a" || tag === "label" || t.k.textTransform === "uppercase" || wgt >= 600 ? "Labels" : size >= 20 ? "Lead" : "Body"
  const cands = basisText.filter(b => cat(b.name) === category).sort((a, b) => Math.abs(parseFloat(a.size) - size) - Math.abs(parseFloat(b.size) - size))
  let pick = cands.find(b => !used.has(b.name)), rule = "nearest unused Basis size in the category"
  let name = pick?.name
  if (!pick) { pick = cands[0]; name = `${pick.name} ${[...used].filter(u => u === pick.name || new RegExp("^" + pick.name + " \\d+$").test(u)).length + 1}`; rule = "category full: numbered copy of the nearest style" }
  used.add(name)
  const sz = w => { const s = top(t.sizes[w]); return s ? { fontSize: px(s.split("/")[0]) + "px", lineHeight: px(s.split("/")[1]) + "px", conflicts: Object.keys(t.sizes[w]).length - 1 } : null }
  textMap.push({
    name, basisId: pick.id, basisName: pick.name, category, rule, tag: /^h[1-6]$/.test(tag) ? tag : "p", count: t.count, sourceKey: t.key,
    ...(f => ({ font: f.font, sourceFont: t.k.fontFamily.split(",")[0], weight: f.weight, sourceWeight: Number(t.k.fontWeight), fontStatus: f.status, fontReason: f.reason }))(fontFor(t.k)),
    fontSize: px(t.k.fontSize) + "px", lineHeight: (t.k.lineHeight === "normal" ? Math.round(size * 1.2) : px(t.k.lineHeight)) + "px",
    letterSpacing: t.k.letterSpacing === "normal" ? "0em" : px(t.k.letterSpacing) + "px", transform: t.k.textTransform,
    color: top(t.colors), tablet: sz(810), phone: sz(390), nodes: t.nodes
  })
}
const textByNode = {}
for (const s of textMap) for (const id of s.nodes) textByNode[id] = s.name

// one row per source family + weight: what Framer draws, why, and which styles and nodes it affects
const fontRows = {}
for (const s of textMap) {
  const r = fontRows[s.sourceFont + "|" + s.sourceWeight] ||= { source: s.sourceFont.replace(/["']/g, ""), sourceWeight: s.sourceWeight, font: s.font, weight: s.weight, status: s.fontStatus, reason: s.fontReason, styles: [], nodes: 0 }
  r.styles.push(s.name); r.nodes += s.count
}
const fontBlock = {
  syntheticBold, inputs: { fontsJson: !!fontsJson, framerFonts: !!framerFonts }, fallbackMap: FONT_MAP,
  // files to upload: the faces behind the text styles (and the static bold files when syntheticBold is "static-bold")
  upload: [...new Set(Object.values(fontRows).flatMap(r => {
    const u = fontsJson?.used.find(x => x.family === r.source && x.weight === r.sourceWeight && x.needsUpload)
    return u ? [u.face, ...(syntheticBold === "static-bold" && u.staticBold ? [u.staticBold] : [])].map(f => (f.file || f.url).split("/").pop()) : []
  }))],
  sources: Object.values(fontRows).sort((a, b) => a.source.localeCompare(b.source) || a.sourceWeight - b.sourceWeight)
}
const colorRole = v => roles.find(r => r.value === v && r.folder === "Text") || roles.find(r => r.value === v)
const out = {
  site: "zeppelin-cat", generated: new Date().toISOString().slice(0, 10), ms: Date.now() - t0,
  fonts: fontBlock,
  colors: roles, gradients,
  textStyles: textMap.map(({ nodes, ...s }) => ({ ...s, colorStyle: colorRole(s.color) ? `${colorRole(s.color).folder}/${colorRole(s.color).name}` : null, nodes: nodes.length })),
  linkStyle: { name: "Link", color: roles.find(r => r.value === "rgba(254, 254, 254, 1)")?.name },
  textByNode,
  unusedBasis: {
    colors: catalog.colorStyles.map(c => c.name).length,
    text: basisText.filter(b => !used.has(b.name)).map(b => b.name)
  }
}
writeOut("token-map.json", out)
const md = [`# Token map: ${out.site}`, "", `Generated ${out.generated} in ${out.ms} ms by \`docs/atomic-reuse/scripts/token-map.mjs\`.`, "", "## Colours", "", "| Folder | Role | Value | Rule |", "| --- | --- | --- | --- |",
  ...roles.map(r => `| ${r.folder} | ${r.name} | ${r.value} | ${r.rule} |`), "", "## Text styles", "", "| Style | Basis start | Tag | Font | Size 1440 / 810 / 390 | Count | Rule |", "| --- | --- | --- | --- | --- | --- | --- |",
  ...out.textStyles.map(s => `| ${s.name} | ${s.basisName} | ${s.tag} | ${s.font} ${s.weight} (source ${s.sourceFont} ${s.sourceWeight}) | ${s.fontSize}/${s.lineHeight} · ${s.tablet?.fontSize || "-"} · ${s.phone?.fontSize || "-"} | ${s.count} | ${s.rule} |`),
  "", "## Font substitutions", "", `Real font when Framer lists it, else the fallback (\`FONT_MAP\`). Synthetic bold: \`${syntheticBold}\` (kit-config.json). Inputs: fonts.json ${fontsJson ? "yes" : "no"}, framer-fonts.json ${framerFonts ? "yes" : "no"}.`, "",
  "| Source family and weight | Framer family used | Status | Reason | Affected styles | Nodes |", "| --- | --- | --- | --- | --- | --- |",
  ...fontBlock.sources.map(r => `| ${r.source} ${r.sourceWeight} | ${r.font} ${r.weight} | ${r.status} | ${r.reason} | ${r.styles.join(", ")} | ${r.nodes} |`),
  ...(fontBlock.upload.length ? ["", "Upload in Workspace Settings → Fonts: " + fontBlock.upload.join(", ")] : [])]
writeOut("token-map.md", md.join("\n") + "\n")
console.log("fonts: " + fontBlock.sources.map(r => `${r.source} ${r.sourceWeight} -> ${r.font} ${r.weight} ${r.status}`).join("; "))
console.log(`token-map: ${roles.length} colour roles, ${textMap.length} text styles, ${Object.keys(textByNode).length} text nodes, ${out.ms} ms`)
console.log(roles.map(r => `${r.folder}/${r.name} ${r.value}`).join("\n"))
console.log(out.textStyles.map(s => `${s.name} <- ${s.sourceKey} tab ${s.tablet?.fontSize}(${s.tablet?.conflicts}) ph ${s.phone?.fontSize}(${s.phone?.conflicts})`).join("\n"))
