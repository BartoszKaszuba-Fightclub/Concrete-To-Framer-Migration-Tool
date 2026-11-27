// Section 09 at 810px. Run with the Framer exec tool (parameter "program"). Safe to run again.
// Run 1 creates the 810px replica and returns { created: true }. Run it again: it patches and returns screenshots.
// Save the result text to Database/breakpoints/home/810/09-810-result.json, then run:
//   node scripts/digest/bp-check.mjs --slug home --width 810 --section 09 --out Database/breakpoints/home
// Your own fixes go in FIX, keyed by plan id (the n-000000 at the start of the layer name). Then run again.
//   FIX = { "n-000293": { width: "1fr" }, "n-000301": { height: "320px" }, "n-000400": { visible: false } }
//   Keys "n-000123:text" patch the text label inside a button frame. Keys "name:Background" patch a layer that has no plan id, by its layer name.
//   { $order: ["n-000069", "n-000070"] } puts the children of that layer in this order (a replica may reorder, never move to another parent).
const FIX = {
}
const DATA = {"primary":"bcLbcIjnB","width":"810px","left":"-910px","roots":[{"capture":"n-000542","plan":{"n-000542":{"k":"frame","o":["n-000543"]},"n-000543":{"k":"frame","o":["n-000544","n-000550","n-000580"]},"n-000544":{"k":"frame","o":["n-000545"]},"n-000545":{"k":"frame","o":["n-000546"]},"n-000546":{"k":"frame","o":["n-000547","n-000549"]},"n-000547":{"k":"text","o":[]},"n-000549":{"k":"text","o":[]},"n-000550":{"k":"frame","o":["n-000551"]},"n-000551":{"k":"frame","o":["n-000552","n-000559","n-000566","n-000573"]},"n-000552":{"k":"frame","o":["n-000553"]},"n-000553":{"k":"frame","o":["n-000554","n-000556"]},"n-000554":{"k":"frame","o":["n-000555"]},"n-000555":{"k":"leaf","o":[]},"n-000556":{"k":"frame","o":["n-000557","n-000558"]},"n-000557":{"k":"text","o":[]},"n-000558":{"k":"text","o":[]},"n-000559":{"k":"frame","o":["n-000560"]},"n-000560":{"k":"frame","o":["n-000561","n-000563"]},"n-000561":{"k":"frame","o":["n-000562"]},"n-000562":{"k":"leaf","o":[]},"n-000563":{"k":"frame","o":["n-000564","n-000565"]},"n-000564":{"k":"text","o":[]},"n-000565":{"k":"text","o":[]},"n-000566":{"k":"frame","o":["n-000567"]},"n-000567":{"k":"frame","o":["n-000568","n-000570"]},"n-000568":{"k":"frame","o":["n-000569"]},"n-000569":{"k":"leaf","o":[]},"n-000570":{"k":"frame","o":["n-000571","n-000572"]},"n-000571":{"k":"text","o":[]},"n-000572":{"k":"text","o":[]},"n-000573":{"k":"frame","o":["n-000574"]},"n-000574":{"k":"frame","o":["n-000575","n-000577"]},"n-000575":{"k":"frame","o":["n-000576"]},"n-000576":{"k":"leaf","o":[]},"n-000577":{"k":"frame","o":["n-000578","n-000579"]},"n-000578":{"k":"text","o":[]},"n-000579":{"k":"text","o":[]},"n-000580":{"k":"frame","o":["n-000581"]},"n-000581":{"k":"frame","o":["n-000582"]},"n-000582":{"k":"frame","o":["n-000583"]},"n-000583":{"k":"text","o":[]}}}],"patch":{"n-000542":{"width":"810px","padding":"64px 45px 64px 45px"},"spacer:n-000580":{"height":"24px"},"n-000543":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000544":{"width":"1fr","padding":"0px 0px 0px 0px"},"n-000545":{"width":"1fr"},"n-000546":{"width":"1fr","gap":"31.99px"},"n-000547":{"fontSize":"32px","lineHeight":"36.8px"},"n-000549":{"fontSize":"15.008px","lineHeight":"26.0139px"},"n-000550":{"width":"672px"},"n-000551":{"layout":"grid","gridColumnCount":2,"gap":"0px 0px","width":"696px"},"n-000552":{"width":"348px","padding":"0px 12px 40px 12px"},"n-000553":{"width":"1fr","padding":"0px 33.84px 0px 0px","gap":"24px","stackDistribution":"start"},"n-000555":{"width":"1fr"},"n-000556":{"width":"232.16px","gap":"4.01px"},"n-000559":{"width":"348px","padding":"0px 12px 40px 12px"},"n-000560":{"width":"1fr","padding":"0px 39.03px 0px 0px","gap":"24px","stackDistribution":"start"},"n-000562":{"width":"1fr"},"n-000563":{"width":"226.97px"},"n-000566":{"width":"348px","padding":"0px 12px 40px 12px"},"n-000567":{"width":"1fr","padding":"0px 65.97px 0px 0px","gap":"24px","stackDistribution":"start"},"n-000569":{"width":"1fr"},"n-000570":{"gap":"4px"},"n-000573":{"width":"348px","padding":"0px 12px 40px 12px"},"n-000574":{"width":"1fr","padding":"0px 34.97px 0px 0px","gap":"24px","stackDistribution":"start"},"n-000576":{"width":"1fr"},"n-000577":{"width":"222.53px"},"n-000580":{"width":"1fr"},"n-000581":{"width":"1fr"},"n-000582":{"width":"1fr","padding":"0px 231.11px 0px 231.09px"},"n-000583":{"width":"1fr"}},"shots":["n-000543","n-000546","n-000551","n-000553","n-000560","n-000567","n-000574","n-000555"]}
const { tree } = api
const id = n => typeof n === "string" ? n : n.id
const comp = await tree.getParentNodeFor(DATA.primary)
const variants = (comp.children || []).map(c => tree.get(id(c))).filter(Boolean)
const rep = variants.find(v => v.id !== DATA.primary && v.width === DATA.width && !v.gesture)
if (!rep) {
  tree.createVariant(DATA.primary, "bp-810-09", { gesture: null, left: DATA.left, width: DATA.width })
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
