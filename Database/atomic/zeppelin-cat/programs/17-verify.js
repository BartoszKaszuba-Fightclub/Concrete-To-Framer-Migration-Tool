// @step 17-verify.js: verify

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
    if (!/^Card /.test(c.name)) continue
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

const DATA = {"components":["Primary Button","Card 009","Card 011","Card 012","Card 016","Header","Section 1 Voorraadactie","Section 2 Duurzame oplossingen voor","Section 3 Meer inzicht meer","Section 4 Wat vraagt uw","Section 5 Samen vooruit Kom","Section 6 Uw Bouwplaats onze","Footer"],"colours":16,"texts":19,"collections":["Cards 009","Cards 016"],"page":"Home","template":"Main Template","canvasSizes":{"Primary Button":{"M":44,"L":46,"Dark":46},"Card 009":{"Wide":600,"Desktop":600,"Tablet":640,"Phone":640},"Card 011":{"Wide":450,"Desktop":450,"Tablet":240,"Phone":240},"Card 012":{"Wide":447,"Desktop":400,"Tablet":542,"Phone":650},"Card 016":{"Wide":316,"Desktop":316,"Tablet":223,"Phone":290},"Header":{"Wide":108,"Desktop":108,"Tablet":100,"Phone":100},"Section 1 Voorraadactie":{"Wide":1838,"Desktop":1838,"Tablet":2038,"Phone":2066},"Section 2 Duurzame oplossingen voor":{"Wide":1691,"Desktop":1686,"Tablet":1948,"Phone":2442},"Section 3 Meer inzicht meer":{"Wide":784,"Desktop":784,"Tablet":889,"Phone":848},"Section 4 Wat vraagt uw":{"Wide":844,"Desktop":1142,"Tablet":617,"Phone":777},"Section 5 Samen vooruit Kom":{"Wide":1452,"Desktop":1508,"Tablet":1477,"Phone":1698},"Section 6 Uw Bouwplaats onze":{"Wide":630,"Desktop":658,"Tablet":476,"Phone":532},"Footer":{"Wide":914,"Desktop":986,"Tablet":1019,"Phone":1285},"Main Template":{"Desktop":8151,"Laptop":8600,"Tablet":8462,"Phone":9645}},"fonts":{"H1 Medium":["Barlow Condensed",700,"fallback"],"H1":["Barlow Condensed",700,"fallback"],"H2 Medium":["Barlow",700,"fallback"],"H2 Small":["Barlow",700,"fallback"],"Button Large":["Barlow Condensed",800,"fallback"],"Body Large":["Barlow",400,"fallback"],"Label Large":["Barlow",400,"fallback"],"Label XL":["Barlow",700,"fallback"],"Label Medium":["Barlow",600,"fallback"],"Label":["Barlow",400,"fallback"],"Button":["Barlow",800,"fallback"],"Label Small":["Barlow",600,"fallback"],"Body":["Barlow",400,"fallback"],"Label XS":["Barlow Condensed",400,"fallback"],"Label Medium 2":["Barlow",400,"fallback"],"Button Small":["Barlow Condensed",800,"fallback"],"Body Small":["Barlow",400,"fallback"],"Label 2":["Barlow",400,"fallback"],"Caption":["Barlow",400,"fallback"]}}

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
