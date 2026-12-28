// Milestones 5-7: turn the capture, the token map and the components plan into Framer programs.
// Each program is self-contained: a shared prelude, the data it needs inlined, and a body.
// Programs find what earlier programs made by name, so each can be re-run on its own.
// Usage: node docs/atomic-reuse/scripts/build-programs.mjs
// Output: Database/atomic/<site>/programs/NN-name.js and programs/index.json
// MODE=basis (plan, Decisions "Basis first", work order item 18): reads components-plan-basis.json and writes
// programs-basis/NN-name.js and programs-basis/index.json. Every component except a section is copied from its
// Basis source (R7b) and adjusted to the spec; sections hold only instances and layout frames. The default run
// (programs/) is the baseline of the time comparison and is not changed by this mode.
import fs from "node:fs"
import { loadCapture, OUT, SITE, BASE, WIDE, CAPTURE_WIDTHS, FONT_MAP } from "./capture-lib.mjs"
import { makeConverter, stats } from "./dom-to-spec.mjs"
import { pattern } from "./font-lib.mjs"

const t0 = Date.now()
// Desktop from 1440, Tablet 810, Phone 390, Wide from 1920 (plan, Decisions: Breakpoints)
const caps = Object.fromEntries([BASE, 810, 390, WIDE].map(w => [w, loadCapture(w)]))
const tokens = JSON.parse(fs.readFileSync(`${OUT}/token-map.json`))
const BASIS = process.env.MODE === "basis"
const PROG = BASIS ? `${OUT}/programs-basis` : `${OUT}/programs`
const plan = JSON.parse(fs.readFileSync(`${OUT}/${BASIS ? "components-plan-basis.json" : "components-plan.json"}`))
const catalog = JSON.parse(fs.readFileSync("Database/basis/catalog.json"))
// Basis mode: the copied parts (cards, icon button, form) are presented to the converter as card components,
// so every occurrence in a section, header or footer becomes an instance (Decisions "Basis first": sections
// are assembled from the built components). The text buttons stay Primary Button instances (B).
const isPart = b => b.decision === "copy-adjust" && (b.kind === "card" || b.kind === "form" || (b.kind === "button" && b.component !== "Primary Button"))
const cv = makeConverter(caps, tokens, BASIS ? { ...plan, blocks: plan.blocks.map(b => isPart(b) ? { ...b, kind: "card", decision: "new" } : b) } : plan)
const N = caps[BASE].N
const PAGE = process.env.PAGE_NAME || "Home"
// nav.json and the page <head> per width (nav-capture.mjs); absent files leave the header as captured
const navCap = Object.fromEntries(CAPTURE_WIDTHS.map(w => { const f = `Database/digest/nesting/${SITE}/${w}/default/nav.json`; return [w, fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : null] }))

// ---------- prelude: runs inside Framer ----------
const PRELUDE = String.raw`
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
// Icon values (Haiku basis run 2026-12-10: "Expected a vector available in the configured set" for "ChevronLeft").
// framer-tests-2.md test 2b: a vector set item value is a module identifier ("local-module:vector/<item id>:default"),
// not a display name. The capture only knows a name, so the candidates are tried in order: identifiers of vector
// items in the project whose name matches (any casing, kebab-case), then the plain names. The first value Framer
// accepts stays; when none does, the log names the set, its initial value and the vector node types seen.
const ICONS = {}
function iconCandidates(name) {
  if (name in ICONS) return [ICONS[name]]
  const kebab = name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), keys = new Set([name.toLowerCase(), kebab, kebab.replace(/-/g, "")])
  const out = []
  for (const t of ["VectorSetItemNode", "VectorNode", "VectorSetNode"]) for (const n of all(t)) if (keys.has(String(n.name || "").toLowerCase())) out.push("local-module:vector/" + n.id + ":default", n.id)
  return [...new Set([...out, name, kebab])]
}
function setIcon(id, key, name, meta) {
  const errs = []
  for (const v of iconCandidates(name)) try { tree.patch(id, { [key]: v }); ICONS[name] = v; return v } catch (e) { errs.push(String(e.message || e).slice(0, 200)) }
  const seen = ["VectorSetItemNode", "VectorNode", "VectorSetNode"].map(t => t + ":" + all(t).length).join(" ")
  LOG.push("icon " + name + " refused on " + key + " (set " + (meta?.set || "?") + ", initial " + String(meta?.initial || "?").slice(0, 80) + "; " + seen + "): " + errs[0])
  return null
}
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
    const c = {}, icons = []
    for (const [k, v] of Object.entries(s.values || {})) { const id = K.vars[k]; if (!id) continue; if (K.types?.[k] === "vectorsetitem") icons.push([id, v]); else c["$control__" + id] = k === "Image" ? await asset(v) : v }
    n = tree.insert("ComponentInstanceNode", uid("c"), { ...base, ...a, component: K.id, ...c })
    for (const [id, v] of icons) setIcon(n.id, "$control__" + id, v, K.sets?.[id])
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
    if (!/^Card /.test(c.name)) continue
    const ser = await tree.serialize(c.id, { depth: 0, attributeFilter: ["variables", "$variants"] })
    const V = ser.variables || []
    out[c.name] = { id: c.id, vars: Object.fromEntries(V.map(v => [v.name, v.id])), types: Object.fromEntries(V.map(v => [v.name, v.type])), sets: Object.fromEntries(V.filter(v => v.type === "vectorsetitem").map(v => [v.id, { set: v.set, initial: v.initialValue }])), variants: Object.fromEntries((ser.$variants || []).map(v => [v.name, v.id])) }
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
// Tablet, Phone and Wide variants from the per-width overrides of the spec (makeComponent and adjustBasis)
async function addVariants(name, rootId, rootSpec, spec, ctx, patch) {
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
      if (Object.keys(a).length) { patch(rv.id + id, a); patched++ }
    }
    LOG.push(name + " " + nm + ": " + patched + " layer overrides")
  }
  return variants
}
// check: FNV-1a hash of DATA as the program received it; index.json holds the expected value, so a stale
// or spliced copy pasted by the runner is caught by the coordinator
const fnv = str => { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0 } return h.toString(16).padStart(8, "0") }
const done = extra => JSON.stringify({ ms: Date.now() - T0, check: fnv(JSON.stringify(DATA)), log: LOG, ...extra })
`

// One component with a Desktop primary (1440) and Tablet and Phone variants from the per-width overrides,
// plus a Wide variant (1920) when the spec carries one (r[1920], kept only where 1920 differs from 1440).
// Not in the Basis copy programs, which do not call it (program size, Haiku basis run 2026-12-10).
const MAKE = String.raw`
async function makeComponent(name, spec, vars, ctx) {
  removeComp(byName("ComponentNode", name))
  const comp = tree.insert("ComponentNode", uid("k"), { parent: tree.root, name })
  ctx.comp = comp; ctx.V = {}; ctx.ids = []
  for (const v of vars || []) ctx.V[v.name] = tree.var(comp, { type: v.type, name: v.name, ...(v.initial !== undefined ? { initialValue: v.initial } : {}) })
  const rootSpec = { ...spec, n: "Desktop" }
  const rootId = await node(rootSpec, comp.id, ctx)
  return { comp, variants: await addVariants(name, rootId, rootSpec, spec, ctx, (id, a) => tree.patch(id, a)) }
}
`

