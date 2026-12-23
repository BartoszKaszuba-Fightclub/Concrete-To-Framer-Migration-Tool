// Section 06 at 390px. Run with the Framer exec tool (parameter "program"). Safe to run again.
// Run 1 creates the 390px replica and returns { created: true }. Run it again: it patches, shows the replica on the page
// at 390px and publishes the branch preview. It takes no screenshot: bp-check.mjs measures the preview with Playwright.
// Save the result text to Database/breakpoints/towmotive/390/06-390-result.json, then run:
//   node scripts/digest/bp-check.mjs --slug towmotive --width 390 --section 06 --out Database/breakpoints/towmotive
// Your own fixes go in FIX, keyed by plan id (the n-000000 at the start of the layer name). Then run again.
//   FIX = { "n-000293": { width: "1fr" }, "n-000301": { height: "320px" }, "n-000400": { visible: false } }
//   Keys "n-000123:text" patch the text label inside a button frame. Keys "name:Background" patch a layer that has no plan id, by its layer name.
//   { $order: ["n-000069", "n-000070"] } puts the children of that layer in this order (a replica may reorder, never move to another parent).
const FIX = {
  "n-000288": { height: "854.7px" },
  "n-000298": { padding: "0px 0px 0px 0px", position: "absolute", top: "461.33px", left: "0px", width: "100%", height: "324px", overflow: "visible" },
  "n-000300": { height: "280px", overflow: "visible" },
  "n-000413": { padding: "72px 46px 0px 46px" },
  "n-000301": { height: "280px" },
  "n-000315": { height: "280px" },
  "n-000329": { height: "280px" },
  "n-000343": { height: "280px" },
  "n-000357": { height: "280px" },
  "n-000371": { height: "280px" },
  "n-000385": { height: "280px" },
  "n-000399": { height: "280px" },
  "name:n-000427 wrap": { position: "absolute", top: "785.33px", left: "0px", width: "100%" },
  "name:n-000291 wrap": { width: "366px" }
}
const DATA = {"primary":"n3Rnus_1m","width":"390px","left":"-3420px","name":"Phone","roots":[{"capture":"n-000284","plan":{"n-000284":{"k":"frame","o":["n-000285"]},"n-000285":{"k":"frame","o":["n-000286"]},"n-000286":{"k":"frame","o":["n-000287"]},"n-000287":{"k":"frame","o":["n-000288"]},"n-000288":{"k":"frame","o":["n-000291","n-000298","n-000427"]},"n-000291":{"k":"frame","o":["n-000292","n-000295"]},"n-000292":{"k":"frame","o":["n-000294"]},"n-000294":{"k":"text","o":[]},"n-000295":{"k":"frame","o":["n-000296"]},"n-000296":{"k":"frame","o":["n-000297"]},"n-000297":{"k":"text","o":[]},"n-000298":{"k":"frame","o":["n-000300","n-000413"]},"n-000300":{"k":"frame","o":["n-000301","n-000315","n-000329","n-000343","n-000357","n-000371","n-000385","n-000399"]},"n-000301":{"k":"frame","o":["n-000302"]},"n-000302":{"k":"frame","o":["n-000303","n-000307"]},"n-000303":{"k":"frame","o":[]},"n-000306":{"k":"leaf","o":[]},"n-000307":{"k":"frame","o":["n-000308"]},"n-000308":{"k":"frame","o":["n-000309","n-000313"]},"n-000309":{"k":"frame","o":["n-000310"]},"n-000310":{"k":"text","o":[]},"n-000313":{"k":"frame","o":["n-000314"]},"n-000314":{"k":"leaf","o":[]},"n-000315":{"k":"frame","o":["n-000316"]},"n-000316":{"k":"frame","o":["n-000317","n-000321"]},"n-000317":{"k":"frame","o":[]},"n-000320":{"k":"leaf","o":[]},"n-000321":{"k":"frame","o":["n-000322"]},"n-000322":{"k":"frame","o":["n-000323","n-000327"]},"n-000323":{"k":"frame","o":["n-000324"]},"n-000324":{"k":"text","o":[]},"n-000327":{"k":"frame","o":["n-000328"]},"n-000328":{"k":"leaf","o":[]},"n-000329":{"k":"frame","o":["n-000330"]},"n-000330":{"k":"frame","o":["n-000331","n-000335"]},"n-000331":{"k":"frame","o":[]},"n-000334":{"k":"leaf","o":[]},"n-000335":{"k":"frame","o":["n-000336"]},"n-000336":{"k":"frame","o":["n-000337","n-000341"]},"n-000337":{"k":"frame","o":["n-000338"]},"n-000338":{"k":"text","o":[]},"n-000341":{"k":"frame","o":["n-000342"]},"n-000342":{"k":"leaf","o":[]},"n-000343":{"k":"frame","o":["n-000344"]},"n-000344":{"k":"frame","o":["n-000345","n-000349"]},"n-000345":{"k":"frame","o":[]},"n-000348":{"k":"leaf","o":[]},"n-000349":{"k":"frame","o":["n-000350"]},"n-000350":{"k":"frame","o":["n-000351","n-000355"]},"n-000351":{"k":"frame","o":["n-000352"]},"n-000352":{"k":"text","o":[]},"n-000355":{"k":"frame","o":["n-000356"]},"n-000356":{"k":"leaf","o":[]},"n-000357":{"k":"frame","o":["n-000358"]},"n-000358":{"k":"frame","o":["n-000359","n-000363"]},"n-000359":{"k":"frame","o":[]},"n-000362":{"k":"leaf","o":[]},"n-000363":{"k":"frame","o":["n-000364"]},"n-000364":{"k":"frame","o":["n-000365","n-000369"]},"n-000365":{"k":"frame","o":["n-000366"]},"n-000366":{"k":"text","o":[]},"n-000369":{"k":"frame","o":["n-000370"]},"n-000370":{"k":"leaf","o":[]},"n-000371":{"k":"frame","o":["n-000372"]},"n-000372":{"k":"frame","o":["n-000373","n-000377"]},"n-000373":{"k":"frame","o":[]},"n-000376":{"k":"leaf","o":[]},"n-000377":{"k":"frame","o":["n-000378"]},"n-000378":{"k":"frame","o":["n-000379","n-000383"]},"n-000379":{"k":"frame","o":["n-000380"]},"n-000380":{"k":"text","o":[]},"n-000383":{"k":"frame","o":["n-000384"]},"n-000384":{"k":"leaf","o":[]},"n-000385":{"k":"frame","o":["n-000386"]},"n-000386":{"k":"frame","o":["n-000387","n-000391"]},"n-000387":{"k":"frame","o":[]},"n-000390":{"k":"leaf","o":[]},"n-000391":{"k":"frame","o":["n-000392"]},"n-000392":{"k":"frame","o":["n-000393","n-000397"]},"n-000393":{"k":"frame","o":["n-000394"]},"n-000394":{"k":"text","o":[]},"n-000397":{"k":"frame","o":["n-000398"]},"n-000398":{"k":"leaf","o":[]},"n-000399":{"k":"frame","o":["n-000400"]},"n-000400":{"k":"frame","o":["n-000401","n-000405"]},"n-000401":{"k":"frame","o":[]},"n-000404":{"k":"leaf","o":[]},"n-000405":{"k":"frame","o":["n-000406"]},"n-000406":{"k":"frame","o":["n-000407","n-000411"]},"n-000407":{"k":"frame","o":["n-000408"]},"n-000408":{"k":"text","o":[]},"n-000411":{"k":"frame","o":["n-000412"]},"n-000412":{"k":"leaf","o":[]},"n-000413":{"k":"frame","o":["n-000414"]},"n-000414":{"k":"frame","o":["n-000415","n-000417","n-000424"]},"n-000415":{"k":"frame","o":["n-000416"]},"n-000416":{"k":"leaf","o":[]},"n-000417":{"k":"frame","o":["n-000418","n-000419","n-000420","n-000421","n-000422","n-000423"]},"n-000418":{"k":"leaf","o":[]},"n-000419":{"k":"leaf","o":[]},"n-000420":{"k":"leaf","o":[]},"n-000421":{"k":"leaf","o":[]},"n-000422":{"k":"leaf","o":[]},"n-000423":{"k":"leaf","o":[]},"n-000424":{"k":"frame","o":["n-000425"]},"n-000425":{"k":"leaf","o":[]},"n-000427":{"k":"text","o":[]}}}],"patch":{"n-000284":{"width":"390px","padding":"40px 0px 40px 0px"},"n-000285":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000286":{"width":"1fr"},"n-000287":{"width":"1fr","padding":"0px 12px 0px 12px"},"spacer:n-000298":{"height":"39.99px"},"n-000288":{"width":"1fr","stackAlignment":"center"},"n-000291":{"width":"366px","stackDirection":"vertical"},"n-000292":{"width":"1fr","padding":"0px 12px 40px 12px"},"n-000294":{"fontSize":"32px","lineHeight":"36.8px"},"n-000295":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000296":{"width":"1fr"},"n-000297":{"fontSize":"15.008px","lineHeight":"26.0139px"},"n-000298":{"width":"1fr"},"n-000300":{"width":"1fr","gap":"16px"},"n-000301":{"width":"270.39px"},"n-000302":{"width":"1fr"},"n-000303":{"width":"1fr"},"n-000306":{"width":"270.39px","height":"280px","left":"0px","top":"0px"},"n-000307":{"width":"1fr","padding":"216px 24px 24px 24px"},"n-000308":{"width":"1fr"},"n-000314":{"width":"1fr"},"n-000315":{"width":"270.39px"},"n-000316":{"width":"1fr"},"n-000317":{"width":"1fr"},"n-000320":{"width":"270.39px","height":"280px","left":"0px","top":"0px"},"n-000321":{"width":"1fr","padding":"216px 24px 24px 24px"},"n-000322":{"width":"1fr"},"n-000328":{"width":"1fr"},"n-000329":{"width":"270.39px"},"n-000330":{"width":"1fr"},"n-000331":{"width":"1fr"},"n-000334":{"width":"270.39px","height":"280px","left":"0px","top":"0px"},"n-000335":{"width":"1fr","padding":"216px 24px 24px 24px"},"n-000336":{"width":"1fr"},"n-000342":{"width":"1fr"},"n-000343":{"width":"270.39px"},"n-000344":{"width":"1fr"},"n-000345":{"width":"1fr"},"n-000348":{"width":"270.39px","height":"280px","left":"0px","top":"0px"},"n-000349":{"width":"1fr","padding":"216px 24px 24px 24px"},"n-000350":{"width":"1fr"},"n-000356":{"width":"1fr"},"n-000357":{"width":"270.39px"},"n-000358":{"width":"1fr"},"n-000359":{"width":"1fr"},"n-000362":{"width":"270.39px","height":"280px","left":"0px","top":"0px"},"n-000363":{"width":"1fr","padding":"184px 24px 24px 24px"},"n-000364":{"width":"1fr","stackAlignment":"end"},"n-000365":{"width":"166.39px"},"n-000370":{"width":"1fr"},"n-000371":{"width":"270.39px"},"n-000372":{"width":"1fr"},"n-000373":{"width":"1fr"},"n-000376":{"width":"270.39px","height":"280px","left":"0px","top":"0px"},"n-000377":{"width":"1fr","padding":"184px 24px 24px 24px"},"n-000378":{"width":"1fr","stackAlignment":"end"},"n-000379":{"width":"166.39px"},"n-000384":{"width":"1fr"},"n-000385":{"width":"270.39px"},"n-000386":{"width":"1fr"},"n-000387":{"width":"1fr"},"n-000390":{"width":"270.39px","height":"280px","left":"0px","top":"0px"},"n-000391":{"width":"1fr","padding":"184px 24px 24px 24px"},"n-000392":{"width":"1fr","stackAlignment":"end"},"n-000393":{"width":"166.39px"},"n-000398":{"width":"1fr"},"n-000399":{"width":"270.39px"},"n-000400":{"width":"1fr"},"n-000401":{"width":"1fr"},"n-000404":{"width":"270.39px","height":"280px","left":"0px","top":"0px"},"n-000405":{"width":"1fr","padding":"152px 24px 24px 24px"},"n-000406":{"width":"1fr"},"n-000407":{"width":"166.39px"},"n-000412":{"width":"1fr"},"n-000413":{"width":"1fr","padding":"32px 46px 0px 46px"},"n-000414":{"width":"1fr"},"n-000416":{"width":"1fr"},"n-000417":{"width":"98px"},"n-000425":{"width":"1fr"},"n-000427":{"width":"1fr"}},"extra":[],"height":null,"primaryStack":{"padding":"0px 0px 0px 0px","height":"auto"},"owns":false,"shots":["n-000288","n-000291","n-000298","n-000300","n-000414","n-000302","n-000316","n-000330"]}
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
  tree.createVariant(DATA.primary, "bp-390-06", { gesture: null, name: DATA.name, left: DATA.left, width: DATA.width })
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
