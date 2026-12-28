// @step 01-styles.js: styles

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

const DATA = {"colours":[{"name":"Brand","folder":"Accent","light":"rgba(255, 204, 0, 1)"},{"name":"Info","folder":"Accent","light":"rgba(13, 110, 253, 1)"},{"name":"Text Primary","folder":"Text","light":"rgba(254, 254, 254, 1)"},{"name":"Text Secondary","folder":"Text","light":"rgba(33, 37, 41, 1)"},{"name":"Text Inverse","folder":"Text","light":"rgba(11, 11, 11, 1)"},{"name":"Text Tertiary","folder":"Text","light":"rgba(35, 35, 35, 1)"},{"name":"Text Quaternary","folder":"Text","light":"rgba(182, 182, 182, 1)"},{"name":"Surface Primary","folder":"Surface","light":"rgba(255, 255, 255, 1)"},{"name":"Surface Secondary","folder":"Surface","light":"rgba(11, 11, 11, 1)"},{"name":"Surface Tertiary","folder":"Surface","light":"rgba(254, 254, 254, 1)"},{"name":"Surface Elevated","folder":"Surface","light":"rgba(35, 35, 35, 1)"},{"name":"Surface Quaternary","folder":"Surface","light":"rgba(59, 59, 59, 1)"},{"name":"Surface Quinary","folder":"Surface","light":"rgba(231, 231, 231, 1)"},{"name":"Border Default","folder":"Border","light":"rgba(59, 59, 59, 1)"},{"name":"Border Strong","folder":"Border","light":"rgba(254, 254, 254, 1)"},{"name":"Border Subtle","folder":"Border","light":"rgba(133, 133, 133, 1)"}],"texts":[{"name":"H1 Medium","font":"Barlow Condensed","weight":700,"size":"64px","lh":"64px","ls":"0em","tt":"uppercase","tag":"h2","color":"Text Primary","tablet":{"fontSize":"51.13px","lineHeight":"51.13px","conflicts":0},"phone":{"fontSize":"37.27px","lineHeight":"37.27px","conflicts":0}},{"name":"H1","font":"Barlow Condensed","weight":700,"size":"64px","lh":"64px","ls":"0em","tt":"uppercase","tag":"h2","color":"Text Primary","tablet":{"fontSize":"51.13px","lineHeight":"51.13px","conflicts":0},"phone":{"fontSize":"37.27px","lineHeight":"37.27px","conflicts":0}},{"name":"H2 Medium","font":"Barlow","weight":700,"size":"40px","lh":"40px","ls":"0em","tt":"none","tag":"h2","color":"Brand","tablet":{"fontSize":"34.15px","lineHeight":"34.15px","conflicts":0},"phone":{"fontSize":"27.85px","lineHeight":"27.85px","conflicts":0}},{"name":"H2 Small","font":"Barlow","weight":700,"size":"32px","lh":"32px","ls":"0em","tt":"none","tag":"p","color":"Text Primary","tablet":{"fontSize":"28.49px","lineHeight":"28.49px","conflicts":0},"phone":{"fontSize":"24.71px","lineHeight":"24.71px","conflicts":0}},{"name":"Button Large","font":"Barlow Condensed","weight":800,"size":"20px","lh":"30px","ls":"0em","tt":"none","tag":"p","color":"Text Inverse","tablet":{"fontSize":"20px","lineHeight":"30px","conflicts":0},"phone":{"fontSize":"20px","lineHeight":"30px","conflicts":0}},{"name":"Body Large","font":"Barlow","weight":400,"size":"18px","lh":"27.9px","ls":"0em","tt":"none","tag":"p","color":"Text Primary","tablet":{"fontSize":"18px","lineHeight":"27.9px","conflicts":0},"phone":{"fontSize":"18px","lineHeight":"27.9px","conflicts":0}},{"name":"Label Large","font":"Barlow","weight":400,"size":"18px","lh":"18px","ls":"0em","tt":"none","tag":"p","color":"Text Primary","tablet":{"fontSize":"18px","lineHeight":"18px","conflicts":0},"phone":{"fontSize":"18px","lineHeight":"18px","conflicts":0}},{"name":"Label XL","font":"Barlow","weight":700,"size":"18px","lh":"27.9px","ls":"0em","tt":"none","tag":"p","color":"Text Secondary","tablet":{"fontSize":"18px","lineHeight":"27.9px","conflicts":0},"phone":{"fontSize":"18px","lineHeight":"27.9px","conflicts":0}},{"name":"Label Medium","font":"Barlow","weight":600,"size":"18px","lh":"28px","ls":"0em","tt":"uppercase","tag":"p","color":"Text Primary","tablet":{"fontSize":"16px","lineHeight":"16px","conflicts":0},"phone":{"fontSize":"16px","lineHeight":"16px","conflicts":0}},{"name":"Label","font":"Barlow","weight":400,"size":"16px","lh":"24px","ls":"0em","tt":"none","tag":"p","color":"Text Primary","tablet":{"fontSize":"16px","lineHeight":"24px","conflicts":0},"phone":{"fontSize":"16px","lineHeight":"24px","conflicts":0}},{"name":"Button","font":"Barlow","weight":800,"size":"16px","lh":"24px","ls":"0em","tt":"uppercase","tag":"p","color":"Text Primary","tablet":{"fontSize":"16px","lineHeight":"24px","conflicts":0},"phone":{"fontSize":"16px","lineHeight":"24px","conflicts":0}},{"name":"Label Small","font":"Barlow","weight":600,"size":"16px","lh":"28px","ls":"0em","tt":"uppercase","tag":"p","color":"Text Primary","tablet":{"fontSize":"20px","lineHeight":"31px","conflicts":0},"phone":{"fontSize":"20px","lineHeight":"31px","conflicts":0}},{"name":"Body","font":"Barlow","weight":400,"size":"16px","lh":"26px","ls":"0em","tt":"none","tag":"p","color":"Brand","tablet":{"fontSize":"16px","lineHeight":"26px","conflicts":0},"phone":{"fontSize":"16px","lineHeight":"26px","conflicts":0}},{"name":"Label XS","font":"Barlow Condensed","weight":400,"size":"16px","lh":"24px","ls":"0em","tt":"none","tag":"p","color":"Text Primary","tablet":{"fontSize":"16px","lineHeight":"24px","conflicts":0},"phone":{"fontSize":"16px","lineHeight":"24px","conflicts":0}},{"name":"Label Medium 2","font":"Barlow","weight":400,"size":"16px","lh":"24.8px","ls":"0em","tt":"none","tag":"p","color":"Text Primary","tablet":{"fontSize":"16px","lineHeight":"24.8px","conflicts":0},"phone":{"fontSize":"16px","lineHeight":"24.8px","conflicts":0}},{"name":"Button Small","font":"Barlow Condensed","weight":800,"size":"16px","lh":"24px","ls":"0em","tt":"none","tag":"p","color":"Text Inverse","tablet":{"fontSize":"16px","lineHeight":"24px","conflicts":0},"phone":{"fontSize":"16px","lineHeight":"24px","conflicts":0}},{"name":"Body Small","font":"Barlow","weight":400,"size":"16px","lh":"26px","ls":"0em","tt":"none","tag":"p","color":"Text Quaternary","tablet":{"fontSize":"14px","lineHeight":"22px","conflicts":0},"phone":{"fontSize":"14px","lineHeight":"22px","conflicts":0}},{"name":"Label 2","font":"Barlow","weight":400,"size":"14px","lh":"28px","ls":"0.56px","tt":"none","tag":"p","color":"Text Primary","tablet":{"fontSize":"14px","lineHeight":"28px","conflicts":0},"phone":{"fontSize":"14px","lineHeight":"28px","conflicts":0}},{"name":"Caption","font":"Barlow","weight":400,"size":"14px","lh":"21.7px","ls":"0em","tt":"none","tag":"p","color":"Text Primary","tablet":{"fontSize":"14px","lineHeight":"21.7px","conflicts":0},"phone":{"fontSize":"14px","lineHeight":"21.7px","conflicts":0}}]}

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
