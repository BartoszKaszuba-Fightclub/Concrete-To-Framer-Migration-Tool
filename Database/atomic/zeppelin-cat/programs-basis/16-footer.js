// @step 16-footer.js: footer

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

const DATA = {"name":"Footer","basis":"Footer","url":"https://framer.com/m/Footer-fmQLeR.js@B68NLNobageoT2SKLBD1","page":"Home","spec":{"d":"n-000346","n":"Footer","t":"F","p":{"fill":"@Surface Secondary","layout":"stack","padding":"64px 0px 64px 0px","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"center","stackDistribution":"start","overflow":"clip","width":"1440px"},"r":{"390":{"padding":"48px 0px 72px 0px","width":"390px"},"810":{"padding":"48px 0px 48px 0px","width":"810px"},"1920":{"padding":"64px 0px 76px 0px","width":"1920px"}},"c":[{"d":"n-000347","n":"Container","t":"F","container":true,"p":{"width":"100%","layout":"stack","maxWidth":"1140px","padding":"0px 24px 0px 24px","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"maxWidth":null},"810":{"maxWidth":"720px","stackAlignment":"center"},"1920":{"maxWidth":"1600px","gap":"11px"}},"c":[{"d":"n-000348","n":"Content","t":"F","p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"horizontal","stackAlignment":"start","stackDistribution":"space-between"},"r":{"390":{"stackDirection":"vertical","stackDistribution":"start","gap":"0px"},"810":{"stackDirection":"vertical","stackDistribution":"start","gap":"0px"}},"c":[{"d":"n-000350","n":"Column","t":"F","outer":["n-000349"],"p":{"width":"auto","layout":"stack","padding":"12px 0px 0px 0px","height":"auto","stackDirection":"vertical","gap":"4px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"width":"100%","padding":"12px 0px 13px 0px","gap":"0px","borderStyle":"solid","boxShadows":["inset 0px -1px 0px 0px rgba(59, 59, 59, 1)"]},"810":{"width":"100%","padding":"12px 0px 13px 0px","gap":"0px","borderStyle":"solid","boxShadows":["inset 0px -1px 0px 0px rgba(59, 59, 59, 1)"]}},"c":[{"d":"n-000351","n":"Link – Modellen","t":"F","p":{"visible":false},"r":{"390":{"visible":true,"width":"100%","radius":"6px","layout":"stack","height":"auto","stackDirection":"horizontal","stackAlignment":"center","stackDistribution":"space-between"},"810":{"visible":true,"width":"100%","radius":"6px","layout":"stack","height":"auto","stackDirection":"horizontal","stackAlignment":"center","stackDistribution":"space-between"}},"c":[{"d":"n-000352","n":"Label – Modellen","t":"T","tx":"Modellen","tag":"span","href":null,"p":{"visible":false},"r":{"390":{"visible":true,"width":"auto"},"810":{"visible":true,"width":"auto"}},"ts":"Button"},{"d":"n-000353","n":"Icon – chevron right","t":"S","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 6l6 6-6 6\"/></svg>","p":{"visible":false},"r":{"390":{"visible":true,"width":"10px","height":"16px"},"810":{"visible":true,"width":"10px","height":"16px"}}}]},{"d":"n-000354","n":"Label – Modellen","t":"T","tx":"Modellen","tag":"p","href":null,"p":{"width":"163px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label Small"},{"d":"n-000356","n":"List","t":"F","outer":["n-000355"],"p":{"width":"163px","layout":"stack","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"visible":false},"810":{"visible":false}},"c":[{"d":"n-000358","n":"Link – Graafmachines","t":"T","tx":"Graafmachines","tag":"a","href":"https://www.zeppelin-cat.nl/nl/modellen/graafmachines","outer":["n-000357"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000360","n":"Link – Minigravers","t":"T","tx":"Minigravers","tag":"a","href":"https://www.zeppelin-cat.nl/nl/modellen/minigravers","outer":["n-000359"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000362","n":"Link – Bulldozers","t":"T","tx":"Bulldozers","tag":"a","href":"https://www.zeppelin-cat.nl/nl/modellen/bulldozers","outer":["n-000361"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000364","n":"Link – Wielladers","t":"T","tx":"Wielladers","tag":"a","href":"https://www.zeppelin-cat.nl/nl/modellen/wielladers","outer":["n-000363"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000366","n":"Link – Overslag machines","t":"T","tx":"Overslag machines","tag":"a","href":"https://www.zeppelin-cat.nl/nl/modellen/overslagmachines","outer":["n-000365"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000368","n":"Link – Asfalt machines","t":"T","tx":"Asfalt machines","tag":"a","href":"https://www.zeppelin-cat.nl/nl/modellen/asfaltmachines","outer":["n-000367"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000370","n":"Link – Schrankladers","t":"T","tx":"Schrankladers","tag":"a","href":"https://www.zeppelin-cat.nl/nl/modellen/schrankladers","outer":["n-000369"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000372","n":"Link – Walsen","t":"T","tx":"Walsen","tag":"a","href":"https://www.zeppelin-cat.nl/nl/modellen/walsen","outer":["n-000371"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000374","n":"Link – Elektrische machines","t":"T","tx":"Elektrische machines","tag":"a","href":"https://www.zeppelin-cat.nl/nl/modellen/elektrische-machines","outer":["n-000373"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000376","n":"Link – Komptech","t":"T","tx":"Komptech","tag":"a","href":"https://www.zeppelin-cat.nl/nl/recycling/komptech","outer":["n-000375"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000378","n":"Link – McCloskey","t":"T","tx":"McCloskey","tag":"a","href":"https://www.zeppelin-cat.nl/nl/recycling/mcCloskey","outer":["n-000377"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"}]}]},{"d":"n-000380","n":"Column","t":"F","outer":["n-000379"],"p":{"width":"auto","layout":"stack","padding":"12px 0px 0px 0px","height":"auto","stackDirection":"vertical","gap":"4px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"width":"100%","padding":"12px 0px 13px 0px","gap":"0px","borderStyle":"solid","boxShadows":["inset 0px -1px 0px 0px rgba(59, 59, 59, 1)"]},"810":{"width":"100%","padding":"12px 0px 13px 0px","gap":"0px","borderStyle":"solid","boxShadows":["inset 0px -1px 0px 0px rgba(59, 59, 59, 1)"]}},"c":[{"d":"n-000381","n":"Link – Rental","t":"F","p":{"visible":false},"r":{"390":{"visible":true,"width":"100%","radius":"6px","layout":"stack","height":"auto","stackDirection":"horizontal","stackAlignment":"center","stackDistribution":"space-between"},"810":{"visible":true,"width":"100%","radius":"6px","layout":"stack","height":"auto","stackDirection":"horizontal","stackAlignment":"center","stackDistribution":"space-between"}},"c":[{"d":"n-000382","n":"Label – Rental","t":"T","tx":"Rental","tag":"span","href":null,"p":{"visible":false},"r":{"390":{"visible":true,"width":"auto"},"810":{"visible":true,"width":"auto"}},"ts":"Button"},{"d":"n-000383","n":"Icon – chevron right","t":"S","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 6l6 6-6 6\"/></svg>","p":{"visible":false},"r":{"390":{"visible":true,"width":"10px","height":"16px"},"810":{"visible":true,"width":"10px","height":"16px"}}}]},{"d":"n-000384","n":"Label – Rental","t":"T","tx":"Rental","tag":"p","href":null,"p":{"width":"144px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label Small"},{"d":"n-000386","n":"List","t":"F","outer":["n-000385"],"p":{"width":"144px","layout":"stack","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"visible":false},"810":{"visible":false}},"c":[{"d":"n-000388","n":"Link – Graafmachines","t":"T","tx":"Graafmachines","tag":"a","href":"https://www.zeppelin-cat.nl/verhuur/graafmachines","outer":["n-000387"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000390","n":"Link – Bulldozers","t":"T","tx":"Bulldozers","tag":"a","href":"https://www.zeppelin-cat.nl/verhuur/minigravers","outer":["n-000389"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000392","n":"Link – Wielladers","t":"T","tx":"Wielladers","tag":"a","href":"https://www.zeppelin-cat.nl/verhuur/wielladers","outer":["n-000391"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000394","n":"Link – Overslag machines","t":"T","tx":"Overslag machines","tag":"a","href":"https://www.zeppelin-cat.nl/verhuur/mobiele-overslagmachine","outer":["n-000393"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000396","n":"Link – Walsen","t":"T","tx":"Walsen","tag":"a","href":"https://www.zeppelin-cat.nl/verhuur/walsen","outer":["n-000395"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"}]}]},{"d":"n-000397","n":"Column","t":"F","p":{"width":"auto","layout":"stack","height":"auto","stackDirection":"vertical","gap":"32px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"width":"100%","gap":"0px"},"810":{"width":"100%","gap":"0px"}},"c":[{"d":"n-000398","n":"Group","t":"F","p":{"width":"210px","layout":"stack","padding":"12px 0px 0px 0px","height":"auto","stackDirection":"vertical","gap":"4px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"width":"100%","padding":"12px 0px 13px 0px","gap":"0px","borderStyle":"solid","boxShadows":["inset 0px -1px 0px 0px rgba(59, 59, 59, 1)"]},"810":{"width":"100%","padding":"12px 0px 13px 0px","gap":"0px","borderStyle":"solid","boxShadows":["inset 0px -1px 0px 0px rgba(59, 59, 59, 1)"]}},"c":[{"d":"n-000399","n":"Link – Duurzame oplossingen","t":"F","p":{"visible":false},"r":{"390":{"visible":true,"width":"100%","radius":"6px","layout":"stack","height":"auto","stackDirection":"horizontal","stackAlignment":"center","stackDistribution":"space-between"},"810":{"visible":true,"width":"100%","radius":"6px","layout":"stack","height":"auto","stackDirection":"horizontal","stackAlignment":"center","stackDistribution":"space-between"}},"c":[{"d":"n-000400","n":"Label – Duurzame oplossingen","t":"T","tx":"Duurzame oplossingen","tag":"span","href":null,"p":{"visible":false},"r":{"390":{"visible":true,"width":"auto"},"810":{"visible":true,"width":"auto"}},"ts":"Button"},{"d":"n-000401","n":"Icon – chevron right","t":"S","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 6l6 6-6 6\"/></svg>","p":{"visible":false},"r":{"390":{"visible":true,"width":"10px","height":"16px"},"810":{"visible":true,"width":"10px","height":"16px"}}}]},{"d":"n-000402","n":"Label – Duurzame oplossingen","t":"T","tx":"Duurzame oplossingen","tag":"p","href":null,"p":{"width":"100%"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label Small"},{"d":"n-000404","n":"List","t":"F","outer":["n-000403"],"p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"visible":false},"810":{"visible":false}},"c":[{"d":"n-000406","n":"Link – Batterij en laadoplossingen","t":"T","tx":"Batterij en laadoplossingen","tag":"a","href":"https://www.zeppelin-cat.nl/nl/duurzame-oplossingen/batterij-en-laadoplossingen","outer":["n-000405"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000408","n":"Link – Zline Energy System","t":"T","tx":"Zline Energy System","tag":"a","href":"https://www.zeppelin-cat.nl/nl/duurzame-oplossingen/batterij-en-laadoplossingen/zline-energy-systeem","outer":["n-000407"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000410","n":"Link – Advies op elektrificatie","t":"T","tx":"Advies op elektrificatie","tag":"a","href":"https://www.zeppelin-cat.nl/nl/duurzame-oplossingen","outer":["n-000409"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"}]}]},{"d":"n-000411","n":"Group","t":"F","p":{"width":"210px","layout":"stack","padding":"12px 0px 0px 0px","height":"auto","stackDirection":"vertical","gap":"4px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"width":"100%","padding":"12px 0px 13px 0px","gap":"0px","borderStyle":"solid","boxShadows":["inset 0px -1px 0px 0px rgba(59, 59, 59, 1)"]},"810":{"width":"100%","padding":"12px 0px 13px 0px","gap":"0px","borderStyle":"solid","boxShadows":["inset 0px -1px 0px 0px rgba(59, 59, 59, 1)"]}},"c":[{"d":"n-000412","n":"Link – Onderhoud","t":"F","p":{"visible":false},"r":{"390":{"visible":true,"width":"100%","radius":"6px","layout":"stack","height":"auto","stackDirection":"horizontal","stackAlignment":"center","stackDistribution":"space-between"},"810":{"visible":true,"width":"100%","radius":"6px","layout":"stack","height":"auto","stackDirection":"horizontal","stackAlignment":"center","stackDistribution":"space-between"}},"c":[{"d":"n-000413","n":"Label – Onderhoud","t":"T","tx":"Onderhoud","tag":"span","href":null,"p":{"visible":false},"r":{"390":{"visible":true,"width":"auto"},"810":{"visible":true,"width":"auto"}},"ts":"Button"},{"d":"n-000414","n":"Icon – chevron right","t":"S","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 6l6 6-6 6\"/></svg>","p":{"visible":false},"r":{"390":{"visible":true,"width":"10px","height":"16px"},"810":{"visible":true,"width":"10px","height":"16px"}}}]},{"d":"n-000415","n":"Label – Onderhoud","t":"T","tx":"Onderhoud","tag":"p","href":null,"p":{"width":"100%"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label Small"},{"d":"n-000417","n":"List","t":"F","outer":["n-000416"],"p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"visible":false},"810":{"visible":false}},"c":[{"d":"n-000419","n":"Link – Service plannen","t":"T","tx":"Service plannen","tag":"a","href":"https://www.zeppelin-cat.nl/nl/onderhoud/service-plannen","outer":["n-000418"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000421","n":"Link – Rebuild","t":"T","tx":"Rebuild","tag":"a","href":"https://www.zeppelin-cat.nl/nl/onderhoud/rebuild","outer":["n-000420"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000423","n":"Link – Rijwerk","t":"T","tx":"Rijwerk","tag":"a","href":"https://www.zeppelin-cat.nl/nl/onderhoud/rijwerk","outer":["n-000422"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000425","n":"Link – Filters en vloeistoffen","t":"T","tx":"Filters en vloeistoffen","tag":"a","href":"https://www.zeppelin-cat.nl/nl/onderhoud/filters-vloeistoffen","outer":["n-000424"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000427","n":"Link – Motor","t":"T","tx":"Motor","tag":"a","href":"https://www.zeppelin-cat.nl/nl/onderhoud/motor","outer":["n-000426"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000429","n":"Link – Slangen en koppelingen","t":"T","tx":"Slangen en koppelingen","tag":"a","href":"https://www.zeppelin-cat.nl/nl/onderhoud/slangen-en-koppelingen","outer":["n-000428"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"}]}]}]},{"d":"n-000431","n":"Column","t":"F","outer":["n-000430"],"p":{"width":"auto","layout":"stack","padding":"12px 0px 0px 0px","height":"auto","stackDirection":"vertical","gap":"4px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"width":"100%","padding":"12px 0px 13px 0px","gap":"0px","borderStyle":"solid","boxShadows":["inset 0px -1px 0px 0px rgba(59, 59, 59, 1)"]},"810":{"width":"100%","padding":"12px 0px 13px 0px","gap":"0px","borderStyle":"solid","boxShadows":["inset 0px -1px 0px 0px rgba(59, 59, 59, 1)"]}},"c":[{"d":"n-000432","n":"Link – Services","t":"F","p":{"visible":false},"r":{"390":{"visible":true,"width":"100%","radius":"6px","layout":"stack","height":"auto","stackDirection":"horizontal","stackAlignment":"center","stackDistribution":"space-between"},"810":{"visible":true,"width":"100%","radius":"6px","layout":"stack","height":"auto","stackDirection":"horizontal","stackAlignment":"center","stackDistribution":"space-between"}},"c":[{"d":"n-000433","n":"Label – Services","t":"T","tx":"Services","tag":"span","href":null,"p":{"visible":false},"r":{"390":{"visible":true,"width":"auto"},"810":{"visible":true,"width":"auto"}},"ts":"Button"},{"d":"n-000434","n":"Icon – chevron right","t":"S","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 6l6 6-6 6\"/></svg>","p":{"visible":false},"r":{"390":{"visible":true,"width":"10px","height":"16px"},"810":{"visible":true,"width":"10px","height":"16px"}}}]},{"d":"n-000435","n":"Label – Services","t":"T","tx":"Services","tag":"p","href":null,"p":{"width":"162px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label Small"},{"d":"n-000437","n":"List","t":"F","outer":["n-000436"],"p":{"width":"162px","layout":"stack","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"visible":false},"810":{"visible":false}},"c":[{"d":"n-000439","n":"Link – Servicecontracten","t":"T","tx":"Servicecontracten","tag":"a","href":"https://www.zeppelin-cat.nl/nl/services/servicecontracten","outer":["n-000438"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000441","n":"Link – VisionLink","t":"T","tx":"VisionLink","tag":"a","href":"https://www.zeppelin-cat.nl/nl/services/visionlink","outer":["n-000440"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000443","n":"Link – Parts.cat.com","t":"T","tx":"Parts.cat.com","tag":"a","href":"https://www.zeppelin-cat.nl/nl/services/parts-cat-com","outer":["n-000442"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000445","n":"Link – SIS(2GO)","t":"T","tx":"SIS(2GO)","tag":"a","href":"https://www.zeppelin-cat.nl/nl/services/SIS-2GO","outer":["n-000444"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000447","n":"Link – CAT Central","t":"T","tx":"CAT Central","tag":"a","href":"https://www.zeppelin-cat.nl/nl/services/CAT-Central","outer":["n-000446"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000449","n":"Link – Condition monitoring","t":"T","tx":"Condition monitoring","tag":"a","href":"https://www.zeppelin-cat.nl/nl/services/condition-monitoring","outer":["n-000448"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000451","n":"Link – Vloeistofanalyse","t":"T","tx":"Vloeistofanalyse","tag":"a","href":"https://www.zeppelin-cat.nl/nl/services/vloeistofanalyse-1","outer":["n-000450"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"}]}]},{"d":"n-000453","n":"Column","t":"F","outer":["n-000452"],"p":{"width":"auto","layout":"stack","padding":"12px 0px 0px 0px","height":"auto","stackDirection":"vertical","gap":"4px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"width":"100%","padding":"12px 0px 13px 0px","gap":"0px","borderStyle":"solid","boxShadows":["inset 0px -1px 0px 0px rgba(59, 59, 59, 1)"]},"810":{"width":"100%","padding":"12px 0px 13px 0px","gap":"0px","borderStyle":"solid","boxShadows":["inset 0px -1px 0px 0px rgba(59, 59, 59, 1)"]}},"c":[{"d":"n-000454","n":"Link – Over ons","t":"F","p":{"visible":false},"r":{"390":{"visible":true,"width":"100%","radius":"6px","layout":"stack","height":"auto","stackDirection":"horizontal","stackAlignment":"center","stackDistribution":"space-between"},"810":{"visible":true,"width":"100%","radius":"6px","layout":"stack","height":"auto","stackDirection":"horizontal","stackAlignment":"center","stackDistribution":"space-between"}},"c":[{"d":"n-000455","n":"Label – Over ons","t":"T","tx":"Over ons","tag":"span","href":null,"p":{"visible":false},"r":{"390":{"visible":true,"width":"auto"},"810":{"visible":true,"width":"auto"}},"ts":"Button"},{"d":"n-000456","n":"Icon – chevron right","t":"S","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 6l6 6-6 6\"/></svg>","p":{"visible":false},"r":{"390":{"visible":true,"width":"10px","height":"16px"},"810":{"visible":true,"width":"10px","height":"16px"}}}]},{"d":"n-000457","n":"Label – Over ons","t":"T","tx":"Over ons","tag":"p","href":null,"p":{"width":"195px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label Small"},{"d":"n-000459","n":"List","t":"F","outer":["n-000458"],"p":{"width":"195px","layout":"stack","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"visible":false},"810":{"visible":false}},"c":[{"d":"n-000461","n":"Link – Werken bij","t":"T","tx":"Werken bij","tag":"a","href":"https://www.zeppelin-cat.nl/nl/werken-bij","outer":["n-000460"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000463","n":"Link – Over Zeppelin Equipment","t":"T","tx":"Over Zeppelin Equipment","tag":"a","href":"https://www.zeppelin-cat.nl/nl/over-ons","outer":["n-000462"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000465","n":"Link – Onze locaties","t":"T","tx":"Onze locaties","tag":"a","href":"https://www.zeppelin-cat.nl/nl/locaties","outer":["n-000464"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"},{"d":"n-000467","n":"Link – Blogs & Nieuws","t":"T","tx":"Blogs & Nieuws","tag":"a","href":"https://www.zeppelin-cat.nl/nl/nieuws","outer":["n-000466"],"p":{"width":"100%","height":"28px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label"}]}]}]},{"t":"X","n":"Spacer","p":{"visible":true,"height":"32px","width":"1px"},"r":{"390":{"visible":false},"810":{"visible":false},"1920":{"height":"10px"}}},{"d":"n-000470","n":"Divider","t":"F","leaf":true,"outer":["n-000469","n-000468"],"p":{"width":"100%","height":"1px","border":"1px solid @Border Default","fill":"@Border Default","layout":"stack","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start","overflow":"clip"},"r":{"390":{"opacity":0},"810":{"opacity":0}},"c":[]},{"t":"X","n":"Spacer","p":{"visible":true,"height":"48px","width":"1px"},"r":{"390":{"height":"40px"},"810":{"height":"40px"},"1920":{"height":"26px"}}},{"d":"n-000471","n":"Content","t":"F","p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"horizontal","stackAlignment":"start","stackDistribution":"space-between"},"r":{"390":{"stackDirection":"vertical","stackDistribution":"start","gap":"32px"},"810":{"stackDirection":"vertical","stackDistribution":"start","gap":"32px"}},"c":[{"d":"n-000473","n":"Column","t":"F","outer":["n-000472"],"p":{"width":"348px","layout":"stack","padding":"0px 0px 48px 0px","height":"auto","stackDirection":"vertical","gap":"24px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"width":"100%","padding":"0px 0px 41px 0px","borderStyle":"solid","boxShadows":["inset 0px -1px 0px 0px rgba(59, 59, 59, 1)"]},"810":{"width":"100%","padding":"0px 0px 41px 0px","borderStyle":"solid","boxShadows":["inset 0px -1px 0px 0px rgba(59, 59, 59, 1)"]},"1920":{"width":"501px"}},"c":[{"d":"n-000474","n":"Text group","t":"F","p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"vertical","gap":"4px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"gap":"16px"},"810":{"gap":"16px"}},"c":[{"d":"n-000475","n":"Label – Zeppelin Equipment","t":"T","tx":"Zeppelin Equipment","tag":"p","href":null,"p":{"width":"100%"},"ts":"Label Medium"},{"d":"n-000476","n":"Body – Zeppelin Equipment ondersteunt…","t":"T","tx":"Zeppelin Equipment ondersteunt bouwplaatsen met betrouwbare machines, service en praktische oplossingen. Met kennis van techniek en de praktijk van het werkveld.","tag":"p","href":null,"p":{"width":"100%"},"ts":"Body Small"}]},{"d":"n-000478","n":"Button – Neem contact op","t":"B","tx":"Neem contact op","href":"https://www.zeppelin-cat.nl/nl/contact","variant":"L","outer":["n-000477"],"p":{"width":"auto"},"r":{"390":{"width":"100%"},"810":{"width":"100%"}},"ts":null}]},{"d":"n-000486","n":"Newsletter Form","t":"C","comp":"Newsletter Form","sig":"n-000486","outer":["n-000484","n-000483","n-000482","n-000481"],"p":{"width":"348px"},"r":{"390":{"width":"100%"},"810":{"width":"100%"},"1920":{"width":"501px"}},"values":{"Description":"Schrijf je in voor de nieuwsbrief","Text 2":"Schrijf je in voor de nieuwsbrief","Text 3":"Email","Text 4":"Privacy","Text 5":"Door dit formulier te versturen gaat u akkoord met onze privacy voorwaarden","Text 6":"Nu inschrijven","Text 7":"Nu inschrijven"}}]},{"t":"X","n":"Spacer","p":{"visible":false},"r":{"390":{"visible":true,"height":"32px","width":"1px"},"810":{"visible":true,"height":"32px","width":"1px"}}},{"d":"n-000529","n":"Divider","t":"F","leaf":true,"outer":["n-000528","n-000527"],"p":{"width":"100%","height":"1px","border":"1px solid @Border Default","fill":"@Border Default","layout":"stack","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start","overflow":"clip"},"c":[]},{"t":"X","n":"Spacer","p":{"visible":true,"height":"48px","width":"1px"},"r":{"390":{"height":"40px"},"810":{"height":"40px"},"1920":{"height":"26px"}}},{"d":"n-000530","n":"Content","t":"F","p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"vertical","gap":"16px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"stackAlignment":"center"},"810":{"width":"610px","stackAlignment":"center"},"1920":{"stackDirection":"horizontal","stackDistribution":"space-between"}},"c":[{"t":"L","n":"Row","p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"horizontal","stackAlignment":"start","stackDistribution":"space-between"},"r":{"390":{"stackDirection":"vertical","stackDistribution":"start","gap":"16px"},"810":{"stackDirection":"vertical","stackAlignment":"center","stackDistribution":"start","gap":"16px"},"1920":{"width":"1235px"}},"c":[{"d":"n-000534","n":"List","t":"F","outer":["n-000533","n-000532","n-000531"],"p":{"width":"auto","layout":"stack","height":"auto","stackDirection":"horizontal","gap":"24px","stackAlignment":"start","stackDistribution":"center"},"r":{"390":{"width":"100%","stackDirection":"vertical","gap":"16px","stackDistribution":"start"},"810":{"width":"384px","gap":"16px"}},"c":[{"d":"n-000536","n":"Link – Cookies","t":"T","tx":"Cookies","tag":"a","href":"https://www.zeppelin-cat.nl/nl/cookies","outer":["n-000535"],"p":{"width":"auto"},"r":{"390":{"width":"100%"}},"ts":"Label 2"},{"d":"n-000538","n":"Link – Gebruikersvoorwaarden","t":"T","tx":"Gebruikersvoorwaarden","tag":"a","href":"https://www.zeppelin-cat.nl/nl/gebruikersvoorwaarden","outer":["n-000537"],"p":{"width":"auto"},"r":{"390":{"width":"100%"}},"ts":"Label 2"},{"d":"n-000540","n":"Link – Privacyverklaring","t":"T","tx":"Privacyverklaring","tag":"a","href":"https://www.zeppelin-cat.nl/nl/privacyverklaring","outer":["n-000539"],"p":{"width":"auto"},"r":{"390":{"width":"100%"}},"ts":"Label 2"}]},{"d":"n-000544","n":"List","t":"F","outer":["n-000543","n-000542","n-000541"],"p":{"width":"auto","layout":"stack","height":"auto","stackDirection":"horizontal","gap":"24px","stackAlignment":"start","stackDistribution":"center"},"r":{"390":{"width":"100%","stackDirection":"vertical","gap":"16px","stackDistribution":"start"},"810":{"width":"100%","gap":"16px"}},"c":[{"d":"n-000546","n":"Link – Zeppelin Power Netherlands","t":"T","tx":"Zeppelin Power Netherlands","tag":"a","href":"https://zeppelinpower.com","outer":["n-000545"],"p":{"width":"auto"},"r":{"390":{"width":"100%"}},"ts":"Label 2"},{"d":"n-000548","n":"Link – Zeppelin Equipment Norway","t":"T","tx":"Zeppelin Equipment Norway","tag":"a","href":"https://www.zeppelin-cat.no/no/equipment","outer":["n-000547"],"p":{"width":"auto"},"r":{"390":{"width":"100%"}},"ts":"Label 2"},{"d":"n-000550","n":"Link – Zeppelin Power Norway","t":"T","tx":"Zeppelin Power Norway","tag":"a","href":"https://www.zeppelin-cat.no/no/power","outer":["n-000549"],"p":{"width":"auto"},"r":{"390":{"width":"100%"}},"ts":"Label 2"}]}]},{"d":"n-000554","n":"List","t":"F","outer":["n-000553","n-000552","n-000551"],"p":{"width":"auto","layout":"stack","height":"auto","stackDirection":"horizontal","gap":"12px","stackAlignment":"start","stackDistribution":"start"},"c":[{"d":"n-000556","n":"Link","t":"F","href":"https://www.facebook.com/ponequipment","outer":["n-000555"],"p":{"width":"28px","layout":"stack","height":"32px","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"c":[]},{"d":"n-000559","n":"Link","t":"F","href":"https://www.linkedin.com/company/pon-equipment-nederland","outer":["n-000558"],"p":{"width":"28px","layout":"stack","height":"32px","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"c":[]},{"d":"n-000562","n":"Link","t":"F","href":"https://www.youtube.com/channel/UCofDQpTRmrsL3xv9GzZH_Ig","outer":["n-000561"],"p":{"width":"28px","layout":"stack","height":"32px","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"c":[]}]}]}]}],"wide":true},"vars":[],"comps":["Icon Button","Card 009","Card 011","Card 012","Card 016","Newsletter Form"],"icons":false}

const t = Date.now()
// R7b step 2: the Lucide icon set that the Basis icons use, installed by the first copy program
if (DATA.icons) try { await tree.installIconSet("Y7SpbVH16cWqMhj75z1M") } catch (e) { LOG.push("icon set: " + String(e.message || e).slice(0, 80)) }
// instance targets are indexed before the copy, so a nested Basis "Primary Button" made local never shadows the site's one
const ctx = { cards: await cardsIndex(), button: await buttonIndex() }
removeComp(byName("ComponentNode", DATA.name))
const copy = await copyBasis(DATA.url)
const copyMs = Date.now() - t
const r = await adjustBasis(DATA.name, copy, DATA.spec, DATA.vars, ctx)
return done({ id: r.comp.id, source: DATA.basis, copyMs, ...r.st, variants: Object.keys(r.variants) })
