// @step 09-header.js: header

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

const DATA = {"name":"Header","basis":"Navigation","url":"https://framer.com/m/Navigation-OfhmtZ.js@iPMjlSEqhRTWcLvjDJhM","page":"Home","spec":{"d":"n-000005","n":"Section","t":"F","p":{"layout":"stack","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start","overflow":"clip","width":"1440px"},"c":[{"d":"n-000006","n":"Group","t":"F","p":{"width":"100%","fill":"@Surface Quaternary","layout":"stack","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"center","stackDistribution":"start"},"c":[{"d":"n-000007","n":"Container","t":"F","container":true,"p":{"width":"100%","layout":"stack","maxWidth":"1140px","padding":"12px 16px 12px 16px","height":"auto","stackDirection":"horizontal","stackAlignment":"center","stackDistribution":"space-between"},"r":{"390":{"maxWidth":null,"padding":"9px 16px 10px 16px","stackDirection":"vertical","stackAlignment":"start","stackDistribution":"start","gap":"0px"},"810":{"maxWidth":"720px","padding":"9px 16px 10px 16px","stackDirection":"vertical","stackAlignment":"start","stackDistribution":"start","gap":"0px"},"1920":{"maxWidth":"1600px"}},"c":[{"d":"n-000009","n":"Link – 088 - 7377500","t":"F","href":"tel:088 - 7377500","outer":["n-000008"],"p":{"width":"auto","layout":"stack","height":"auto","stackDirection":"horizontal","gap":"4px","stackAlignment":"center","stackDistribution":"start"},"c":[{"d":"n-000010","n":"Icon","t":"S","svg":"<svg width=\"15\" height=\"15\" viewBox=\"0 0 15 15\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M2.15594 1.26992C2.73444 0.978618 3.41777 0.978618 3.99627 1.26992C4.31185 1.42886 4.5826 1.71121 4.90578 2.03296L5.03828 2.16479C5.25103 2.3766 5.43566 2.55484 5.56228 2.74873C6.00292 3.4236 6.00301 4.29443 5.56228 4.96927C5.43565 5.16313 5.25102 5.34141 5.03828 5.5532C5.01857 5.57282 5.00342 5.58794 4.99034 5.60114C4.98012 5.61145 4.97193 5.61863 4.96637 5.62444C4.96624 5.62505 4.96649 5.62577 4.96637 5.62644L4.9657 5.62777C4.96784 5.63246 4.97064 5.63854 4.97436 5.64642C4.98086 5.66017 4.98854 5.67601 4.999 5.69769C5.43881 6.60963 6.03897 7.46545 6.80004 8.22318C7.46603 8.88611 8.20757 9.42625 8.99659 9.84447L9.33749 10.0163L9.38942 10.0409C9.39764 10.0447 9.40394 10.0474 9.40873 10.0495C9.4101 10.0494 9.41169 10.0498 9.41339 10.0495C9.41508 10.0493 9.41673 10.0485 9.41805 10.0482C9.42391 10.0427 9.43153 10.0352 9.44202 10.0249C9.45536 10.0118 9.47074 9.99677 9.49063 9.97697C9.70346 9.76509 9.88215 9.58151 10.0766 9.45563C10.7524 9.01819 11.6232 9.01822 12.2991 9.45563C12.4936 9.58152 12.6727 9.76501 12.8857 9.97697L13.0182 10.1088C13.3411 10.4303 13.6246 10.7002 13.7845 11.015C14.0782 11.593 14.0782 12.2761 13.7845 12.854C13.6245 13.169 13.3411 13.4394 13.0182 13.7609L12.911 13.8674C12.572 14.2049 12.3217 14.4609 11.9781 14.6531C11.6044 14.8621 11.0676 15.0012 10.6392 15C10.2509 14.9989 9.97125 14.9159 9.59982 14.8109C7.43031 14.1978 5.38294 13.0406 3.67601 11.3413C1.96913 9.64198 0.806561 7.6031 0.190434 5.44201C0.0850943 5.07254 0.00115993 4.79327 8.59653e-06 4.40531C-0.00126229 3.97717 0.138486 3.44126 0.348899 3.06832C0.54217 2.7258 0.800375 2.47683 1.13923 2.13949L1.24643 2.03296C1.56962 1.7112 1.84034 1.42885 2.15594 1.26992ZM3.38305 2.48839C3.19032 2.39134 2.96189 2.39134 2.76916 2.48839C2.69706 2.52478 2.60676 2.60263 2.20854 2.99908L2.10134 3.10561C1.72051 3.48474 1.61828 3.59428 1.53672 3.73881C1.44228 3.90635 1.36304 4.20969 1.36361 4.40132C1.36412 4.5719 1.3891 4.67447 1.50144 5.06848C2.0206 6.88943 2.97116 8.6148 4.35515 10.0848L4.63812 10.3751L4.92975 10.6568C6.40653 12.0347 8.1403 12.9813 9.97069 13.4985C10.3662 13.6103 10.4704 13.6359 10.6432 13.6364C10.8372 13.6369 11.1432 13.5577 11.3123 13.4633C11.4581 13.3817 11.5682 13.2796 11.9488 12.9006L12.056 12.7941C12.4551 12.3968 12.5326 12.3072 12.5687 12.2361C12.6651 12.0465 12.6651 11.8227 12.5687 11.6329C12.5326 11.5618 12.4551 11.4721 12.056 11.0749H12.0554L11.9235 10.9431C11.6614 10.6821 11.6024 10.6289 11.558 10.6002C11.3331 10.4547 11.0425 10.4546 10.8176 10.6002C10.7732 10.6289 10.7147 10.6823 10.4527 10.9431C10.39 11.0056 10.3068 11.0918 10.2051 11.1641L10.2044 11.1635C9.91461 11.3698 9.53486 11.4539 9.18302 11.3959L9.03387 11.3626C8.91628 11.3284 8.82095 11.2812 8.7489 11.2467V11.246C7.69595 10.7427 6.70945 10.0569 5.83793 9.1893C4.96637 8.32157 4.27714 7.33921 3.77122 6.29027C3.73678 6.21887 3.68851 6.12358 3.65404 6.00596V6.0053C3.53953 5.61386 3.61718 5.16359 3.85511 4.83277L3.91104 4.76086C3.96879 4.69206 4.02878 4.6336 4.07617 4.58642C4.33817 4.32557 4.39173 4.2674 4.4204 4.22354C4.56524 4.00175 4.56516 3.71628 4.4204 3.49446C4.39174 3.45057 4.33844 3.39202 4.07617 3.13091L3.94367 2.99908C3.54549 2.60268 3.45514 2.52479 3.38305 2.48839ZM8.24687 3.25742C8.31872 2.88783 8.67692 2.6463 9.04653 2.7181C9.84251 2.87273 10.5744 3.26059 11.1485 3.83203H11.1492C11.7235 4.40371 12.1134 5.13369 12.2691 5.92806C12.3415 6.29758 12.1006 6.65596 11.7311 6.72839C11.3617 6.80072 11.0032 6.55987 10.9308 6.1904C10.8275 5.6636 10.5689 5.17897 10.1871 4.79882C9.8051 4.41855 9.31718 4.16022 8.78619 4.05708C8.41665 3.9852 8.17508 3.627 8.24687 3.25742ZM8.99126 0.00417652C10.5229 0.173577 11.9516 0.856803 13.0428 1.94174C14.1341 3.02674 14.8233 4.44916 14.9956 5.976C15.0379 6.35016 14.7685 6.68812 14.3944 6.73039C14.0202 6.77262 13.6823 6.5033 13.64 6.12914C13.5026 4.91121 12.9532 3.77536 12.0813 2.90853C11.2095 2.04172 10.0671 1.49537 8.84145 1.35981C8.46719 1.31841 8.19749 0.981022 8.23888 0.606752C8.28042 0.232677 8.61714 -0.037134 8.99126 0.00417652Z\" fill=\"#FFCC00\"></path></svg>","p":{"width":"15px","height":"15px"}},{"d":"n-000009","n":"Label – 088 - 7377500","t":"T","tx":"088 - 7377500","tag":"p","synthetic":true,"after":true,"p":{"width":"auto"},"ts":"Label Medium 2"}]},{"d":"n-000011","n":"List","t":"F","p":{"width":"auto","layout":"stack","height":"auto","stackDirection":"horizontal","gap":"3px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"visible":false},"810":{"visible":false}},"c":[{"d":"n-000013","n":"Link – Over ons","t":"T","tx":"Over ons","tag":"a","href":"https://www.zeppelin-cat.nl/nl/over-ons","outer":["n-000012"],"p":{"width":"auto"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label XS"},{"d":"n-000015","n":"Link – Locaties","t":"T","tx":"Locaties","tag":"a","href":"https://www.zeppelin-cat.nl/nl/locaties","outer":["n-000014"],"p":{"width":"auto"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label XS"},{"d":"n-000017","n":"Link – Nieuws","t":"T","tx":"Nieuws","tag":"a","href":"https://www.zeppelin-cat.nl/nl/nieuws","outer":["n-000016"],"p":{"width":"auto"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Label XS"}]}]}]},{"d":"n-000018","n":"Navigation","t":"F","p":{"width":"100%","fill":"@Surface Elevated","layout":"stack","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"center","stackDistribution":"start"},"r":{"390":{"padding":"10px 0px 10px 0px"},"810":{"padding":"10px 0px 10px 0px"}},"c":[{"t":"F","n":"Main Nav","d":"nav-main","p":{"position":"absolute","top":"0px","bottom":"0px","left":"0px","right":"0px","width":null,"height":null,"layout":"stack","stackDirection":"horizontal","stackDistribution":"center","stackAlignment":"center","gap":"16px","padding":"0px 0px 0px 24px"},"r":{"390":{"visible":false},"810":{"visible":false},"1920":{"gap":"40px"}},"c":[{"t":"T","n":"Modellen","d":"nav-item-1","tx":"Modellen","ts":"Button Small","href":"https://www.zeppelin-cat.nl/nl/modellen","p":{"width":"auto","textColor":"@Text Primary"}},{"t":"T","n":"Verhuur","d":"nav-item-2","tx":"Verhuur","ts":"Button Small","href":"https://www.zeppelin-cat.nl/verhuur","p":{"width":"auto","textColor":"@Text Primary"}},{"t":"T","n":"Gebruikt","d":"nav-item-3","tx":"Gebruikt","ts":"Button Small","href":"https://www.zeppelin-cat.nl/nl/gebruikt","p":{"width":"auto","textColor":"@Text Primary"}},{"t":"T","n":"Services","d":"nav-item-4","tx":"Services","ts":"Button Small","href":"https://www.zeppelin-cat.nl/nl/services","p":{"width":"auto","textColor":"@Text Primary"}},{"t":"T","n":"Onderhoud","d":"nav-item-5","tx":"Onderhoud","ts":"Button Small","href":"https://www.zeppelin-cat.nl/nl/onderhoud","p":{"width":"auto","textColor":"@Text Primary"}},{"t":"T","n":"Duurzame oplossingen","d":"nav-item-6","tx":"Duurzame oplossingen","ts":"Button Small","href":"https://www.zeppelin-cat.nl/nl/duurzame-oplossingen","p":{"width":"auto","textColor":"@Text Primary"}},{"t":"T","n":"Recycling","d":"nav-item-7","tx":"Recycling","ts":"Button Small","href":"https://www.zeppelin-cat.nl/recycling","p":{"width":"auto","textColor":"@Text Primary"}},{"t":"T","n":"Werken bij","d":"nav-item-8","tx":"Werken bij","ts":"Button Small","href":"https://www.zeppelin-cat.nl/nl/werken-bij","p":{"width":"auto","textColor":"@Text Primary"}}]},{"d":"n-000019","n":"Container","t":"F","container":true,"p":{"width":"100%","layout":"stack","maxWidth":"1140px","padding":"8px 16px 8px 16px","height":"auto","stackDirection":"horizontal","stackAlignment":"center","stackDistribution":"space-between"},"r":{"390":{"maxWidth":null,"padding":"0px 16px 0px 16px"},"810":{"maxWidth":"720px","padding":"0px 16px 0px 16px"},"1920":{"maxWidth":"1600px"}},"c":[{"d":"n-000020","n":"Link","t":"F","href":"https://www.zeppelin-cat.nl/nl","p":{"width":"auto","layout":"stack","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"c":[{"d":"n-000021","n":"Image – Logo Zeppelin CAT","t":"I","src":"https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/5617/6907/7759/2043c1db040fb4add5772ef96c42ecf40d4b1934.webp","alt":"Logo Zeppelin CAT","p":{"width":"136px","height":"36px"}}]},{"d":"n-000022","n":"Content","t":"F","p":{"width":"auto","layout":"stack","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"c":[{"d":"n-000023","n":"Button – Contact","t":"B","tx":"Contact","href":"https://www.zeppelin-cat.nl/nl/contact","variant":"M","p":{"width":"83px"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":null},{"d":"n-000026","n":"Icon wrapper","t":"F","p":{"visible":false},"r":{"390":{"visible":true,"width":"40px","fill":"@Surface Tertiary","radius":"3px","layout":"stack","padding":"10px 9px 10px 9px","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"center"},"810":{"visible":true,"width":"40px","fill":"@Surface Tertiary","radius":"3px","layout":"stack","padding":"10px 9px 10px 9px","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"center"}},"c":[{"d":"n-000028","n":"Icon","t":"S","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"14\" viewBox=\"0 0 18 14\" fill=\"none\"><path d=\"M0 0.913043C0 0.407065 0.429911 0 0.964286 0H17.0357C17.5701 0 18 0.407065 18 0.913043C18 1.41902 17.5701 1.82609 17.0357 1.82609H0.964286C0.429911 1.82609 0 1.41902 0 0.913043ZM0 7C0 6.49402 0.429911 6.08696 0.964286 6.08696H17.0357C17.5701 6.08696 18 6.49402 18 7C18 7.50598 17.5701 7.91304 17.0357 7.91304H0.964286C0.429911 7.91304 0 7.50598 0 7ZM18 13.087C18 13.5929 17.5701 14 17.0357 14H0.964286C0.429911 14 0 13.5929 0 13.087C0 12.581 0.429911 12.1739 0.964286 12.1739H17.0357C17.5701 12.1739 18 12.581 18 13.087Z\" fill=\"#1A1A1A\"></path></svg>","outer":["n-000027"],"p":{"visible":false},"r":{"390":{"visible":true,"width":"22px","height":"20px"},"810":{"visible":true,"width":"22px","height":"20px"}}}]}]}]}]}],"r":{"390":{"width":"390px"},"810":{"width":"810px"},"1920":{"width":"1920px"}},"wide":true},"vars":[],"comps":["Icon Button","Card 009","Card 011","Card 012","Card 016","Newsletter Form"],"icons":false}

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
