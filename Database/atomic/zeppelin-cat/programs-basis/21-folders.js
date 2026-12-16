// @step 21-folders.js: folders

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

const DATA = {"folders":{"Buttons":["Primary Button","Icon Button"],"Cards":["Card 009","Card 011","Card 012","Card 016"],"Navigation":["Header","Footer"],"Templates":["Section 1 Voorraadactie","Section 2 Duurzame oplossingen voor","Section 3 Meer inzicht meer","Section 4 Wat vraagt uw","Section 5 Samen vooruit Kom","Section 6 Uw Bouwplaats onze"],"colours":[["Accent","Brand"],["Accent","Info"],["Text","Text Primary"],["Text","Text Secondary"],["Text","Text Inverse"],["Text","Text Tertiary"],["Text","Text Quaternary"],["Surface","Surface Primary"],["Surface","Surface Secondary"],["Surface","Surface Tertiary"],["Surface","Surface Elevated"],["Surface","Surface Quaternary"],["Surface","Surface Quinary"],["Border","Border Default"],["Border","Border Strong"],["Border","Border Subtle"]],"texts":[["Headings","H1 Medium"],["Headings","H1"],["Headings","H2 Medium"],["Headings","H2 Small"],["Buttons","Button Large"],["Body","Body Large"],["Labels","Label Large"],["Labels","Label XL"],["Labels","Label Medium"],["Labels","Label"],["Buttons","Button"],["Labels","Label Small"],["Body","Body"],["Labels","Label XS"],["Labels","Label Medium 2"],["Buttons","Button Small"],["Body","Body Small"],["Labels","Label 2"],["Body","Caption"]],"Forms":["Newsletter Form"]},"canvas":{"rows":[["Buttons",["Primary Button","Icon Button"]],["Navigation",["Header","Footer"]],["Cards",["Card 009","Card 011","Card 012","Card 016"]],["Forms",["Newsletter Form"]],["Specials",[]],["Templates",["Section 1 Voorraadactie","Section 2 Duurzame oplossingen voor","Section 3 Meer inzicht meer","Section 4 Wat vraagt uw","Section 5 Samen vooruit Kom","Section 6 Uw Bouwplaats onze"]]],"template":"Main Template","gap":200,"variantGap":100,"order":["Wide","Desktop","Tablet","Phone"],"bpOrder":["Desktop","Laptop","Tablet","Phone"],"sizes":{"Primary Button":{"M":44,"L":46,"Dark":46},"Icon Button":{"Wide":40,"Desktop":40,"Tablet":40,"Phone":40},"Card 009":{"Wide":600,"Desktop":600,"Tablet":640,"Phone":640},"Card 011":{"Wide":450,"Desktop":450,"Tablet":240,"Phone":240},"Card 012":{"Wide":447,"Desktop":400,"Tablet":542,"Phone":650},"Card 016":{"Wide":316,"Desktop":316,"Tablet":223,"Phone":290},"Newsletter Form":{"Wide":208,"Desktop":208,"Tablet":176,"Phone":198},"Header":{"Wide":108,"Desktop":108,"Tablet":100,"Phone":100},"Section 1 Voorraadactie":{"Wide":1838,"Desktop":1838,"Tablet":2038,"Phone":2066},"Section 2 Duurzame oplossingen voor":{"Wide":1691,"Desktop":1686,"Tablet":1948,"Phone":2442},"Section 3 Meer inzicht meer":{"Wide":784,"Desktop":784,"Tablet":889,"Phone":848},"Section 4 Wat vraagt uw":{"Wide":844,"Desktop":1142,"Tablet":617,"Phone":777},"Section 5 Samen vooruit Kom":{"Wide":1452,"Desktop":1508,"Tablet":1477,"Phone":1698},"Section 6 Uw Bouwplaats onze":{"Wide":630,"Desktop":658,"Tablet":476,"Phone":532},"Footer":{"Wide":914,"Desktop":986,"Tablet":1019,"Phone":1285},"Main Template":{"Desktop":8151,"Laptop":8600,"Tablet":8462,"Phone":9645}}}}

