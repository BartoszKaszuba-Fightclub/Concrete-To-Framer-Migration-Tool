// Section 11 at 390px. Run with the Framer exec tool (parameter "program"). Safe to run again.
// Run 1 creates the 390px replica and returns { created: true }. Run it again: it patches and returns screenshots.
// Save the result text to Database/breakpoints/home/390/11-390-result.json, then run:
//   node scripts/digest/bp-check.mjs --slug home --width 390 --section 11 --out Database/breakpoints/home
// Your own fixes go in FIX, keyed by plan id (the n-000000 at the start of the layer name). Then run again.
//   FIX = { "n-000293": { width: "1fr" }, "n-000301": { height: "320px" }, "n-000400": { visible: false } }
//   Keys "n-000123:text" patch the text label inside a button frame. Keys "name:Background" patch a layer that has no plan id, by its layer name.
//   { $order: ["n-000069", "n-000070"] } puts the children of that layer in this order (a replica may reorder, never move to another parent).
const FIX = {
}
const DATA = {"primary":"CkpHg0y8u","width":"390px","left":"-1400px","roots":[{"capture":"n-000592","plan":{"n-000592":{"k":"frame","o":["n-000593","n-000655"]},"n-000593":{"k":"frame","o":["n-000594"]},"n-000594":{"k":"frame","o":["n-000595"]},"n-000595":{"k":"frame","o":["n-000596","n-000608","n-000623","n-000640"]},"n-000596":{"k":"frame","o":["n-000597"]},"n-000597":{"k":"frame","o":["n-000598","n-000600","n-000601","n-000602","n-000603","n-000605"]},"n-000598":{"k":"leaf","o":[]},"n-000600":{"k":"text","o":[]},"n-000601":{"k":"text","o":[]},"n-000602":{"k":"text","o":[]},"n-000603":{"k":"text","o":[]},"n-000605":{"k":"frame","o":["n-000606"]},"n-000606":{"k":"frame","o":["n-000607"]},"n-000607":{"k":"text","o":[]},"n-000608":{"k":"frame","o":["n-000609"]},"n-000609":{"k":"frame","o":["n-000611","n-000612"]},"n-000611":{"k":"text","o":[]},"n-000612":{"k":"frame","o":["n-000613","n-000615","n-000617","n-000619","n-000621"]},"n-000613":{"k":"text","o":[]},"n-000615":{"k":"text","o":[]},"n-000617":{"k":"text","o":[]},"n-000619":{"k":"text","o":[]},"n-000621":{"k":"text","o":[]},"n-000623":{"k":"frame","o":["n-000624"]},"n-000624":{"k":"frame","o":["n-000626","n-000627"]},"n-000626":{"k":"text","o":[]},"n-000627":{"k":"frame","o":["n-000628","n-000630","n-000632","n-000634","n-000636","n-000638"]},"n-000628":{"k":"text","o":[]},"n-000630":{"k":"text","o":[]},"n-000632":{"k":"text","o":[]},"n-000634":{"k":"text","o":[]},"n-000636":{"k":"text","o":[]},"n-000638":{"k":"text","o":[]},"n-000640":{"k":"frame","o":["n-000641"]},"n-000641":{"k":"frame","o":["n-000643","n-000644"]},"n-000643":{"k":"text","o":[]},"n-000644":{"k":"frame","o":["n-000645","n-000647","n-000649","n-000651","n-000653"]},"n-000645":{"k":"text","o":[]},"n-000647":{"k":"text","o":[]},"n-000649":{"k":"text","o":[]},"n-000651":{"k":"text","o":[]},"n-000653":{"k":"text","o":[]},"n-000655":{"k":"frame","o":["n-000656"]},"n-000656":{"k":"frame","o":["n-000657"]},"n-000657":{"k":"frame","o":["n-000658","n-000665"]},"n-000658":{"k":"frame","o":["n-000660"]},"n-000660":{"k":"frame","o":["n-000661","n-000663"]},"n-000661":{"k":"text","o":[]},"n-000663":{"k":"text","o":[]},"n-000665":{"k":"frame","o":["n-000667"]},"n-000667":{"k":"frame","o":["n-000668","n-000670","n-000672","n-000674"]},"n-000668":{"k":"text","o":[]},"n-000670":{"k":"text","o":[]},"n-000672":{"k":"text","o":[]},"n-000674":{"k":"text","o":[]}}}],"patch":{"n-000592":{"width":"390px","padding":"64px 0px 63.99px 0px","gap":"0px"},"n-000594":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000595":{"width":"1fr","padding":"0px 0px 0px 0px","gap":"0px","stackDirection":"vertical","stackDistribution":"start"},"n-000596":{"width":"1fr","padding":"0px 12px 32px 12px"},"spacer:n-000603":{"height":"16px"},"n-000597":{"width":"1fr","padding":"0px 0px 32px 0px"},"n-000605":{"width":"1fr","padding":"32px 0px 0px 0px"},"n-000606":{"width":"1fr","padding":"13.19px 92.11px 13.19px 92.09px"},"n-000608":{"width":"1fr","padding":"0px 12px 32px 12px"},"n-000609":{"width":"1fr","padding":"0px 0px 48px 0px"},"n-000612":{"width":"1fr"},"n-000623":{"width":"1fr","padding":"0px 12px 32px 12px"},"n-000624":{"width":"1fr","padding":"0px 0px 48px 0px"},"n-000627":{"width":"1fr"},"n-000640":{"width":"1fr","padding":"0px 12px 32px 12px"},"n-000641":{"width":"1fr","padding":"0px 0px 48px 0px"},"n-000644":{"width":"1fr"},"n-000656":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000657":{"width":"1fr","stackDirection":"vertical"},"n-000658":{"width":"1fr","padding":"0px 12px 16px 12px"},"n-000660":{"width":"1fr","padding":"0px 34.79px 0px 34.8px"},"n-000661":{"width":"111px","fontSize":"13.008px","lineHeight":"19.512px"},"n-000663":{"width":"139px","fontSize":"13.008px","lineHeight":"19.512px"},"n-000665":{"width":"1fr"},"n-000667":{"width":"1fr","padding":"0px 30.49px 7.99px 30.47px"},"n-000668":{"width":"69px","fontSize":"13.008px","lineHeight":"19.512px"},"n-000670":{"width":"90px","fontSize":"13.008px","lineHeight":"19.512px"},"n-000672":{"width":"52px","fontSize":"13.008px","lineHeight":"19.512px"},"n-000674":{"width":"158px","fontSize":"13.008px","lineHeight":"19.512px"}},"shots":["n-000595","n-000657","n-000597","n-000609","n-000624","n-000641","n-000660","n-000667"]}
const { tree } = api
const id = n => typeof n === "string" ? n : n.id
const comp = await tree.getParentNodeFor(DATA.primary)
const variants = (comp.children || []).map(c => tree.get(id(c))).filter(Boolean)
const rep = variants.find(v => v.id !== DATA.primary && v.width === DATA.width && !v.gesture)
if (!rep) {
  tree.createVariant(DATA.primary, "bp-390-11", { gesture: null, left: DATA.left, width: DATA.width })
  return { created: true, next: "Run this same program again." }
}
const REPLICA = rep.id
const kindOf = n => n.type === "RichTextNode" ? "text" : (n.type === "FrameNode" ? "frame" : "leaf")
// 1. plan id -> primary layer id. First by layer name ("n-000123 Title"), then by walking the plan order.
const map = {}, labelOf = {}, spacerOf = {}, parentOf = {}
for (const n of tree.walk(DATA.primary)) {
  for (const c of n.children || []) parentOf[id(c)] = n.id
  const m = /^(n-\d+)(?:([-\s])(.*))?$/.exec(n.name || ""); if (!m) continue
  if (!m[2]) map[m[1]] = n.id
  else if (m[2] === " " && /^spacer$/i.test(m[3])) spacerOf[m[1]] = n.id
  else if (m[2] === " ") map[m[1]] ||= n.id
  else if (m[3] === "text" || m[3] === "label") labelOf[m[1]] = n.id
}
const byName = Object.keys(map).length
const kidsOf = n => (n.children || []).map(c => tree.get(id(c))).filter(Boolean)
const walk = (fid, pid, PLAN) => {
  const n = tree.get(fid); if (!n || !PLAN[pid]) return
  map[pid] ||= fid
  const all = kidsOf(n), want = PLAN[pid].o
  if (PLAN[pid].k === "text" && kindOf(n) === "frame") { const t = all.filter(c => kindOf(c) === "text"); if (t.length === 1) labelOf[pid] ||= t[0].id }
  let spare = all.length - want.length, pending = null, kept = []
  for (const k of all) { if (spare > 0 && kindOf(k) === "frame" && !(k.children || []).length) { pending = k.id; spare-- } else { kept.push({ k, sp: pending }); pending = null } }
  if (kept.length !== want.length) return
  kept.forEach(({ k, sp }, i) => { if (sp) spacerOf[want[i]] ||= sp; walk(k.id, want[i], PLAN) })
}
if (DATA.roots.length === 1) walk(DATA.primary, DATA.roots[0].capture, DATA.roots[0].plan)
else { const kids = kidsOf(tree.get(DATA.primary)); if (kids.length === DATA.roots.length) kids.forEach((k, i) => walk(k.id, DATA.roots[i].capture, DATA.roots[i].plan)) }
if (DATA.roots.length === 1) map[DATA.roots[0].capture] ||= DATA.primary
const target = pid => { const p = map[pid]; return p == null ? null : (p === DATA.primary ? REPLICA : REPLICA + p) }
// "1fr" fills only inside a stack or grid. Elsewhere fill is "100%".
// A fill width inside a parent that hugs its content collapses the text to one letter per line: skip it.
const fill = (pid, v) => {
  if (v !== "1fr") return v
  const pp = parentOf[map[pid]]; if (!pp) return v
  const par = tree.get(REPLICA + pp) || tree.get(pp)
  if (!par || par.width === "auto") return null
  return par.layout === "stack" || par.layout === "grid" ? v : "100%"
}
// FIX keys can also name a layer that has no plan id: "name:Background"
const byLayerName = name => { for (const n of tree.walk(DATA.primary)) if (n.name === name) return n.id; return null }
// 2. reset every layer inside the replica, so the result is always the patch list plus FIX, nothing older
let reset = 0
for (const n of [...tree.walk(REPLICA)]) if (n.id !== REPLICA) { try { tree.resetOverrides(n.id); reset++ } catch (e) {} }
// 3. patch list, then FIX
const applied = [], refused = [], missing = []
const put = (key, nid, set) => { try { tree.patch(nid, set); applied.push(key) } catch (e) { refused.push({ key, set, error: String(e && e.message || e) }) } }
const apply = (key, set0) => {
  const set = { ...set0 }
  let pid = key, label = false
  if (key.startsWith("spacer:")) { const sp = spacerOf[key.slice(7)]; if (!sp) return missing.push(key); return put(key, REPLICA + sp, set) }
  if (key.startsWith("name:")) { const nid = byLayerName(key.slice(5)); if (!nid) return missing.push(key); return put(key, nid === DATA.primary ? REPLICA : REPLICA + nid, set) }
  if (key.endsWith(":text")) { pid = key.slice(0, -5); label = true }
  // $order: the children of this layer in the new order (plan ids). A replica may reorder, never re-parent.
  if (set.$order) { const order = set.$order; delete set.$order; const par = target(pid); order.forEach((c, i) => { const t = target(c); if (!t || !par) return missing.push(key + ":$order:" + c); try { tree.move(t, par, i); applied.push(key + ":$order") } catch (e) { refused.push({ key, set: { $order: c }, error: String(e && e.message || e) }) } }); if (!Object.keys(set).length) return }
  if (set.width) { const w = key in FIX ? set.width : fill(pid, set.width); if (w == null) delete set.width; else set.width = w }
  const font = {}; for (const f of ["fontSize", "lineHeight", "letterSpacing"]) if (f in set) { font[f] = set[f]; delete set[f] }
  if (Object.keys(font).length && "fontSize" in font) font.textStylePreset = null
  const tgt = target(pid); if (!tgt) return missing.push(key)
  const textId = labelOf[pid] ? REPLICA + labelOf[pid] : tgt
  if (label) { if (!labelOf[pid]) return missing.push(key); return put(key, textId, { ...set, ...font }) }
  if (Object.keys(font).length) put(key + ":font", textId, font)
  if (Object.keys(set).length) put(key, tgt, set)
}
for (const [k, v] of Object.entries(DATA.patch)) apply(k, v)
for (const [k, v] of Object.entries(FIX)) apply(k, v)
// 4. sweep: a child wider than its parent's inner width gets the fill width
const px = v => /px$/.test(String(v)) ? parseFloat(v) : null
const swept = []
const sweep = (nid, inner, parentLayout) => {
  const n = tree.get(nid); if (!n || n.visible === false) return
  let w = px(n.width)
  if (n.position !== "absolute" && inner != null && w != null && w > inner + 0.5) { const v = parentLayout === "stack" || parentLayout === "grid" ? "1fr" : "100%"; try { tree.patch(nid, { width: v }); swept.push(n.name) } catch (e) { refused.push({ key: n.name, set: { width: v }, error: String(e) }) } w = inner }
  const nin = w != null ? w - (px(n.paddingLeft) || 0) - (px(n.paddingRight) || 0) : (n.width === "auto" ? null : inner)
  for (const c of n.children || []) sweep(id(c), nin, n.layout)
}
const root = tree.get(REPLICA)
for (const c of root.children || []) sweep(id(c), px(root.width) - (px(root.paddingLeft) || 0) - (px(root.paddingRight) || 0), root.layout)
// 5. screenshots: the whole replica, then each block in DATA.shots
const ids = ["root", ...DATA.shots.filter(p => map[p] && map[p] !== DATA.primary)]
const got = await Promise.allSettled(ids.map(p => tree.screenshot(p === "root" ? REPLICA : REPLICA + map[p])))
const shots = {}; ids.forEach((p, i) => { if (got[i].status === "fulfilled") shots[p] = got[i].value })
const total = new Set(DATA.roots.flatMap(r => Object.keys(r.plan))).size
return { replica: REPLICA, matched: Object.keys(map).length + "/" + total, byName, reset, applied: applied.length, refused, missing, swept, shots }
