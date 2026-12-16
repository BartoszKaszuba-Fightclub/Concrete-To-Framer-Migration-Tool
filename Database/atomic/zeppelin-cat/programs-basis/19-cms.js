// @step 19-cms.js: cms

const { tree } = api
const T0 = Date.now(), LOG = []
let SEQ = 0
const uid = p => (p || "n") + Date.now().toString(36).slice(-4) + (SEQ++).toString(36)
const all = t => { try { return tree.getNodesOfTypes(t) || [] } catch (e) { return [] } }
const byName = (t, name) => all(t).find(n => n.name === name)
// Re-runs: a component with instances cannot be removed, so its instances go first.
const removeComp = c => { if (!c) return; for (const i of all("ComponentInstanceNode")) if (i.component === c.id) try { tree.remove(i.id) } catch (e) {} tree.remove(c.id) }
const COLORS = () => Object.fromEntries(all("ColorStyleTokenNode").map(n => [n.name, n.id]))
const TEXTS = () => Object.fromEntries(all("TextStylePresetNode").map(n => [n.name, n.id]))
let CI = COLORS(), TI = TEXTS()
const col = v => typeof v === "string" && v.startsWith("@") ? (CI[v.slice(1)] ? tree.token(CI[v.slice(1)]) : (LOG.push("missing colour " + v), null)) : v
// Host for a temporary external instance (R7b copy): the primary breakpoint of the page. Never a frame picked by
// name: "Desktop" is also the variant of every built component, and makeExternalComponentLocal on an instance
// inside a component fails ("The unlink operation did not complete"; baseline run 2026-12-10).
async function pageHost(name) {
  const pages = all("WebPageNode"), page = pages.find(p => p.name === name) || pages[0]
  const ser = await tree.serialize(page.id, { depth: 1, attributeFilter: ["name", "$isPrimary"] })
  return (ser.children || []).find(c => c.$isPrimary) || (ser.children || [])[0] || page
}
const ASSETS = {}
async function asset(url) { if (!url) return null; if (!(url in ASSETS)) { for (let k = 0; k < 2 && !(url in ASSETS); k++) try { ASSETS[url] = await tree.assetReference(url) } catch (e) { if (k) { LOG.push("image failed " + url.slice(-50) + ": " + String(e.message || e).slice(0, 80)); ASSETS[url] = null } } } return ASSETS[url] }
// spec props -> Framer attributes; insert=true drops nulls (nothing to reset on a new layer)
// A new FrameNode gets a white fill by default; a layer without a captured background is made transparent
const CLEAR = "rgba(0, 0, 0, 0)"
async function attrs(p, insert) {
  const o = {}
  for (const [k, v] of Object.entries(p || {})) {
    if (v === null && insert) continue
    if (k === "fill" && v === null) o.fill = CLEAR
    else if (k === "fill" || k === "borderColor") o[k] = col(v)
    else if (k === "textColor") o.textColor = col(v)
    else if (k === "fillImage") { const a = await asset(v); if (a) o.fill = a }
    else if (k === "border") { const m = String(v).match(/^([\d.]+px) (\w+) (.+)$/); if (m) { o.borderWidth = m[1]; o.borderStyle = m[2]; o.borderColor = col(m[3]) } }
    else if (k === "boxShadows") o.boxShadows = v
    else o[k] = v
  }
  return o
}
async function node(s, parent, ctx) {
  const base = { parent, name: s.n }
  let n, a = await attrs(s.p, true)
  if (s.t === "T") {
    const ts = TI[s.ts]
    n = tree.insert("RichTextNode", uid("t"), { ...base, ...a, text: s.v?.text ? tree.ref(ctx.V[s.v.text], ctx.comp) : s.tx, ...(ts ? { textStylePreset: ts } : {}), ...(s.href ? { link: { href: s.href, openInNewTab: false } } : {}) })
  } else if (s.t === "I") {
    const fill = s.v?.fill ? tree.ref(ctx.V[s.v.fill], ctx.comp) : await asset(s.src)
    n = tree.insert("FrameNode", uid("i"), { ...base, ...a, ...(fill ? { fill } : {}) })
  } else if (s.t === "S") {
    const f = a.textColor; delete a.textColor
    n = tree.insert("SVGNode", uid("s"), { ...base, ...a, svg: s.svg, ...(f ? { fill: f } : {}) })
  } else if (s.t === "B") {
    const B = ctx.button
    if (!B) { LOG.push("no button component"); return null }
    // inside a card the label and link are bound to card variables, so each card instance shows its own button
    const c = { [B.titleKey]: s.v?.title && ctx.V[s.v.title] ? tree.ref(ctx.V[s.v.title], ctx.comp) : s.tx }
    const vid = B.variants?.[s.variant]; if (vid) c[B.variantKey] = vid
    if (B.linkKey && s.v?.blink && ctx.V[s.v.blink]) c[B.linkKey] = tree.ref(ctx.V[s.v.blink], ctx.comp)
    else if (B.linkKey && s.href) c[B.linkKey] = s.href
    n = tree.insert("ComponentInstanceNode", uid("b"), { ...base, ...a, name: "Button", component: B.id, ...c })
  } else if (s.t === "C") {
    const K = ctx.cards[s.comp]
    if (!K) { LOG.push("no card " + s.comp); return null }
    const c = {}
    for (const [k, v] of Object.entries(s.values || {})) { const id = K.vars[k]; if (!id) continue; c["$control__" + id] = k === "Image" ? await asset(v) : v }
    n = tree.insert("ComponentInstanceNode", uid("c"), { ...base, ...a, component: K.id, ...c })
  } else {
    const link = s.v?.link ? { link: tree.ref(ctx.V[s.v.link], ctx.comp) } : s.href ? { link: { href: s.href, openInNewTab: false } } : {}
    n = tree.insert("FrameNode", uid("f"), { ...base, fill: CLEAR, ...a, ...link })
  }
  ctx.ids.push([s, n.id])
  for (const c of s.c || []) await node(c, n.id, ctx)
  return n.id
}
async function controlsOf(compId) {
  const r = (await api.controls.components([compId]))[compId]
  return r?.controls || {}
}
async function cardsIndex() {
  const out = {}
  for (const c of all("ComponentNode")) {
    if (!(DATA.comps || []).includes(c.name)) continue
    const ser = await tree.serialize(c.id, { depth: 0, attributeFilter: ["variables", "$variants"] })
    out[c.name] = { id: c.id, vars: Object.fromEntries((ser.variables || []).map(v => [v.name, v.id])), variants: Object.fromEntries((ser.$variants || []).map(v => [v.name, v.id])) }
  }
  return out
}
async function buttonIndex() {
  const b = byName("ComponentNode", "Primary Button")
  if (!b) return null
  const ctl = await controlsOf(b.id)
  const e = Object.entries(ctl)
  const ser = await tree.serialize(b.id, { depth: 0, attributeFilter: ["$variants"] })
  const names = (ser.$variants || []).map(v => v.name)
  // A copied component keeps its original variant ids as control values: pair the control's options with its titles,
  // else with the variant names in order.
  // Basis has two frames per size (the second is the hover state); the control takes the first frame's id per name.
  const variants = {}
  for (const v of ser.$variants || []) if (!(v.name in variants)) variants[v.name] = v.id
  return { id: b.id, variants, variantKey: "$control__variant", titleKey: e.find(([k, v]) => v?.type === "string")?.[0], linkKey: e.find(([k, v]) => v?.type === "link" || /^External URL/.test(String(v?.type || "")))?.[0] }
}
// One component with a Desktop primary (1440) and Tablet and Phone variants from the per-width overrides,
// plus a Wide variant (1920) when the spec carries one (r[1920], kept only where 1920 differs from 1440).
async function makeComponent(name, spec, vars, ctx) {
  removeComp(byName("ComponentNode", name))
  const comp = tree.insert("ComponentNode", uid("k"), { parent: tree.root, name })
  ctx.comp = comp; ctx.V = {}; ctx.ids = []
  for (const v of vars || []) ctx.V[v.name] = tree.var(comp, { type: v.type, name: v.name, ...(v.initial !== undefined ? { initialValue: v.initial } : {}) })
  const rootSpec = { ...spec, n: "Desktop" }
  const rootId = await node(rootSpec, comp.id, ctx)
  const variants = { Desktop: rootId }
  for (const [w, nm] of [[810, "Tablet"], [390, "Phone"], ...(spec.wide ? [[1920, "Wide"]] : [])]) {
    const rv = tree.createVariant(rootId, uid("v"), { gesture: null, name: nm, ...(await attrs(spec.r?.[w], true)) })
    variants[nm] = rv.id
    let patched = 0
    for (const [s, id] of ctx.ids) {
      if (s === rootSpec) continue
      const a = await attrs(s.r?.[w], false)
      if (s.t === "C" && ctx.cards?.[s.comp]?.variants?.[nm]) a.$control__variant = ctx.cards[s.comp].variants[nm]
      if (s.t === "T" && s.ts && a.fontSize) delete a.fontSize
      if (Object.keys(a).length) { tree.patch(rv.id + id, a); patched++ }
    }
    LOG.push(name + " " + nm + ": " + patched + " layer overrides")
  }
  return { comp, variants }
}
// check: FNV-1a hash of DATA as the program received it; index.json holds the expected value, so a stale
// or spliced copy pasted by the runner is caught by the coordinator
const fnv = str => { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0 } return h.toString(16).padStart(8, "0") }
const done = extra => JSON.stringify({ ms: Date.now() - T0, check: fnv(JSON.stringify(DATA)), log: LOG, ...extra })

