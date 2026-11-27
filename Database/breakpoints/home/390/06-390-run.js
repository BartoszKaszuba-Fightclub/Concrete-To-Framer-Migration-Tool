// Section 06 at 390px. Run with the Framer exec tool (parameter "program"). Safe to run again.
// Run 1 creates the 390px replica and returns { created: true }. Run it again: it patches and returns screenshots.
// Save the result text to Database/breakpoints/home/390/06-390-result.json, then run:
//   node scripts/digest/bp-check.mjs --slug home --width 390 --section 06 --out Database/breakpoints/home
// Your own fixes go in FIX, keyed by plan id (the n-000000 at the start of the layer name). Then run again.
//   FIX = { "n-000293": { width: "1fr" }, "n-000301": { height: "320px" }, "n-000400": { visible: false } }
//   Keys "n-000123:text" patch the text label inside a button frame. Keys "name:Background" patch a layer that has no plan id, by its layer name.
//   { $order: ["n-000069", "n-000070"] } puts the children of that layer in this order (a replica may reorder, never move to another parent).
const FIX = {
}
const DATA = {"primary":"sUfe4cRO7","width":"390px","left":"-1400px","roots":[{"capture":"n-000284","plan":{"n-000284":{"k":"frame","o":["n-000285"]},"n-000285":{"k":"frame","o":["n-000286"]},"n-000286":{"k":"frame","o":["n-000287"]},"n-000287":{"k":"frame","o":["n-000288"]},"n-000288":{"k":"frame","o":["n-000291","n-000298","n-000427"]},"n-000291":{"k":"frame","o":["n-000292","n-000295"]},"n-000292":{"k":"frame","o":["n-000294"]},"n-000294":{"k":"text","o":[]},"n-000295":{"k":"frame","o":["n-000296"]},"n-000296":{"k":"frame","o":["n-000297"]},"n-000297":{"k":"text","o":[]},"n-000298":{"k":"frame","o":["n-000300","n-000413"]},"n-000300":{"k":"frame","o":["n-000301","n-000315","n-000329","n-000343","n-000357","n-000371","n-000385","n-000399"]},"n-000301":{"k":"frame","o":["n-000302"]},"n-000302":{"k":"frame","o":["n-000303","n-000307"]},"n-000303":{"k":"frame","o":[]},"n-000306":{"k":"leaf","o":[]},"n-000307":{"k":"frame","o":["n-000308"]},"n-000308":{"k":"frame","o":["n-000309","n-000313"]},"n-000309":{"k":"frame","o":["n-000310"]},"n-000310":{"k":"text","o":[]},"n-000313":{"k":"frame","o":["n-000314"]},"n-000314":{"k":"leaf","o":[]},"n-000315":{"k":"frame","o":["n-000316"]},"n-000316":{"k":"frame","o":["n-000317","n-000321"]},"n-000317":{"k":"frame","o":[]},"n-000320":{"k":"leaf","o":[]},"n-000321":{"k":"frame","o":["n-000322"]},"n-000322":{"k":"frame","o":["n-000323","n-000327"]},"n-000323":{"k":"frame","o":["n-000324"]},"n-000324":{"k":"text","o":[]},"n-000327":{"k":"frame","o":["n-000328"]},"n-000328":{"k":"leaf","o":[]},"n-000329":{"k":"frame","o":["n-000330"]},"n-000330":{"k":"frame","o":["n-000331","n-000335"]},"n-000331":{"k":"frame","o":[]},"n-000334":{"k":"leaf","o":[]},"n-000335":{"k":"frame","o":["n-000336"]},"n-000336":{"k":"frame","o":["n-000337","n-000341"]},"n-000337":{"k":"frame","o":["n-000338"]},"n-000338":{"k":"text","o":[]},"n-000341":{"k":"frame","o":["n-000342"]},"n-000342":{"k":"leaf","o":[]},"n-000343":{"k":"frame","o":["n-000344"]},"n-000344":{"k":"frame","o":["n-000345","n-000349"]},"n-000345":{"k":"frame","o":[]},"n-000348":{"k":"leaf","o":[]},"n-000349":{"k":"frame","o":["n-000350"]},"n-000350":{"k":"frame","o":["n-000351","n-000355"]},"n-000351":{"k":"frame","o":["n-000352"]},"n-000352":{"k":"text","o":[]},"n-000355":{"k":"frame","o":["n-000356"]},"n-000356":{"k":"leaf","o":[]},"n-000357":{"k":"frame","o":["n-000358"]},"n-000358":{"k":"frame","o":["n-000359","n-000363"]},"n-000359":{"k":"frame","o":[]},"n-000362":{"k":"leaf","o":[]},"n-000363":{"k":"frame","o":["n-000364"]},"n-000364":{"k":"frame","o":["n-000365","n-000369"]},"n-000365":{"k":"frame","o":["n-000366"]},"n-000366":{"k":"text","o":[]},"n-000369":{"k":"frame","o":["n-000370"]},"n-000370":{"k":"leaf","o":[]},"n-000371":{"k":"frame","o":["n-000372"]},"n-000372":{"k":"frame","o":["n-000373","n-000377"]},"n-000373":{"k":"frame","o":[]},"n-000376":{"k":"leaf","o":[]},"n-000377":{"k":"frame","o":["n-000378"]},"n-000378":{"k":"frame","o":["n-000379","n-000383"]},"n-000379":{"k":"frame","o":["n-000380"]},"n-000380":{"k":"text","o":[]},"n-000383":{"k":"frame","o":["n-000384"]},"n-000384":{"k":"leaf","o":[]},"n-000385":{"k":"frame","o":["n-000386"]},"n-000386":{"k":"frame","o":["n-000387","n-000391"]},"n-000387":{"k":"frame","o":[]},"n-000390":{"k":"leaf","o":[]},"n-000391":{"k":"frame","o":["n-000392"]},"n-000392":{"k":"frame","o":["n-000393","n-000397"]},"n-000393":{"k":"frame","o":["n-000394"]},"n-000394":{"k":"text","o":[]},"n-000397":{"k":"frame","o":["n-000398"]},"n-000398":{"k":"leaf","o":[]},"n-000399":{"k":"frame","o":["n-000400"]},"n-000400":{"k":"frame","o":["n-000401","n-000405"]},"n-000401":{"k":"frame","o":[]},"n-000404":{"k":"leaf","o":[]},"n-000405":{"k":"frame","o":["n-000406"]},"n-000406":{"k":"frame","o":["n-000407","n-000411"]},"n-000407":{"k":"frame","o":["n-000408"]},"n-000408":{"k":"text","o":[]},"n-000411":{"k":"frame","o":["n-000412"]},"n-000412":{"k":"leaf","o":[]},"n-000413":{"k":"frame","o":["n-000414"]},"n-000414":{"k":"frame","o":["n-000415","n-000417","n-000424"]},"n-000415":{"k":"frame","o":["n-000416"]},"n-000416":{"k":"leaf","o":[]},"n-000417":{"k":"frame","o":["n-000418","n-000419","n-000420","n-000421","n-000422","n-000423"]},"n-000418":{"k":"leaf","o":[]},"n-000419":{"k":"leaf","o":[]},"n-000420":{"k":"leaf","o":[]},"n-000421":{"k":"leaf","o":[]},"n-000422":{"k":"leaf","o":[]},"n-000423":{"k":"leaf","o":[]},"n-000424":{"k":"frame","o":["n-000425"]},"n-000425":{"k":"leaf","o":[]},"n-000427":{"k":"text","o":[]}}}],"patch":{"n-000284":{"width":"390px","padding":"40px 0px 40px 0px"},"n-000285":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000286":{"width":"1fr"},"n-000287":{"width":"1fr","padding":"0px 12px 0px 12px"},"spacer:n-000298":{"height":"39.99px"},"n-000288":{"width":"1fr","stackAlignment":"center"},"n-000291":{"width":"366px","stackDirection":"vertical"},"n-000292":{"width":"1fr","padding":"0px 12px 40px 12px"},"n-000294":{"fontSize":"32px","lineHeight":"36.8px"},"n-000295":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000296":{"width":"1fr"},"n-000297":{"fontSize":"15.008px","lineHeight":"26.0139px"},"n-000298":{"width":"1fr"},"n-000300":{"width":"1fr","gap":"16px"},"n-000301":{"width":"270.39px"},"n-000302":{"width":"1fr"},"n-000303":{"width":"1fr"},"n-000306":{"width":"270.39px","height":"280px","left":"0px","top":"0px"},"n-000307":{"width":"1fr","padding":"184px 24px 24px 24px"},"n-000308":{"width":"1fr","stackAlignment":"end"},"n-000309":{"width":"166.39px"},"n-000314":{"width":"1fr"},"n-000315":{"width":"270.39px"},"n-000316":{"width":"1fr"},"n-000317":{"width":"1fr"},"n-000320":{"width":"270.39px","height":"280px","left":"0px","top":"0px"},"n-000321":{"width":"1fr","padding":"184px 24px 24px 24px"},"n-000322":{"width":"1fr","stackAlignment":"end"},"n-000323":{"width":"166.39px"},"n-000328":{"width":"1fr"},"n-000329":{"width":"270.39px"},"n-000330":{"width":"1fr"},"n-000331":{"width":"1fr"},"n-000334":{"width":"270.39px","height":"280px","left":"0px","top":"0px"},"n-000335":{"width":"1fr","padding":"184px 24px 24px 24px"},"n-000336":{"width":"1fr","stackAlignment":"end"},"n-000337":{"width":"166.39px"},"n-000342":{"width":"1fr"},"n-000343":{"width":"270.39px"},"n-000344":{"width":"1fr"},"n-000345":{"width":"1fr"},"n-000348":{"width":"270.39px","height":"280px","left":"0px","top":"0px"},"n-000349":{"width":"1fr","padding":"152px 24px 24px 24px"},"n-000350":{"width":"1fr"},"n-000351":{"width":"166.39px"},"n-000356":{"width":"1fr"},"n-000357":{"width":"270.39px"},"n-000358":{"width":"1fr"},"n-000359":{"width":"1fr"},"n-000362":{"width":"270.39px","height":"280px","left":"0px","top":"0px"},"n-000363":{"width":"1fr","padding":"184px 24px 24px 24px"},"n-000364":{"width":"1fr"},"n-000365":{"width":"166.39px"},"n-000370":{"width":"1fr"},"n-000371":{"width":"270.39px"},"n-000372":{"width":"1fr"},"n-000373":{"width":"1fr"},"n-000376":{"width":"270.39px","height":"280px","left":"0px","top":"0px"},"n-000377":{"width":"1fr","padding":"216px 24px 24px 24px"},"n-000378":{"width":"1fr"},"n-000384":{"width":"1fr"},"n-000385":{"width":"270.39px"},"n-000386":{"width":"1fr"},"n-000387":{"width":"1fr"},"n-000390":{"width":"270.39px","height":"280px","left":"0px","top":"0px"},"n-000391":{"width":"1fr","padding":"216px 24px 24px 24px"},"n-000392":{"width":"1fr"},"n-000398":{"width":"1fr"},"n-000399":{"width":"270.39px"},"n-000400":{"width":"1fr"},"n-000401":{"width":"1fr"},"n-000404":{"width":"270.39px","height":"280px","left":"0px","top":"0px"},"n-000405":{"width":"1fr","padding":"184px 24px 24px 24px"},"n-000406":{"width":"1fr","stackAlignment":"end"},"n-000407":{"width":"166.39px"},"n-000412":{"width":"1fr"},"n-000413":{"width":"1fr","padding":"32px 46px 0px 46px"},"n-000414":{"width":"1fr"},"n-000416":{"width":"1fr"},"n-000417":{"width":"98px"},"n-000425":{"width":"1fr"},"n-000427":{"width":"1fr"}},"shots":["n-000288","n-000291","n-000298","n-000300","n-000414","n-000302","n-000316","n-000330"]}
const { tree } = api
const id = n => typeof n === "string" ? n : n.id
const comp = await tree.getParentNodeFor(DATA.primary)
const variants = (comp.children || []).map(c => tree.get(id(c))).filter(Boolean)
const rep = variants.find(v => v.id !== DATA.primary && v.width === DATA.width && !v.gesture)
if (!rep) {
  tree.createVariant(DATA.primary, "bp-390-06", { gesture: null, left: DATA.left, width: DATA.width })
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
