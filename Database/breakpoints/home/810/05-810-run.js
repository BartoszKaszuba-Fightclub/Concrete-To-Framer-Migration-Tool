// Section 05 at 810px. Run with the Framer exec tool (parameter "program"). Safe to run again.
// Run 1 creates the 810px replica and returns { created: true }. Run it again: it patches and returns screenshots.
// Save the result text to Database/breakpoints/home/810/05-810-result.json, then run:
//   node scripts/digest/bp-check.mjs --slug home --width 810 --section 05 --out Database/breakpoints/home
// Your own fixes go in FIX, keyed by plan id (the n-000000 at the start of the layer name). Then run again.
//   FIX = { "n-000293": { width: "1fr" }, "n-000301": { height: "320px" }, "n-000400": { visible: false } }
//   Keys "n-000123:text" patch the text label inside a button frame. Keys "name:Background" patch a layer that has no plan id, by its layer name.
//   { $order: ["n-000069", "n-000070"] } puts the children of that layer in this order (a replica may reorder, never move to another parent).
const FIX = {
}
const DATA = {"primary":"snDgEdKPG","width":"810px","left":"-910px","roots":[{"capture":"n-000215","plan":{"n-000215":{"k":"frame","o":["n-000216"]},"n-000216":{"k":"frame","o":["n-000217"]},"n-000217":{"k":"frame","o":["n-000218"]},"n-000218":{"k":"frame","o":["n-000220","n-000221"]},"n-000220":{"k":"text","o":[]},"n-000221":{"k":"text","o":[]}}},{"capture":"n-000222","plan":{"n-000222":{"k":"frame","o":["n-000223"]},"n-000223":{"k":"frame","o":["n-000227"]},"n-000227":{"k":"frame","o":["n-000228"]},"n-000228":{"k":"frame","o":["n-000228/row1","n-000228/row2"]},"n-000228/row1":{"k":"frame","o":["n-000229","n-000235","n-000241","n-000247","n-000253","n-000259"]},"n-000228/row2":{"k":"frame","o":["n-000265","n-000271"]},"n-000229":{"k":"frame","o":["n-000230"]},"n-000230":{"k":"frame","o":["n-000231"]},"n-000231":{"k":"frame","o":["n-000234"]},"n-000234":{"k":"leaf","o":[]},"n-000235":{"k":"frame","o":["n-000236"]},"n-000236":{"k":"frame","o":["n-000237"]},"n-000237":{"k":"frame","o":["n-000240"]},"n-000240":{"k":"leaf","o":[]},"n-000241":{"k":"frame","o":["n-000242"]},"n-000242":{"k":"frame","o":["n-000243"]},"n-000243":{"k":"frame","o":["n-000246"]},"n-000246":{"k":"leaf","o":[]},"n-000247":{"k":"frame","o":["n-000248"]},"n-000248":{"k":"frame","o":["n-000249"]},"n-000249":{"k":"frame","o":["n-000252"]},"n-000252":{"k":"leaf","o":[]},"n-000253":{"k":"frame","o":["n-000254"]},"n-000254":{"k":"frame","o":["n-000255"]},"n-000255":{"k":"frame","o":["n-000258"]},"n-000258":{"k":"leaf","o":[]},"n-000259":{"k":"frame","o":["n-000260"]},"n-000260":{"k":"frame","o":["n-000261"]},"n-000261":{"k":"frame","o":["n-000264"]},"n-000264":{"k":"leaf","o":[]},"n-000265":{"k":"frame","o":["n-000266"]},"n-000266":{"k":"frame","o":["n-000267"]},"n-000267":{"k":"frame","o":["n-000270"]},"n-000270":{"k":"leaf","o":[]},"n-000271":{"k":"frame","o":["n-000272"]},"n-000272":{"k":"frame","o":["n-000273"]},"n-000273":{"k":"frame","o":["n-000276"]},"n-000276":{"k":"leaf","o":[]}}},{"capture":"n-000277","plan":{"n-000277":{"k":"frame","o":["n-000278"]},"n-000278":{"k":"frame","o":["n-000279"]},"n-000279":{"k":"frame","o":["n-000280"]},"n-000280":{"k":"frame","o":["n-000281"]},"n-000281":{"k":"frame","o":["n-000282"]},"n-000282":{"k":"frame","o":["n-000283"]},"n-000283":{"k":"text","o":[]}}}],"patch":{"n-000215":{"width":"720px","padding":"0px 12px 0px 12px"},"n-000216":{"width":"1fr","padding":"0px 0px 0px 0px"},"n-000217":{"width":"1fr","padding":"0px 12px 40px 12px"},"n-000218":{"width":"1fr","gap":"32px"},"n-000220":{"fontSize":"32px","lineHeight":"36.8px"},"n-000221":{"fontSize":"15.008px","lineHeight":"26.0139px"},"n-000222":{"width":"810px","padding":"0px 45px 0px 45px"},"n-000223":{"width":"1fr","padding":"0px 24px 0px 24px"},"n-000227":{"width":"1fr"},"n-000228":{"width":"688px"},"n-000229":{"width":"172px"},"n-000230":{"width":"1fr","padding":"2px 10.5px 2px 10.5px"},"n-000231":{"width":"1fr"},"n-000234":{"width":"1fr"},"n-000235":{"width":"172px"},"n-000236":{"width":"1fr","padding":"2px 10.5px 2px 10.5px"},"n-000237":{"width":"1fr"},"n-000240":{"width":"1fr"},"n-000241":{"width":"172px"},"n-000242":{"width":"1fr","padding":"2px 10.5px 2px 10.5px"},"n-000243":{"width":"1fr"},"n-000246":{"width":"1fr"},"n-000247":{"width":"172px"},"n-000248":{"width":"1fr","padding":"2px 10.5px 2px 10.5px"},"n-000249":{"width":"1fr"},"n-000252":{"width":"1fr"},"n-000253":{"width":"172px"},"n-000254":{"width":"1fr","padding":"2px 10.5px 2px 10.5px"},"n-000255":{"width":"1fr"},"n-000258":{"width":"1fr"},"n-000259":{"width":"172px"},"n-000260":{"width":"1fr","padding":"2px 10.5px 2px 10.5px"},"n-000261":{"width":"1fr"},"n-000264":{"width":"1fr"},"n-000265":{"width":"172px"},"n-000266":{"width":"1fr","padding":"2px 10.5px 2px 10.5px"},"n-000267":{"width":"1fr"},"n-000270":{"width":"1fr"},"n-000271":{"width":"172px"},"n-000272":{"width":"1fr","padding":"2px 10.5px 2px 10.5px"},"n-000273":{"width":"1fr"},"n-000276":{"width":"1fr"},"n-000277":{"width":"720px","padding":"0px 12px 0px 12px"},"n-000278":{"width":"1fr","padding":"0px 0px 0px 0px"},"n-000279":{"width":"1fr","padding":"40px 12px 0px 12px"},"n-000280":{"width":"1fr","padding":"0px 205.53px 0px 205.53px"},"n-000281":{"width":"1fr"},"n-000282":{"padding":"13.19px 26px 13.19px 26px","width":"1fr"}},"shots":["n-000218","n-000228","n-000234","n-000240","n-000246","n-000252","n-000258","n-000264"]}
const { tree } = api
const id = n => typeof n === "string" ? n : n.id
const comp = await tree.getParentNodeFor(DATA.primary)
const variants = (comp.children || []).map(c => tree.get(id(c))).filter(Boolean)
const rep = variants.find(v => v.id !== DATA.primary && v.width === DATA.width && !v.gesture)
if (!rep) {
  tree.createVariant(DATA.primary, "bp-810-05", { gesture: null, left: DATA.left, width: DATA.width })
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
