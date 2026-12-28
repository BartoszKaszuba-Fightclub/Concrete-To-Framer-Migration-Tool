// Section 07 at 390px. Run with the Framer exec tool (parameter "program"). Safe to run again.
// Run 1 creates the 390px replica and returns { created: true }. Run it again: it patches, shows the replica on the page
// at 390px and publishes the branch preview. It takes no screenshot: bp-check.mjs measures the preview with Playwright.
// Save the result text to Database/breakpoints/towmotive/390/07-390-result.json, then run:
//   node scripts/digest/bp-check.mjs --slug towmotive --width 390 --section 07 --out Database/breakpoints/towmotive
// Your own fixes go in FIX, keyed by plan id (the n-000000 at the start of the layer name). Then run again.
//   FIX = { "n-000293": { width: "1fr" }, "n-000301": { height: "320px" }, "n-000400": { visible: false } }
//   Keys "n-000123:text" patch the text label inside a button frame. Keys "name:Background" patch a layer that has no plan id, by its layer name.
//   { $order: ["n-000069", "n-000070"] } puts the children of that layer in this order (a replica may reorder, never move to another parent).
const FIX = {
  // seeded from 810
  "n-000428": { centerAnchorX: "0%", centerAnchorY: "0%", position: "relative", top: "0px" },
  "n-000448": { centerAnchorX: "0%", centerAnchorY: "0%", position: "relative", top: "0px", left: "0px" },
  "n-000455": { centerAnchorX: "0%", centerAnchorY: "0%", position: "relative", top: "0px", left: "0px" },
  "n-000462": { centerAnchorX: "0%", centerAnchorY: "0%", position: "relative", top: "0px", left: "0px" },
  "n-000469": { centerAnchorX: "0%", centerAnchorY: "0%", position: "relative", top: "0px", left: "0px" },
  "n-000476": { centerAnchorX: "0%", centerAnchorY: "0%", position: "relative", top: "0px", left: "0px" },
  "n-000483": { centerAnchorX: "0%", centerAnchorY: "0%", position: "relative", top: "0px", left: "0px" },
  "n-000490": { centerAnchorX: "0%", centerAnchorY: "0%", position: "relative", top: "0px", left: "0px" },
  "n-000497": { centerAnchorX: "0%", centerAnchorY: "0%", position: "relative", top: "0px", left: "0px" },
  "n-000504": { centerAnchorX: "0%", centerAnchorY: "0%", position: "relative", top: "0px", left: "0px" },
  "n-000511": { centerAnchorX: "0%", centerAnchorY: "0%", position: "relative", top: "0px", left: "0px" }
}
const DATA = {"primary":"qMklreH5X","width":"390px","left":"-3420px","name":"Phone","roots":[{"capture":"n-000428","plan":{"n-000428":{"k":"frame","o":["n-000429"]},"n-000429":{"k":"frame","o":["n-000430"]},"n-000430":{"k":"frame","o":["n-000432"]},"n-000432":{"k":"frame","o":["n-000433"]},"n-000433":{"k":"frame","o":["n-000434","n-000445","n-000517"]},"n-000434":{"k":"frame","o":["n-000435"]},"n-000435":{"k":"frame","o":["n-000436"]},"n-000436":{"k":"frame","o":["n-000437"]},"n-000437":{"k":"frame","o":["n-000439","n-000441"]},"n-000439":{"k":"text","o":[]},"n-000441":{"k":"text","o":[]},"n-000445":{"k":"frame","o":["n-000446"]},"n-000446":{"k":"frame","o":["n-000446/row1","n-000446/row2","n-000446/row3"]},"n-000446/row1":{"k":"frame","o":["n-000447","n-000454","n-000461","n-000468"]},"n-000446/row2":{"k":"frame","o":["n-000475","n-000482","n-000489","n-000496"]},"n-000446/row3":{"k":"frame","o":["n-000503","n-000510"]},"n-000447":{"k":"frame","o":["n-000448"]},"n-000448":{"k":"frame","o":["n-000449"]},"n-000449":{"k":"frame","o":["n-000450","n-000451","n-000453"]},"n-000450":{"k":"leaf","o":[]},"n-000451":{"k":"text","o":[]},"n-000453":{"k":"leaf","o":[]},"n-000454":{"k":"frame","o":["n-000455"]},"n-000455":{"k":"frame","o":["n-000456"]},"n-000456":{"k":"frame","o":["n-000457","n-000458","n-000460"]},"n-000457":{"k":"leaf","o":[]},"n-000458":{"k":"text","o":[]},"n-000460":{"k":"leaf","o":[]},"n-000461":{"k":"frame","o":["n-000462"]},"n-000462":{"k":"frame","o":["n-000463"]},"n-000463":{"k":"frame","o":["n-000464","n-000465","n-000467"]},"n-000464":{"k":"leaf","o":[]},"n-000465":{"k":"text","o":[]},"n-000467":{"k":"leaf","o":[]},"n-000468":{"k":"frame","o":["n-000469"]},"n-000469":{"k":"frame","o":["n-000470"]},"n-000470":{"k":"frame","o":["n-000471","n-000472","n-000474"]},"n-000471":{"k":"leaf","o":[]},"n-000472":{"k":"text","o":[]},"n-000474":{"k":"leaf","o":[]},"n-000475":{"k":"frame","o":["n-000476"]},"n-000476":{"k":"frame","o":["n-000477"]},"n-000477":{"k":"frame","o":["n-000478","n-000479","n-000481"]},"n-000478":{"k":"leaf","o":[]},"n-000479":{"k":"text","o":[]},"n-000481":{"k":"leaf","o":[]},"n-000482":{"k":"frame","o":["n-000483"]},"n-000483":{"k":"frame","o":["n-000484"]},"n-000484":{"k":"frame","o":["n-000485","n-000486","n-000488"]},"n-000485":{"k":"leaf","o":[]},"n-000486":{"k":"text","o":[]},"n-000488":{"k":"leaf","o":[]},"n-000489":{"k":"frame","o":["n-000490"]},"n-000490":{"k":"frame","o":["n-000491"]},"n-000491":{"k":"frame","o":["n-000492","n-000493","n-000495"]},"n-000492":{"k":"leaf","o":[]},"n-000493":{"k":"text","o":[]},"n-000495":{"k":"leaf","o":[]},"n-000496":{"k":"frame","o":["n-000497"]},"n-000497":{"k":"frame","o":["n-000498"]},"n-000498":{"k":"frame","o":["n-000499","n-000500","n-000502"]},"n-000499":{"k":"leaf","o":[]},"n-000500":{"k":"text","o":[]},"n-000502":{"k":"leaf","o":[]},"n-000503":{"k":"frame","o":["n-000504"]},"n-000504":{"k":"frame","o":["n-000505"]},"n-000505":{"k":"frame","o":["n-000506","n-000507","n-000509"]},"n-000506":{"k":"leaf","o":[]},"n-000507":{"k":"text","o":[]},"n-000509":{"k":"leaf","o":[]},"n-000510":{"k":"frame","o":["n-000511"]},"n-000511":{"k":"frame","o":["n-000512"]},"n-000512":{"k":"frame","o":["n-000513","n-000514","n-000516"]},"n-000513":{"k":"leaf","o":[]},"n-000514":{"k":"text","o":[]},"n-000516":{"k":"leaf","o":[]},"n-000517":{"k":"frame","o":["n-000518"]},"n-000518":{"k":"frame","o":["n-000519"]},"n-000519":{"k":"frame","o":["n-000520"]},"n-000520":{"k":"frame","o":["n-000521"]},"n-000521":{"k":"frame","o":["n-000522"]},"n-000522":{"k":"frame","o":["n-000523"]},"n-000523":{"k":"text","o":[]}}}],"patch":{"n-000428":{"width":"390px","padding":"62.98px 0px 62.99px 0px"},"n-000429":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000430":{"width":"1fr"},"n-000432":{"width":"1fr"},"n-000433":{"width":"1fr"},"n-000434":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000435":{"width":"1fr","padding":"0px 0px 0px 0px"},"n-000436":{"width":"1fr","padding":"0px 12px 40px 12px"},"n-000437":{"width":"1fr","gap":"32px"},"n-000439":{"fontSize":"32px","lineHeight":"36.8px"},"n-000441":{"fontSize":"15.008px","lineHeight":"26.0139px"},"n-000445":{"width":"1fr"},"n-000446":{"width":"366px"},"n-000446/row1":{"stackDirection":"vertical","gap":"26px"},"n-000446/row2":{"stackDirection":"vertical","gap":"26px"},"n-000446/row3":{"stackDirection":"vertical","gap":"26px"},"n-000447":{"width":"1fr"},"n-000448":{"width":"1fr"},"n-000449":{"width":"1fr"},"n-000451":{"width":"208px"},"n-000454":{"width":"1fr"},"n-000455":{"width":"1fr"},"n-000456":{"width":"1fr"},"n-000458":{"width":"208px"},"n-000461":{"width":"1fr"},"n-000462":{"width":"1fr"},"n-000463":{"width":"1fr"},"n-000465":{"width":"208px"},"n-000468":{"width":"1fr"},"n-000469":{"width":"1fr"},"n-000470":{"width":"1fr"},"n-000472":{"width":"208px"},"n-000475":{"width":"1fr"},"n-000476":{"width":"1fr"},"n-000477":{"width":"1fr"},"n-000479":{"width":"208px"},"n-000482":{"width":"1fr"},"n-000483":{"width":"1fr"},"n-000484":{"width":"1fr"},"n-000486":{"width":"208px"},"n-000489":{"width":"1fr"},"n-000490":{"width":"1fr"},"n-000491":{"width":"1fr"},"n-000493":{"width":"208px"},"n-000496":{"width":"1fr"},"n-000497":{"width":"1fr"},"n-000498":{"width":"1fr"},"n-000500":{"width":"208px"},"n-000503":{"width":"1fr"},"n-000504":{"width":"1fr"},"n-000505":{"width":"1fr"},"n-000507":{"width":"208px"},"n-000510":{"width":"1fr"},"n-000511":{"width":"1fr"},"n-000512":{"width":"1fr"},"n-000514":{"width":"208px"},"n-000517":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000518":{"width":"1fr","padding":"0px 0px 0px 0px"},"n-000519":{"width":"1fr","padding":"40px 12px 0px 12px"},"n-000520":{"width":"1fr","padding":"0px 0px 0px 0px"},"n-000521":{"width":"1fr"},"n-000522":{"width":"1fr","padding":"13.19px 41.62px 13.19px 41.61px"}},"extra":[],"height":null,"primaryStack":{"padding":"0px 0px 0px 0px","height":"auto"},"owns":false,"shots":["n-000433","n-000437","n-000446","n-000449","n-000456","n-000463","n-000470","n-000477"]}
const { tree } = api
const id = n => typeof n === "string" ? n : n.id
// The capture id in a layer name: "n-000123 Title", "cmp-030 n-000041", "n-000252/row1", "n-000123-text".
const capOf = name => { const m = /(?:^|\s)(n-\d+(?:\/row\d+)?)(?:([-\s])(.*))?$/.exec(name || ""); return m ? { cap: m[1], sep: m[2], rest: m[3] } : null }
// 0. Extra layers: what this width shows and the 1440 build lacks. Built once into the primary with
// visible: false (Framer: content needed only in a replica goes into the primary, hidden).
const extraBuilt = [], extraMissing = [], extraRefused = []
{
  // A layer "is" a capture id when its name is the id, or the id and a label ("n-000350 Modellen"), not "n-000350-text" or a spacer.
  const isLayer = c => c && (!c.sep || (c.sep === " " && !/^spacer/i.test(c.rest || "")))
  const have = new Set(); for (const n of tree.walk(DATA.primary)) { const c = capOf(n.name); if (isLayer(c)) have.add(c.cap) }
  const byCap = cap => { for (const n of tree.walk(DATA.primary)) { const c = capOf(n.name); if (isLayer(c) && c.cap === cap) return n } return null }
  let k = 0
  const build = async (spec, parent) => {
    const attrs = { ...spec.attrs, parent }
    if (spec.image) { try { attrs.fill = await tree.assetReference(spec.image) } catch (e) { extraRefused.push({ key: spec.attrs.name, error: "image: " + String(e && e.message || e) }) } }
    let node
    try { node = tree.insert(spec.type, "bp-extra-" + spec.attrs.name.replace(/[^a-z0-9]+/gi, "-") + "-" + (k++), attrs) }
    catch (e) { extraRefused.push({ key: spec.attrs.name, error: String(e && e.message || e) }); return null }
    for (const c of spec.children || []) await build(c, node.id)
    return node
  }
  for (const e of DATA.extra) {
    if (have.has(e.id)) continue
    const anchor = e.anchor === "primary" ? tree.get(DATA.primary) : byCap(e.anchor)
    if (!anchor) { extraMissing.push(e.id); continue }
    const kids = (anchor.children || []).map(c => tree.get(id(c))).filter(Boolean)
    // A background layer always sits behind the content, absolute, as the first child.
    const flow = !e.background && (anchor.layout === "stack" || anchor.layout === "grid") && !(kids.length && kids.every(c => c.position === "absolute"))
    const spec = { ...e.build, attrs: { ...e.build.attrs, visible: false, ...(flow ? {} : { position: "absolute", left: "0px", top: "0px", ...(/fr$/.test(e.build.attrs.width || "") ? { width: "auto" } : {}) }) } }
    const node = await build(spec, anchor.id)
    if (!node) continue
    const at = e.after && !e.background ? kids.findIndex(c => (capOf(c.name) || {}).cap === e.after) + 1 : 0
    try { tree.move(node.id, anchor.id, Math.max(0, at)) } catch (err) {}
    extraBuilt.push(e.id)
  }
}
const comp = await tree.getParentNodeFor(DATA.primary)
const variants = (comp.children || []).map(c => tree.get(id(c))).filter(Boolean)
// The replica is named DATA.name (Wide, Tablet or Phone). The page step (bp-page.mjs) links the page to its id, so the id must stay: never delete it.
const others = variants.filter(v => v.id !== DATA.primary && !v.gesture)
const rep = others.find(v => v.name === DATA.name) || others.find(v => v.name === String(parseFloat(DATA.width))) || others.find(v => v.width === DATA.width)
if (!rep) {
  tree.createVariant(DATA.primary, "bp-390-07", { gesture: null, name: DATA.name, left: DATA.left, width: DATA.width })
  return { created: true, next: "Run this same program again." }
}
const REPLICA = rep.id
const kindOf = n => n.type === "RichTextNode" ? "text" : (n.type === "FrameNode" ? "frame" : "leaf")
// 1. plan id -> primary layer id. First by layer name ("n-000123 Title"), then by walking the plan order.
const map = {}, labelOf = {}, spacerOf = {}, parentOf = {}, twins = {}
for (const n of tree.walk(DATA.primary)) {
  for (const c of n.children || []) parentOf[id(c)] = n.id
  const m = capOf(n.name); if (!m) continue
  if (!m.sep) map[m.cap] = n.id
  else if (m.sep === " " && /^spacer$/i.test(m.rest)) spacerOf[m.cap] = n.id
  else if (m.sep === " " && /^spacer (before )?n-\d+$/i.test(m.rest)) spacerOf[m.rest.replace(/^spacer (before )?/i, "")] ||= n.id
  else if (m.sep === " ") { if (map[m.cap]) (twins[m.cap] ||= []).push(n.id); else map[m.cap] = n.id }
  else if (m.rest === "text" || m.rest === "label") labelOf[m.cap] = n.id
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
  // The listed children take the slots they already hold, in the new order; spacers and other layers stay put.
  if (set.$order) {
    const order = set.$order; delete set.$order; const par = target(pid)
    const kids = par ? (tree.get(par).children || []).map(id) : []
    const ts = order.map(target), slots = ts.map(t => kids.indexOf(t)).sort((a, b) => a - b)
    if (!par || ts.some(t => !t) || slots.some(x => x < 0)) missing.push(key + ":$order")
    else ts.forEach((t, i) => { try { tree.move(t, par, slots[i]); applied.push(key + ":$order") } catch (e) { refused.push({ key, set: { $order: order }, error: String(e && e.message || e) }) } })
    if (!Object.keys(set).length) return
  }
  // $left/$top: the place inside the section at this width, for a layer placed absolute in the primary.
  if ("$left" in set || "$top" in set) {
    const L = set.$left, T = set.$top; delete set.$left; delete set.$top
    const pn = map[pid] && tree.get(map[pid])
    if (pn && pn.position === "absolute") { if (L != null) set.left = L; if (T != null) set.top = T; if (/fr$/.test(set.width || "")) set.width = "auto" }
    if (!Object.keys(set).length) return
  }
  if (set.width) { const w = key in FIX ? set.width : fill(pid, set.width); if (w == null) delete set.width; else set.width = w }
  const font = {}; for (const f of ["fontSize", "lineHeight", "letterSpacing"]) if (f in set) { font[f] = set[f]; delete set[f] }
  if (Object.keys(font).length && "fontSize" in font) font.textStylePreset = null
  const tgt = target(pid); if (!tgt) return missing.push(key)
  const textId = labelOf[pid] ? REPLICA + labelOf[pid] : tgt
  if (label) { if (!labelOf[pid]) return missing.push(key); return put(key, textId, { ...set, ...font }) }
  if (Object.keys(font).length) put(key + ":font", textId, font)
  if (Object.keys(set).length) put(key, tgt, set)
  // Two nested layers with one capture id (a wrapper the 1440 worker added, "n-000181" and "n-000181 div"):
  // the stack settings go to both, so the inner row turns as well.
  const stack = {}; for (const f of ["stackDirection", "gap", "stackAlignment", "stackDistribution"]) if (f in set) stack[f] = set[f]
  if (Object.keys(stack).length) for (const t of twins[pid] || []) put(key + ":twin", REPLICA + t, stack)
}
// Several roots placed absolute: the section keeps a fixed height, the live height at this width.
if (DATA.height && /px$/.test(String(tree.get(DATA.primary).height))) put("$height", REPLICA, { height: DATA.height })
if (DATA.primaryStack && tree.get(DATA.primary).layout === "stack") put("$primary", REPLICA, DATA.primaryStack)
else if (DATA.owns && !DATA.height) refused.push({ key: "$primary", error: DATA.primaryStack ? "the primary is not a stack, so the space this section owns above or below (" + DATA.primaryStack.padding + ") is not set" : "the build roots overlap or have no live box, so no stack places them and the space this section owns above or below is not set" })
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
// 5. No screenshot here. Every screenshot a Framer program takes reaches the agent as an image, and an
// image with extreme dimensions ends the chat ("Invalid Image"). Instead this replica is shown on the
// page at its width, and the branch preview is published; bp-check.mjs measures it there with Playwright.
const preview = { width: DATA.width }
{
  const bpW = parseFloat(DATA.width)
  const insts = tree.getNodesOfTypes("ComponentInstanceNode").filter(n => n.component === comp.id)
  for (const inst of insts) {
    const anc = await tree.getAncestorsFor(inst)
    const pi = anc.findIndex(x => x.type === "WebPageNode")
    if (pi < 1) continue
    const desk = anc[pi - 1]
    // Desktop is 1920: the Wide replica is shown on Desktop itself, not on a sibling breakpoint.
    const bp = parseFloat(desk.width) === bpW ? desk : (anc[pi].children || []).map(c => tree.get(id(c))).find(k => k && k.id !== desk.id && parseFloat(k.width) === bpW)
    if (!bp) { preview.error = "the page has no " + DATA.width + " breakpoint: run page-run.js once (BREAKPOINTS.md, setup), then this program again"; continue }
    const node = bp.id === desk.id ? inst.id : bp.id + inst.id
    try { tree.patch(node, { "$control__variant": REPLICA }); preview.page = anc[pi].path || "/"; preview.instance = node } catch (e) { preview.error = "variant on the page: " + String(e && e.message || e) }
  }
  if (!insts.length) preview.error = "the component is not placed on a page"
  // Publish only the branch preview. On main, or with staging or production as the target, publish nothing.
  if (!preview.error) {
    const branch = tree.getActiveBranch(), st = await api.publishing.status()
    if (!branch.baseId) preview.error = "on main: nothing published"
    else if (st.target !== "branch") preview.error = "publish target is " + st.target + ", not the branch preview: nothing published"
    else if (st.status !== "ready") preview.error = "publishing is " + st.status + ": " + (st.errors || []).map(e => e.title).join("; ")
    else { try { const r = await api.publishing.publish(); preview.url = r.urls.branch; preview.version = r.version.id } catch (e) { preview.error = "publish: " + String(e && e.message || e) } }
  }
}
const total = new Set(DATA.roots.flatMap(r => Object.keys(r.plan))).size
return { replica: REPLICA, matched: Object.keys(map).length + "/" + total, byName, reset, applied: applied.length, refused, missing, swept, extra: { built: extraBuilt, missing: extraMissing, refused: extraRefused }, preview, capture: DATA.roots[0].capture, blocks: DATA.shots }