// ---------- Basis first (MODE=basis): copy a Basis component and adjust it to the spec ----------
// reusePlan is shared by the Framer programs and by the offline estimate in this script (same rules both ways).
const BASIS_MATCH = String.raw`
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
}`
if (!PRELUDE.includes("if (!/^Card /.test(c.name)) continue")) throw new Error("cardsIndex filter not found in the prelude")
const BASIS_PRELUDE = PRELUDE.replace("if (!/^Card /.test(c.name)) continue", "if (!(DATA.comps || []).includes(c.name)) continue") + BASIS_MATCH + String.raw`
// Reset values for a reused Basis layer before the spec props are set: Basis styling (and its Basis style ids,
// R7b step 2) must not survive where the spec says nothing.
const RESET = {
// Gap, padding and link are not in RESET: gap and padding are set by fitLayout, links by relink (Haiku basis run 2026-12-10).
  F: { fill: CLEAR, radius: "0px", layout: null, visible: true, opacity: 1, position: "relative", top: null, left: null, right: null, bottom: null, overflow: "visible", maxWidth: null, borderWidth: "0px", borderColor: null, boxShadows: null },
  T: { visible: true, position: "relative", top: null, left: null, right: null, bottom: null, width: "auto", height: "auto", textColor: null, textTruncation: null },
  Icon: { visible: true, position: "relative", top: null, left: null, right: null, bottom: null },
  S: { visible: true, position: "relative", top: null, left: null, right: null, bottom: null }
}
const err = e => String(e?.message || e).slice(0, 200)
// patch all keys at once; when Framer rejects the set, key by key, and count the rejected keys (first error per key in the log)
function safePatch(id, a, st) {
  try { tree.patch(id, a); return } catch (e) {}
  for (const [k, v] of Object.entries(a)) try { tree.patch(id, { [k]: v }) } catch (e) { if (!st.rejected[k]) LOG.push("rejected " + k + " on " + id + ": " + err(e)); st.rejected[k] = (st.rejected[k] || 0) + 1 }
}
// Gap and padding only on a stack or grid frame ("Cannot apply padding to FrameNode", "Invalid value { gap }"):
// a stack frame gets the spec distribution or start, and no gap with space-between/around/evenly (as clean()).
function fitLayout(a) {
  if (a.layout !== "stack" && a.layout !== "grid") { delete a.gap; delete a.padding; return a }
  const o = { ...a, padding: a.padding ?? "0px" }
  if (a.layout === "stack") o.stackDistribution = a.stackDistribution || "start"
  if (a.layout === "stack" && /^space-/.test(o.stackDistribution)) delete o.gap; else o.gap = a.gap ?? "0px"
  return o
}
// Links on a reused layer: first {link: null} alone (never spread a Basis link object: "link.type/id/providerId
// not supported"), then the new link in its own patch. A link variable is tried as the whole link, then as href.
function relink(id, s, ctx) {
  try { tree.patch(id, { link: null }) } catch (e) { LOG.push("link reset " + id + ": " + err(e)) }
  const tries = s.v?.link && ctx.V[s.v.link] ? [{ link: tree.ref(ctx.V[s.v.link], ctx.comp) }, { link: { href: tree.ref(ctx.V[s.v.link], ctx.comp) } }] : s.href ? [{ link: { href: s.href, openInNewTab: false } }] : []
  let last = null
  for (const a of tries) try { tree.patch(id, a); return } catch (e) { last = e }
  if (last) LOG.push("link " + id + ": " + err(last))
}
// Icon colour: an IconNode takes its colour as an icon set control ($control__color in the agent DSL), not "color";
// the control key is read from the node itself
async function iconColor(id, v) {
  const ser = await tree.serialize(id, { depth: 0 })
  const key = Object.keys(ser || {}).find(k => /^\$control__.*colou?r/i.test(k)) || "$control__color"
  try { tree.patch(id, { [key]: v }) } catch (e) { LOG.push("icon colour " + id + " " + key + ": " + err(e)) }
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
  const st = { reused: 0, added: 0, removed: 0, moved: 0, variantsRemoved: 0, nestedRemoved: [], varsReused: 0, varsAdded: 0, varsRemoved: 0, varsKept: [], rejected: {}, msParts: {} }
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
  // variants: one plain variant stays (Desktop); hover, Elevated, Mobile and the rest go. Haiku basis run 2026-12-10:
  // "variant Elevated kept" / "variant L kept". Gesture variants go first (they hang on a base variant), then the
  // other base variants, in up to 3 passes. A base variant that still refuses is taken as Framer's own primary:
  // the chosen one is removed instead and the refusing one stays as Desktop (the reset patches restyle it anyway).
  const vs = []
  for (const v of ser.$variants || []) vs.push({ ...v, ...(await tree.serialize(v.id, { depth: 0, attributeFilter: ["gesture", "$isPrimary"] })) })
  let primary = vs.find(v => v.$isPrimary && !v.gesture) || vs.find(v => !v.gesture) || vs[0]
  const errs = {}
  let left = [...vs.filter(v => v.gesture), ...vs.filter(v => !v.gesture)].filter(v => v.id !== primary.id)
  for (let pass = 0; pass < 3 && left.length; pass++) left = left.filter(v => { try { tree.remove(v.id); st.variantsRemoved++; return false } catch (e) { errs[v.name] = err(e); return true } })
  if (left.length === 1 && !left[0].gesture) try { tree.remove(primary.id); st.variantsRemoved++; LOG.push("variant " + left[0].name + " kept as Desktop, " + primary.name + " removed"); primary = left[0]; left = [] } catch (e) { errs[primary.name + " (swap)"] = err(e) }
  for (const v of left) LOG.push("variant " + v.name + " kept: " + errs[v.name])
  st.variantsKept = left.map(v => v.name)
  const snap = await tree.serialize(primary.id, { depth: 40, attributeFilter: ["name", "type", "backgroundImage"] })
  snap.type = snap.type || "FrameNode"
  const rootSpec = { ...spec, n: "Desktop" }
  const R = reusePlan(rootSpec, snap)
  st.msParts.copyRead = Date.now() - t; t = Date.now()
  // place every spec layer: reused Basis layer (patched and moved into place) or a new layer (node helper)
  const reused = new Set()
  const place = async (s, parentId, index) => {
    const b = R.M.get(s), k = R.K.get(s)
    let id
    if (b) {
      id = b.id; reused.add(id); st.reused++
      const a = await attrs(s.p, false)
      if (k === "F" || k === "I") {
        const img = k === "I" ? (s.v?.fill ? tree.ref(ctx.V[s.v.fill], ctx.comp) : await asset(s.src)) : null
        safePatch(id, fitLayout({ ...RESET.F, ...(b.backgroundImage && k !== "I" ? { backgroundImage: null } : {}), name: s.n, ...a, ...(img ? { fill: img } : {}) }), st)
        relink(id, s, ctx)
      } else if (k === "T") {
        const ts = TI[s.ts]
        safePatch(id, { ...RESET.T, name: s.n, ...a, text: s.v?.text ? tree.ref(ctx.V[s.v.text], ctx.comp) : s.tx, ...(ts ? { textStylePreset: ts } : {}) }, st)
        relink(id, { href: s.href }, ctx)
      } else if (k === "Icon") {
        // the Basis icon layer stays bound to its Icon variable when the spec has one; else the name is resolved (setIcon)
        safePatch(id, { ...RESET.Icon, name: s.n, ...a, ...(s.v?.icon && ctx.V[s.v.icon] ? { icon: tree.ref(ctx.V[s.v.icon], ctx.comp) } : {}) }, st)
        if (!(s.v?.icon && ctx.V[s.v.icon]) && s.icon) setIcon(id, "icon", s.icon)
        if (s.iconColor) await iconColor(id, col(s.iconColor))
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
  // nested Basis components the copy made local and the adjust step left without instances (Badge, Nav Link, ...)
  for (let pass = 0; pass < 3; pass++) for (const id of copy.made) {
    const c = all("ComponentNode").find(x => x.id === id); if (!c || id === compId) continue
    if (all("ComponentInstanceNode").some(i => i.component === id)) continue
    for (const r of all("VirtualReferenceNode").filter(r => r.reference === id)) try { tree.remove(r.id) } catch (e) {}
    try { tree.remove(id); st.nestedRemoved.push(c.name) } catch (e) {}
  }
  // Basis variables nothing in the spec uses, after the variants and surplus layers that may still bind them.
  // Haiku basis run 2026-12-10: "rejected {variable: 5}" was this removal failing, not a patch key; now named in
  // varsKept with the first error in the log.
  for (const v of ser.variables || []) if (!used.has(v.id)) try { tree.remove(v.id); st.varsRemoved++ } catch (e) { if (!st.varsKept.length) LOG.push("variable " + v.name + " kept: " + err(e)); st.varsKept.push(v.name) }
  st.msParts.adjust = Date.now() - t; t = Date.now()
  // Tablet, Phone and Wide variants from the per-width overrides (as makeComponent)
  const rootId = primary.id
  safePatch(rootId, { name: "Desktop" }, st)
  const variants = await addVariants(name, rootId, rootSpec, spec, ctx, (id, a) => safePatch(id, a, st))
  st.msParts.variants = Date.now() - t
  // R7b check: style ids in the component that do not exist in the project (Basis ids left behind)
  const known = new Set([...all("ColorStyleTokenNode"), ...all("TextStylePresetNode")].map(n => n.id))
  const text = JSON.stringify(await tree.serialize(compId, { depth: 40 }))
  st.unknownStyleIds = [...new Set([...text.matchAll(/--token-([\w-]+)/g)].map(m => m[1]))].filter(id => !known.has(id)).length
  st.layers = [...tree.walk(compId)].length
  return { comp, variants, st }
}
`

// Program body of every Basis copy (parts, header, footer): R7b copy, then adjustBasis; ms per phase in the result.
const BASIS_COPY = String.raw`
const t = Date.now()
// R7b step 2: the Lucide icon set that the Basis icons use, installed by the first copy program
if (DATA.icons) try { await tree.installIconSet("Y7SpbVH16cWqMhj75z1M") } catch (e) { LOG.push("icon set: " + String(e.message || e).slice(0, 80)) }
// instance targets are indexed before the copy, so a nested Basis "Primary Button" made local never shadows the site's one
const ctx = { cards: await cardsIndex(), button: await buttonIndex() }
removeComp(byName("ComponentNode", DATA.name))
const copy = await copyBasis(DATA.url)
const copyMs = Date.now() - t
const r = await adjustBasis(DATA.name, copy, DATA.spec, DATA.vars, ctx)
return done({ id: r.comp.id, source: DATA.basis, copyMs, ...r.st, variants: Object.keys(r.variants) }) // r.st.msParts: phase times; top-level ms stays the total
`

