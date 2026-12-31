// Section 04 at 1920px. Run with the Framer exec tool (parameter "program"). Safe to run again.
// Run 1 creates the 1920px replica and returns { created: true }. Run it again: it patches, shows the replica on the page
// at 1920px and publishes the branch preview. It takes no screenshot: bp-check.mjs measures the preview with Playwright.
// Save the result text to Database/breakpoints/zeppelin-cat/1920/04-1920-result.json, then run:
//   node scripts/digest/bp-check.mjs --slug zeppelin-cat --width 1920 --section 04 --out Database/breakpoints/zeppelin-cat
// Your own fixes go in FIX, keyed by plan id (the n-000000 at the start of the layer name). Then run again.
//   FIX = { "n-000293": { width: "1fr" }, "n-000301": { height: "320px" }, "n-000400": { visible: false } }
//   Keys "n-000123:text" patch the text label inside a button frame. Keys "name:Background" patch a layer that has no plan id, by its layer name.
//   { $order: ["n-000069", "n-000070"] } puts the children of that layer in this order (a replica may reorder, never move to another parent).
const FIX = {
  "name:Card frame n-000448": { width: "1fr", height: "auto" },
  "name:Card frame n-000461": { width: "1fr", height: "auto" },
  "name:Card frame n-000474": { width: "1fr", height: "auto" },
  "name:Card Elektrische machinesElektrische machines verminderen n-000448": { visible: false },
  "name:Card Batterijen en laadoplossingenMobiele energieopslag n-000461": { visible: false },
  "name:Card Advies en oplossingen voor n-000474": { visible: false },
  "n-000449": { visible: true, width: "1fr", height: "auto" },
  "n-000462": { visible: true, width: "1fr", height: "auto" },
  "n-000475": { visible: true, width: "1fr", height: "auto" },
  "n-000450": { width: "1fr" },
  "n-000454": { width: "1fr", height: "366.13px" },
  "n-000455": { width: "1fr" },
  "n-000463": { width: "1fr" },
  "n-000467": { width: "1fr", height: "366.13px" },
  "n-000468": { width: "1fr" },
  "n-000476": { width: "1fr" },
  "n-000480": { width: "1fr", height: "366.13px" },
  "n-000481": { width: "1fr" },
  "name:Card frame n-000448": { width: "1fr", height: "auto", padding: "0px 0px 40px 0px", marginTop: "80px" },
  "n-000455": { width: "1fr", stackAlignment: "start", stackDistribution: "space-between" },
  "n-000468": { width: "1fr", stackAlignment: "start", stackDistribution: "space-between" },
  "n-000481": { width: "1fr", stackAlignment: "start", stackDistribution: "space-between" },
  "n-000456": { width: "1fr", textAlign: "left" },
  "n-000457": { width: "1fr", textAlign: "left" },
  "n-000469": { width: "1fr", textAlign: "left" },
  "n-000470": { width: "1fr", textAlign: "left" },
  "n-000482": { width: "1fr", textAlign: "left" },
  "n-000483": { width: "1fr", textAlign: "left" },
  "n-000458": { stackAlignment: "center", stackDistribution: "center", text: "Bekijk elektrische machines" },
  "n-000471": { stackAlignment: "center", stackDistribution: "center", text: "Onze batterij en laadoplossingen" },
  "n-000484": { stackAlignment: "center", stackDistribution: "center", text: "Ontdek onze aanpak" }
}
const DATA = {"primary":"ym5yQIFp_","width":"1920px","left":"-2020px","name":"Wide","roots":[{"capture":"n-000438","plan":{"n-000438":{"k":"frame","o":["n-000443","n-000448","n-000461","n-000474"]},"n-000443":{"k":"frame","o":["n-000445","n-000447"]},"n-000445":{"k":"text","o":[]},"n-000447":{"k":"text","o":[]},"n-000448":{"k":"instance","o":[]},"n-000461":{"k":"instance","o":[]},"n-000474":{"k":"instance","o":[]}}}],"patch":{"n-000438":{"width":"1920px","padding":"0px 303.34px 160px 303.33px"},"n-000443":{"width":"1fr","padding":"0px 12.02px 0px 12px"},"n-000445":{"width":"1fr"},"n-000447":{"width":"1fr"},"n-000448":{"width":"1313.33px","height":"auto"},"n-000461":{"width":"1313.33px","height":"auto"},"n-000474":{"width":"1313.33px","height":"auto"},"n-000449":{"width":"1289.33px","height":"auto","padding":"0px 0px 40px 0px","stackDirection":"horizontal","visible":true,"$left":"12px","$top":"0px"},"n-000450":{"width":"632.67px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"vertical","gap":"0px"},"n-000454":{"width":"632.67px","height":"366.13px"},"n-000455":{"width":"632.66px","height":"auto","padding":"12px 0px 0px 0px","stackDirection":"vertical","gap":"0px"},"n-000456":{"width":"auto","fontSize":"32px","lineHeight":"32px"},"n-000457":{"width":"1fr","fontSize":"18px","lineHeight":"27.9px"},"n-000458":{"width":"264.3px","height":"46px"},"n-000462":{"width":"1289.33px","height":"auto","padding":"0px 0px 40px 0px","stackDirection":"horizontal","visible":true,"$left":"12px","$top":"0px"},"n-000463":{"width":"632.67px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"vertical","gap":"0px"},"n-000467":{"width":"632.67px","height":"366.13px"},"n-000468":{"width":"632.66px","height":"auto","padding":"12px 0px 0px 0px","stackDirection":"vertical","gap":"0px"},"n-000469":{"width":"auto","fontSize":"32px","lineHeight":"32px"},"n-000470":{"width":"1fr","fontSize":"18px","lineHeight":"27.9px"},"n-000471":{"width":"300.97px","height":"46px"},"n-000475":{"width":"1289.33px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","visible":true,"$left":"12px","$top":"0px"},"n-000476":{"width":"632.67px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"vertical","gap":"0px"},"n-000480":{"width":"632.67px","height":"366.13px"},"n-000481":{"width":"632.66px","height":"auto","padding":"12px 0px 0px 0px","stackDirection":"vertical","gap":"0px"},"n-000482":{"width":"auto","fontSize":"32px","lineHeight":"32px"},"n-000483":{"width":"1fr","fontSize":"18px","lineHeight":"27.9px"},"n-000484":{"width":"202.45px","height":"46px"}},"extra":[{"id":"n-000449","anchor":"n-000448","after":null,"build":{"type":"FrameNode","attrs":{"name":"n-000449","radius":"12px 12px 12px 12px","layout":"stack","width":"1289.33px","height":"auto","padding":"0px 0px 40px 0px","stackDirection":"horizontal","stackDistribution":"space-between","stackAlignment":"start"},"children":[{"type":"FrameNode","attrs":{"name":"n-000450","radius":"8px 8px 8px 8px","layout":"stack","width":"632.67px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"vertical","stackDistribution":"start","stackAlignment":"start","gap":"0px"},"children":[{"type":"FrameNode","attrs":{"name":"n-000454","width":"632.67px","height":"366.13px"},"image":"https://www.zeppelin-cat.nl/cdn-cgi/image/width=768,fit=scale-down,quality=75,format=auto/https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/6617/7133/1437/Pon_Equipment_8.webp"}]},{"type":"FrameNode","attrs":{"name":"n-000455","layout":"stack","width":"632.66px","height":"auto","padding":"12px 0px 0px 0px","stackDirection":"vertical","stackDistribution":"start","stackAlignment":"end","gap":"120.68px"},"children":[{"type":"RichTextNode","attrs":{"name":"n-000456","text":"Elektrische machines","fontSize":"32px","lineHeight":"32px","fontWeight":700,"textColor":"rgb(254, 254, 254)","width":"auto"}},{"type":"RichTextNode","attrs":{"name":"n-000457","text":"Elektrische machines verminderen lokale uitstoot en geluid zonder concessies aan prestaties. Geschikt voor binnenstedelijke projecten, zero-emissiezones en locaties met strenge milieueisen. Wij adviseren over inzet, laadinfrastructuur en energiebehoefte, zodat elektrificatie praktisch uitvoerbaar wordt.","fontSize":"18px","lineHeight":"27.9px","fontWeight":400,"textColor":"rgb(254, 254, 254)","width":"1fr"}},{"type":"FrameNode","attrs":{"name":"n-000458","fill":"rgb(255, 204, 0)","radius":"6px 6px 6px 6px","layout":"stack","width":"264.3px","height":"46px","padding":"0px","stackDirection":"vertical","gap":"0px"},"children":[]}]}]}},{"id":"n-000462","anchor":"n-000461","after":null,"build":{"type":"FrameNode","attrs":{"name":"n-000462","radius":"12px 12px 12px 12px","layout":"stack","width":"1289.33px","height":"auto","padding":"0px 0px 40px 0px","stackDirection":"horizontal","stackDistribution":"space-between","stackAlignment":"start"},"children":[{"type":"FrameNode","attrs":{"name":"n-000463","radius":"8px 8px 8px 8px","layout":"stack","width":"632.67px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"vertical","stackDistribution":"start","stackAlignment":"start","gap":"0px"},"children":[{"type":"FrameNode","attrs":{"name":"n-000467","width":"632.67px","height":"366.13px"},"image":"https://www.zeppelin-cat.nl/cdn-cgi/image/width=768,fit=scale-down,quality=75,format=auto/https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/4317/7253/5844/2025-11-03_AB25266_Cat_-_Bulldozer_Bus_Accu-32.webp"}]},{"type":"FrameNode","attrs":{"name":"n-000468","layout":"stack","width":"632.66px","height":"auto","padding":"12px 0px 0px 0px","stackDirection":"vertical","stackDistribution":"start","stackAlignment":"end","gap":"120.67px"},"children":[{"type":"RichTextNode","attrs":{"name":"n-000469","text":"Batterijen en laadoplossingen","fontSize":"32px","lineHeight":"32px","fontWeight":700,"textColor":"rgb(254, 254, 254)","width":"auto"}},{"type":"RichTextNode","attrs":{"name":"n-000470","text":"Mobiele energieopslag biedt flexibiliteit bij netcongestie of tijdelijke stroomvoorziening. Onze batterij- en laadsystemen zijn afgestemd op elektrisch materieel én beschikbare netcapaciteit. Van tijdelijke bouwstroom tot geïntegreerde energieoplossingen: wij zorgen voor controle over uw energiegebruik.","fontSize":"18px","lineHeight":"27.9px","fontWeight":400,"textColor":"rgb(254, 254, 254)","width":"1fr"}},{"type":"FrameNode","attrs":{"name":"n-000471","fill":"rgb(255, 204, 0)","radius":"6px 6px 6px 6px","layout":"stack","width":"300.97px","height":"46px","padding":"0px","stackDirection":"vertical","gap":"0px"},"children":[]}]}]}},{"id":"n-000475","anchor":"n-000474","after":null,"build":{"type":"FrameNode","attrs":{"name":"n-000475","radius":"12px 12px 12px 12px","layout":"stack","width":"1289.33px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","stackDistribution":"space-between","stackAlignment":"start"},"children":[{"type":"FrameNode","attrs":{"name":"n-000476","radius":"8px 8px 8px 8px","layout":"stack","width":"632.67px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"vertical","stackDistribution":"start","stackAlignment":"start","gap":"0px"},"children":[{"type":"FrameNode","attrs":{"name":"n-000480","width":"632.67px","height":"366.13px"},"image":"https://www.zeppelin-cat.nl/cdn-cgi/image/width=768,fit=scale-down,quality=75,format=auto/https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/2217/6952/9410/locaties-thumbnail.webp"}]},{"type":"FrameNode","attrs":{"name":"n-000481","layout":"stack","width":"632.66px","height":"auto","padding":"12px 0px 0px 0px","stackDirection":"vertical","stackDistribution":"start","stackAlignment":"end","gap":"148.57px"},"children":[{"type":"RichTextNode","attrs":{"name":"n-000482","text":"Advies en oplossingen voor elektrificatie","fontSize":"32px","lineHeight":"32px","fontWeight":700,"textColor":"rgb(254, 254, 254)","width":"auto"}},{"type":"RichTextNode","attrs":{"name":"n-000483","text":"Elektrificatie vraagt om inzicht in energiebehoefte, inzet en netcapaciteit. Zeppelin Equipment adviseert over de juiste combinatie van elektrisch materieel, energieopslag en laadinfrastructuur voor een haalbare en efficiënte bouwplaats.","fontSize":"18px","lineHeight":"27.9px","fontWeight":400,"textColor":"rgb(254, 254, 254)","width":"1fr"}},{"type":"FrameNode","attrs":{"name":"n-000484","fill":"rgb(255, 204, 0)","radius":"6px 6px 6px 6px","layout":"stack","width":"202.45px","height":"46px","padding":"0px","stackDirection":"vertical","gap":"0px"},"children":[]}]}]}}],"height":null,"primaryStack":{"padding":"0px 0px 0px 0px","height":"auto"},"owns":false,"shots":["n-000443","n-000448","n-000461","n-000474"]}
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
  tree.createVariant(DATA.primary, "bp-1920-04", { gesture: null, name: DATA.name, left: DATA.left, width: DATA.width })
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