// Reuse plan (plan, Decisions "Basis first"): which Basis layer each spec layer reuses.
// Leaves (text, image and icon slots): the k-th spec leaf of a kind reuses the k-th Basis leaf of that kind, in walk order.
// Frames: the Basis root is the spec root; below it, frame children are paired in order, level by level.
// Instances (buttons, cards, nested Basis components) are never reused: an instance cannot change its component.
function reusePlan(spec, root) {
  const kids = n => n.type === "RichTextNode" ? [] : (n.children || [])
  const imageLike = n => n.type === "FrameNode" && !kids(n).length && !!(n.backgroundImage || /(image|img|photo|picture)/i.test(n.name || ""))
  const bKind = n => n.type === "RichTextNode" ? "T" : /^Icon(Node)?$/.test(n.type) ? "Icon" : n.type === "SVGNode" ? "S" : imageLike(n) ? "I" : n.type === "FrameNode" ? "F" : null
  const sKind = s => s.t === "T" ? "T" : s.t === "I" ? "I" : s.t === "S" ? (s.icon ? "Icon" : "S") : ["F", "X", "L"].includes(s.t) ? "F" : null
  const M = new Map(), K = new Map()
  const walkS = (s, f) => { f(s); (s.c || []).forEach(c => walkS(c, f)) }
  const walkB = (n, f) => { f(n); kids(n).forEach(c => walkB(c, f)) }
  const pool = {}
  walkB(root, n => { const k = bKind(n); if (k && k !== "F" && n !== root) (pool[k] ||= []).push(n) })
  walkS(spec, s => { const k = sKind(s); if (k && k !== "F" && s !== spec && pool[k] && pool[k].length) { M.set(s, pool[k].shift()); K.set(s, k) } })
  const frames = (s, b) => {
    M.set(s, b); K.set(s, "F")
    const sf = (s.c || []).filter(c => sKind(c) === "F"), bf = kids(b).filter(c => bKind(c) === "F")
    for (let i = 0; i < Math.min(sf.length, bf.length); i++) frames(sf[i], bf[i])
  }
  frames(spec, root)
  let basisLayers = 0; walkB(root, () => basisLayers++)
  let specLayers = 0; walkS(spec, () => specLayers++)
  return { M, K, kids, basisLayers, specLayers }
}
// Reset values for a reused Basis layer before the spec props are set: Basis styling (and its Basis style ids,
// R7b step 2) must not survive where the spec says nothing.
const RESET = {
  F: { fill: CLEAR, radius: "0px", padding: "0px", gap: "0px", layout: null, visible: true, opacity: 1, position: "relative", top: null, left: null, right: null, bottom: null, overflow: "visible", maxWidth: null, borderWidth: "0px", borderColor: null, boxShadows: null, link: null },
  T: { visible: true, position: "relative", top: null, left: null, right: null, bottom: null, width: "auto", height: "auto", textColor: null, link: null, textTruncation: null },
  Icon: { visible: true, position: "relative", top: null, left: null, right: null, bottom: null },
  S: { visible: true, position: "relative", top: null, left: null, right: null, bottom: null }
}
// patch all keys at once; when Framer rejects the set, key by key, and count the rejected keys for the log
function safePatch(id, a, st) {
  try { tree.patch(id, a); return } catch (e) {}
  for (const [k, v] of Object.entries(a)) try { tree.patch(id, { [k]: v }) } catch (e) { st.rejected[k] = (st.rejected[k] || 0) + 1 }
}
// R7b step 1: install, insert, make local with replaceAll, repeat on nested external instances (at most 6 passes)
async function copyBasis(url) {
  const before = new Set(all("ComponentNode").map(c => c.id))
  const lk = await api.modules.lookup(url)
  const installed = await tree.installComponent(lk.identifier)
  const host = await pageHost(DATA.page)
  const inst = tree.insert("ComponentInstanceNode", uid("cb"), { parent: host.id, component: installed })
  const compId = await tree.makeExternalComponentLocal(inst.id, { replaceAll: true })
  const tried = new Set()
  for (let pass = 0; pass < 6; pass++) {
    const locals = new Set(all("ComponentNode").map(c => c.id))
    const todo = [], queue = [compId], seen = new Set()
    while (queue.length) {
      const cid = queue.shift(); if (seen.has(cid)) continue; seen.add(cid)
      for (const n of tree.walk(cid)) if (n.type === "ComponentInstanceNode" && n.component) { if (locals.has(n.component)) queue.push(n.component); else if (!tried.has(n.component)) todo.push(n) }
    }
    if (!todo.length) break
    const byComp = new Map(); for (const n of todo) if (!byComp.has(n.component)) byComp.set(n.component, n.id)
    for (const [comp, nodeId] of byComp) { tried.add(comp); try { await tree.makeExternalComponentLocal(nodeId, { replaceAll: true }) } catch (e) { LOG.push("nested make-local: " + String(e.message || e).slice(0, 80)) } }
  }
  try { tree.remove(inst.id) } catch (e) {}
  return { compId, made: all("ComponentNode").filter(c => !before.has(c.id) && c.id !== compId).map(c => c.id) }
}
// Adjust the copy to the spec: keep the first plain variant as Desktop, reuse Basis layers (reusePlan), patch them,
// add the missing layers, remove the surplus ones, reuse Basis variables by name and type, then build the
// Tablet, Phone and Wide variants as makeComponent does.
async function adjustBasis(name, copy, spec, vars, ctx) {
  const st = { reused: 0, added: 0, removed: 0, moved: 0, variantsRemoved: 0, nestedRemoved: [], varsReused: 0, varsAdded: 0, varsRemoved: 0, rejected: {}, ms: {} }
  let t = Date.now()
  const compId = copy.compId
  tree.patch(compId, { name })
  const comp = all("ComponentNode").find(c => c.id === compId)
  ctx.comp = comp; ctx.V = {}; ctx.ids = []
  const ser = await tree.serialize(compId, { depth: 0, attributeFilter: ["variables", "$variants"] })
  // variables: a Basis variable of the same name and type is reused; the others are added
  const used = new Set()
  for (const v of vars || []) {
    const b = (ser.variables || []).find(x => x.name === v.name && x.type === v.type && !used.has(x.id))
    if (b) { ctx.V[v.name] = b; used.add(b.id); st.varsReused++ }
    else { ctx.V[v.name] = tree.var(comp, { type: v.type, name: v.name, ...(v.initial !== undefined ? { initialValue: v.initial } : {}) }); st.varsAdded++ }
  }
  // variants: the first one without a gesture stays (Desktop); hover, Elevated, Mobile and the rest go
  const vs = []
  for (const v of ser.$variants || []) vs.push({ ...v, ...(await tree.serialize(v.id, { depth: 0, attributeFilter: ["gesture"] })) })
  const primary = vs.find(v => !v.gesture) || vs[0]
  for (const v of vs) if (v.id !== primary.id) try { tree.remove(v.id); st.variantsRemoved++ } catch (e) { LOG.push("variant " + v.name + " kept: " + String(e.message || e).slice(0, 60)) }
  const snap = await tree.serialize(primary.id, { depth: 40, attributeFilter: ["name", "type", "backgroundImage"] })
  snap.type = snap.type || "FrameNode"
  const rootSpec = { ...spec, n: "Desktop" }
  const R = reusePlan(rootSpec, snap)
  st.ms.copyRead = Date.now() - t; t = Date.now()
  // place every spec layer: reused Basis layer (patched and moved into place) or a new layer (node helper)
  const reused = new Set()
  const place = async (s, parentId, index) => {
    const b = R.M.get(s), k = R.K.get(s)
    let id
    if (b) {
      id = b.id; reused.add(id); st.reused++
      const a = await attrs(s.p, false)
      const link = s.v?.link ? { link: tree.ref(ctx.V[s.v.link], ctx.comp) } : s.href ? { link: { href: s.href, openInNewTab: false } } : {}
      if (k === "F" || k === "I") {
        const img = k === "I" ? (s.v?.fill ? tree.ref(ctx.V[s.v.fill], ctx.comp) : await asset(s.src)) : null
        safePatch(id, { ...RESET.F, ...(b.backgroundImage && k !== "I" ? { backgroundImage: null } : {}), name: s.n, ...a, ...link, ...(img ? { fill: img } : {}) }, st)
      } else if (k === "T") {
        const ts = TI[s.ts]
        safePatch(id, { ...RESET.T, name: s.n, ...a, text: s.v?.text ? tree.ref(ctx.V[s.v.text], ctx.comp) : s.tx, ...(ts ? { textStylePreset: ts } : {}), ...(s.href ? { link: { href: s.href, openInNewTab: false } } : {}) }, st)
      } else if (k === "Icon") {
        // the Basis icon layer stays bound to its Icon variable when the spec has one; colour from the source
        safePatch(id, { ...RESET.Icon, name: s.n, ...a, ...(s.v?.icon && ctx.V[s.v.icon] ? { icon: tree.ref(ctx.V[s.v.icon], ctx.comp) } : s.icon ? { icon: s.icon } : {}), ...(s.iconColor ? { color: col(s.iconColor) } : {}) }, st)
      } else safePatch(id, { ...RESET.S, name: s.n, ...a, svg: s.svg }, st)
      ctx.ids.push([s, id])
    } else {
      id = await node({ ...s, c: [] }, parentId, ctx)
      if (!id) return
      st.added++
    }
    if (s !== rootSpec) { try { tree.move(id, parentId, index); st.moved++ } catch (e) { st.rejected.move = (st.rejected.move || 0) + 1 } }
    let i = 0
    for (const c of s.c || []) await place(c, id, i++)
  }
  await place(rootSpec, compId, 0)
  // surplus Basis layers: removed (a reused layer inside them was moved out first)
  const count = n => reused.has(n.id) ? 0 : 1 + R.kids(n).reduce((a, c) => a + count(c), 0)
  const drop = n => { if (!reused.has(n.id)) { st.removed += count(n); try { tree.remove(n.id) } catch (e) { st.rejected.remove = (st.rejected.remove || 0) + 1 } return } R.kids(n).forEach(drop) }
  drop(snap)
  // Basis variables nothing in the spec uses
  for (const v of ser.variables || []) if (!used.has(v.id)) try { tree.remove(v.id); st.varsRemoved++ } catch (e) { st.rejected.variable = (st.rejected.variable || 0) + 1 }
  // nested Basis components the copy made local and the adjust step left without instances (Badge, Nav Link, ...)
  for (let pass = 0; pass < 3; pass++) for (const id of copy.made) {
    const c = all("ComponentNode").find(x => x.id === id); if (!c || id === compId) continue
    if (all("ComponentInstanceNode").some(i => i.component === id)) continue
    for (const r of all("VirtualReferenceNode").filter(r => r.reference === id)) try { tree.remove(r.id) } catch (e) {}
    try { tree.remove(id); st.nestedRemoved.push(c.name) } catch (e) {}
  }
  st.ms.adjust = Date.now() - t; t = Date.now()
  // Tablet, Phone and Wide variants from the per-width overrides (as makeComponent)
  const rootId = primary.id
  safePatch(rootId, { name: "Desktop" }, st)
  const variants = { Desktop: rootId }
  for (const [w, nm] of [[810, "Tablet"], [390, "Phone"], ...(spec.wide ? [[1920, "Wide"]] : [])]) {
    const rv = tree.createVariant(rootId, uid("v"), { gesture: null, name: nm, ...(await attrs(spec.r?.[w], true)) })
    variants[nm] = rv.id
    let patched = 0
    for (const [s, id] of ctx.ids) {
      if (s === rootSpec) continue
      const a = await attrs(s.r?.[w], false)
      if (s.t === "C" && ctx.cards?.[s.comp]?.variants?.[nm]) a.$control__variant = ctx.cards[s.comp].variants[nm]
      if (s.t === "T" && s.ts && a.fontSize) delete a.fontSize
      if (Object.keys(a).length) { safePatch(rv.id + id, a, st); patched++ }
    }
    LOG.push(name + " " + nm + ": " + patched + " layer overrides")
  }
  st.ms.variants = Date.now() - t
  // R7b check: style ids in the component that do not exist in the project (Basis ids left behind)
  const known = new Set([...all("ColorStyleTokenNode"), ...all("TextStylePresetNode")].map(n => n.id))
  const text = JSON.stringify(await tree.serialize(compId, { depth: 40 }))
  st.unknownStyleIds = [...new Set([...text.matchAll(/--token-([\w-]+)/g)].map(m => m[1]))].filter(id => !known.has(id)).length
  st.layers = [...tree.walk(compId)].length
  return { comp, variants, st }
}