// ---------- data helpers ----------
const programs = []
// Framer rejects fill/textColor on an SVGNode and links that are only "#...": bake the colour into the markup, drop such links.
const colourValue = ref => tokens.colors.find(c => c.name === String(ref).slice(1))?.value
const clean = x => {
  if (Array.isArray(x)) return x.forEach(clean)
  if (!x || typeof x !== "object") return
  if (x.t === "S" && x.svg) {
    // copy safety (Haiku run 2026-12-10, 03-cards pasted with a wrong check): SVG markup is minified, so no DATA
    // string holds a line break or a run of spaces that a paste can alter
    x.svg = x.svg.replace(/>\s+</g, "><").replace(/\s+/g, " ").trim()
    const v = colourValue(x.p?.textColor)
    if (v) x.svg = x.svg.replace(/currentColor/g, v).replace(/<svg\b(?![^>]*\sfill=)/, `<svg fill="${v}"`)
    if (x.p) delete x.p.textColor
    for (const d of Object.values(x.r || {})) if (d) delete d.textColor
  }
  for (const [k, v] of Object.entries(x)) if (typeof v === "string" && v.startsWith("/cdn-cgi/image/")) { const m = v.match(/\/(https?:\/\/.*)$/); if (m) x[k] = m[1] }
  // Framer has no per-side border: a bottom border becomes an inset shadow in the border colour.
  for (const p of [x.p, ...Object.values(x.r || {})]) if (p && p.borderBottom) {
    const c = colourValue(p.borderColor || x.p?.borderColor) || "rgba(0, 0, 0, 1)"
    p.boxShadows = [`inset 0px -${p.borderBottom} 0px 0px ${c}`]; delete p.borderBottom; if (p.borderColor) delete p.borderColor
  }
  if (typeof x.href === "string" && (x.href === "" || x.href.startsWith("#") || x.href.startsWith("javascript:"))) delete x.href
  // Framer allows gap only with start/center/end distribution: drop gap where the merged distribution is space-*
  if (x.p) for (const r of [x.p, ...Object.values(x.r || {})]) {
    const dist = r.stackDistribution || x.p.stackDistribution
    if (r && "gap" in r && /^space-/.test(dist || "") && x.p.layout !== "grid" && r.layout !== "grid") delete r.gap
  }
  for (const v of Object.values(x)) clean(v)
}
// at: a fixed number (00-fonts runs before 01 and leaves the other numbers as they were)
// Program size (Haiku basis run 2026-12-10: the runner's Read tool returned 258 of 305 lines of a 51 KB program):
// every program stays within MAX_BYTES and MAX_LINES. Only the Basis copy programs carry the Basis helpers
// (copy: true), and full-line comments are left out of the emitted code (they stay in this script).
const MAX_BYTES = 30000, MAX_LINES = 250
const PRELUDE_B = (BASIS ? PRELUDE.replace("if (!/^Card /.test(c.name)) continue", "if (!(DATA.comps || []).includes(c.name)) continue") : PRELUDE) + MAKE
const strip = code => code.split("\n").filter(l => !/^\s*\/\//.test(l) && l.trim() !== "").join("\n")
const emit = (name, data, body, at, copy) => {
  clean(data)
  const file = `${String(at ?? programs.filter(p => !p.file.startsWith("00-")).length + 1).padStart(2, "0")}-${name}.js`
  const src = `// @step ${file}: ${name}\n${strip(copy ? BASIS_PRELUDE : PRELUDE_B)}\nconst DATA = ${JSON.stringify(data)}\n${strip(body)}\n`
  const json = JSON.stringify(data); let h = 0x811c9dc5
  for (let i = 0; i < json.length; i++) { h ^= json.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0 }
  const entry = { file, name, bytes: src.length, check: h.toString(16).padStart(8, "0") }
  if (at === 0) programs.unshift(entry); else programs.push(entry)
  fs.mkdirSync(PROG, { recursive: true })
  fs.writeFileSync(`${PROG}/${file}`, src)
}

// 00 fonts (font gate F2, research/custom-fonts.md section 3): read-only. Lists the fonts Framer has (workspace and
// project uploads, api.fonts.list) whose name matches a source family, plus the fallback families. The runner saves
// the result as Database/atomic/<site>/framer-fonts.json (extract-exec-result.mjs "00-fonts.js"); token-map.mjs
// then picks the real family where Framer lists it. Patterns come from fonts.json (font-capture.mjs), else from
// the source families in the token map.
const fontsJson = fs.existsSync(`${OUT}/fonts.json`) ? JSON.parse(fs.readFileSync(`${OUT}/fonts.json`)) : null
const fontPatterns = [...new Set(fontsJson
  ? fontsJson.used.filter(u => u.face).flatMap(u => [u.pattern, pattern(u.family), u.staticBold?.pattern])
  : tokens.textStyles.map(s => pattern(s.sourceFont.replace(/["']/g, ""))))].filter(Boolean)
emit("fonts", { patterns: fontPatterns, fallbacks: [...new Set(Object.values(FONT_MAP))], styles: [...new Set(tokens.textStyles.map(s => s.font + " " + s.weight))] }, String.raw`
const L = await api.fonts.list()
const brief = f => ({ name: f.name, weights: f.weights, styles: f.styles, axes: (f.variationAxes || []).map(a => ({ tag: a.tag, min: a.minValue, max: a.maxValue, default: a.defaultValue })) })
const hits = {}
for (const p of DATA.patterns) { const re = new RegExp(p, "i"); hits[p] = L.filter(f => re.test(f.name)).map(brief) }
const fallbacks = {}
for (const n of DATA.fallbacks) { const f = await api.fonts.get(n); fallbacks[n] = f ? f.weights : null }
// the fonts the current token map asks for: a missing one means 01-styles would set a font Framer does not have
const missing = []
for (const s of DATA.styles) {
  const i = s.lastIndexOf(" "), n = s.slice(0, i), w = Number(s.slice(i + 1))
  const f = L.find(x => x.name === n) || await api.fonts.get(n)
  if (!f || !((f.weights || []).map(Number).includes(w) || (f.variationAxes || []).some(a => a.tag === "wght"))) missing.push(s)
}
return done({ listed: L.length, hits, fallbacks, missing })
`, 0)

// 01 styles: colour roles and text styles with page-breakpoint sizes (default >=1440 desktop, large >=810 tablet, below phone).
const colourData = tokens.colors.map(c => ({ name: c.name, folder: c.folder, light: c.value }))
const textData = tokens.textStyles.map(s => ({
  name: s.name, font: s.font, weight: s.weight, size: s.fontSize, lh: s.lineHeight, ls: s.letterSpacing, tt: s.transform, tag: /^h[1-6]$/.test(s.tag) ? s.tag : "p",
  color: s.colorStyle?.split("/")[1], tablet: s.tablet, phone: s.phone
}))
emit("styles", { colours: colourData, texts: textData }, String.raw`
const made = { colours: 0, texts: 0, slotErrors: [] }
for (const c of DATA.colours) {
  const ex = byName("ColorStyleTokenNode", c.name)
  if (ex) tree.patch(ex.id, { light: c.light }); else { tree.insert("ColorStyleTokenNode", uid("c"), { name: c.name, light: c.light }); made.colours++ }
}
CI = COLORS()
for (const s of DATA.texts) {
  const a = { name: s.name, fontName: s.font, fontWeight: s.weight, fontSize: s.size, lineHeight: s.lh, letterSpacing: s.ls === "normal" ? "0em" : s.ls, textTransform: s.tt, tag: s.tag, paragraphSpacing: 0, ...(s.color && CI[s.color] ? { textColor: tree.token(CI[s.color]) } : {}) }
  let ex = byName("TextStylePresetNode", s.name)
  if (ex) tree.patch(ex.id, a); else { ex = tree.insert("TextStylePresetNode", uid("ts"), a); made.texts++ }
  const slot = (k, v) => ({ ...(v.minWidth ? { ["breakpoint." + k + ".minWidth"]: v.minWidth } : {}), ["breakpoint." + k + ".fontSize"]: v.size, ["breakpoint." + k + ".lineHeight"]: v.lh })
  const ph = { size: s.phone?.fontSize || s.size, lh: s.phone?.lineHeight || s.lh }, tb = { size: s.tablet?.fontSize || s.size, lh: s.tablet?.lineHeight || s.lh }
  try {
    tree.patch(ex.id, { ...slot("default", { minWidth: "1440px", size: s.size, lh: s.lh }), ...slot("large", { minWidth: "810px", ...tb }), ...slot("medium", { minWidth: "640px", ...ph }), ...slot("small", { minWidth: "540px", ...ph }), ...slot("extraSmall", { ...ph }) })
  } catch (e) { made.slotErrors.push(s.name + ": " + String(e.message || e).slice(0, 120)) }
}
return done(made)
`)

// 02 button: copy the Basis Primary Button (R7b), adjust it to the site and add a Dark variant.
const pb = catalog.components.find(c => c.name === "Primary Button")
const btnStyle = id => { const k = caps[BASE].C[N[id].children?.[0]] || caps[BASE].C[id]; return k }
const darkNode = plan.blocks.find(b => b.variant === "Dark")?.nodeIds[0]
const darkFill = darkNode ? cv.struct(darkNode, {}) && tokens.colors.find(c => c.value === (btnStyle(darkNode).backgroundColor || "").replace(/^rgb\((.*)\)$/, "rgba($1, 1)"))?.name : null
// Per variant: the text style of the button's own label (textByNode) and its CSS padding, so a size variant
// never inherits the Basis label style (a 16 px uppercase "Button" on a 20 px Barlow Condensed label).
const btnNode = v => plan.blocks.find(b => b.variant === v)?.nodeIds[0]
const labelStyle = id => { const q = [id]; while (q.length) { const x = q.shift(); if (tokens.textByNode[x]) return tokens.textByNode[x]; q.push(...(N[x]?.children || [])) } return null }
const btnPad = id => { const k = btnStyle(id) || {}; return [k.paddingTop, k.paddingRight, k.paddingBottom, k.paddingLeft].map(x => Math.round(parseFloat(x) || 0) + "px").join(" ") }
const BV = ["M", "L", "Dark"].filter(btnNode)
const btnText = Object.fromEntries(BV.map(v => [v, labelStyle(btnNode(v)) || (v === "M" ? "Button" : "Button Large")]))
const darkColor = darkNode ? tokens.colors.find(c => c.folder === "Text" && c.value === (caps[BASE].C[(() => { const q = [darkNode]; while (q.length) { const x = q.shift(); if (tokens.textByNode[x]) return x; q.push(...(N[x]?.children || [])) } })()]?.color || "").replace(/^rgb\((.*)\)$/, "rgba($1, 1)"))?.name : null
emit("button", {
  url: pb.url, page: PAGE, darkFill: darkFill || "Surface Elevated", darkColor: darkColor || "Text Primary", brand: "Brand", text: btnText,
  // the Dark variant starts from the Basis size frame whose label style it shares (L for a 20 px label)
  darkBase: btnText.Dark && btnText.Dark === btnText.L ? "L" : "M",
  radius: Math.round(parseFloat(btnStyle(btnNode("L")).borderTopLeftRadius) || 0) + "px", pad: Object.fromEntries(BV.map(v => [v, btnPad(btnNode(v))]))
}, String.raw`
removeComp(byName("ComponentNode", "Primary Button"))
const lk = await api.modules.lookup(DATA.url)
const installed = await tree.installComponent(lk.identifier)
const bp = await pageHost(DATA.page)
const inst = tree.insert("ComponentInstanceNode", uid("cp"), { parent: bp.id, component: installed })
const compId = await tree.makeExternalComponentLocal(inst.id, { replaceAll: true })
tree.remove(inst.id)
const ser = await tree.serialize(compId, { depth: 1, attributeFilter: ["name", "$variants"] })
const variants = Object.fromEntries((ser.$variants || []).map(v => [v.name, v.id]))
const out = { compId, variants: Object.keys(variants), patched: 0 }
// adjust every frame (Basis has a plain and a hover frame per size): fill to Brand, radius, padding, text styles
for (const v of ser.$variants || []) {
  const vn = v.name, vid = v.id
  tree.patch(vid, { fill: tree.token(CI[DATA.brand]), radius: DATA.radius, height: "auto", ...(DATA.pad[vn] ? { padding: DATA.pad[vn] } : {}) })
  for (const n of tree.walk(vid)) if (n.type === "RichTextNode") { tree.patch(n.id, { textStylePreset: TI[DATA.text[vn === "L" ? "L" : "M"]] }); out.patched++ }
}
const m = (ser.$variants || []).find(v => v.name === DATA.darkBase)?.id || Object.values(variants)[0]
const dark = tree.createVariant(m, uid("dk"), { gesture: null, name: "Dark", fill: tree.token(CI[DATA.darkFill]), ...(DATA.pad.Dark ? { padding: DATA.pad.Dark } : {}) })
for (const n of tree.walk(dark.id)) if (n.type === "RichTextNode") tree.patch(n.id, { textColor: tree.token(CI[DATA.darkColor]), ...(DATA.text.Dark && TI[DATA.text.Dark] ? { textStylePreset: TI[DATA.text.Dark] } : {}) })
tree.patch(compId, { name: "Primary Button" })
out.controls = Object.fromEntries(Object.entries(await controlsOf(compId)).map(([k, v]) => [k, (v?.type || "?") + (v?.options ? ":" + v.options.join("/") : "")]))
return done(out)
`)

// Wide variant (plan, Decisions: Breakpoints): kept only where the 1920 capture differs from 1440, ignoring the
// root's own width and height (the page instance is Fill). Without a difference every r[1920] is dropped.
// Readable layer names (author directive 2026-12-10): dom-to-spec names every layer and lists [name, capture id];
// the list leaves the spec here (DATA stays as before) and goes to layer-names.json, the lookup for pairing a
// Framer layer with its capture node.
const layerNames = {}
function takeNames(component, spec) {
  if (spec.names) layerNames[component] = spec.names
  delete spec.names
  return spec
}
function wideOrStrip(spec) {
  let differs = false
  const visit = (s, root) => { const d = s.r?.[WIDE]; if (d && Object.keys(d).some(k => !(root && (k === "width" || k === "height")))) differs = true; (s.c || []).forEach(c => visit(c, false)) }
  visit(spec, true)
  if (differs) spec.wide = true
  else { const strip = s => { if (s.r) { delete s.r[WIDE]; if (!Object.keys(s.r).length) delete s.r } (s.c || []).forEach(strip) }; strip(spec) }
  return spec
}

// Card components: spec from the first occurrence; variables named after the Basis Card variables.
function cardVars(spec) {
  const vars = [], walk = []
  let heading = false, texts = 0
  const visit = s => {
    if (s.t === "T") {
      const isH = /^h[1-6]$/.test(s.tag) && !heading
      const name = isH ? "Headline" : texts === 0 ? "Description" : `Text ${texts + 1}`
      if (isH) heading = true; else texts++
      s.v = { text: name }; vars.push({ name, type: "string", initial: s.tx }); walk.push(["text", name])
    } else if (s.t === "I") { s.v = { fill: "Image" }; if (!vars.some(v => v.name === "Image")) { vars.push({ name: "Image", type: "image" }); walk.push(["src", "Image"]) } else walk.push(["skip"]) }
    else if (s.href && s.t === "F" && !vars.some(v => v.name === "Link")) { s.v = { link: "Link" }; vars.push({ name: "Link", type: "link" }); walk.push(["href", "Link"]) }
    else if (s.t === "B" && !vars.some(v => v.name === "Button Label")) {
      // the card's button label and link differ per occurrence (Section 2: three different labels)
      s.v = { title: "Button Label", ...(s.href ? { blink: "Button Link" } : {}) }
      vars.push({ name: "Button Label", type: "string", initial: s.tx }); walk.push(["btext", "Button Label"])
      if (s.href) { vars.push({ name: "Button Link", type: "link" }); walk.push(["bhref", "Button Link"]) }
    }
    for (const c of s.c || []) visit(c)
  }
  visit(spec)
  return { vars, walk }
}
function valuesOf(id, walk) {
  const s = cv.struct(id, { root: true, inCard: true })
  const flat = []
  const visit = x => { if (x.t === "T" || x.t === "I" || x.t === "B" || (x.href && x.t === "F")) flat.push(x); for (const c of x.c || []) visit(c) }
  visit(s)
  const vals = {}
  let i = 0
  for (const [kind, name] of walk) {
    if (kind === "bhref") { const x = flat[i - 1]; if (x?.t === "B" && x.href) vals[name] = x.href; continue }
    while (i < flat.length && !((kind === "text" && flat[i].t === "T") || ((kind === "src" || kind === "skip") && flat[i].t === "I") || (kind === "href" && flat[i].t === "F" && flat[i].href) || (kind === "btext" && flat[i].t === "B"))) i++
    const x = flat[i++]; if (!x || kind === "skip") continue
    vals[name] = kind === "text" || kind === "btext" ? x.tx : kind === "src" ? x.src : x.href
  }
  return vals
}
const cardBlocks = plan.blocks.filter(b => b.kind === "card" && b.decision === (BASIS ? "copy-adjust" : "new"))
const cardMeta = {}
const partSpec = b => {
  const spec = wideOrStrip(takeNames(b.component, cv.buildComponent(b.nodeIds[0])))
  const { vars, walk } = cardVars(spec)
  const values = Object.fromEntries(b.nodeIds.map(id => [id, valuesOf(id, walk)]))
  if (BASIS) {
    basisIcon(b, spec, vars, values)
    // a link value that is only "#..." or javascript: is refused by Framer (see clean below): left empty
    const links = new Set(vars.filter(v => v.type === "link").map(v => v.name))
    for (const v of Object.values(values)) for (const k of Object.keys(v)) if (links.has(k) && /^(#|javascript:|$)/.test(String(v[k]))) delete v[k]
  }
  cardMeta[b.component] = { walk, values, cms: b.cms }
  return { name: b.component, spec, vars, wide: !!spec.wide, stats: stats(spec) }
}
// Basis mode, icon slot (plan item 18: icon slots mapped in order): an SVG whose source names a known icon reuses
// the Basis icon layer and its Icon variable; the value per occurrence is the icon name.
function iconName(id) {
  for (let x = id, k = 0; x && k < 4; k++, x = Object.keys(N).find(p => N[p].children?.includes(x))) {
    const cls = (N[x]?.classes || []).join(" ")
    if (/swiper-button-prev|carousel-control-prev/.test(cls)) return "ChevronLeft"
    if (/swiper-button-next|carousel-control-next/.test(cls)) return "ChevronRight"
    const fa = cls.match(/\bfa-(?!solid|sharp|brands|regular|light)([a-z-]+)/)
    if (fa) return fa[1].split("-").map(w => w[0].toUpperCase() + w.slice(1)).join("")
  }
  return null
}
function basisIcon(b, spec, vars, values) {
  const src = catalog.components.find(c => c.id === b.basis)
  const iconVar = (src?.variables || []).find(v => v.type === "vectorsetitem")
  let first = null
  const visit = x => { if (x.t === "S") { x.iconColor = x.p?.textColor; const nm = iconName(x.d); if (nm) { x.icon = nm; first ||= x } } (x.c || []).forEach(visit) }
  visit(spec)
  if (!first || !iconVar) return
  first.v = { icon: iconVar.name }
  vars.push({ name: iconVar.name, type: "vectorsetitem", initial: first.icon })
  for (const id of b.nodeIds) { let nm = null; const find = x => { if (!nm && x.t === "S") nm = iconName(x.d); (x.c || []).forEach(find) }; find(cv.struct(id, { root: true, inCard: true })); if (nm) values[id][iconVar.name] = nm }
}
// Offline reuse estimate per copied component: reusePlan on the Basis structure from catalog.json (types only;
// the first childless frames stand in for the Basis images). The Framer program logs the real counts.
const reusePlan = new Function(BASIS_MATCH + "\nreturn reusePlan")()
function parseStructure(str, images) {
  let i = 0, img = images
  const T = { F: "FrameNode", T: "RichTextNode", I: "ComponentInstanceNode", Icon: "IconNode" }
  const read = () => {
    const m = str.slice(i).match(/^[A-Za-z]+/); if (!m) return null
    i += m[0].length
    const n = { type: T[m[0]] || m[0] + "Node", children: [] }
    if (str[i] === "(") { i++; while (i < str.length && str[i] !== ")") { const c = read(); if (c) n.children.push(c); if (str[i] === ",") i++; else if (!c) break } i++ }
    return n
  }
  const root = read()
  const mark = n => { if (n.type === "FrameNode" && !n.children.length && img > 0) { n.backgroundImage = true; img-- } n.children.forEach(mark) }
  mark(root)
  // the catalog cuts the structure at 300 characters and depth 6: then the layer count of catalog.json is used
  let all = 0; const cnt = n => { all++; n.children.forEach(cnt) }; cnt(root)
  return { root, all }
}
function estimate(b, spec) {
  const src = catalog.components.find(c => c.id === b.basis)
  const raw = catalogRaw?.components.find(c => c.id === b.basis)
  const { root, all } = parseStructure(src.structure, raw?.primary?.images || 0)
  const truncated = all < src.layers
  const R = reusePlan({ ...spec }, root)
  // the spec root object is replaced by a copy above, so its own pairing is counted once here
  const reused = R.M.size
  return { basis: src.name, basisLayers: src.layers, structureLayers: R.basisLayers, specLayers: R.specLayers, reused, added: R.specLayers - reused, removed: Math.max(0, (truncated ? src.layers : R.basisLayers) - reused), structureTruncated: truncated }
}
const catalogRaw = fs.existsSync("Database/basis/catalog-raw.json") ? JSON.parse(fs.readFileSync("Database/basis/catalog-raw.json")) : null
const partBlocks = BASIS ? plan.blocks.filter(isPart) : cardBlocks
const partSpecs = partBlocks.map(partSpec)
const cardSpecs = partSpecs.filter(c => cardBlocks.some(b => b.component === c.name))
const estimates = {}
// names of every component a Basis-mode program may place as an instance (cardsIndex reads DATA.comps)
const COMPS = partSpecs.map(c => c.name)
if (BASIS) {
  let first = true
  for (const k of partSpecs) {
    const b = partBlocks.find(x => x.component === k.name)
    estimates[k.name] = estimate(b, k.spec)
    emit(`part-${k.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, { name: k.name, basis: b.basisName, url: b.basisUrl, page: PAGE, spec: k.spec, vars: k.vars, comps: COMPS, icons: first }, BASIS_COPY, undefined, true)
    first = false
  }
} else emit("cards", { cards: cardSpecs }, String.raw`
const out = {}
const button = await buttonIndex()
for (const k of DATA.cards) { const ctx = { cards: {}, button }; const r = await makeComponent(k.name, k.spec, k.vars, ctx); out[k.name] = { id: r.comp.id, layers: ctx.ids.length } }
return done({ ...out, button })
`)

// Header, sections, footer: one program each, built as Template components.
const fill = (spec) => { // attach instance values to card nodes
  const visit = s => { if (s.t === "C") s.values = cardMeta[s.comp]?.values[s.d] || {}; (s.c || []).forEach(visit) }
  visit(spec); return spec
}
// Main navigation (content check item b): the extractor leaves out the offcanvas that holds it, so it comes
// from nav.json. Live, the list is absolutely positioned over the full width of the header row and centred,
// with a fixed gap between items; below the xl breakpoint it moves into the offcanvas behind the toggler.
// It becomes one absolute horizontal stack inside the row frame (first child, so the logo and the Contact
// button stay above it), shown where the list is inline and hidden where the toggler shows.
const rgbaOf = c => String(c || "").replace(/^rgb\((.*)\)$/, "rgba($1, 1)")
function navStyle(f) { // the token-map text style for the item's font: same source font and size, nearest weight, then line height
  const px = v => parseFloat(v) || 0
  const cand = tokens.textStyles.filter(t => t.sourceFont === f.family && t.fontSize === f.size)
  const pool = cand.length ? cand : tokens.textStyles.filter(t => t.fontSize === f.size)
  return pool.sort((a, b) => Math.abs(a.sourceWeight - f.weight) - Math.abs(b.sourceWeight - f.weight) || Math.abs(px(a.lineHeight) - px(f.lineHeight)) - Math.abs(px(b.lineHeight) - px(f.lineHeight)))[0]?.name || null
}
function addNav(spec) {
  const at = w => navCap[w]?.nav
  const base = at(BASE)
  if (!base?.inline || !base.items.length) return spec
  let row = null
  // the row frame is the parent of the spec node whose capture box equals the nav's row (nav > .container)
  const near = (b, r) => b && r && Math.abs(b.x - r.x) < 1 && Math.abs(b.y - r.y) < 1 && Math.abs(b.width - r.width) < 1
  const rowId = Object.keys(N).find(id => near(N[id].box, base.row))
  const visit = x => { if (!row && (x.c || []).some(c => c.d === rowId || (c.outer || []).includes(rowId))) row = x; (x.c || []).forEach(visit) }
  visit(spec)
  if (!row) { console.warn("addNav: header row not found"); return spec }
  // centred list; live centres the ul with its items shifted by a constant: a left padding of twice that shift
  const shift = n => { const a = n.items[0].box, z = n.items[n.items.length - 1].box; return Math.round((a.x + z.x + z.width) / 2 - (n.list.x + n.list.width / 2)) }
  const props = n => ({ gap: Math.round(Math.min(...n.gaps)) + "px", padding: `0px 0px 0px ${2 * shift(n)}px` })
  const f = base.items[0].font
  const colour = tokens.colors.find(c => c.value === rgbaOf(f.color))?.name
  const nav = {
    t: "F", n: "Main Nav", d: "nav-main",
    p: { position: "absolute", top: "0px", bottom: "0px", left: "0px", right: "0px", width: null, height: null, layout: "stack", stackDirection: "horizontal", stackDistribution: "center", stackAlignment: "center", ...props(base) },
    r: {},
    c: base.items.map((it, i) => ({ t: "T", n: it.label, d: "nav-item-" + (i + 1), tx: it.label, ts: navStyle(it.font), ...(it.href ? { href: it.href } : {}), p: { width: "auto", ...(colour ? { textColor: "@" + colour } : {}) } }))
  }
  for (const w of CAPTURE_WIDTHS.filter(w => w !== BASE)) {
    const n = at(w)
    if (!n) continue
    if (!n.inline) nav.r[w] = { visible: false }
    else { const d = Object.fromEntries(Object.entries(props(n)).filter(([k, v]) => nav.p[k] !== v)); if (Object.keys(d).length) nav.r[w] = d }
  }
  if (!Object.keys(nav.r).length) delete nav.r
  row.c = [nav, ...(row.c || [])]
  navInfo = { items: nav.c.length, style: nav.c[0].ts, colour, base: props(base), overrides: nav.r || {} }
  return spec
}
let navInfo = null
const blocks = plan.blocks.filter(b => ["header", "section", "footer"].includes(b.kind))
const order = id => N[id] ? Object.keys(N).indexOf(id) : 0
blocks.sort((a, b) => order(a.nodeIds[0]) - order(b.nodeIds[0]))
const built = []
// Basis mode, sections (Decisions "Basis first"): only instances of built components plus layout frames. The check
// counts occurrences of a repeated group (button, card, part) that are not an instance; it must be 0.
const SECTION_BODY = String.raw`
const ctx = { cards: await cardsIndex(), button: await buttonIndex() }
const r = await makeComponent(DATA.name, DATA.spec, [], ctx)
return done({ id: r.comp.id, layers: ctx.ids.length, instances: ctx.ids.filter(([s]) => s.t === "B" || s.t === "C").length, variants: Object.keys(r.variants) })
`
const repeatedRoots = new Set(plan.blocks.filter(b => b.kind === "button" || isPart(b)).flatMap(b => b.nodeIds))
const sectionChecks = {}
function sectionCheck(name, spec) {
  const c = { instances: 0, inlineRepeated: [], frames: 0, ownLeaves: 0 }
  const visit = x => {
    if (x.t === "B" || x.t === "C") { c.instances++; return }
    if (repeatedRoots.has(x.d)) c.inlineRepeated.push(x.d)
    if (x.t === "F" || x.t === "X" || x.t === "L") c.frames++; else c.ownLeaves++
    ;(x.c || []).forEach(visit)
  }
  visit(spec)
  sectionChecks[name] = c
}
for (const b of blocks) {
  const spec = wideOrStrip(takeNames(b.component, b.kind === "header" ? addNav(fill(cv.build(b.nodeIds[0]))) : fill(cv.build(b.nodeIds[0]))))
  const st = stats(spec)
  built.push({ name: b.component, kind: b.kind, cap: b.nodeIds[0], wide: !!spec.wide, stats: st })
  const file = b.kind === "section" ? `section-${built.filter(x => x.kind === "section").length}` : b.kind
  if (BASIS && b.kind === "section") { sectionCheck(b.component, spec); emit(file, { name: b.component, spec, comps: COMPS }, SECTION_BODY); continue }
  if (BASIS) { estimates[b.component] = estimate(b, spec); emit(file, { name: b.component, basis: b.basisName, url: b.basisUrl, page: PAGE, spec, vars: [], comps: COMPS, icons: false }, BASIS_COPY, undefined, true); continue }
  emit(file, { name: b.component, spec }, String.raw`
const ctx = { cards: await cardsIndex(), button: await buttonIndex() }
const r = await makeComponent(DATA.name, DATA.spec, [], ctx)
return done({ id: r.comp.id, layers: ctx.ids.length, variants: Object.keys(r.variants) })
`)
}

// Page breakpoints: 1920 primary (Desktop), 1440 Laptop, 810 Tablet, 390 Phone; [name, width, component variant]
const BPS = [["Laptop", "1440px", "Desktop"], ["Tablet", "810px", "Tablet"], ["Phone", "390px", "Phone"]]
const shell = built.filter(b => b.kind === "header" || b.kind === "footer")
const head = navCap[BASE]?.head || {}
const LANG_TITLE = { nl: "Dutch", en: "English", de: "German", fr: "French" }
const lang = (head.lang || "").split("-")[0].toLowerCase()

// 12 page: the sections only (Header and Footer come from the layout template, program 13), the page metadata
// from the live <head> (test 4 of framer-tests-2.md) and the site language. Background, gap and padding are set
// on the template breakpoints only (test 1): the page breakpoint gets just its stack layout.
emit("page", {
  // blocks keeps every block (check-page.mjs and measure-page.mjs read it); shell names the ones the template places
  page: PAGE, blocks: built.map(b => [b.name, b.cap]), shell: shell.map(b => b.name), bps: BPS,
  meta: { title: head.title || null, description: head.description || null, socialImage: head.ogImage || null },
  locale: LANG_TITLE[lang] ? { code: lang, title: LANG_TITLE[lang] } : null
}, String.raw`
const page = all("WebPageNode").find(p => p.name === DATA.page) || all("WebPageNode")[0]
const ser = await tree.serialize(page.id, { depth: 1, attributeFilter: ["name", "width"] })
let desk = ser.children.find(c => c.name === "Desktop") || ser.children[0]
for (const c of ser.children) if (c.id !== desk.id) tree.remove(c.id)
for (const n of (await tree.serialize(desk.id, { depth: 1, attributeFilter: ["name"] })).children || []) tree.remove(n.id)
// a page that already has a layout template (re-runs): its breakpoints refuse layout, stack*, gap and padding*,
// because the template owns them (tree.errors in the Haiku run 2026-12-10); then only the width is set
const hasTpl = !!(await tree.serialize(page.id, { depth: 0, attributeFilter: ["$layoutTemplateId"] }))?.$layoutTemplateId
tree.patch(desk.id, { width: "1920px", ...(hasTpl ? {} : { layout: "stack", stackDirection: "vertical", stackAlignment: "center" }) })
const ids = []
for (const [name, cap] of DATA.blocks) {
  if (DATA.shell.includes(name)) continue
  const c = byName("ComponentNode", name); if (!c) { LOG.push("missing " + name); continue }
  const vs = Object.fromEntries(((await tree.serialize(c.id, { depth: 0, attributeFilter: ["$variants"] })).$variants || []).map(v => [v.name, v.id]))
  // the primary breakpoint is 1920: the Wide variant where the component has one, else Desktop
  const v0 = vs.Wide || vs.Desktop
  ids.push([tree.insert("ComponentInstanceNode", uid("p"), { parent: desk.id, name: cap + " " + name, component: c.id, width: "100%", ...(v0 ? { $control__variant: v0 } : {}) }).id, vs])
}
const bps = {}
for (const [nm, w, variant] of DATA.bps) {
  const bp = tree.createVariant(desk.id, uid("bp"), { gesture: null, name: nm, width: w })
  bps[nm] = bp.id
  for (const [id, vs] of ids) if (vs[variant]) tree.patch(bp.id + id, { $control__variant: vs[variant] })
}
// page metadata (per page); the social image only when the live page has one, as an asset reference
const meta = {}
if (DATA.meta.title) meta.title = DATA.meta.title
if (DATA.meta.description) meta.description = DATA.meta.description
if (Object.keys(meta).length) tree.patch(page.id, { metadata: meta })
if (DATA.meta.socialImage) { const img = await asset(DATA.meta.socialImage); if (img) tree.patch(page.id, { "metadata.socialImage": img }) }
// site language (site-wide, tree.root.baseLocale): only when it is not set or differs
let locale = "unchanged"
if (DATA.locale) {
  const cur = (await tree.serialize(tree.root, { depth: 0, attributeFilter: ["baseLocale"] })).baseLocale
  if (!cur || cur.code !== DATA.locale.code) { tree.patch(tree.root, { baseLocale: DATA.locale }); locale = (cur?.code || "null") + " -> " + DATA.locale.code }
}
return done({ desktop: desk.id, breakpoints: bps, instances: ids.length, metadata: Object.keys(meta).concat(DATA.meta.socialImage ? ["socialImage"] : []), locale })
`)

// 13 template: "Main Template" with the Header instance, the content slot and the Footer instance (test 1).
// Breakpoints are not shared with the page, so the template gets the same four; each instance gets the variant
// of its width. Background, gap and padding live here. Re-runs reuse the template found by name: its extra
// breakpoints and the children of its primary breakpoint except the placeholder are removed and built again.
const bodyH = w => { const b = Object.values(caps[w]?.N || {}).find(n => n.tag === "body"); return b ? Math.round(b.box.height) + "px" : null }
emit("template", {
  // [component, capture id]: the instance is named "<capture id> <component>" as on the page, for check-page and measure-page
  name: "Main Template", page: PAGE, header: shell.filter(b => b.kind === "header").map(b => [b.name, b.cap])[0] || null, footer: shell.filter(b => b.kind === "footer").map(b => [b.name, b.cap])[0] || null,
  bps: BPS, height: { Desktop: bodyH(WIDE), Laptop: bodyH(BASE), Tablet: bodyH(810), Phone: bodyH(390) }, fill: "Surface Primary"
}, String.raw`
// Framer, baseline run 2026-12-10: a template whose PlaceholderNode was removed can never get a new one, and a
// PlaceholderNode inserted after other children fails ("Failed to read inserted node"). So the placeholder is
// inserted right after the template is created, into its auto-created primary breakpoint, and is never removed.
const primaryOf = async t => { const ser = await tree.serialize(t.id, { depth: 1, attributeFilter: ["name", "$isPrimary"] }); return { ser, bp: (ser.children || []).find(c => c.$isPrimary) || (ser.children || [])[0] } }
const kidsOf = async id => (await tree.serialize(id, { depth: 1, attributeFilter: ["name", "type"] })).children || []
let tpl = byName("LayoutTemplateNode", DATA.name)
if (tpl) {
  const { bp: p0 } = await primaryOf(tpl)
  if (!p0 || !(await kidsOf(p0.id)).some(c => c.type === "PlaceholderNode")) {
    // a template without a slot cannot be repaired: unassign it from its pages and build it again
    // the assigned template reads as $layoutTemplateId (layoutTemplate from getNodesOfTypes or serialize is null; Haiku run 2026-12-10)
    for (const pg of all("WebPageNode")) { const m = await tree.serialize(pg.id, { depth: 0, attributeFilter: ["$layoutTemplateId"] }); if (m?.$layoutTemplateId === tpl.id) tree.patch(pg.id, { layoutTemplate: null }) }
    tree.remove(tpl.id); tpl = null; LOG.push("template without a slot removed and rebuilt")
  }
}
if (!tpl) {
  tpl = tree.insert("LayoutTemplateNode", uid("lt"), { parent: tree.root, name: DATA.name })
  const { bp: p0 } = await primaryOf(tpl)
  tree.insert("PlaceholderNode", uid("ltp"), { parent: p0.id })
}
const { ser, bp } = await primaryOf(tpl)
// re-runs: the other breakpoints and every child except the placeholder go
for (const c of ser.children || []) if (c.id !== bp.id) tree.remove(c.id)
for (const n of await kidsOf(bp.id)) if (n.type !== "PlaceholderNode") tree.remove(n.id)
const look = { layout: "stack", stackDirection: "vertical", stackDistribution: "start", stackAlignment: "center", gap: "0px", padding: "0px", width: "1920px", ...(DATA.height.Desktop ? { height: DATA.height.Desktop } : {}), ...(CI[DATA.fill] ? { fill: tree.token(CI[DATA.fill]) } : {}) }
tree.patch(bp.id, { name: "Desktop", ...look })
const variantsOf = async c => Object.fromEntries(((await tree.serialize(c.id, { depth: 0, attributeFilter: ["$variants"] })).$variants || []).map(v => [v.name, v.id]))
const parts = []
const place = async ([name, cap], index) => {
  const c = byName("ComponentNode", name); if (!c) { LOG.push("missing " + name); return }
  const vs = await variantsOf(c), v0 = vs.Wide || vs.Desktop
  parts.push([tree.insert("ComponentInstanceNode", uid("lti"), { parent: bp.id, index, name: cap + " " + name, component: c.id, width: "100%", height: "auto", ...(v0 ? { $control__variant: v0 } : {}) }).id, vs])
}
if (DATA.header) await place(DATA.header, 0)
if (DATA.footer) await place(DATA.footer, DATA.header ? 2 : 1)
const bps = { Desktop: bp.id }
for (const [nm, w, variant] of DATA.bps) {
  const v = tree.createVariant(bp.id, uid("ltb"), { gesture: null, name: nm, width: w, ...(DATA.height[nm] ? { height: DATA.height[nm] } : {}) })
  bps[nm] = v.id
  for (const [id, vs] of parts) if (vs[variant]) tree.patch(v.id + id, { $control__variant: vs[variant] })
}
const page = all("WebPageNode").find(p => p.name === DATA.page) || all("WebPageNode")[0]
if (page) tree.patch(page.id, { layoutTemplate: tpl.id }); else LOG.push("no page " + DATA.page)
return done({ template: tpl.id, breakpoints: bps, instances: parts.length, page: page?.id || null })
`)

// CMS (R9): one collection per planned card group, a Collection List replacing the static instances.
const cms = cardBlocks.filter(b => b.cms?.collection).map(b => ({
  collection: b.cms.collection, component: b.component,
  vars: cardSpecs.find(c => c.name === b.component).vars,
  items: b.nodeIds.map(id => cardMeta[b.component].values[id]),
  section: blocks.find(s => s.kind === "section" && cv.struct(s.nodeIds[0], { root: true }) && JSON.stringify(cv.build(s.nodeIds[0])).includes(`"d":"${b.nodeIds[0]}"`))?.component
}))
emit("cms", { cms }, String.raw`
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
`)

// Clean-up (plan item 13, test 3 of framer-tests-2.md): external modules that no node uses any more, and
// pipeline components left from an earlier capture (a section renamed after the live content changed).
// Only removed when nothing references them; Assets references (VirtualReferenceNode) to them go first.
// Circle Small is used inside every local Basis component with an icon and is never in the list.
const current = new Set(["Primary Button", ...partSpecs.map(c => c.name), ...built.map(b => b.name)])
// Basis mode: the Basis modules the copies installed, and the nested Basis components they made local
// (Badge, Nav Link, ...); both only go when nothing uses them, as above. Empty in the default run.
const basisNames = BASIS ? [...new Set(plan.blocks.filter(b => b.basisName && b.basisName !== "Primary Button").flatMap(b => [b.basisName, ...(catalog.components.find(c => c.id === b.basis)?.nested || []), ...(b.basisName === "Navigation" ? ["Mobile Trigger"] : [])]))].filter(n => n !== "Component") : []
emit("cleanup", {
  modules: ["Primary Button", "Arrow Left", "Arrow Right", ...basisNames.filter(n => n !== "Primary Button")],
  components: ["Section 1 Gouden Lease Deals", ...basisNames.filter(n => !current.has(n))], current: [...current],
  // any other pipeline-named component that the current plan no longer builds
  pattern: "^(Section \\d+ |Card \\d+$)"
}, String.raw`
const out = { modules: [], components: [], kept: [] }
const shallow = n => JSON.stringify(n, (k, v) => k === "children" ? undefined : v)
// nodes whose own attributes mention the id (children are left out, so a parent does not count for its child)
const usersOf = id => { const u = []; for (const n of tree.walk()) if (n.id !== id && shallow(n).includes(id)) u.push(n); return u }
for (const name of DATA.modules) {
  const m = all("ExternalModuleNode").find(n => n.name === name)
  if (!m) continue
  const users = usersOf(m.id).filter(n => n.type !== "ExternalModuleNode")
  const real = users.filter(n => n.type !== "VirtualReferenceNode")
  if (real.length) { out.kept.push(name + " (module, " + real.length + " users)"); continue }
  for (const r of users) tree.remove(r.id)
  tree.remove(m.id)
  out.modules.push(name + (users.length ? " (+" + users.length + " Assets references)" : ""))
}
const re = new RegExp(DATA.pattern)
const stale = all("ComponentNode").filter(c => !DATA.current.includes(c.name) && (DATA.components.includes(c.name) || re.test(c.name)))
for (const c of stale) {
  const inst = all("ComponentInstanceNode").filter(i => i.component === c.id)
  if (inst.length) { out.kept.push(c.name + " (component, " + inst.length + " instances)"); continue }
  for (const r of all("VirtualReferenceNode").filter(r => r.reference === c.id)) tree.remove(r.id)
  tree.remove(c.id)
  out.components.push(c.name)
}
LOG.push("removed modules: " + (out.modules.join(", ") || "none") + "; removed components: " + (out.components.join(", ") || "none"))
return done(out)
`)

// Canvas helpers shared by the folders program (placement) and the verify program (overlap check).
// A variant frame's size: $rect, else its width/height in px. Framer returns no $rect for an auto-height frame and
// tree.getRect reports 200 px for it (canvas run 2026-12-10, Section 1 Desktop: 200 for about 1840), so the height
// is max(read height, captured height of that variant: exp[name]); 1440 x 1000 only when neither is known.
const CANVAS_LIB = String.raw`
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
`
// Captured height per component and variant (canvas layout): Framer reads an auto height as 200 px, so the
// canvas rows use the capture box of the component's source node at the variant's width (Wide 1920, Desktop 1440,
// Tablet 810, Phone 390; a card from its first instance, the button per size from its first node, the layout
// template from the page body).
const rootBox = (w, id) => { let n = caps[w]?.N[id]; while (n && n.box?.height < 2 && n.children?.length) n = caps[w].N[n.children.find(c => caps[w].N[c]?.box?.height > 1) || n.children[0]]; return n?.box?.height > 1 ? n.box : null }
const VARIANT_W = { Wide: WIDE, Desktop: BASE, Tablet: 810, Phone: 390 }
const heightsOf = id => Object.fromEntries(Object.entries(VARIANT_W).map(([v, w]) => [v, Math.ceil(rootBox(w, id)?.height || 0)]).filter(([, h]) => h))
const canvasSizes = {
  "Primary Button": Object.fromEntries(BV.map(v => [v, Math.ceil(rootBox(BASE, btnNode(v))?.height || 0)])),
  ...Object.fromEntries(partBlocks.map(b => [b.component, heightsOf(b.nodeIds[0])])),
  ...Object.fromEntries(built.map(b => [b.name, heightsOf(b.cap)])),
  "Main Template": Object.fromEntries([["Desktop", WIDE], ["Laptop", BASE], ["Tablet", 810], ["Phone", 390]].map(([v, w]) => [v, parseFloat(bodyH(w)) || 0]))
}

// Folders (R4): virtual references in the Assets folders.
const folderData = {
  folders: {
    Buttons: ["Primary Button"], Cards: cardSpecs.map(c => c.name), Navigation: built.filter(b => ["header", "footer"].includes(b.kind) || b.name === "Footer").map(b => b.name), Templates: built.filter(b => !["header", "footer"].includes(b.kind) && b.name !== "Footer").map(b => b.name),
    colours: tokens.colors.map(c => [c.folder, c.name]), texts: tokens.textStyles.map(s => [s.category || "Text", s.name])
  },
  // canvas rows in folder order (standing directive 2026-12-10); filled in below, after the Basis-mode folders
  canvas: { rows: [], template: "Main Template", gap: 200, variantGap: 100, order: ["Wide", "Desktop", "Tablet", "Phone"], bpOrder: ["Desktop", "Laptop", "Tablet", "Phone"] }
}
let folderBody = String.raw`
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
for (const k of ["Buttons", "Cards", "Navigation", "Templates"]) { const f = folder(k); out[k] = 0; for (const n of F[k]) { const c = byName("ComponentNode", n); if (c) out[k] += ref(f.id, c.id) } }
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
${CANVAS_LIB}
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
`
// Basis mode: the icon button goes to Buttons and the form to a Forms folder (R4 folder per Basis folder)
if (BASIS) {
  folderData.folders.Buttons.push(...partBlocks.filter(b => b.kind === "button").map(b => b.component))
  folderData.folders.Forms = partBlocks.filter(b => b.kind === "form").map(b => b.component)
  const loop = 'for (const k of ["Buttons", "Cards", "Navigation", "Templates"])'
  if (!folderBody.includes(loop)) throw new Error("folder loop not found")
  folderBody = folderBody.replace(loop, 'for (const k of ["Buttons", "Cards", "Forms", "Navigation", "Templates"])')
}
folderData.canvas.sizes = canvasSizes
folderData.canvas.rows = ["Buttons", "Navigation", "Cards", "Forms", "Specials", "Templates"].map(k => [k, folderData.folders[k] || []])
emit("folders", folderData, folderBody)

// Read-back: what exists after the run, checked against the plan.
emit("verify", { components: ["Primary Button", ...partSpecs.map(c => c.name), ...built.map(b => b.name)], colours: tokens.colors.length, texts: tokens.textStyles.length, collections: cms.map(c => c.collection), page: PAGE, template: "Main Template", canvasSizes, fonts: Object.fromEntries(tokens.textStyles.map(s => [s.name, [s.font, s.weight, s.fontStatus || "fallback"]])) }, String.raw`
const comps = {}
for (const name of DATA.components) {
  const c = byName("ComponentNode", name)
  if (!c) { comps[name] = "missing"; continue }
  const ser = await tree.serialize(c.id, { depth: 0, attributeFilter: ["$variants", "variables"] })
  let layers = 0, instances = 0, external = 0
  for (const n of tree.walk(c.id)) { layers++; if (n.type === "ComponentInstanceNode") instances++ }
  comps[name] = { variants: (ser.$variants || []).map(v => v.name).join("/"), variables: (ser.variables || []).length, layers, instances }
}
const ext = all("ExternalModuleNode").map(m => m.name)
const page = all("WebPageNode").find(p => p.name === DATA.page)
const pser = page ? await tree.serialize(page.id, { depth: 2, attributeFilter: ["name", "width"] }) : null
// the assigned template reads as $layoutTemplateId; layoutTemplate reads null even when assigned (Haiku run 2026-12-10)
const pmeta = page ? await tree.serialize(page.id, { depth: 0, attributeFilter: ["metadata", "$layoutTemplateId"] }) : null
const tpl = all("LayoutTemplateNode").find(t => t.name === DATA.template)
const tser = tpl ? await tree.serialize(tpl.id, { depth: 2, attributeFilter: ["name", "width", "type"] }) : null
const root = await tree.serialize(tree.root, { depth: 0, attributeFilter: ["baseLocale"] })
const cols = DATA.collections.map(n => { const c = all("CollectionNode").find(x => x.name === n); return [n, c ? [...tree.walk(c.id)].filter(x => x.type === "CollectionItemNode").length : "missing"] })
// canvas check (standing directive 2026-12-10): variant frames of all components and template breakpoints that
// overlap on the canvas; should be 0
${CANVAS_LIB}
const rects = []
for (const n of [...all("ComponentNode"), ...all("LayoutTemplateNode")]) for (const v of await variantRects(n.id, DATA.canvasSizes[n.name])) rects.push({ ...v, owner: n.name })
const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
const overlaps = []
for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) if (hit(rects[i], rects[j])) overlaps.push(rects[i].owner + "/" + rects[i].name + " x " + rects[j].owner + "/" + rects[j].name)
const canvas = { frames: rects.length, overlaps: overlaps.length, first: overlaps.slice(0, 5) }
if (overlaps.length) LOG.push("canvas: " + overlaps.length + " overlapping variant frames")
// font check (font gate F5): every text style reads back the family and weight of the token map
const fontRows = []
for (const [name, [font, weight, status]] of Object.entries(DATA.fonts)) {
  const n = byName("TextStylePresetNode", name)
  const got = n ? await tree.serialize(n.id, { depth: 0, attributeFilter: ["fontName", "fontWeight"] }) : null
  const ok = !!got && got.fontName === font && Number(got.fontWeight) === Number(weight)
  if (!ok) fontRows.push(name + ": " + (got ? got.fontName + " " + got.fontWeight : "missing") + " (want " + font + " " + weight + ")")
}
const fontCheck = { styles: Object.keys(DATA.fonts).length, mismatches: fontRows.length, first: fontRows.slice(0, 5), fallback: Object.values(DATA.fonts).filter(f => f[2] !== "real").length }
if (fontRows.length) LOG.push("fonts: " + fontRows.length + " text styles differ from the token map")
return done({
  components: comps,
  colourStyles: all("ColorStyleTokenNode").length + "/" + DATA.colours, textStyles: all("TextStylePresetNode").length + "/" + DATA.texts,
  externalModules: ext,
  template: tser ? { assigned: pmeta?.$layoutTemplateId === tpl.id, breakpoints: (tser.children || []).map(b => b.name + " " + b.width + " (" + (b.children || []).map(c => c.type === "PlaceholderNode" ? "slot" : c.name).join(", ") + ")") } : "missing",
  metadata: pmeta?.metadata ? { title: pmeta.metadata.title, description: (pmeta.metadata.description || "").slice(0, 40) } : null,
  baseLocale: root?.baseLocale || null,
  breakpoints: pser ? pser.children.map(b => b.name + " " + b.width + " (" + (b.children || []).length + " instances)") : "no page",
  collections: Object.fromEntries(cols),
  folders: all("VirtualFolderNode").map(f => f.name).filter(n => !/^(Assets|Collections|Funnel|A\/B test|Design pages)$/.test(n)),
  canvas,
  fonts: fontCheck
})
`)

const index = { site: SITE, generated: new Date().toISOString().slice(0, 10), ms: Date.now() - t0, programs, components: [...partSpecs.map(c => ({ name: c.name, wide: c.wide, stats: c.stats })), ...built] }
if (BASIS) Object.assign(index, { mode: "basis", plan: "components-plan-basis.json", estimates, sectionChecks })
fs.writeFileSync(`${PROG}/index.json`, JSON.stringify(index, null, 2))
// pairing lookup: per component, [layer name, capture id] in layer order. Both modes build from the same spec, so
// the file is merged: basis mode adds its extra parts (Icon Button, Newsletter Form).
const LN = `${OUT}/layer-names.json`, prevNames = fs.existsSync(LN) ? JSON.parse(fs.readFileSync(LN)).components || {} : {}
fs.writeFileSync(LN, JSON.stringify({ note: "Layer name -> capture id per component, in layer order. Names are for designers; pair by this list, not by name.", components: { ...prevNames, ...layerNames } }, null, 1))
// program files of an earlier numbering would be run by mistake: remove every NN-*.js this run did not write
const stalePrograms = fs.readdirSync(PROG).filter(f => /^\d\d-.*\.js$/.test(f) && !programs.some(p => p.file === f))
for (const f of stalePrograms) fs.unlinkSync(`${PROG}/${f}`)
if (stalePrograms.length) console.log("removed stale programs: " + stalePrograms.join(", "))
console.log(`build-programs: ${programs.length} programs in ${index.ms} ms`)
for (const p of programs) console.log(p.file, `${Math.round(p.bytes / 1024)} KB`)
