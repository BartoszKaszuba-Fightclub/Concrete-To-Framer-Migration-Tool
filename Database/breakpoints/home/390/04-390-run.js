// Section 04 at 390px. Run with the Framer exec tool (parameter "program"). Safe to run again.
// Run 1 creates the 390px replica and returns { created: true }. Run it again: it patches and returns screenshots.
// Save the result text to Database/breakpoints/home/390/04-390-result.json, then run:
//   node scripts/digest/bp-check.mjs --slug home --width 390 --section 04 --out Database/breakpoints/home
// Your own fixes go in FIX, keyed by plan id (the n-000000 at the start of the layer name). Then run again.
//   FIX = { "n-000293": { width: "1fr" }, "n-000301": { height: "320px" }, "n-000400": { visible: false } }
//   Keys "n-000123:text" patch the text label inside a button frame. Keys "name:Background" patch a layer that has no plan id, by its layer name.
//   { $order: ["n-000069", "n-000070"] } puts the children of that layer in this order (a replica may reorder, never move to another parent).
const FIX = {
}
const DATA = {"primary":"ckLjD7T_0","width":"390px","left":"-1400px","roots":[{"capture":"n-000124","plan":{"n-000124":{"k":"frame","o":["n-000125"]},"n-000125":{"k":"frame","o":["n-000126"]},"n-000126":{"k":"frame","o":["n-000127","n-000131"]},"n-000127":{"k":"frame","o":["n-000128"]},"n-000128":{"k":"frame","o":["n-000129","n-000130"]},"n-000129":{"k":"text","o":[]},"n-000130":{"k":"text","o":[]},"n-000131":{"k":"frame","o":["n-000134"]},"n-000134":{"k":"frame","o":["n-000135"]},"n-000135":{"k":"frame","o":["n-000136","n-000149","n-000162","n-000175","n-000188","n-000201"]},"n-000136":{"k":"frame","o":["n-000137"]},"n-000137":{"k":"frame","o":["n-000139"]},"n-000138":{"k":"leaf","o":[]},"n-000139":{"k":"frame","o":["n-000140"]},"n-000140":{"k":"frame","o":["n-000141","n-000146"]},"n-000141":{"k":"frame","o":["n-000142"]},"n-000142":{"k":"frame","o":["n-000143"]},"n-000143":{"k":"text","o":[]},"n-000146":{"k":"frame","o":["n-000147"]},"n-000147":{"k":"frame","o":["n-000148"]},"n-000148":{"k":"leaf","o":[]},"n-000149":{"k":"frame","o":["n-000150"]},"n-000150":{"k":"frame","o":["n-000152"]},"n-000151":{"k":"leaf","o":[]},"n-000152":{"k":"frame","o":["n-000153"]},"n-000153":{"k":"frame","o":["n-000154","n-000159"]},"n-000154":{"k":"frame","o":["n-000155"]},"n-000155":{"k":"frame","o":["n-000156"]},"n-000156":{"k":"text","o":[]},"n-000159":{"k":"frame","o":["n-000160"]},"n-000160":{"k":"frame","o":["n-000161"]},"n-000161":{"k":"leaf","o":[]},"n-000162":{"k":"frame","o":["n-000163"]},"n-000163":{"k":"frame","o":["n-000165"]},"n-000164":{"k":"leaf","o":[]},"n-000165":{"k":"frame","o":["n-000166"]},"n-000166":{"k":"frame","o":["n-000167","n-000172"]},"n-000167":{"k":"frame","o":["n-000168"]},"n-000168":{"k":"frame","o":["n-000169"]},"n-000169":{"k":"text","o":[]},"n-000172":{"k":"frame","o":["n-000173"]},"n-000173":{"k":"frame","o":["n-000174"]},"n-000174":{"k":"leaf","o":[]},"n-000175":{"k":"frame","o":["n-000176"]},"n-000176":{"k":"frame","o":["n-000178"]},"n-000177":{"k":"leaf","o":[]},"n-000178":{"k":"frame","o":["n-000179"]},"n-000179":{"k":"frame","o":["n-000180","n-000185"]},"n-000180":{"k":"frame","o":["n-000181"]},"n-000181":{"k":"frame","o":["n-000182"]},"n-000182":{"k":"text","o":[]},"n-000185":{"k":"frame","o":["n-000186"]},"n-000186":{"k":"frame","o":["n-000187"]},"n-000187":{"k":"leaf","o":[]},"n-000188":{"k":"frame","o":["n-000189"]},"n-000189":{"k":"frame","o":["n-000191"]},"n-000190":{"k":"leaf","o":[]},"n-000191":{"k":"frame","o":["n-000192"]},"n-000192":{"k":"frame","o":["n-000193","n-000198"]},"n-000193":{"k":"frame","o":["n-000194"]},"n-000194":{"k":"frame","o":["n-000195"]},"n-000195":{"k":"text","o":[]},"n-000198":{"k":"frame","o":["n-000199"]},"n-000199":{"k":"frame","o":["n-000200"]},"n-000200":{"k":"leaf","o":[]},"n-000201":{"k":"frame","o":["n-000202"]},"n-000202":{"k":"frame","o":["n-000204"]},"n-000203":{"k":"leaf","o":[]},"n-000204":{"k":"frame","o":["n-000205"]},"n-000205":{"k":"frame","o":["n-000206","n-000211"]},"n-000206":{"k":"frame","o":["n-000207"]},"n-000207":{"k":"frame","o":["n-000208"]},"n-000208":{"k":"text","o":[]},"n-000211":{"k":"frame","o":["n-000212"]},"n-000212":{"k":"frame","o":["n-000213"]},"n-000213":{"k":"leaf","o":[]}}}],"patch":{"n-000124":{"width":"390px","padding":"70.98px 0px 70.98px 0px"},"n-000125":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000126":{"width":"1fr"},"n-000127":{"width":"1fr","stackAlignment":"start"},"n-000128":{"width":"1fr","padding":"0px 0px 16px 0px","gap":"32.01px","stackDirection":"vertical","stackAlignment":"start"},"n-000129":{"width":"1fr","fontSize":"32px","lineHeight":"36.8px"},"n-000130":{"width":"1fr","fontSize":"15.008px","lineHeight":"26.0139px"},"n-000131":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000134":{"width":"1fr"},"n-000135":{"layout":"stack","stackDirection":"vertical","width":"366px","gap":"18px","stackAlignment":"start","stackDistribution":"start"},"n-000136":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000137":{"width":"1fr"},"n-000138":{"width":"342px","height":"200px","left":"0px","top":"0px"},"n-000139":{"width":"1fr","padding":"116px 24px 24px 24px"},"n-000140":{"width":"1fr"},"n-000142":{"width":"1fr"},"n-000147":{"width":"1fr"},"n-000148":{"width":"1fr"},"n-000149":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000150":{"width":"1fr"},"n-000151":{"width":"342px","height":"200px","left":"0px","top":"0px"},"n-000152":{"width":"1fr","padding":"116px 24px 24px 24px"},"n-000153":{"width":"1fr","padding":"20px 0px 0px 0px","stackAlignment":"start"},"n-000154":{"width":"142.92px"},"n-000155":{"width":"1fr"},"n-000160":{"width":"1fr"},"n-000161":{"width":"1fr"},"n-000162":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000163":{"width":"1fr"},"n-000164":{"width":"342px","height":"200px","left":"0px","top":"0px"},"n-000165":{"width":"1fr","padding":"72px 24px 24px 24px"},"n-000166":{"width":"1fr","padding":"0px 0px 0px 0px","stackAlignment":"end"},"n-000167":{"width":"238px"},"n-000168":{"width":"1fr"},"n-000173":{"width":"1fr"},"n-000174":{"width":"1fr"},"n-000175":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000176":{"width":"1fr"},"n-000177":{"width":"342px","height":"200px","left":"0px","top":"0px"},"n-000178":{"width":"1fr","padding":"116px 24px 24px 24px"},"n-000179":{"width":"1fr"},"n-000181":{"width":"1fr"},"n-000186":{"width":"1fr"},"n-000187":{"width":"1fr"},"n-000188":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000189":{"width":"1fr"},"n-000190":{"width":"342px","height":"200px","left":"0px","top":"0px"},"n-000191":{"width":"1fr","padding":"116px 24px 24px 24px"},"n-000192":{"width":"1fr"},"n-000194":{"width":"1fr"},"n-000199":{"width":"1fr"},"n-000200":{"width":"1fr"},"n-000201":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000202":{"width":"1fr"},"n-000203":{"width":"342px","height":"200px","left":"0px","top":"0px"},"n-000204":{"width":"1fr","padding":"116px 24px 24px 24px"},"n-000205":{"width":"1fr"},"n-000207":{"width":"1fr"},"n-000212":{"width":"1fr"},"n-000213":{"width":"1fr"}},"shots":["n-000126","n-000128","n-000135","n-000140","n-000153","n-000166","n-000179","n-000192"]}
const { tree } = api
const id = n => typeof n === "string" ? n : n.id
const comp = await tree.getParentNodeFor(DATA.primary)
const variants = (comp.children || []).map(c => tree.get(id(c))).filter(Boolean)
const rep = variants.find(v => v.id !== DATA.primary && v.width === DATA.width && !v.gesture)
if (!rep) {
  tree.createVariant(DATA.primary, "bp-390-04", { gesture: null, left: DATA.left, width: DATA.width })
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