const DATA = {"cms":[{"collection":"Cards 009","component":"Card 009","vars":[{"name":"Image","type":"image"},{"name":"Headline","type":"string","initial":"Voorraadactie"},{"name":"Description","type":"string","initial":"Direct beschikbare machines, scherpe actieprijzen."},{"name":"Button Label","type":"string","initial":"Bekijk de prijslijst"},{"name":"Button Link","type":"link"}],"items":[{"Image":"https://www.zeppelin-cat.nl/cdn-cgi/image/width=1600,fit=scale-down,quality=75,format=auto/https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/9617/9622/2688/Designer_2.png","Headline":"Voorraadactie","Description":"Direct beschikbare machines, scherpe actieprijzen.","Button Label":"Bekijk de prijslijst","Button Link":"https://www.zeppelin-cat.nl/nl/nieuws/gouden-deals"},{"Image":"https://www.zeppelin-cat.nl/cdn-cgi/image/width=1600,fit=scale-down,quality=75,format=auto/https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/2017/8540/4293/rental_cat_zeppelin_rental_caterpillar_testimonial.jpg","Headline":"Zeppelin Rental","Description":"Bij Zeppelin Rental huurt u professioneel materieel zolang u het nodig heeft. Flexibel, betrouwbaar en met duidelijke kosten vooraf. En natuurlijk kunt u tijdens de huur altijd op ons rekenen voor ondersteuning of advies.","Button Label":"Bekijk het aanbod","Button Link":"https://www.zeppelin-cat.nl/verhuur"},{"Image":"https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/1517/7554/7719/Open_Dag_Compact_Rent.webp","Headline":"CAT Ambassador Club","Description":"Draag nieuwe klanten aan, ontvang beloningen en word onderdeel van ons exclusieve ambassadeurs netwerk.","Button Label":"Check de voorwaarden","Button Link":"https://www.zeppelin-cat.nl/ambassador-club"},{"Image":"https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/9017/8593/5015/CatCentral_Fahrerkabine.jpg","Headline":"Cat Central nu beschikbaar in Nederland","Description":"Bekijk machinegegevens, ontvang meldingen, raadpleeg technische documentatie, plan onderhoud en bestel onderdelen, allemaal vanuit één gebruiksvriendelijke app.","Button Label":"Meer informatie","Button Link":"https://www.zeppelin-cat.nl/nl/services/CAT-Central"},{"Image":"https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/6017/8177/6294/Zeppelin_Site_Home.jpeg","Headline":"Zeppelin Servicebelofte","Description":"Met onze Zeppelin Servicebelofte beschermt u meer dan alleen uw machine. Dankzij snelle beschikbaarheid van onderdelen en vlotte reparaties beperken wij de stilstand en verhogen wij de inzetbaarheid van uw machine, zodat u zich volledig kunt richten op uw werkzaamheden.","Button Label":"Meer informatie","Button Link":"https://www.zeppelin-cat.nl/nl/services/servicebelofte"}],"section":"Section 1 Voorraadactie"},{"collection":"Cards 016","component":"Card 016","vars":[{"name":"Headline","type":"string","initial":"Officiële CAT dealer van Nederland"},{"name":"Description","type":"string","initial":"Directe toegang tot originele CAT machines, onderdelen en kennis."}],"items":[{"Headline":"Officiële CAT dealer van Nederland","Description":"Directe toegang tot originele CAT machines, onderdelen en kennis."},{"Headline":"100 jaar ervaring","Description":"Bewezen expertise binnen bouw-, infra- en industriële projecten, van voorbereiding tot uitvoering."},{"Headline":"24/7 service & support","Description":"Ondersteuning gericht op minimale stilstand en maximale beschikbaarheid van materieel."},{"Headline":"Advies op maat","Description":"Oplossingen afgestemd op inzet, planning en operationele omstandigheden."}],"section":"Section 4 Wat vraagt uw"}]}