const F = DATA.folders, out = {}
const folder = (name, parent) => { const ex = all("VirtualFolderNode").find(f => f.name === name); return ex || tree.insert("VirtualFolderNode", uid("vf"), { parent: parent || "assetsEntityRoot", name }) }
// Re-runs: drop references whose component or style is gone; an existing reference is moved, not duplicated
const LIVE = new Set([...all("ComponentNode"), ...all("ColorStyleTokenNode"), ...all("TextStylePresetNode")].map(n => n.id))
const REFS = {}; let stale = 0
// only inside the pipeline's own folders: other folders of the project are never touched
const OWN = new Set(all("VirtualFolderNode").filter(f => f.name in F || [...F.colours, ...F.texts].some(([fo]) => fo === f.name)).map(f => f.id))
for (const r of all("VirtualReferenceNode")) { if (!LIVE.has(r.reference)) { if (OWN.has(r.$parentId)) try { tree.remove(r.id); stale++ } catch (e) {} } else REFS[r.reference] = r }
if (stale) LOG.push(stale + " stale references removed")
const ref = (fid, nodeId) => { const ex = REFS[nodeId]; try { if (ex) { if (ex.$parentId !== fid) tree.move(ex.id, fid, 0) } else tree.insert("VirtualReferenceNode", uid("vr"), { parent: fid, reference: nodeId }); return 1 } catch (e) { LOG.push(String(e.message || e).slice(0, 100)); return 0 } }
for (const k of ["Buttons", "Cards", "Forms", "Navigation", "Templates"]) { const f = folder(k); out[k] = 0; for (const n of F[k]) { const c = byName("ComponentNode", n); if (c) out[k] += ref(f.id, c.id) } }
for (const [fo, n] of F.colours) { const f = folder(fo); const c = byName("ColorStyleTokenNode", n); if (c) out["c:" + fo] = (out["c:" + fo] || 0) + ref(f.id, c.id) }
for (const [fo, n] of F.texts) { const f = folder(fo); const c = byName("TextStylePresetNode", n); if (c) out["t:" + fo] = (out["t:" + fo] || 0) + ref(f.id, c.id) }

// Canvas layout (standing directive 2026-12-10, plan R4 assets structure): components sit next to each other on the
// canvas, never on top of each other. Framer, default run 2 (2026-12-10): ComponentNode and LayoutTemplateNode refuse
// left/top ("Cannot apply left/top"); the position lives on each variant frame, and every replica (Tablet, Phone,
// Wide) has its own left/top. So only variant frames and template breakpoints are moved:
// - a component's variants left to right (Wide, Desktop, Tablet, Phone where all names are these; a Basis copy keeps
//   its own order), 100 px apart; one row per folder (Buttons, Navigation, Cards, Forms, Specials, Templates),
//   200 px between components and between rows, row height = its tallest variant;
// - the layout template's breakpoints (Desktop, Laptop, Tablet, Phone) as the last row, 200 px apart.
// Every patch is read back; a refusal or a different read-back goes to LOG and out.canvas.refused.
// Positions follow from the order and the sizes alone, so a re-run puts everything in the same place.
const CV = DATA.canvas, canvas = { placed: 0, verified: 0, rows: [], refused: [] }

const pxv = v => typeof v === "number" ? v : parseFloat(v) || 0
async function variantRects(id, exp = {}) {
  const kids = (await tree.serialize(id, { depth: 1, attributeFilter: ["name", "$rect", "left", "top", "width", "height"] }))?.children || []
  return kids.map(k => {
    const r = k.$rect || {}, w = pxv(r.width) || pxv(k.width), h = Math.max(pxv(r.height) || pxv(k.height), exp?.[k.name] || 0)
    if (!(w > 0 && h > 0)) LOG.push("canvas: no size for " + (k.name || k.id) + ", fallback used")
    return { id: k.id, name: k.name, x: k.left !== undefined ? pxv(k.left) : pxv(r.x), y: k.top !== undefined ? pxv(k.top) : pxv(r.y), w: w > 0 ? w : 1440, h: h > 0 ? h : 1000 }
  })
}
// the fixed order applies only when every variant name is in it; otherwise the component keeps its own order
const ordered = (vs, order) => vs.every(v => order.includes(v.name)) ? [...vs].sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name)) : vs

const fail = (what, why) => { const m = what + ": " + String(why?.message || why).slice(0, 80); canvas.refused.push(m); LOG.push("canvas " + m) }
async function put(v, x, y, owner) {
  const what = owner + " / " + (v.name || v.id)
  try { tree.patch(v.id, { left: x + "px", top: y + "px" }) } catch (e) { return fail(what, e) }
  canvas.placed++
  const back = await tree.serialize(v.id, { depth: 0, attributeFilter: ["left", "top"] })
  if (back?.left !== undefined && pxv(back.left) === x && pxv(back.top) === y) canvas.verified++
  else fail(what, "read back " + back?.left + "," + back?.top + " for " + x + "," + y)
}
let top = 0
const rows = CV.rows.map(([row, names]) => [row, names.map(nm => byName("ComponentNode", nm)).filter(Boolean), CV.variantGap, CV.order])
const tpl = byName("LayoutTemplateNode", CV.template)
if (tpl) rows.push(["Template", [tpl], CV.gap, CV.bpOrder])
for (const [row, nodes, vgap, order] of rows) {
  if (!nodes.length) continue
  let left = 0, rowH = 0
  for (const n of nodes) {
    const vs = ordered(await variantRects(n.id, CV.sizes[n.name]), order)
    if (!vs.length) { fail(n.name, "no variant frames read"); continue }
    for (const v of vs) { await put(v, left, top, n.name); left += v.w + vgap; rowH = Math.max(rowH, v.h) }
    left += CV.gap - vgap
  }
  canvas.rows.push([row, nodes.length, Math.round(rowH)])
  top += rowH + CV.gap
}
out.canvas = canvas
return done(out)
