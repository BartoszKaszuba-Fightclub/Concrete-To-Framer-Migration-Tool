// Section 10 at 390px. Run with the Framer exec tool (parameter "program"). Safe to run again.
// Run 1 creates the 390px replica and returns { created: true }. Run it again: it patches, shows the replica on the page
// at 390px and publishes the branch preview. It takes no screenshot: bp-check.mjs measures the preview with Playwright.
// Save the result text to Database/breakpoints/zeppelin-cat/390/10-390-result.json, then run:
//   node scripts/digest/bp-check.mjs --slug zeppelin-cat --width 390 --section 10 --out Database/breakpoints/zeppelin-cat
// Your own fixes go in FIX, keyed by plan id (the n-000000 at the start of the layer name). Then run again.
//   FIX = { "n-000293": { width: "1fr" }, "n-000301": { height: "320px" }, "n-000400": { visible: false } }
//   Keys "n-000123:text" patch the text label inside a button frame. Keys "name:Background" patch a layer that has no plan id, by its layer name.
//   { $order: ["n-000069", "n-000070"] } puts the children of that layer in this order (a replica may reorder, never move to another parent).
const FIX = {
  // seeded from 810
  "n-000611": { "padding": "12px 12px 13px 12px" },
  "n-000641": { "padding": "12px 12px 13px 12px" },
  "n-000692": { "padding": "12px 12px 13px 12px" },
  "n-000714": { "padding": "12px 12px 13px 12px" },
  "n-000734": { "padding": "0px 12px 41px 12px", "gap": "0px" },
  "name:Text n-000738": { "padding": "16px 0px 0px 0px" },
  "n-000739": { "visible": true, "width": "1fr", "padding": "24px 0px 0px 0px" },
  "n-000756": { "gap": "16px" },
  "name:Button n-000763": { "width": "1fr", "padding": "0px" },
  "name:Text n-000767": { "padding": "0px" },
  "name:Button Nu inschrijven n-000785": { "width": "1fr", "padding": "0px" },
  "n-000740": { "width": "1fr" },
  "n-000785": { "width": "1fr" },
  "n-000798:text": { "textAlignment": "center" },
  "n-000800:text": { "textAlignment": "center" },
  "n-000802:text": { "textAlignment": "center" },
  "n-000808:text": { "textAlignment": "center" },
  "n-000810:text": { "textAlignment": "center" },
  "n-000812:text": { "textAlignment": "center" }
}
const DATA = {"primary":"Ozc_D4ntq","width":"390px","left":"-3420px","name":"Phone","roots":[{"capture":"n-000608","plan":{"n-000608":{"k":"frame","o":["n-000610","n-000731","n-000733","n-000790","n-000792"]},"n-000610":{"k":"frame","o":["n-000611","n-000641","n-000659","n-000692","n-000714"]},"n-000611":{"k":"frame","o":["n-000616","n-000618"]},"n-000616":{"k":"text","o":[]},"n-000618":{"k":"frame","o":["n-000620","n-000622","n-000624","n-000626","n-000628","n-000630","n-000632","n-000634","n-000636","n-000638","n-000640"]},"n-000620":{"k":"text","o":[]},"n-000622":{"k":"text","o":[]},"n-000624":{"k":"text","o":[]},"n-000626":{"k":"text","o":[]},"n-000628":{"k":"text","o":[]},"n-000630":{"k":"text","o":[]},"n-000632":{"k":"text","o":[]},"n-000634":{"k":"text","o":[]},"n-000636":{"k":"text","o":[]},"n-000638":{"k":"text","o":[]},"n-000640":{"k":"text","o":[]},"n-000641":{"k":"frame","o":["n-000646","n-000648"]},"n-000646":{"k":"text","o":[]},"n-000648":{"k":"frame","o":["n-000650","n-000652","n-000654","n-000656","n-000658"]},"n-000650":{"k":"text","o":[]},"n-000652":{"k":"text","o":[]},"n-000654":{"k":"text","o":[]},"n-000656":{"k":"text","o":[]},"n-000658":{"k":"text","o":[]},"n-000659":{"k":"frame","o":["n-000660","n-000673"]},"n-000660":{"k":"frame","o":["n-000664","n-000666"]},"n-000664":{"k":"text","o":[]},"n-000666":{"k":"frame","o":["n-000668","n-000670","n-000672"]},"n-000668":{"k":"text","o":[]},"n-000670":{"k":"text","o":[]},"n-000672":{"k":"text","o":[]},"n-000673":{"k":"frame","o":["n-000677","n-000679"]},"n-000677":{"k":"text","o":[]},"n-000679":{"k":"frame","o":["n-000681","n-000683","n-000685","n-000687","n-000689","n-000691"]},"n-000681":{"k":"text","o":[]},"n-000683":{"k":"text","o":[]},"n-000685":{"k":"text","o":[]},"n-000687":{"k":"text","o":[]},"n-000689":{"k":"text","o":[]},"n-000691":{"k":"text","o":[]},"n-000692":{"k":"frame","o":["n-000697","n-000699"]},"n-000697":{"k":"text","o":[]},"n-000699":{"k":"frame","o":["n-000701","n-000703","n-000705","n-000707","n-000709","n-000711","n-000713"]},"n-000701":{"k":"text","o":[]},"n-000703":{"k":"text","o":[]},"n-000705":{"k":"text","o":[]},"n-000707":{"k":"text","o":[]},"n-000709":{"k":"text","o":[]},"n-000711":{"k":"text","o":[]},"n-000713":{"k":"text","o":[]},"n-000714":{"k":"frame","o":["n-000719","n-000721"]},"n-000719":{"k":"text","o":[]},"n-000721":{"k":"frame","o":["n-000723","n-000725","n-000727","n-000729"]},"n-000723":{"k":"text","o":[]},"n-000725":{"k":"text","o":[]},"n-000727":{"k":"text","o":[]},"n-000729":{"k":"text","o":[]},"n-000731":{"k":"frame","o":["n-000732"]},"n-000732":{"k":"leaf","o":[]},"n-000733":{"k":"frame","o":["n-000734","n-000743"]},"n-000734":{"k":"frame","o":["n-000737","n-000738","n-000739"]},"n-000737":{"k":"text","o":[]},"n-000738":{"k":"text","o":[]},"n-000739":{"k":"frame","o":["n-000740"]},"n-000740":{"k":"instance","o":[]},"n-000743":{"k":"frame","o":["n-000756"]},"n-000756":{"k":"frame","o":["n-000760","n-000763","n-000767","n-000785"]},"n-000760":{"k":"text","o":[]},"n-000763":{"k":"instance","o":[]},"n-000767":{"k":"text","o":[]},"n-000785":{"k":"instance","o":[]},"n-000790":{"k":"frame","o":["n-000791"]},"n-000791":{"k":"leaf","o":[]},"n-000792":{"k":"frame","o":["n-000792/row1","n-000792/row2"]},"n-000792/row1":{"k":"frame","o":["n-000793","n-000803"]},"n-000792/row2":{"k":"frame","o":["n-000813"]},"n-000793":{"k":"frame","o":["n-000798","n-000800","n-000802"]},"n-000798":{"k":"text","o":[]},"n-000800":{"k":"text","o":[]},"n-000802":{"k":"text","o":[]},"n-000803":{"k":"frame","o":["n-000808","n-000810","n-000812"]},"n-000808":{"k":"text","o":[]},"n-000810":{"k":"text","o":[]},"n-000812":{"k":"text","o":[]},"n-000813":{"k":"frame","o":["n-000819","n-000822","n-000825"]},"n-000819":{"k":"leaf","o":[]},"n-000822":{"k":"leaf","o":[]},"n-000825":{"k":"leaf","o":[]}}}],"patch":{"n-000608":{"width":"390px","padding":"48px 12px 48px 12px"},"n-000610":{"width":"1fr","gap":"0px","stackDirection":"vertical","stackDistribution":"start"},"n-000611":{"width":"1fr","padding":"0px 12px 0px 12px","gap":"0px"},"n-000616":{"visible":false},"n-000618":{"visible":false},"n-000641":{"width":"1fr","padding":"0px 12px 0px 12px","gap":"0px"},"n-000646":{"visible":false},"n-000648":{"visible":false},"n-000659":{"width":"1fr","padding":"0px 12px 0px 12px","gap":"0px"},"n-000660":{"width":"1fr","padding":"12px 0px 13px 0px","gap":"0px"},"n-000664":{"visible":false},"n-000666":{"visible":false},"n-000673":{"width":"1fr","padding":"12px 0px 13px 0px","gap":"0px"},"n-000677":{"visible":false},"n-000679":{"visible":false},"n-000692":{"width":"1fr","padding":"0px 12px 0px 12px","gap":"0px"},"n-000697":{"visible":false},"n-000699":{"visible":false},"n-000714":{"width":"1fr","padding":"0px 12px 0px 12px","gap":"0px"},"n-000719":{"visible":false},"n-000721":{"visible":false},"n-000731":{"width":"1fr","padding":"0px 12px 40px 12px"},"n-000732":{"width":"1fr"},"n-000733":{"width":"1fr","gap":"0px","stackDirection":"vertical","stackDistribution":"start"},"spacer:n-000738":{"visible":false},"spacer:n-000739":{"visible":false},"n-000734":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000737":{"fontSize":"16px","lineHeight":"16px"},"n-000738":{"fontSize":"14px","lineHeight":"22px"},"n-000739":{"visible":false},"n-000740":{"width":"1fr"},"n-000743":{"width":"1fr","padding":"32px 12px 32px 12px"},"spacer:n-000763":{"visible":false},"spacer:n-000767":{"visible":false},"spacer:n-000785":{"visible":false},"n-000756":{"width":"366px","gap":"15.99px"},"n-000760":{"fontSize":"16px","lineHeight":"16px"},"n-000763":{"width":"1fr","height":"44px"},"n-000785":{"width":"1fr"},"n-000790":{"width":"1fr","padding":"0px 12px 40px 12px"},"n-000791":{"width":"1fr"},"n-000792":{"width":"1fr"},"n-000792/row1":{"stackDirection":"vertical","gap":"0px"},"n-000792/row2":{"stackDirection":"vertical","gap":"0px"},"n-000793":{"width":"1fr","gap":"16px","stackDirection":"vertical","stackDistribution":"start"},"n-000798":{"width":"1fr"},"n-000800":{"width":"1fr"},"n-000802":{"width":"1fr"},"n-000803":{"width":"1fr","gap":"16px","stackDirection":"vertical","stackDistribution":"start"},"n-000808":{"width":"1fr"},"n-000810":{"width":"1fr"},"n-000812":{"width":"1fr"},"n-000813":{"width":"1fr","padding":"0px 129px 24px 129px"},"n-000613":{"width":"342px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","visible":true,"$left":"12px","$top":"12px"},"n-000614":{"width":"auto","fontSize":"16px","lineHeight":"24px"},"n-000615":{"width":"10px","height":"16px"},"n-000643":{"width":"342px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","visible":true,"$left":"12px","$top":"12px"},"n-000644":{"width":"auto","fontSize":"16px","lineHeight":"24px"},"n-000645":{"width":"10px","height":"16px"},"n-000661":{"width":"342px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","visible":true,"$left":"0px","$top":"12px"},"n-000662":{"width":"auto","fontSize":"16px","lineHeight":"24px"},"n-000663":{"width":"10px","height":"16px"},"n-000674":{"width":"342px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","visible":true,"$left":"0px","$top":"12px"},"n-000675":{"width":"auto","fontSize":"16px","lineHeight":"24px"},"n-000676":{"width":"10px","height":"16px"},"n-000694":{"width":"342px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","visible":true,"$left":"12px","$top":"12px"},"n-000695":{"width":"auto","fontSize":"16px","lineHeight":"24px"},"n-000696":{"width":"10px","height":"16px"},"n-000716":{"width":"342px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","visible":true,"$left":"12px","$top":"12px"},"n-000717":{"width":"auto","fontSize":"16px","lineHeight":"24px"},"n-000718":{"width":"10px","height":"16px"}},"extra":[{"id":"n-000613","anchor":"n-000611","after":null,"build":{"type":"FrameNode","attrs":{"name":"n-000613","radius":"6px 6px 6px 6px","layout":"stack","width":"672px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","stackDistribution":"space-between","stackAlignment":"center"},"children":[{"type":"RichTextNode","attrs":{"name":"n-000614","text":"Modellen","fontSize":"16px","lineHeight":"24px","fontWeight":758,"textColor":"rgb(254, 254, 254)","textTransform":"uppercase","width":"auto"}},{"type":"FrameNode","attrs":{"name":"n-000615","width":"10px","height":"16px"},"image":null}]}},{"id":"n-000643","anchor":"n-000641","after":null,"build":{"type":"FrameNode","attrs":{"name":"n-000643","radius":"6px 6px 6px 6px","layout":"stack","width":"672px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","stackDistribution":"space-between","stackAlignment":"center"},"children":[{"type":"RichTextNode","attrs":{"name":"n-000644","text":"Rental","fontSize":"16px","lineHeight":"24px","fontWeight":758,"textColor":"rgb(254, 254, 254)","textTransform":"uppercase","width":"auto"}},{"type":"FrameNode","attrs":{"name":"n-000645","width":"10px","height":"16px"},"image":null}]}},{"id":"n-000661","anchor":"n-000660","after":null,"build":{"type":"FrameNode","attrs":{"name":"n-000661","radius":"6px 6px 6px 6px","layout":"stack","width":"672px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","stackDistribution":"space-between","stackAlignment":"center"},"children":[{"type":"RichTextNode","attrs":{"name":"n-000662","text":"Duurzame oplossingen","fontSize":"16px","lineHeight":"24px","fontWeight":758,"textColor":"rgb(254, 254, 254)","textTransform":"uppercase","width":"auto"}},{"type":"FrameNode","attrs":{"name":"n-000663","width":"10px","height":"16px"},"image":null}]}},{"id":"n-000674","anchor":"n-000673","after":null,"build":{"type":"FrameNode","attrs":{"name":"n-000674","radius":"6px 6px 6px 6px","layout":"stack","width":"672px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","stackDistribution":"space-between","stackAlignment":"center"},"children":[{"type":"RichTextNode","attrs":{"name":"n-000675","text":"Onderhoud","fontSize":"16px","lineHeight":"24px","fontWeight":758,"textColor":"rgb(254, 254, 254)","textTransform":"uppercase","width":"auto"}},{"type":"FrameNode","attrs":{"name":"n-000676","width":"10px","height":"16px"},"image":null}]}},{"id":"n-000694","anchor":"n-000692","after":null,"build":{"type":"FrameNode","attrs":{"name":"n-000694","radius":"6px 6px 6px 6px","layout":"stack","width":"672px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","stackDistribution":"space-between","stackAlignment":"center"},"children":[{"type":"RichTextNode","attrs":{"name":"n-000695","text":"Services","fontSize":"16px","lineHeight":"24px","fontWeight":758,"textColor":"rgb(254, 254, 254)","textTransform":"uppercase","width":"auto"}},{"type":"FrameNode","attrs":{"name":"n-000696","width":"10px","height":"16px"},"image":null}]}},{"id":"n-000716","anchor":"n-000714","after":null,"build":{"type":"FrameNode","attrs":{"name":"n-000716","radius":"6px 6px 6px 6px","layout":"stack","width":"672px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","stackDistribution":"space-between","stackAlignment":"center"},"children":[{"type":"RichTextNode","attrs":{"name":"n-000717","text":"Over ons","fontSize":"16px","lineHeight":"24px","fontWeight":758,"textColor":"rgb(254, 254, 254)","textTransform":"uppercase","width":"auto"}},{"type":"FrameNode","attrs":{"name":"n-000718","width":"10px","height":"16px"},"image":null}]}}],"height":null,"primaryStack":{"padding":"0px 0px 0px 0px","height":"auto"},"owns":false,"shots":["n-000610","n-000732","n-000733","n-000791","n-000792","n-000611","n-000641","n-000659"]}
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
  tree.createVariant(DATA.primary, "bp-390-10", { gesture: null, name: DATA.name, left: DATA.left, width: DATA.width })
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