const out = []
for (const k of DATA.cms) {
  const old = all("CollectionNode").find(c => c.name === k.collection); if (old) tree.remove(old.id)
  const col = tree.insert("CollectionNode", uid("col"), { parent: "contentManagementEntityRoot", name: k.collection })
  const V = {}
  const title = tree.var(col, { type: "string", name: "Title" })
  V.slug = tree.var(col, { type: "slug", name: "Slug", associatedStringVariable: title.id })
  for (const v of k.vars) V[v.name] = v.name === "Headline" ? title : tree.var(col, { type: v.type === "link" ? "link" : v.type, name: v.name })
  let i = 0
  for (const it of k.items) {
    const c = {}
    for (const [n, val] of Object.entries(it)) { const vr = V[n]; if (!vr) continue; c["$control__" + vr.id] = n === "Image" ? await asset(val) : val }
    const slug = String(it.Headline || "item-" + i).toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "item-" + i
    tree.insert("CollectionItemNode", uid("it"), { parent: col.id, ["$control__" + title.id]: it.Headline || "Item " + (i + 1), ["$control__" + V.slug.id]: slug, ...c })
    i++
  }
  // replace the static card instances in the section component by one Collection List
  const sec = byName("ComponentNode", k.section)
  const card = byName("ComponentNode", k.component)
  let listed = 0
  if (sec && card) {
    const insts = [...tree.walk(sec.id)].filter(n => n.type === "ComponentInstanceNode" && n.component === card.id)
    const primary = insts.filter(n => !insts.some(o => o.id !== n.id && n.id.endsWith(o.id) && n.id.length > o.id.length))
    const parents = new Set(primary.map(n => tree.getParentNodeFor(n.id)?.id))
    // A Collection List repeats one layout in one parent: cards spread over rows of different shape stay static.
    if (parents.size > 1) LOG.push(k.collection + ": instances in " + parents.size + " parents, kept static")
    else if (primary.length) {
      const first = primary[0]
      const parentId = tree.getParentNodeFor(first.id)?.id
      const ser = await tree.serialize(card.id, { depth: 0, attributeFilter: ["variables"] })
      const cv = Object.fromEntries((ser.variables || []).map(v => [v.name, v.id]))
      for (const p of primary.slice(1)) tree.remove(p.id)
      const list = tree.insert("FrameNode", uid("cl"), { parent: parentId, name: k.collection + " List", width: "100%", height: "auto", layout: "stack", stackDirection: "horizontal", gap: "24px" })
      tree.move(first.id, list.id, 0)
      tree.patch(list.id, { collectionList: { collection: col.id, repeatedDescendantId: first.id } })
      const b = {}
      for (const v of k.vars) if (cv[v.name] && V[v.name]) b["$control__" + cv[v.name]] = tree.ref(V[v.name], list)
      tree.patch(first.id, b)
      listed = primary.length
    }
  }
  out.push({ collection: k.collection, items: i, section: k.section, replaced: listed })
}
return done({ cms: out })
